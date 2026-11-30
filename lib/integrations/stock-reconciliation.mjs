import { createHash } from "node:crypto";
import { getHiperSku } from "./catalog-rules.mjs";
import { resolveStockSource } from "./catalog-readiness.mjs";
import { conflictingGtin } from "./gtin.mjs";
import { getStockIdentityHold } from "./stock-identity-holds.mjs";

export const STOCK_SOURCE_MAX_AGE_MS = 15 * 60 * 1000;
const qty = (value) => (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
  Number.isSafeInteger(Number(value)) && Number(value) >= 0;
const name = (value) => value?.pt || value || "";
const canonical = (value) => Array.isArray(value) ? value.map(canonical) : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])])) : value;
const hash = (value) => createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
export function stockPlanFingerprint(plan) {
  const copy = structuredClone(plan); delete copy.fingerprint; return hash(copy);
}
export function assertFreshStockEvidence(timestamp, now = Date.now(), maxAge = STOCK_SOURCE_MAX_AGE_MS) {
  const age = now - Date.parse(timestamp);
  if (!Number.isFinite(age) || age < -30000 || age > maxAge) throw new Error("Fonte de estoque vencida ou com data inválida; refaça a coleta antes de aplicar.");
}
export function protectedStockFingerprint(product) {
  const copy = structuredClone(product);
  delete copy.updated_at;
  delete copy.has_stock;
  // The single-product response adds invalid_at:null; listProducts omits it.
  // A real invalidation date remains protected and blocks a stale plan.
  if (copy.invalid_at === null) delete copy.invalid_at;
  for (const variant of copy.variants || []) {
    delete variant.stock;
    delete variant.updated_at;
    for (const level of variant.inventory_levels || []) { delete level.stock; delete level.updated_at; }
  }
  return hash(copy);
}

export function buildStockReconciliationPlan({ nuvemSnapshot, hiperSnapshot, orderSnapshot, now = Date.now() }) {
  assertFreshStockEvidence(nuvemSnapshot?.summary?.generatedAt, now);
  const hiperSummary = hiperSnapshot?.summary;
  assertFreshStockEvidence(hiperSummary?.generatedAt, now);
  assertFreshStockEvidence(hiperSummary?.collectionStartedAt, now);
  const products = nuvemSnapshot?.rawProducts;
  const sources = hiperSnapshot?.products;
  if (!Array.isArray(products) || products.length !== nuvemSnapshot.summary.storeProducts || !Array.isArray(sources) || sources.length !== hiperSnapshot.summary.products) throw new Error("Snapshots completos de produto são obrigatórios.");
  if (hiperSummary.complete !== true || hiperSummary.uniqueIds !== sources.length ||
      Date.parse(hiperSummary.collectionStartedAt) > Date.parse(hiperSummary.generatedAt) ||
      sources.some((row) => !row?.id) || new Set(sources.map((row) => String(row.id))).size !== sources.length) {
    throw new Error("Fonte Hiper incompleta ou com IDs inválidos. Refaça a coleta integral antes da conciliação.");
  }
  const groups = new Map();
  for (const row of sources) { const sku = getHiperSku(row); if (!groups.has(sku)) groups.set(sku, []); groups.get(sku).push(row); }
  const skuCounts = new Map();
  for (const p of products) for (const v of p.variants || []) skuCounts.set(v.sku, (skuCounts.get(v.sku) || 0) + 1);
  const reductions = [], increasesBlocked = [], specialCases = [], identityReview = [], unchanged = [], hidden = [];
  for (const product of products) for (const variant of product.variants || []) {
    if (!/^HIPER-(CAIXA|LOJA)-/.test(String(variant.sku || ""))) continue;
    const base = { productId: product.id, variantId: variant.id, sku: variant.sku, name: name(product.name), published: Boolean(product.published), currentStock: variant.stock, barcode: variant.barcode || "" };
    if (!product.published) { hidden.push({ ...base, reason: "rascunho_preservado" }); continue; }
    if (skuCounts.get(variant.sku) !== 1 || variant.stock_management !== true || !qty(variant.stock)) { identityReview.push({ ...base, reason: "sku_duplicado_ou_controle_saldo_invalido" }); continue; }
    const rows = groups.get(variant.sku) || [];
    const resolved = resolveStockSource(variant, rows);
    if (["inactive", "missing"].includes(resolved.status)) {
      specialCases.push({ ...base, reason: resolved.reason, sourceIds: rows.map((row) => row.id), autoAction: null, criterion: resolved.status === "missing" ? "Ausência na API não prova falta física. Conferir seleção/vínculo no Hiper antes de bloquear ou zerar." : "Produto inativo no Hiper. Decidir indisponibilidade comercial sem inventar saldo físico; não misturar com conciliação quantitativa." }); continue;
    }
    if (resolved.status !== "matched") { identityReview.push({ ...base, reason: resolved.reason, sourceIds: rows.map((row) => row.id) }); continue; }
    const source = resolved.source;
    const reserved = source.quantidadeEmEstoqueReservado;
    if (!qty(source.quantidadeEmEstoque) || !qty(reserved) || Number(reserved) !== 0) { identityReview.push({ ...base, reason: "quantidade_fracionaria_invalida_ou_reserva_hiper_exige_regra", hiperStock: source.quantidadeEmEstoque, hiperReserved: reserved }); continue; }
    const target = Number(source.quantidadeEmEstoque);
    const linked = { ...base, hiperProductId: source.id, hiperStock: target, hiperReserved: Number(reserved), sourceMatchReason: resolved.reason };
    if (Number(variant.stock) > target) reductions.push({
      ...linked, kind: target === 0 ? "confirmed_active_source_zero" : "conservative_reduction",
      targetCeiling: target, initialReduction: target - Number(variant.stock),
      sourceBarcode: String(source.codigoDeBarras || ""), expectedProtectedFingerprint: protectedStockFingerprint(product),
      allowedBusinessFields: ["stock"],
      endpoint: `/products/${product.id}/variants/stock`, method: "POST",
      proposedPayload: { action: "variation", value: target - Number(variant.stock), id: variant.id },
      preconditions: ["Fonte Hiper e plano com até 15 minutos", "Reler produto e saldo unitário Hiper imediatamente antes", "Mesmo SKU/EAN e campos protegidos", "Reserva Hiper zero; apenas redução", "Loja declara has_multicd=false e variante sem múltiplos locais", "POST sem retentativa; timeout fica incerto"],
    });
    else if (Number(variant.stock) < target) increasesBlocked.push({ ...linked, requiredIncrease: target - Number(variant.stock), autoAction: null, reason: "aumento_depende_conciliacao_pedidos_reservas_exportacao" });
    else unchanged.push(linked);
  }
  const plan = {
    schemaVersion: 2, generatedAt: new Date(now).toISOString(), readOnlyPreparation: true, appliesOnlyDecreases: true,
    snapshotTimes: { nuvemshop: nuvemSnapshot.summary.generatedAt, hiper: hiperSummary.collectionStartedAt, orders: orderSnapshot?.generatedAt || null },
    sourceMaximumAgeMs: STOCK_SOURCE_MAX_AGE_MS,
    ordersEvidence: { complete: orderSnapshot?.ordersComplete === true, error: orderSnapshot?.ordersError || null, ledgerConfigured: orderSnapshot?.ledgerConfigured === true, observedRecords: orderSnapshot?.orders?.length ?? null, noOrdersProven: orderSnapshot?.ordersComplete === true && orderSnapshot.orders?.length === 0, safeIncreasesProven: false },
    inventoryCapability: { hasMulticd: orderSnapshot?.storeCapabilities?.has_multicd ?? null, locationsReadable: Array.isArray(orderSnapshot?.locations) },
    reductions: reductions.sort((a, b) => a.targetCeiling - b.targetCeiling || a.sku.localeCompare(b.sku)), increasesBlocked, specialCases, identityReview, unchanged, hidden,
    summary: { reductions: reductions.length, confirmedZero: reductions.filter((row) => row.targetCeiling === 0).length, unitsToReduceAtSnapshot: reductions.reduce((sum, row) => sum - row.initialReduction, 0), increasesBlocked: increasesBlocked.length, specialCases: specialCases.length, identityReview: identityReview.length, unchanged: unchanged.length, hiddenPreserved: hidden.length },
    limitations: ["Reduzir exposição de saldo não homologa sincronização. Pedidos online podem ainda exigir baixa no Hiper.", "Aumentos permanecem bloqueados neste aplicador, mesmo se todas as consultas de pedidos estiverem disponíveis.", "O plano preserva os rascunhos. Inativos e ausentes ficam em decisão comercial separada.", "Vendas concorrentes durante uma redução relativa podem deixar saldo abaixo do teto; nunca repor automaticamente para igualar."],
  };
  plan.fingerprint = stockPlanFingerprint(plan);
  return plan;
}

export function validateReductionBeforeWrite(change, product, sourceStock, { hasMulticd, sourceCheckedAt, now = Date.now() } = {}) {
  if (getStockIdentityHold(change.sku)) throw new Error("Vínculo de estoque em revisão física; corrigir o EAN não libera conciliação.");
  if (hasMulticd !== false) throw new Error("Modo de estoque simples não confirmado; não usar endpoint legado.");
  assertFreshStockEvidence(sourceCheckedAt, now, 60000);
  if (product.id !== change.productId || product.published !== true || protectedStockFingerprint(product) !== change.expectedProtectedFingerprint) throw new Error("Produto ou campos protegidos mudaram; replanejar.");
  const variant = product.variants?.find((row) => row.id === change.variantId);
  if (!variant || variant.sku !== change.sku || variant.stock_management !== true || !qty(variant.stock) || Number(variant.stock) > Number(change.currentStock)) throw new Error("Saldo/identidade atual mudou de forma não coberta pelo plano.");
  if ((variant.inventory_levels || []).length > 1) throw new Error("Variante com múltiplos locais; não aplicar saldo agregado.");
  if (conflictingGtin(variant.barcode, change.sourceBarcode)) throw new Error("GTIN em conflito.");
  if (sourceStock?.produtoId !== change.hiperProductId || sourceStock.errors?.length || !qty(sourceStock.quantidadeEmEstoque) || !qty(sourceStock.quantidadeEmEstoqueReservado) || Number(sourceStock.quantidadeEmEstoqueReservado) !== 0) throw new Error("Saldo unitário Hiper não confirmado ou possui reserva.");
  if (Number(sourceStock.quantidadeEmEstoque) !== change.hiperStock) throw new Error("Saldo Hiper mudou desde o plano; refaça a conciliação.");
  const target = change.targetCeiling;
  if (!qty(target) || target !== change.hiperStock || target >= Number(change.currentStock)) throw new Error("Plano não é uma redução estrita.");
  const value = target - Number(variant.stock);
  if (value >= 0) return { skip: true, reason: "saldo_atual_ja_no_teto_ou_abaixo", currentStock: Number(variant.stock), targetCeiling: target };
  return { skip: false, currentStock: Number(variant.stock), targetCeiling: target, endpoint: `/products/${change.productId}/variants/stock`, payload: { action: "variation", value, id: change.variantId } };
}

export function verifyReductionAfterWrite(change, before, after) {
  if (protectedStockFingerprint(before) !== protectedStockFingerprint(after)) throw new Error("Campos protegidos alterados durante a redução; interromper e revisar.");
  const variant = after.variants?.find((row) => row.id === change.variantId);
  if (!variant || !qty(variant.stock) || Number(variant.stock) > change.targetCeiling) throw new Error("Saldo após aplicação não ficou no teto previsto.");
  return { verified: true, stock: Number(variant.stock), targetCeiling: change.targetCeiling, belowCeiling: Number(variant.stock) < change.targetCeiling };
}
