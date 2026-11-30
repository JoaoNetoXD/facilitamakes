import test from "node:test";
import assert from "node:assert/strict";
import { planMatrizFilial } from "../lib/integrations/matriz-filial.mjs";
import { buildStockIncreasePlan } from "../lib/integrations/stock-increase.mjs";
import { stockPlanFingerprint } from "../lib/integrations/stock-reconciliation.mjs";

const now = Date.parse("2026-11-29T22:15:00Z");
const at = "2026-11-29T22:10:00Z";
const row = (codigo, site, matriz, extra = {}) => ({
  productId: codigo, variantId: codigo * 10, sku: `HIPER-CAIXA-${codigo}`, name: "Produto",
  published: true, currentStock: site, hiperProductId: `g${codigo}`, hiperStock: matriz, hiperReserved: 0, ...extra,
});
const plan = (groups) => ({ reductions: [], increasesBlocked: [], unchanged: [], ...groups });
const leitura = (codigo, m, f, extra = {}) => ({ id: `g${codigo}`, m, f, at, ...extra });

test("classifica excesso nas duas rotas e repõe a filial só quando o aumento é permitido", () => {
  const rows = [row(1, 5, 0), row(2, 12, 0), row(3, 10, 2, { sku: "HIPER-LOJA-3" }), row(4, 7, 2)];
  const posicao = { 1: leitura(1, 0, 0), 2: leitura(2, 0, 5), 3: leitura(3, 2, 3), 4: leitura(4, 2, 3) };
  const classes = { 1: "um_ean", 2: "sem_ean_comercial", 3: "um_ean", 4: "varios_eans_revisar_tons" };
  const result = planMatrizFilial({ plan: plan({ reductions: rows }), posicao, classes, now });

  assert.deepEqual(result.baixar, [
    { sku: rows[0].sku, nome: "Produto", site: 5, matriz: 0, filial: 0, fisico: 0 },
    { sku: rows[1].sku, nome: "Produto", site: 12, matriz: 0, filial: 5, fisico: 5, subirDepois: true },
    { sku: rows[2].sku, nome: "Produto", site: 10, matriz: 2, filial: 3, fisico: 5, reason: "rota_loja" },
    { sku: rows[3].sku, nome: "Produto", site: 7, matriz: 2, filial: 3, fisico: 5, reason: "varios_eans" },
  ]);
  assert.deepEqual(result.panel, { g2: { locais: ["MATRIZ=0", "FILIAL=5"], em: at } });
  assert.deepEqual(result.resumo.baixar, { produtos: 4, pecas: 19, zerados: 1, zeradosNaReducao: 2, pecasNaReducao: 30 });
  assert.deepEqual(result.resumo.subirDepois, { produtos: 1, pecas: 5 });
});

test("planeja aumentos e informa os motivos dos bloqueios", () => {
  const rows = [
    row(1, 1, 2), row(2, 1, 2, { sku: "HIPER-LOJA-2" }), row(3, 1, 2),
    row(4, 1, 2, { hiperReserved: 1 }), row(5, 1, 2), row(6, 1, 2),
  ];
  const posicao = Object.fromEntries(rows.map(({ productId: id }) => [id, leitura(id, 2, id === 6 ? 0 : 3)]));
  posicao[10] = posicao[1];
  delete posicao[1];
  const classes = { 10: "um_ean", 2: "um_ean", 4: "um_ean", 5: "varios_eans_revisar_tons", 6: "um_ean" };
  const result = planMatrizFilial({ plan: plan({ increasesBlocked: rows }), posicao, classes, now });

  assert.deepEqual(result.subir, [
    { sku: rows[0].sku, nome: "Produto", site: 1, matriz: 2, filial: 3, fisico: 5 },
    { sku: rows[5].sku, nome: "Produto", site: 1, matriz: 2, filial: 0, fisico: 2 },
  ]);
  assert.deepEqual(result.subirBloqueado.map(({ sku, reason }) => [sku, reason]), [
    [rows[1].sku, "rota_loja"], [rows[2].sku, "sem_classe"], [rows[3].sku, "reservado"],
    [rows[4].sku, "varios_eans"],
  ]);
  assert.deepEqual(result.resumo.subir, { produtos: 2, pecas: 5 });
  assert.deepEqual(result.resumo.subirBloqueado, { produtos: 4, pecas: 16 });
  assert.deepEqual(Object.keys(result.panel), ["g1", "g6"]);
});

test("apenas conta os saldos iguais ao físico e os saldos entre matriz e físico inelegíveis a aumento", () => {
  const rows = [row(1, 5, 2), row(2, 4, 2), row(3, 2, 2)];
  const posicao = { 1: leitura(1, 2, 3), 2: leitura(2, 2, 3), 3: leitura(3, 2, 3) };
  const result = planMatrizFilial({ plan: plan({ unchanged: rows }), posicao, classes: { 1: "um_ean", 3: "um_ean" }, now });

  assert.equal(result.ok, 2);
  assert.deepEqual(result.resumo.ok, { produtos: 2, pecas: 9 });
  assert.deepEqual(result.subir.map(({ sku }) => sku), [rows[2].sku]);
  assert.deepEqual(result.subirBloqueado, []);
});

test("separa divergência de MATRIZ e exige GUID correspondente, mesmo quando o código coincide", () => {
  const rows = [row(1, 8, 2), row(2, 9, 2), row(3, 8, 2, { published: false }), row(4, 8, 2, { hiperProductId: null })];
  const posicao = { 1: leitura(1, 3, 3), 2: leitura(9, -1, 0, { at: "inválida" }), 3: leitura(3, -1, 0) };
  const result = planMatrizFilial({ plan: plan({ reductions: rows }), posicao, classes: {}, now });

  assert.deepEqual(result.divergente, [{ sku: rows[0].sku, nome: "Produto", site: 8, matriz: 3, filial: 3, fisico: 6, matrizApi: 2 }]);
  assert.deepEqual(result.semLeitura, [{ sku: rows[1].sku, nome: "Produto", site: 9, matriz: 2, filial: null, fisico: null }]);
  assert.deepEqual(result.resumo.divergente, { produtos: 1, pecas: 1 });
  assert.deepEqual(result.resumo.semLeitura, { produtos: 1, pecas: null });
  assert.deepEqual(result.baixar, []);
  assert.deepEqual(result.subir, []);
  assert.deepEqual(result.panel, {});
});

test("recusa leituras usadas com mais de 30 minutos ou data inválida", () => {
  const input = { plan: plan({ reductions: [row(1, 8, 2)] }), classes: {}, now };
  const limite = now - 30 * 60 * 1000;
  for (const invalid of [new Date(limite - 1).toISOString(), "inválida"]) {
    const posicao = { 1: leitura(1, 2, 3, { at: invalid }) };
    assert.throws(() => planMatrizFilial({ ...input, posicao }), /Leitura vencida ou com data inválida/);
  }
  const posicao = { 1: leitura(1, 2, 3, { at: new Date(limite).toISOString() }) };
  assert.equal(planMatrizFilial({ ...input, posicao }).baixar.length, 1);
});

test("recusa quantidades inválidas ou leituras duplicadas do produto", () => {
  const input = { plan: plan({ reductions: [row(1, 8, 2)] }), classes: {}, now };
  for (const [m, f] of [[-1, 0], [2, -1], [2, 0.5], ["2", 0]]) {
    const posicao = { 1: leitura(1, m, f) };
    assert.throws(() => planMatrizFilial({ ...input, posicao }), /Saldo físico inválido/);
  }
  const posicao = { 1: leitura(1, 2, 3), 2: leitura(1, 2, 3) };
  assert.throws(() => planMatrizFilial({ ...input, posicao }), /Mais de uma leitura/);
});

test("o leitor do plano de aumento aceita o arquivo de saldos gerado", () => {
  const item = row(1, 1, 2);
  const basePlan = {
    ...plan({ increasesBlocked: [item] }), schemaVersion: 2, generatedAt: at,
    snapshotTimes: { nuvemshop: at, hiper: at }, inventoryCapability: { hasMulticd: false },
  };
  basePlan.fingerprint = stockPlanFingerprint(basePlan);
  const classes = { 1: "um_ean" };
  const { panel } = planMatrizFilial({ plan: basePlan, posicao: { 1: leitura(1, 2, 3) }, classes, now });
  assert.deepEqual(panel, { g1: { locais: ["MATRIZ=2", "FILIAL=3"], em: at } });

  const { increases, skipped } = buildStockIncreasePlan({
    basePlan, panel, classes, now,
    rawProducts: [{ id: item.productId }],
    hiperProducts: [{ id: item.hiperProductId, codigo: 1 }],
  });
  assert.deepEqual(skipped, []);
  assert.deepEqual(increases.map(({ sku, matriz, filial, targetStock }) => [sku, matriz, filial, targetStock]), [
    [item.sku, 2, 3, 5],
  ]);
});

test("recusa saldo do site inválido e SKU com quebra de linha", () => {
  for (const currentStock of [null, "unknown", "", -1, 1.5]) {
    assert.throws(() => planMatrizFilial({ plan: plan({ increasesBlocked: [row(1, 0, 0, { currentStock })] }), posicao: { 1: leitura(1, 0, 3) }, classes: { 1: "um_ean" }, now }), /Saldo do site inválido/);
  }
  assert.throws(() => planMatrizFilial({ plan: plan({ reductions: [row(1, 8, 0, { sku: "HIPER-CAIXA-1\nHIPER-CAIXA-2" })] }), posicao: { 1: leitura(1, 0, 3) }, classes: { 1: "um_ean" }, now }), /SKU inválido/);
});

test("informa a reposição da filial bloqueada depois da redução", () => {
  const result = planMatrizFilial({ plan: plan({ reductions: [row(1, 8, 0, { sku: "HIPER-LOJA-1" })] }), posicao: { 1: leitura(1, 0, 3) }, classes: { 1: "um_ean" }, now });
  assert.equal(result.baixar[0].reason, "rota_loja");
  assert.equal(result.baixar[0].subirDepois, undefined);
  assert.deepEqual(result.resumo.reposicaoBloqueada, { produtos: 1, pecas: 3 });
});
