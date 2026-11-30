import test from "node:test";
import assert from "node:assert/strict";
import { HiperPanelReadError, HiperPanelStop } from "../lib/integrations/hiper-panel.mjs";
import { checkBeforeWrite, clockSlice, compactReport, createMemoryRobotStore, createStatelessRobotStore, formatRobotReport, resolveRobotMode, runStockRobot, selectSlice } from "../lib/integrations/stock-robot.mjs";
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

test("apply sem has_multicd=false não grava nem anda o cursor", async () => {
  const f = fixtures({ hasMulticd: null });
  const store = createMemoryRobotStore({ cursor: "900000" });
  const report = await runStockRobot({ mode: "apply", ...f, store });
  assert.equal(report.stopped.code, "estoque_simples_nao_confirmado");
  assert.equal(f.puts.length, 0);
  assert.equal(store.state.cursor, "900000");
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
