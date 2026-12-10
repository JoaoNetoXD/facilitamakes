// Robô de estoque: site = MATRIZ (API Hiper) + FILIAL (painel Hiper) − peças de pedidos online recentes, em fatias rotativas.
// Aumentos só com STOCK_ROBOT_INCREASES=on e pedidos lidos por completo: sem isso, aumentar pode recolocar peça vendida online.
import { hasIdempotencyStore, redisCommand } from "./idempotency.mjs";
import { BARCODE_CLASSES } from "./stock-robot-classes.mjs";
import { conflictingGtin } from "./gtin.mjs";
import { createHiperClientFromEnv } from "./hiper/client.mjs";
import { createHiperPanelFromEnv, HiperPanelReadError, HiperPanelStop } from "./hiper-panel.mjs";
import { createNuvemshopClientFromEnv } from "./nuvemshop/client.mjs";
import { planMatrizFilial } from "./matriz-filial.mjs";
import { getStockIdentityHold } from "./stock-identity-holds.mjs";
import { buildStockReconciliationPlan, protectedStockFingerprint } from "./stock-reconciliation.mjs";
import { CHAVE_CATALOGO_HIPER, normalizarCatalogo } from "../nota-fiscal/catalogo.mjs";

export const STOCK_ROBOT_MODES = Object.freeze(["off", "simulate", "apply"]);
export const DEFAULTS = Object.freeze({ sliceSize: 150, maxChanges: 20, maxHintCodes: 30, orderHoldDays: 7, budgetMs: 240000 });
export const SLICE_PERIOD_MS = 15 * 60 * 1000;
const TIME_BUDGET_STOP = "tempo_esgotado";
const isTimeBudgetStop = (stopped) => stopped?.code === TIME_BUDGET_STOP;

export function resolveRobotMode(value) {
  const mode = (value ?? "simulate").trim() || "simulate";
  if (!STOCK_ROBOT_MODES.includes(mode)) throw new Error(`STOCK_ROBOT_MODE inválido: use ${STOCK_ROBOT_MODES.join(", ")}.`);
  return mode;
}

const positiveInt = (value, fallback) => {
  const n = Number(value ?? fallback);
  if (!Number.isSafeInteger(n) || n < 1) throw new Error("Tamanho da fatia e teto precisam ser inteiros positivos.");
  return n;
};

// Próximos `size` códigos depois do cursor, em ordem, dando a volta no fim da lista.
export function selectSlice(codes, cursor, size) {
  const sorted = [...new Set(codes.map(String))].sort();
  const start = cursor == null ? 0 : sorted.findIndex((code) => code > String(cursor));
  const from = start < 0 ? 0 : start;
  return [...sorted.slice(from), ...sorted.slice(0, from)].slice(0, Math.min(size, sorted.length));
}

// Sem estado guardado: a fatia vem do relógio (uma por janela de 15 min), girando sobre a lista ordenada.
export function clockSlice(codes, now, size, periodMs = SLICE_PERIOD_MS) {
  const sorted = [...new Set(codes.map(String))].sort();
  if (!sorted.length) return [];
  const slices = Math.ceil(sorted.length / size);
  const index = Math.floor(now / periodMs) % slices;
  return sorted.slice(index * size, index * size + size);
}

// Peças por variante em pedidos online não cancelados desde `since`: vendidas no site, talvez ainda não baixadas no Hiper.
// Qualquer item ilegível derruba a leitura inteira (sem aumentos na rodada).
export function reservedByVariant(orders, since) {
  const reserved = new Map();
  for (const order of orders) {
    const created = Date.parse(order?.created_at);
    if (!Number.isFinite(created)) throw new Error(`Pedido ${order?.id} sem data válida.`);
    if (order.status === "cancelled" || created < since) continue;
    for (const item of order.products || []) {
      const variantId = Number(item.variant_id);
      const quantity = Number(item.quantity);
      if (!Number.isSafeInteger(variantId) || !Number.isSafeInteger(quantity) || quantity < 0) throw new Error(`Item ilegível no pedido ${order.id}.`);
      reserved.set(variantId, (reserved.get(variantId) || 0) + quantity);
    }
  }
  return reserved;
}

// Filtra o plano às linhas da fatia, aplica o teto e diz até onde o cursor pode andar.
// reserved (Map variante -> peças) entra como saldo já ocupado no site: alvo = M+F − reservado.
// increases: planeja também os aumentos liberados (só com reserved lido).
export function planRound({ plan, hiperById, readings, classes, slice, maxChanges, now, reserved = null, increases = false }) {
  const sliceSet = new Set(slice);
  const codigoOf = (row) => hiperById.get(String(row.hiperProductId))?.codigo;
  const inSlice = (row) => row.published === true && row.hiperProductId && sliceSet.has(String(codigoOf(row)));
  const reservedOf = (row) => reserved?.get(Number(row.variantId)) || 0;
  const rows = [...plan.reductions, ...plan.increasesBlocked, ...plan.unchanged].filter(inSlice)
    .map((row) => (reservedOf(row) ? { ...row, currentStock: Number(row.currentStock) + reservedOf(row) } : row));
  const posicao = {};
  for (const [codigo, reading] of Object.entries(readings)) if (reading) posicao[codigo] = { id: reading.produtoId, m: reading.matriz, f: reading.filial, at: reading.at };
  const result = planMatrizFilial({ plan: { reductions: rows, increasesBlocked: [], unchanged: [] }, posicao, classes, now });

  const bySku = new Map(rows.map((row) => [row.sku, row]));
  const order = new Map(slice.map((code, index) => [code, index]));
  const toChange = (kind) => (item) => {
    const row = bySku.get(item.sku);
    const source = hiperById.get(String(row.hiperProductId));
    const reservado = reservedOf(row);
    return { ...item, kind, site: item.site - reservado, reservado, codigo: String(source.codigo), productId: row.productId, variantId: row.variantId, hiperProductId: row.hiperProductId, sourceBarcode: String(source.codigoDeBarras || ""), target: Math.max(0, item.fisico - reservado) };
  };
  const byOrder = (a, b) => order.get(a.codigo) - order.get(b.codigo);
  const reductions = result.baixar.map(toChange("baixar")).filter((c) => c.site > c.target).sort(byOrder);
  const raises = increases && reserved ? result.subir.map(toChange("subir")).filter((c) => c.target > c.site).sort(byOrder) : [];

  const planned = reductions.slice(0, maxChanges);
  const deferred = reductions.slice(maxChanges);
  // Aumentos usam a sobra do teto; os que não cabem voltam na próxima volta da fatia.
  const plannedRaises = raises.slice(0, Math.max(0, maxChanges - planned.length));
  // Com teto estourado, o cursor para antes do primeiro adiado; a próxima rodada começa nele.
  const firstDeferred = deferred.length ? order.get(deferred[0].codigo) : slice.length;
  const cursor = firstDeferred > 0 ? slice[firstDeferred - 1] : null;
  return { result, planned, plannedRaises, deferred, deferredRaises: raises.length - plannedRaises.length, cursor, advanced: firstDeferred > 0 };
}

// Confere o produto relido logo antes do PUT. Devolve null se pode gravar, ou o motivo para pular.
export function checkBeforeWrite(change, product, expectedFingerprint) {
  if (getStockIdentityHold(change.sku)) return "bloqueio_identidade";
  if (!product || product.id !== change.productId || product.published !== true) return "produto_mudou";
  if (protectedStockFingerprint(product) !== expectedFingerprint) return "campos_protegidos_mudaram";
  const variant = product.variants?.find((row) => row.id === change.variantId);
  if (!variant || variant.sku !== change.sku || variant.stock_management !== true) return "identidade_mudou";
  if ((variant.inventory_levels || []).length > 1) return "varios_locais";
  if (conflictingGtin(variant.barcode, change.sourceBarcode)) return "gtin_em_conflito";
  const stock = Number(variant.stock);
  if (!Number.isSafeInteger(stock) || stock < 0) return "saldo_online_invalido";
  if (!Number.isSafeInteger(change.target) || change.target < 0) return "alvo_invalido";
  // Aumento só se o site não mudou desde o plano: uma venda nesse meio some se o PUT absoluto passar por cima.
  if (change.kind === "subir") return stock === change.site && stock < change.target ? null : "saldo_online_mudou";
  if (stock <= change.target) return "ja_no_alvo_ou_abaixo";
  return null;
}

// hints: { codes, ids } vindos do webhook do Hiper; só escolhem o que reler, nunca a quantidade.
export async function runStockRobot({ mode, hiper, nuvemshop, createPanel, store, sliceSize = DEFAULTS.sliceSize, maxChanges = DEFAULTS.maxChanges, increases = false, orderHoldDays = DEFAULTS.orderHoldDays, hints = null, sliceAt = null, budgetMs = DEFAULTS.budgetMs, clock = () => Date.now() }) {
  mode = resolveRobotMode(mode);
  sliceSize = positiveInt(sliceSize, DEFAULTS.sliceSize);
  maxChanges = positiveInt(maxChanges, DEFAULTS.maxChanges);
  orderHoldDays = positiveInt(orderHoldDays, DEFAULTS.orderHoldDays);
  const start = clock();
  const startedAt = new Date(start).toISOString();
  increases = increases === true;
  const report = { mode, aumentosLigados: increases, startedAt, finishedAt: null, stopped: null, slice: [], cursorBefore: null, cursorAfter: null, readErrors: [], orders: null, resumo: null, planned: [], deferred: [], increases: [], writes: [], divergente: [], semLeitura: [] };
  if (mode === "off") return { ...report, finishedAt: startedAt, stopped: { code: "desligado", message: "STOCK_ROBOT_MODE=off." } };

  const canContinue = () => {
    if (!report.stopped && clock() - start >= budgetMs) report.stopped = { code: TIME_BUDGET_STOP, message: "Tempo da rodada esgotado; o resto fica para a próxima." };
    return !report.stopped;
  };
  const lockToken = await store.lock();
  if (!lockToken) return { ...report, finishedAt: startedAt, stopped: { code: "rodada_em_andamento", message: "Outra rodada ainda está rodando." } };
  let catalogoDaRodada;
  try {
    report.cursorBefore = await store.getCursor();
    const collectionStartedAt = new Date(clock()).toISOString();
    const [hiperProducts, rawProducts, storeInfo] = await Promise.all([
      Promise.resolve(hiper.listAllProducts({ syncPoint: 0, concurrency: 4 })).then((produtos) => {
        if (store.saveNotaCatalogo) catalogoDaRodada = { produtos, at: clock() };
        return produtos;
      }),
      nuvemshop.listProducts(),
      nuvemshop.request("/store").then(({ body }) => body || {}),
    ]);
    const generatedAt = new Date(clock()).toISOString();
    const plan = buildStockReconciliationPlan({
      nuvemSnapshot: { summary: { generatedAt, storeProducts: rawProducts.length }, rawProducts },
      hiperSnapshot: { summary: { collectionStartedAt, generatedAt, complete: true, products: hiperProducts.length, uniqueIds: new Set(hiperProducts.map((row) => String(row?.id || ""))).size }, products: hiperProducts },
      orderSnapshot: { storeCapabilities: { has_multicd: storeInfo.has_multicd } },
      now: clock(),
    });
    const hiperById = new Map(hiperProducts.map((row) => [String(row.id), row]));
    const linked = [...plan.reductions, ...plan.increasesBlocked, ...plan.unchanged].filter((row) => row.published === true && row.hiperProductId);
    const codes = linked.map((row) => hiperById.get(String(row.hiperProductId))?.codigo).filter((code) => code != null && String(code).trim());
    if (hints) {
      const linkedCodes = new Set(codes.map(String));
      const fromIds = (hints.ids || []).map((id) => hiperById.get(String(id))?.codigo).filter((code) => code != null);
      report.slice = [...new Set([...(hints.codes || []), ...fromIds].map(String))].filter((code) => linkedCodes.has(code)).slice(0, DEFAULTS.maxHintCodes);
    } else {
      report.slice = store.stateless ? clockSlice(codes, sliceAt ?? clock(), sliceSize) : selectSlice(codes, report.cursorBefore, sliceSize);
    }

    const panel = createPanel({ session: await store.getSession() });
    const readings = {};
    try {
      for (const codigo of report.slice) {
        if (!canContinue()) break;
        try {
          readings[codigo] = await panel.readPosicao(codigo);
        } catch (error) {
          if (!(error instanceof HiperPanelReadError)) throw error;
          report.readErrors.push({ codigo, code: error.code });
        }
      }
    } finally {
      await store.setSession(panel.exportSession());
    }

    // Pedidos lidos depois do painel, o mais perto possível das gravações. Falha = rodada sem aumentos.
    let reserved = null;
    if (increases && canContinue()) {
      try {
        const orders = await nuvemshop.listRecentOrders(new Date(clock() - orderHoldDays * 86400000).toISOString());
        reserved = reservedByVariant(orders, clock() - orderHoldDays * 86400000);
        report.orders = { ok: true, pedidos: orders.length, pecas: [...reserved.values()].reduce((a, b) => a + b, 0), dias: orderHoldDays };
      } catch (error) {
        report.orders = { ok: false, erro: error.status ? `HTTP ${error.status}` : "leitura_invalida" };
      }
    }

    const classes = { ...BARCODE_CLASSES, ...((await store.getClasses?.()) || {}) };
    const round = planRound({ plan, hiperById, readings, classes, slice: report.slice, maxChanges, now: clock(), reserved, increases });
    Object.assign(report, {
      resumo: round.result.resumo,
      planned: [...round.planned, ...round.plannedRaises],
      deferred: round.deferred.map(({ sku, site, target }) => ({ sku, site, target })),
      deferredRaises: round.deferredRaises,
      // Com aumentos ligados, o relatório lista só os que ficaram bloqueados.
      increases: reserved ? round.result.subirBloqueado : [...round.result.subir, ...round.result.baixar.filter((row) => row.subirDepois), ...round.result.subirBloqueado],
      divergente: round.result.divergente,
      semLeitura: round.result.semLeitura,
    });

    report.multicd = storeInfo.has_multicd ?? null;
    // Só para com multi-CD declarado: o token do app 37101 pode não trazer o campo, e cada variante já é barrada em "varios_locais".
    if (canContinue() && mode === "apply" && storeInfo.has_multicd === true) {
      report.stopped = { code: "loja_multi_cd", message: "Loja declara has_multicd=true; nada gravado." };
    } else if (!report.stopped) {
      const products = new Map(rawProducts.map((product) => [product.id, product]));
      for (const change of report.planned) {
        if (!canContinue()) break;
        const entry = { kind: change.kind, sku: change.sku, site: change.site, target: change.target, matriz: change.matriz, filial: change.filial, reservado: change.reservado };
        if (mode === "simulate") { report.writes.push({ ...entry, status: "simulado" }); continue; }
        const fingerprint = protectedStockFingerprint(products.get(change.productId));
        const { body: fresh } = await nuvemshop.request(`/products/${change.productId}`);
        const skip = checkBeforeWrite(change, fresh, fingerprint);
        if (!canContinue()) break;
        if (skip) { report.writes.push({ ...entry, status: "pulado", reason: skip }); continue; }
        // shortcut: PUT absoluto; 2+ vendas entre a releitura e o PUT ainda podem subir 1 peça. Trocar por variação relativa se isso aparecer.
        try {
          await nuvemshop.updateVariant(change.productId, change.variantId, { stock: change.target });
        } catch (error) {
          report.writes.push({ ...entry, status: "erro", reason: `HTTP ${error.status ?? "?"}` });
          report.stopped = { code: "erro_gravacao", message: "Gravação falhou; rodada parada para revisão." };
          break;
        }
        report.writes.push({ ...entry, status: "gravado" });
      }
    }
    if (isTimeBudgetStop(report.stopped)) {
      const pending = report.planned.slice(report.writes.length);
      report.deferred.push(...pending.map(({ sku, site, target }) => ({ sku, site, target })));
    }

    // Rodada parada não anda o cursor: a mesma fatia é relida na próxima.
    // Sem estado (fatia pelo relógio) ou rodada por webhook: cursor não se aplica.
    report.cursorAfter = !report.stopped && round.advanced && !store.stateless && !hints ? round.cursor : report.cursorBefore;
    if (report.cursorAfter !== report.cursorBefore) await store.setCursor(report.cursorAfter);
  } catch (error) {
    if (!(error instanceof HiperPanelStop)) throw error;
    report.stopped = { code: error.code, message: error.message };
    // Sessão do painel com problema: descartar para a próxima rodada fazer login limpo.
    await store.setSession(null);
  } finally {
    report.finishedAt = new Date(clock()).toISOString();
    try {
      if (catalogoDaRodada) {
        try {
          await store.saveNotaCatalogo(catalogoDaRodada);
        } catch {
          console.warn("[stock-robot] Não foi possível salvar a cópia do catálogo Hiper para análise de notas.");
        }
      }
      await store.saveReport?.(report);
    } finally {
      await store.unlock(lockToken);
    }
  }
  return report;
}

const motivos = {
  rota_loja: "faturamento pela loja aguarda liberação",
  sem_classe: "código de barras ainda não conferido",
  varios_eans: "mais de um código de barras",
  reservado: "peças reservadas no Hiper",
};

export function formatRobotReport(report) {
  const modo = { off: "desligado", simulate: "simulação (nada gravado)", apply: report.aumentosLigados ? "aplicando reduções e aumentos" : "aplicando só reduções" }[report.mode];
  const lines = [`# Robô de estoque — ${report.startedAt}`, "", `Modo: ${modo}.`];
  if (report.stopped) lines.push(`Parado: ${report.stopped.message} (${report.stopped.code})`);
  if (report.orders) lines.push(report.orders.ok ? `Pedidos online (${report.orders.dias} dias): ${report.orders.pedidos} pedidos, ${report.orders.pecas} peças descontadas.` : `Pedidos online não lidos (${report.orders.erro}): nenhum aumento nesta rodada.`);
  if (report.slice.length) lines.push(`Fatia: ${report.slice.length} códigos (${report.slice[0]} até ${report.slice.at(-1)}). Próxima rodada começa depois de ${report.cursorAfter ?? report.cursorBefore ?? "o início"}.`);
  const verbos = {
    baixar: { simulado: "baixaria", gravado: "baixou", pulado: "pulou", erro: "erro ao baixar" },
    subir: { simulado: "subiria", gravado: "subiu", pulado: "pulou", erro: "erro ao subir" },
  };
  if (report.writes.length) {
    lines.push("", "## Mudanças no site", "");
    for (const w of report.writes) lines.push(`- ${w.sku}: ${verbos[w.kind || "baixar"][w.status]} de ${w.site} para ${w.target} (matriz ${w.matriz} + filial ${w.filial}${w.reservado ? ` − ${w.reservado} em pedidos` : ""})${w.reason ? ` — ${w.reason}` : ""}`);
  }
  if (report.deferred.length) {
    const changes = isTimeBudgetStop(report.stopped) ? "mudanças ficaram para a próxima rodada." : "reduções ficaram para a próxima rodada (teto por rodada).";
    lines.push("", `${report.deferred.length} ${changes}`);
  }
  if (report.deferredRaises) lines.push("", `${report.deferredRaises} aumentos ficaram para a próxima volta (teto por rodada).`);
  if (report.increases.length) {
    lines.push("", report.orders?.ok ? "## Aumentos bloqueados" : "## Aumentos (só relatório, nada gravado)", "");
    for (const row of report.increases) lines.push(`- ${row.sku}: site ${row.site}, lojas ${row.fisico}${row.reason ? ` — bloqueado: ${motivos[row.reason] || row.reason}` : row.subirDepois ? ` — repor filial (${row.filial})` : ""}`);
  }
  if (report.divergente.length) lines.push("", `Matriz diferente entre API e painel: ${report.divergente.map((row) => row.sku).join(", ")}.`);
  if (report.semLeitura.length) lines.push("", `Sem leitura no painel: ${report.semLeitura.length} produtos.`);
  if (report.readErrors.length) lines.push("", `Leituras com erro: ${report.readErrors.map((row) => `${row.codigo} (${row.code})`).join(", ")}.`);
  return lines.join("\n") + "\n";
}

// Mesma rodada para a rota manual, a função agendada e o webhook.
export async function runStockRobotFromEnv({ store, hints = null, sliceAt = null } = {}) {
  const mode = resolveRobotMode(process.env.STOCK_ROBOT_MODE);
  if (mode === "off") return runStockRobot({ mode, store });
  const budgetMs = Number(process.env.STOCK_ROBOT_BUDGET_MS);
  return runStockRobot({
    mode,
    store,
    hints,
    sliceAt,
    hiper: createHiperClientFromEnv(),
    nuvemshop: createNuvemshopClientFromEnv(),
    createPanel: (options) => createHiperPanelFromEnv(options),
    sliceSize: process.env.STOCK_ROBOT_SLICE_SIZE || undefined,
    maxChanges: process.env.STOCK_ROBOT_MAX_CHANGES || undefined,
    increases: process.env.STOCK_ROBOT_INCREASES === "on",
    orderHoldDays: process.env.STOCK_ROBOT_ORDER_HOLD_DAYS || undefined,
    budgetMs: Number.isSafeInteger(budgetMs) && budgetMs > 0 ? budgetMs : undefined,
  });
}

// Uma linha para o log da Vercel: só contagens e SKUs, nenhum segredo.
export function compactReport(report) {
  const count = (status) => report.writes.filter((w) => w.status === status).length;
  const bloqueios = Object.create(null);
  for (const { reason } of report.increases) {
    if (reason) bloqueios[reason] = (bloqueios[reason] ?? 0) + 1;
  }
  return JSON.stringify({
    robo: "stock-robot", mode: report.mode, stopped: report.stopped?.code ?? null,
    fatia: report.slice.length ? `${report.slice.length} (${report.slice[0]}..${report.slice.at(-1)})` : 0,
    simulado: count("simulado"), gravado: count("gravado"), pulado: count("pulado"), erro: count("erro"),
    adiado: report.deferred.length, aumentos: report.increases.length, bloqueios, divergente: report.divergente.length,
    semLeitura: report.semLeitura.length, errosLeitura: report.readErrors.length,
    pedidos: report.orders ? (report.orders.ok ? `${report.orders.pedidos}/${report.orders.pecas}pc` : report.orders.erro) : null,
    multicd: report.multicd ?? null,
    baixar: report.writes.filter((w) => w.kind !== "subir").map((w) => `${w.sku}:${w.site}>${w.target}`).slice(0, 20),
    subir: report.writes.filter((w) => w.kind === "subir").map((w) => `${w.sku}:${w.site}>${w.target}`).slice(0, 20),
  });
}

const KEY = "facilita:stock-robot";
const UNLOCK_SCRIPT = "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0";
const parse = (value) => { try { return value ? JSON.parse(value) : null; } catch { return null; } };

// Estado no Redis/Upstash que o projeto já usa (idempotency.mjs).
export function createRedisRobotStore({ command = redisCommand, lockSeconds = 600 } = {}) {
  return {
    async lock() {
      const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return (await command(["SET", `${KEY}:lock`, token, "NX", "EX", lockSeconds])) === "OK" ? token : null;
    },
    unlock: (token) => command(["EVAL", UNLOCK_SCRIPT, 1, `${KEY}:lock`, token]),
    getCursor: async () => (await command(["GET", `${KEY}:cursor`])) ?? null,
    setCursor: (cursor) => command(cursor == null ? ["DEL", `${KEY}:cursor`] : ["SET", `${KEY}:cursor`, String(cursor)]),
    getSession: async () => parse(await command(["GET", `${KEY}:panel-session`])),
    // Cookie de sessão do painel: só servidor, expira em 8 h.
    setSession: (session) => command(session ? ["SET", `${KEY}:panel-session`, JSON.stringify(session), "EX", 8 * 3600] : ["DEL", `${KEY}:panel-session`]),
    getClasses: async () => parse(await command(["GET", `${KEY}:classes`])) || {},
    saveReport: (report) => command(["SET", `${KEY}:last-report`, JSON.stringify(report), "EX", 7 * 86400]),
    async saveNotaCatalogo({ at, produtos }) {
      const snapshot = { at, produtos: normalizarCatalogo(produtos) };
      const gravado = await command(["SET", CHAVE_CATALOGO_HIPER, JSON.stringify(snapshot)]);
      if (gravado !== "OK") throw new Error("Redis não confirmou a gravação do catálogo Hiper.");
    },
    getReport: async () => parse(await command(["GET", `${KEY}:last-report`])),
  };
}

// Sem Redis/Upstash: nada persiste. Sessão do painel fica só na memória da instância quente.
export function createStatelessRobotStore() {
  let session = null;
  return {
    stateless: true,
    lock: async () => "sem-trava",
    unlock: async () => {},
    getCursor: async () => null,
    setCursor: async () => {},
    getSession: async () => session,
    setSession: async (value) => { session = value; },
    getClasses: async () => ({}),
    saveReport: async () => {},
    getReport: async () => null,
  };
}

export const createRobotStoreFromEnv = () => (hasIdempotencyStore() ? createRedisRobotStore() : createStatelessRobotStore());

export function createMemoryRobotStore(initial = {}) {
  const state = { cursor: null, session: null, classes: {}, report: null, locked: false, ...initial };
  return {
    state,
    lock: async () => (state.locked ? null : ((state.locked = true), "t")),
    unlock: async () => { state.locked = false; },
    getCursor: async () => state.cursor,
    setCursor: async (cursor) => { state.cursor = cursor; },
    getSession: async () => state.session,
    setSession: async (session) => { state.session = session; },
    getClasses: async () => state.classes,
    saveReport: async (report) => { state.report = report; },
    getReport: async () => state.report,
  };
}
