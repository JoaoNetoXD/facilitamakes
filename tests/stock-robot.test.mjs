import test from "node:test";
import assert from "node:assert/strict";
import { HiperPanelReadError, HiperPanelStop } from "../lib/integrations/hiper-panel.mjs";
import { checkBeforeWrite, clockSlice, compactReport, createMemoryRobotStore, createRedisRobotStore, createStatelessRobotStore, formatRobotReport, reservedByVariant, resolveRobotMode, runStockRobot, selectSlice } from "../lib/integrations/stock-robot.mjs";
import { protectedStockFingerprint } from "../lib/integrations/stock-reconciliation.mjs";

// Cenário: código -> [site, matriz API, matriz painel, filial painel]. Códigos 9000xx fora das travas de identidade.
const cenario = {
  900001: [10, 2, 2, 3], // site acima de M+F: baixar para 5
  900002: [1, 2, 2, 3], // site abaixo: aumento só no relatório
  900003: [5, 2, 2, 3], // igual a M+F: nada
  900004: [8, 1, 1, 0], // baixar para 1
  900005: [9, 4, 3, 1], // matriz API != painel: divergente, sem escrita
  900006: [7, 0, 0, 0], // baixar para 0
};

function fixtures({ hasMulticd = false } = {}) {
  const hiperProducts = Object.entries(cenario).map(([codigo, [, matriz]]) => ({ id: `g${codigo}`, codigo: Number(codigo), nome: `Produto ${codigo}`, ativo: true, quantidadeEmEstoque: matriz, quantidadeEmEstoqueReservado: 0, codigoDeBarras: "" }));
  const rawProducts = Object.entries(cenario).map(([codigo, [site]]) => ({ id: Number(codigo), published: true, name: { pt: `Produto ${codigo}` }, variants: [{ id: Number(codigo) * 10, sku: `HIPER-CAIXA-${codigo}`, stock: site, stock_management: true, barcode: "" }] }));
  const puts = [];
  const nuvemshop = {
    listProducts: async () => structuredClone(rawProducts),
    request: async (path) => path === "/store" ? { body: { has_multicd: hasMulticd } } : { body: structuredClone(rawProducts.find((p) => `/products/${p.id}` === path)) },
    updateVariant: async (productId, variantId, payload) => { puts.push({ productId, variantId, payload }); return {}; },
  };
  const hiper = { listAllProducts: async () => structuredClone(hiperProducts) };
  const reads = [];
  const createPanel = ({ session }) => ({
    readPosicao: async (codigo) => {
      reads.push(codigo);
      const [, , m, f] = cenario[codigo];
      return { matriz: m, filial: f, produtoId: `g${codigo}`, at: new Date().toISOString() };
    },
    exportSession: () => session ?? { cookies: { s: "1" } },
  });
  return { nuvemshop, hiper, createPanel, puts, reads, rawProducts };
}

test("modo padrão é simulate e valor estranho é recusado", () => {
  assert.equal(resolveRobotMode(undefined), "simulate");
  assert.equal(resolveRobotMode("apply"), "apply");
  assert.throws(() => resolveRobotMode("tudo"));
});

test("fatia rotativa anda depois do cursor e dá a volta", () => {
  const codes = ["5", "1", "3", "2", "4", "3"];
  assert.deepEqual(selectSlice(codes, null, 2), ["1", "2"]);
  assert.deepEqual(selectSlice(codes, "2", 2), ["3", "4"]);
  assert.deepEqual(selectSlice(codes, "4", 3), ["5", "1", "2"]);
  assert.deepEqual(selectSlice(codes, "9", 2), ["1", "2"]);
  assert.deepEqual(selectSlice(codes, null, 50), ["1", "2", "3", "4", "5"]);
});

test("simulate planeja só reduções até M+F, relata aumentos e não grava nada", async () => {
  const f = fixtures();
  const store = createMemoryRobotStore();
  const report = await runStockRobot({ mode: "simulate", ...f, store });
  assert.equal(report.stopped, null);
  assert.equal(f.puts.length, 0);
  assert.deepEqual(report.writes.map(({ sku, site, target, status }) => [sku, site, target, status]), [
    ["HIPER-CAIXA-900001", 10, 5, "simulado"],
    ["HIPER-CAIXA-900004", 8, 1, "simulado"],
    ["HIPER-CAIXA-900006", 7, 0, "simulado"],
  ]);
  // Sem classes de código de barras, o aumento fica bloqueado no relatório.
  assert.deepEqual(report.increases.map(({ sku, reason }) => [sku, reason]), [["HIPER-CAIXA-900002", "sem_classe"]]);
  const withClasses = await runStockRobot({ mode: "simulate", ...fixtures(), store: createMemoryRobotStore({ classes: { 900001: "um_ean", 900002: "um_ean" } }) });
  assert.deepEqual(withClasses.increases.map(({ sku, subirDepois }) => [sku, Boolean(subirDepois)]), [["HIPER-CAIXA-900002", false], ["HIPER-CAIXA-900001", true]]);
  assert.deepEqual(report.divergente.map((row) => row.sku), ["HIPER-CAIXA-900005"]);
  assert.equal(store.state.cursor, "900006");
  assert.equal(store.state.report, report);
  assert.equal(store.state.locked, false);
  assert.match(formatRobotReport(report), /HIPER-CAIXA-900001: baixaria de 10 para 5/);
});

test("salva o catálogo Hiper no Redis e preserva o resultado da rodada mesmo se a gravação falhar", async (t) => {
  const at = Date.UTC(2026, 11, 10);
  const f = fixtures();
  const produtos = await f.hiper.listAllProducts();
  Object.assign(produtos[0], { marca: "Adversa", codigoDeBarras: "7891000002001" });
  produtos[1].codigoDeBarras = "17891000010300";
  produtos[2].codigoDeBarras = "7891000002002";
  const createPanel = (opcoes) => {
    const panel = f.createPanel(opcoes);
    return { ...panel, readPosicao: async (codigo) => ({ ...await panel.readPosicao(codigo), at: new Date(at).toISOString() }) };
  };
  const entrada = { mode: "simulate", ...f, createPanel, hiper: { listAllProducts: async () => structuredClone(produtos) }, clock: () => at };
  const esperado = await runStockRobot({ ...entrada, store: createMemoryRobotStore() });
  const avisar = t.mock.method(console, "warn", () => {});
  for (const falhar of [false, true]) {
    const command = t.mock.fn(async () => {
      if (falhar) throw new Error("Redis indisponível");
      return "OK";
    });
    const store = createMemoryRobotStore();
    store.saveNotaCatalogo = createRedisRobotStore({ command }).saveNotaCatalogo;
    assert.deepEqual(await runStockRobot({ ...entrada, store }), esperado);
    assert.deepEqual(store.state.report, esperado);
    assert.equal(store.state.locked, false);
    assert.equal(command.mock.callCount(), 1);
    const [operacao, chave, valor, ...opcoes] = command.mock.calls[0].arguments[0];
    assert.deepEqual([operacao, chave, ...opcoes], ["SET", "nota:catalogo:hiper"]);
    assert.deepEqual(JSON.parse(valor), {
      at,
      produtos: produtos.map(({ codigo, nome, marca }, i) => ({ codigo, nome, marca: marca ?? "", ean: i === 0 ? "7891000002001" : null })),
    });
    assert.equal(avisar.mock.callCount(), falhar ? 1 : 0);
  }
  assert.match(avisar.mock.calls[0].arguments[0], /catálogo Hiper/);
});

test("apply grava só reduções, com PUT por variante e valor absoluto", async () => {
  const f = fixtures();
  const report = await runStockRobot({ mode: "apply", ...f, store: createMemoryRobotStore() });
  assert.deepEqual(f.puts, [
    { productId: 900001, variantId: 9000010, payload: { stock: 5 } },
    { productId: 900004, variantId: 9000040, payload: { stock: 1 } },
    { productId: 900006, variantId: 9000060, payload: { stock: 0 } },
  ]);
  assert.ok(f.puts.every(({ payload }) => Object.keys(payload).join() === "stock"));
  assert.ok(report.writes.every((w) => w.status === "gravado"));
  assert.ok(!f.puts.some((p) => p.productId === 900002), "aumento nunca é gravado");
});

test("teto por rodada adia o resto e o cursor para antes do primeiro adiado", async () => {
  const f = fixtures();
  const store = createMemoryRobotStore();
  const first = await runStockRobot({ mode: "apply", ...f, store, maxChanges: 1 });
  assert.deepEqual(f.puts.map((p) => p.productId), [900001]);
  assert.deepEqual(first.deferred.map((row) => row.sku), ["HIPER-CAIXA-900004", "HIPER-CAIXA-900006"]);
  assert.equal(store.state.cursor, "900003");
  f.reads.length = 0;
  await runStockRobot({ mode: "simulate", ...f, store, sliceSize: 2 });
  assert.deepEqual(f.reads, ["900004", "900005"]);
  assert.equal(store.state.cursor, "900005");
});

test("orçamento padrão esgotado no painel registra códigos sem leitura e salva a rodada sem avançar", async () => {
  const f = fixtures();
  const store = createMemoryRobotStore({ cursor: "900000" });
  let now = Date.now();
  const panel = f.createPanel({});
  const createPanel = () => ({
    ...panel,
    readPosicao: async (codigo) => {
      const reading = await panel.readPosicao(codigo);
      now += 240000;
      return reading;
    },
  });
  const report = await runStockRobot({ mode: "apply", ...f, createPanel, store, clock: () => now });
  assert.equal(report.stopped.code, "tempo_esgotado");
  assert.deepEqual(f.reads, ["900001"]);
  assert.deepEqual(report.semLeitura.map((row) => row.sku).sort(), ["900002", "900003", "900004", "900005", "900006"].map((code) => `HIPER-CAIXA-${code}`));
  assert.deepEqual(f.puts, []);
  assert.deepEqual(report.writes, []);
  assert.deepEqual(report.deferred, [{ sku: "HIPER-CAIXA-900001", site: 10, target: 5 }]);
  assert.equal(report.cursorAfter, "900000");
  assert.equal(store.state.cursor, "900000");
  assert.equal(await store.getReport(), report);
  assert.equal(store.state.locked, false);
  assert.match(formatRobotReport(report), /tempo_esgotado/);
});

test("orçamento esgotado entre PUTs mantém a gravação anterior e adia reduções e aumentos pendentes", async () => {
  const f = fixtures();
  const store = createMemoryRobotStore({ cursor: "900000", classes: { 900002: "um_ean" } });
  let now = Date.now();
  f.nuvemshop.listRecentOrders = async () => [];
  const updateVariant = f.nuvemshop.updateVariant;
  f.nuvemshop.updateVariant = async (...args) => {
    await updateVariant(...args);
    now += 10;
  };
  const report = await runStockRobot({ mode: "apply", ...f, store, increases: true, budgetMs: 10, clock: () => now });
  assert.deepEqual(f.puts, [{ productId: 900001, variantId: 9000010, payload: { stock: 5 } }]);
  assert.deepEqual(report.writes.map(({ sku, status }) => [sku, status]), [["HIPER-CAIXA-900001", "gravado"]]);
  assert.deepEqual(report.deferred, [
    { sku: "HIPER-CAIXA-900004", site: 8, target: 1 },
    { sku: "HIPER-CAIXA-900006", site: 7, target: 0 },
    { sku: "HIPER-CAIXA-900002", site: 1, target: 5 },
  ]);
  assert.equal(report.stopped.code, "tempo_esgotado");
  assert.equal(report.cursorAfter, "900000");
  assert.equal(store.state.cursor, "900000");
  assert.equal(await store.getReport(), report);
  assert.equal(store.state.locked, false);
  assert.equal(JSON.parse(compactReport(report)).stopped, "tempo_esgotado");
});

test("orçamento esgotado na releitura do produto impede o PUT e preserva adiamentos por teto", async () => {
  const f = fixtures();
  let now = Date.now();
  const request = f.nuvemshop.request;
  f.nuvemshop.request = async (path) => {
    const response = await request(path);
    if (path === "/products/900001") now += 10;
    return response;
  };
  const report = await runStockRobot({ mode: "apply", ...f, store: createMemoryRobotStore(), maxChanges: 1, budgetMs: 10, clock: () => now });
  assert.equal(report.stopped.code, "tempo_esgotado");
  assert.deepEqual(f.puts, []);
  assert.deepEqual(report.deferred.map((row) => row.sku).sort(), ["HIPER-CAIXA-900001", "HIPER-CAIXA-900004", "HIPER-CAIXA-900006"]);
});

test("relatório compacto conta aumentos bloqueados por motivo", () => {
  const report = {
    mode: "simulate", stopped: null, slice: [], writes: [], deferred: [], divergente: [], semLeitura: [], readErrors: [],
    increases: [{ reason: "sem_classe" }, {}, { reason: "varios_eans" }, { reason: "sem_classe" }, { reason: "rota_loja" }, { reason: "reservado" }],
  };
  const compact = JSON.parse(compactReport(report));
  assert.deepEqual(compact.bloqueios, { sem_classe: 2, varios_eans: 1, rota_loja: 1, reservado: 1 });
  assert.equal(compact.aumentos, 6);
  assert.equal(compact.stopped, null);
});

test("apply com has_multicd=true não grava nem anda o cursor", async () => {
  const f = fixtures({ hasMulticd: true });
  const store = createMemoryRobotStore({ cursor: "900000" });
  const report = await runStockRobot({ mode: "apply", ...f, store });
  assert.equal(report.stopped.code, "loja_multi_cd");
  assert.equal(f.puts.length, 0);
  assert.equal(store.state.cursor, "900000");
  assert.equal(JSON.parse(compactReport(report)).multicd, true);
});

test("apply sem o campo has_multicd grava, com a trava por variante", async () => {
  const f = fixtures({ hasMulticd: null });
  f.rawProducts.find((p) => p.id === 900004).variants[0].inventory_levels = [{}, {}];
  const report = await runStockRobot({ mode: "apply", ...f, store: createMemoryRobotStore() });
  assert.equal(report.stopped, null);
  assert.deepEqual(f.puts.map((p) => p.productId), [900001, 900006]);
  assert.equal(report.writes.find((w) => w.sku === "HIPER-CAIXA-900004").reason, "varios_locais");
  assert.equal(JSON.parse(compactReport(report)).multicd, null);
});

test("painel pedindo login para a rodada inteira, sem escrita, cursor parado e sessão descartada", async () => {
  const f = fixtures();
  let n = 0;
  const createPanel = () => ({
    readPosicao: async () => { if (++n === 2) throw new HiperPanelStop("sessao_expirada", "html"); return { matriz: 2, filial: 3, produtoId: "g900001", at: new Date().toISOString() }; },
    exportSession: () => ({ cookies: { s: "1" } }),
  });
  const store = createMemoryRobotStore({ cursor: null, session: { cookies: { velho: "1" } } });
  const report = await runStockRobot({ mode: "apply", ...f, createPanel, store });
  assert.equal(report.stopped.code, "sessao_expirada");
  assert.equal(f.puts.length, 0);
  assert.equal(store.state.cursor, null);
  assert.equal(store.state.session, null);
  assert.equal(store.state.locked, false);
});

test("erro de leitura de um código não para a rodada; esse código fica sem leitura", async () => {
  const f = fixtures();
  const base = f.createPanel({});
  const createPanel = () => ({ ...base, readPosicao: async (codigo) => { if (codigo === "900001") throw new HiperPanelReadError("timeout", "x"); return base.readPosicao(codigo); } });
  const report = await runStockRobot({ mode: "simulate", ...f, createPanel, store: createMemoryRobotStore() });
  assert.deepEqual(report.readErrors, [{ codigo: "900001", code: "timeout" }]);
  assert.deepEqual(report.semLeitura.map((row) => row.sku), ["HIPER-CAIXA-900001"]);
  assert.ok(!report.writes.some((w) => w.sku === "HIPER-CAIXA-900001"));
});

test("off não lê nada e rodada em andamento é respeitada", async () => {
  const off = await runStockRobot({ mode: "off", store: createMemoryRobotStore() });
  assert.equal(off.stopped.code, "desligado");
  const busy = await runStockRobot({ mode: "simulate", ...fixtures(), store: createMemoryRobotStore({ locked: true }) });
  assert.equal(busy.stopped.code, "rodada_em_andamento");
});

test("releitura antes do PUT pula quando o saldo já caiu ou o produto mudou", () => {
  const product = { id: 1, published: true, name: { pt: "P" }, variants: [{ id: 10, sku: "HIPER-CAIXA-900001", stock: 4, stock_management: true, barcode: "" }] };
  const fp = protectedStockFingerprint(product);
  const change = { productId: 1, variantId: 10, sku: "HIPER-CAIXA-900001", target: 5, sourceBarcode: "" };
  assert.equal(checkBeforeWrite(change, product, fp), "ja_no_alvo_ou_abaixo");
  assert.equal(checkBeforeWrite({ ...change, target: 3 }, product, fp), null);
  assert.equal(checkBeforeWrite({ ...change, target: 3 }, { ...product, published: false }, fp), "produto_mudou");
  assert.equal(checkBeforeWrite({ ...change, target: 3 }, { ...product, name: { pt: "Outro" } }, fp), "campos_protegidos_mudaram");
  const twoLocations = structuredClone(product);
  twoLocations.variants[0].inventory_levels = [{}, {}];
  assert.equal(checkBeforeWrite({ ...change, target: 3 }, twoLocations, protectedStockFingerprint(twoLocations)), "varios_locais");
});

test("fatia pelo relógio: uma janela de 15 min por fatia, girando", () => {
  const codes = ["5", "1", "3", "2", "4"];
  const q = 15 * 60 * 1000;
  assert.deepEqual(clockSlice(codes, 0, 2), ["1", "2"]);
  assert.deepEqual(clockSlice(codes, q + 5000, 2), ["3", "4"]);
  assert.deepEqual(clockSlice(codes, 2 * q, 2), ["5"]);
  assert.deepEqual(clockSlice(codes, 3 * q, 2), ["1", "2"]);
  assert.deepEqual(clockSlice([], 0, 2), []);
});

test("sem Redis a fatia vem de sliceAt e nada persiste", async () => {
  const f = fixtures();
  const store = createStatelessRobotStore();
  const report = await runStockRobot({ mode: "simulate", ...f, store, sliceSize: 2, sliceAt: 15 * 60 * 1000 });
  assert.deepEqual(report.slice, ["900003", "900004"]);
  assert.equal(report.cursorAfter, null);
  const line = compactReport(report);
  assert.match(line, /"simulado":1/);
  assert.match(line, /HIPER-CAIXA-900004:8>1/);
});

test("dicas do webhook releem só os códigos pedidos, resolvendo ids, e ignoram desconhecidos", async () => {
  const f = fixtures();
  const store = createMemoryRobotStore({ cursor: "900002" });
  const report = await runStockRobot({ mode: "apply", ...f, store, hints: { codes: ["900006", "123"], ids: ["g900001", "nada"] } });
  assert.deepEqual(report.slice, ["900006", "900001"]);
  assert.deepEqual(f.reads, ["900006", "900001"]);
  assert.deepEqual(f.puts.map((p) => p.payload.stock), [0, 5]);
  assert.equal(store.state.cursor, "900002");
});

// Aumentos com pedidos: 900002 tem 1 peça em pedido aberto, 900003 tem 2; cancelado e pedido velho não contam.
function ordersFixture(now = Date.now()) {
  return [
    { id: 1, status: "open", created_at: new Date(now - 3600000).toISOString(), products: [{ variant_id: 9000020, quantity: 1 }, { variant_id: 9000030, quantity: 2 }] },
    { id: 2, status: "cancelled", created_at: new Date(now).toISOString(), products: [{ variant_id: 9000020, quantity: 5 }] },
    { id: 3, status: "closed", created_at: new Date(now - 10 * 86400000).toISOString(), products: [{ variant_id: 9000020, quantity: 7 }] },
  ];
}
const classesAumento = { 900002: "um_ean", 900003: "um_ean" };

test("reservedByVariant soma só pedidos não cancelados da janela e recusa item ilegível", () => {
  const now = Date.now();
  assert.deepEqual([...reservedByVariant(ordersFixture(now), now - 7 * 86400000)], [[9000020, 1], [9000030, 2]]);
  assert.throws(() => reservedByVariant([{ id: 9, status: "open", created_at: new Date(now).toISOString(), products: [{ variant_id: 1, quantity: "x" }] }], 0));
  assert.throws(() => reservedByVariant([{ id: 9, status: "open", created_at: "ontem", products: [] }], 0));
});

test("com aumentos ligados, alvo = M+F − peças em pedidos; simulate não grava", async () => {
  const f = fixtures();
  f.nuvemshop.listRecentOrders = async () => ordersFixture();
  const report = await runStockRobot({ mode: "simulate", ...f, increases: true, store: createMemoryRobotStore({ classes: classesAumento }) });
  assert.equal(f.puts.length, 0);
  assert.deepEqual(report.orders, { ok: true, pedidos: 3, pecas: 3, dias: 7 });
  assert.deepEqual(report.writes.map(({ kind, sku, site, target, status }) => [kind, sku, site, target, status]), [
    ["baixar", "HIPER-CAIXA-900001", 10, 5, "simulado"],
    ["baixar", "HIPER-CAIXA-900003", 5, 3, "simulado"],
    ["baixar", "HIPER-CAIXA-900004", 8, 1, "simulado"],
    ["baixar", "HIPER-CAIXA-900006", 7, 0, "simulado"],
    ["subir", "HIPER-CAIXA-900002", 1, 4, "simulado"],
  ]);
  assert.match(formatRobotReport(report), /HIPER-CAIXA-900002: subiria de 1 para 4 \(matriz 2 \+ filial 3 − 1 em pedidos\)/);
  assert.match(compactReport(report), /"subir":\["HIPER-CAIXA-900002:1>4"\]/);
});

test("apply grava o aumento e pula se o saldo online mudou desde o plano", async () => {
  const f = fixtures();
  f.nuvemshop.listRecentOrders = async () => ordersFixture();
  await runStockRobot({ mode: "apply", ...f, increases: true, store: createMemoryRobotStore({ classes: classesAumento }) });
  assert.deepEqual(f.puts.find((p) => p.productId === 900002), { productId: 900002, variantId: 9000020, payload: { stock: 4 } });

  const g = fixtures();
  g.nuvemshop.listRecentOrders = async () => ordersFixture();
  const request = g.nuvemshop.request;
  g.nuvemshop.request = async (path) => {
    const res = await request(path);
    if (path === "/products/900002") res.body.variants[0].stock = 0; // venda entre o plano e o PUT
    return res;
  };
  const report = await runStockRobot({ mode: "apply", ...g, increases: true, store: createMemoryRobotStore({ classes: classesAumento }) });
  assert.equal(g.puts.some((p) => p.productId === 900002), false);
  assert.deepEqual(report.writes.find((w) => w.sku === "HIPER-CAIXA-900002").reason, "saldo_online_mudou");
});

test("pedidos ilegíveis: nenhum aumento e reduções como antes", async () => {
  const f = fixtures();
  f.nuvemshop.listRecentOrders = async () => { throw Object.assign(new Error("negado"), { status: 403 }); };
  const report = await runStockRobot({ mode: "apply", ...f, increases: true, store: createMemoryRobotStore({ classes: classesAumento }) });
  assert.deepEqual(report.orders, { ok: false, erro: "HTTP 403" });
  assert.deepEqual(f.puts.map((p) => [p.productId, p.payload.stock]), [[900001, 5], [900004, 1], [900006, 0]]);
});

test("aumentos desligados não leem pedidos", async () => {
  const f = fixtures();
  f.nuvemshop.listRecentOrders = async () => { throw new Error("não devia ler"); };
  const report = await runStockRobot({ mode: "simulate", ...f, store: createMemoryRobotStore({ classes: classesAumento }) });
  assert.equal(report.orders, null);
  assert.equal(report.writes.some((w) => w.kind === "subir"), false);
});
