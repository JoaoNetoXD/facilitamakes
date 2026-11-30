// Aumento de saldo online para MATRIZ + FILIAL (decisão do João em 17/11/2026).
// A API do Hiper só devolve a MATRIZ; a FILIAL vem da leitura do painel (somente consulta).
import { assertFreshStockEvidence, protectedStockFingerprint, stockPlanFingerprint } from "./stock-reconciliation.mjs";
import { conflictingGtin } from "./gtin.mjs";
import { getStockIdentityHold } from "./stock-identity-holds.mjs";

export const PANEL_READING_MAX_AGE_MS = 30 * 60 * 1000;
const int = (value) => (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) && Number.isSafeInteger(Number(value)) && Number(value) >= 0;
const locais = (reading) => Object.fromEntries((reading?.locais || []).map((row) => row.split("=")).map(([k, v]) => [k, v.replace(/\./g, "").replace(",", ".")]));

// basePlan: plano-estoque.json fresco (schema 2). panel: { hiperProductId: { locais: ["MATRIZ=n","FILIAL=n"], em } }.
// classes: { codigoHiper: classe } de hiper-barras-por-codigo.json. Só "um_ean" e "sem_ean_comercial" passam.
export function buildStockIncreasePlan({ basePlan, rawProducts, hiperProducts, panel, classes, now = Date.now() }) {
  if (basePlan?.schemaVersion !== 2 || stockPlanFingerprint(basePlan) !== basePlan.fingerprint) throw new Error("Plano base inválido ou alterado.");
  for (const t of [basePlan.generatedAt, basePlan.snapshotTimes?.nuvemshop, basePlan.snapshotTimes?.hiper]) assertFreshStockEvidence(t, now);
  if (basePlan.inventoryCapability?.hasMulticd !== false) throw new Error("Loja não confirmou has_multicd=false.");
  const products = new Map(rawProducts.map((p) => [p.id, p]));
  const sources = new Map(hiperProducts.map((row) => [String(row.id), row]));
  const increases = [], skipped = [];
  for (const row of [...basePlan.increasesBlocked, ...basePlan.unchanged, ...basePlan.reductions]) {
    const skip = (reason, extra = {}) => skipped.push({ sku: row.sku, reason, ...extra });
    if (!row.published || !row.hiperProductId) { skip("sem_vinculo_publicado"); continue; }
    if (!/^HIPER-CAIXA-/.test(row.sku)) { skip("rota_loja_aguarda_decisao"); continue; }
    if (getStockIdentityHold(row.sku)) { skip("bloqueio_identidade"); continue; }
    const source = sources.get(String(row.hiperProductId));
    if (!source || Number(row.hiperReserved) !== 0) { skip("origem_ausente_ou_reservada"); continue; }
    const classe = classes[String(source.codigo)];
    if (!["um_ean", "sem_ean_comercial"].includes(classe)) { skip(classe ? "varios_eans_cor_indefinida" : "sem_leitura_de_barras"); continue; }
    const reading = panel[row.hiperProductId];
    if (!reading || reading.erro) { skip("sem_leitura_painel"); continue; }
    const loc = locais(reading);
    if (!int(loc.MATRIZ) || !int(loc.FILIAL)) { skip("leitura_painel_invalida", { locais: reading.locais }); continue; }
    try { assertFreshStockEvidence(reading.em, now, PANEL_READING_MAX_AGE_MS); } catch { skip("leitura_painel_vencida"); continue; }
    if (Number(loc.MATRIZ) !== row.hiperStock) { skip("matriz_painel_diferente_da_api", { painel: Number(loc.MATRIZ), api: row.hiperStock }); continue; }
    const target = row.hiperStock + Number(loc.FILIAL);
    if (!(target > Number(row.currentStock))) { skip("sem_aumento", { currentStock: row.currentStock, target }); continue; }
    const product = products.get(row.productId);
    if (!product) { skip("produto_fora_do_snapshot"); continue; }
    increases.push({
      productId: row.productId, variantId: row.variantId, sku: row.sku, name: row.name, classe,
      currentStock: Number(row.currentStock), hiperProductId: row.hiperProductId, matriz: row.hiperStock, filial: Number(loc.FILIAL),
      panelReadAt: reading.em, targetStock: target, increase: target - Number(row.currentStock),
      sourceBarcode: String(source.codigoDeBarras || ""),
      expectedProtectedFingerprint: protectedStockFingerprint(product),
      endpoint: `/products/${row.productId}/variants/stock`, proposedPayload: { action: "variation", value: target - Number(row.currentStock), id: row.variantId },
    });
  }
  const plan = {
    schemaVersion: 1, kind: "stock_increase_matriz_filial", generatedAt: new Date(now).toISOString(), basePlanFingerprint: basePlan.fingerprint,
    snapshotTimes: basePlan.snapshotTimes, panelMaxAgeMs: PANEL_READING_MAX_AGE_MS,
    increases: increases.sort((a, b) => a.sku.localeCompare(b.sku)), skipped,
    summary: { increases: increases.length, units: increases.reduce((s, r) => s + r.increase, 0), skipped: skipped.length },
    limitations: ["Sem sincronização contínua: venda física na MATRIZ ou FILIAL não baixa o online.", "FILIAL lida no painel; o aplicador só confere a MATRIZ pela API antes de gravar.", "Leitura de pedidos com 403: a ausência de venda online vem da declaração do João em 17/11."],
  };
  plan.fingerprint = stockPlanFingerprint(plan);
  return plan;
}

export function validateIncreaseBeforeWrite(change, product, sourceStock, { hasMulticd, sourceCheckedAt, now = Date.now() } = {}) {
  if (getStockIdentityHold(change.sku)) throw new Error("Vínculo de estoque em revisão física.");
  if (hasMulticd !== false) throw new Error("Modo de estoque simples não confirmado.");
  assertFreshStockEvidence(sourceCheckedAt, now, 60000);
  assertFreshStockEvidence(change.panelReadAt, now, PANEL_READING_MAX_AGE_MS);
  if (product.id !== change.productId || product.published !== true || protectedStockFingerprint(product) !== change.expectedProtectedFingerprint) throw new Error("Produto ou campos protegidos mudaram; replanejar.");
  const variant = product.variants?.find((row) => row.id === change.variantId);
  if (!variant || variant.sku !== change.sku || variant.stock_management !== true || !int(variant.stock)) throw new Error("Identidade ou controle de saldo mudou.");
  if ((variant.inventory_levels || []).length > 1) throw new Error("Variante com múltiplos locais.");
  if (conflictingGtin(variant.barcode, change.sourceBarcode)) throw new Error("GTIN em conflito.");
  if (sourceStock?.produtoId !== change.hiperProductId || sourceStock.errors?.length || !int(sourceStock.quantidadeEmEstoque) || Number(sourceStock.quantidadeEmEstoqueReservado) !== 0) throw new Error("Saldo MATRIZ não confirmado ou com reserva.");
  if (Number(sourceStock.quantidadeEmEstoque) !== change.matriz) throw new Error("MATRIZ mudou desde o plano; replanejar.");
  if (change.targetStock !== change.matriz + change.filial || change.targetStock <= change.currentStock) throw new Error("Plano não é um aumento estrito.");
  // Saldo online mudou (venda ou outra gravação): não sobrepor; replanejar.
  if (Number(variant.stock) !== change.currentStock) return { skip: true, reason: "saldo_online_mudou_desde_o_plano", currentStock: Number(variant.stock), targetStock: change.targetStock };
  return { skip: false, currentStock: change.currentStock, targetStock: change.targetStock, endpoint: change.endpoint, payload: { action: "variation", value: change.targetStock - change.currentStock, id: change.variantId } };
}

export function verifyIncreaseAfterWrite(change, before, after) {
  if (protectedStockFingerprint(before) !== protectedStockFingerprint(after)) throw new Error("Campos protegidos alterados durante o aumento.");
  const variant = after.variants?.find((row) => row.id === change.variantId);
  if (!variant || Number(variant.stock) !== change.targetStock) throw new Error("Saldo após aplicação diferente do alvo.");
  return { verified: true, stock: Number(variant.stock), targetStock: change.targetStock };
}
