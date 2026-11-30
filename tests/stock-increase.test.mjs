import test from "node:test";
import assert from "node:assert/strict";
import { stockPlanFingerprint, protectedStockFingerprint } from "../lib/integrations/stock-reconciliation.mjs";
import { buildStockIncreasePlan, validateIncreaseBeforeWrite, verifyIncreaseAfterWrite } from "../lib/integrations/stock-increase.mjs";

const now = Date.parse("2026-11-17T13:00:00Z");
const at = new Date(now - 60000).toISOString();
const product = (id, sku, stock, barcode = "7890000000011") => ({ id, published: true, name: { pt: "x" }, variants: [{ id: id * 10, sku, stock, stock_management: true, barcode, inventory_levels: [{ stock }] }] });
const row = (id, sku, currentStock, hiperStock, extra = {}) => ({ productId: id, variantId: id * 10, sku, name: "x", published: true, currentStock, barcode: "7890000000011", hiperProductId: `g${id}`, hiperStock, hiperReserved: 0, ...extra });
function base(rows) {
  const plan = { schemaVersion: 2, generatedAt: at, snapshotTimes: { nuvemshop: at, hiper: at }, inventoryCapability: { hasMulticd: false }, reductions: [], increasesBlocked: rows, unchanged: [] };
  plan.fingerprint = stockPlanFingerprint(plan);
  return plan;
}
const sources = (rows) => rows.map((r, i) => ({ id: r.hiperProductId, codigo: 100 + i, codigoDeBarras: "7890000000011" }));

test("alvo é MATRIZ da API + FILIAL do painel e exclui casos duvidosos", () => {
  const rows = [row(1, "HIPER-CAIXA-100", 2, 5), row(2, "HIPER-CAIXA-101", 2, 5), row(3, "HIPER-LOJA-102", 0, 3), row(4, "HIPER-CAIXA-103", 9, 5), row(5, "HIPER-CAIXA-104", 1, 1)];
  const panel = { g1: { locais: ["MATRIZ=5", "FILIAL=3"], em: at }, g2: { locais: ["MATRIZ=5", "FILIAL=3"], em: at }, g3: { locais: ["MATRIZ=3", "FILIAL=1"], em: at }, g4: { locais: ["MATRIZ=5", "FILIAL=4"], em: at }, g5: { locais: ["MATRIZ=2", "FILIAL=4"], em: at } };
  const classes = { 100: "um_ean", 101: "varios_eans_revisar_tons", 102: "um_ean", 103: "um_ean", 104: "um_ean" };
  const plan = buildStockIncreasePlan({ basePlan: base(rows), rawProducts: rows.map((r) => product(r.productId, r.sku, r.currentStock)), hiperProducts: sources(rows), panel, classes, now });
  assert.deepEqual(plan.increases.map((r) => [r.sku, r.targetStock, r.increase]), [["HIPER-CAIXA-100", 8, 6]]);
  const reasons = Object.fromEntries(plan.skipped.map((s) => [s.sku, s.reason]));
  assert.equal(reasons["HIPER-CAIXA-101"], "varios_eans_cor_indefinida");
  assert.equal(reasons["HIPER-LOJA-102"], "rota_loja_aguarda_decisao");
  assert.equal(reasons["HIPER-CAIXA-103"], "sem_aumento");
  assert.equal(reasons["HIPER-CAIXA-104"], "matriz_painel_diferente_da_api");
  assert.equal(plan.fingerprint, stockPlanFingerprint(plan));
});

test("leitura do painel vencida não gera aumento", () => {
  const rows = [row(1, "HIPER-CAIXA-100", 2, 5)];
  const old = new Date(now - 31 * 60000).toISOString();
  const plan = buildStockIncreasePlan({ basePlan: base(rows), rawProducts: [product(1, "HIPER-CAIXA-100", 2)], hiperProducts: sources(rows), panel: { g1: { locais: ["MATRIZ=5", "FILIAL=3"], em: old } }, classes: { 100: "um_ean" }, now });
  assert.equal(plan.increases.length, 0);
  assert.equal(plan.skipped[0].reason, "leitura_painel_vencida");
});

test("validação antes de gravar exige MATRIZ igual, sem reserva e saldo online inalterado", () => {
  const p = product(1, "HIPER-CAIXA-100", 2);
  const change = { productId: 1, variantId: 10, sku: "HIPER-CAIXA-100", currentStock: 2, matriz: 5, filial: 3, targetStock: 8, panelReadAt: at, hiperProductId: "g1", sourceBarcode: "7890000000011", expectedProtectedFingerprint: protectedStockFingerprint(p), endpoint: "/products/1/variants/stock" };
  const ok = { produtoId: "g1", quantidadeEmEstoque: 5, quantidadeEmEstoqueReservado: 0 };
  const opts = { hasMulticd: false, sourceCheckedAt: new Date(now - 1000).toISOString(), now };
  assert.deepEqual(validateIncreaseBeforeWrite(change, p, ok, opts).payload, { action: "variation", value: 6, id: 10 });
  assert.throws(() => validateIncreaseBeforeWrite(change, p, { ...ok, quantidadeEmEstoque: 4 }, opts), /MATRIZ mudou/);
  assert.throws(() => validateIncreaseBeforeWrite(change, p, { ...ok, quantidadeEmEstoqueReservado: 1 }, opts), /reserva/);
  assert.throws(() => validateIncreaseBeforeWrite(change, p, ok, { ...opts, hasMulticd: null }), /simples/);
  const sold = product(1, "HIPER-CAIXA-100", 1);
  assert.equal(validateIncreaseBeforeWrite({ ...change, expectedProtectedFingerprint: protectedStockFingerprint(sold) }, sold, ok, opts).skip, true);
  const renamed = { ...p, name: { pt: "y" } };
  assert.throws(() => validateIncreaseBeforeWrite(change, renamed, ok, opts), /protegidos/);
});

test("verificação depois de gravar confere alvo e campos protegidos", () => {
  const before = product(1, "HIPER-CAIXA-100", 2);
  const change = { variantId: 10, targetStock: 8 };
  assert.equal(verifyIncreaseAfterWrite(change, before, product(1, "HIPER-CAIXA-100", 8)).verified, true);
  assert.throws(() => verifyIncreaseAfterWrite(change, before, product(1, "HIPER-CAIXA-100", 7)), /alvo/);
  assert.throws(() => verifyIncreaseAfterWrite(change, before, { ...product(1, "HIPER-CAIXA-100", 8), published: false }), /protegidos/);
});
