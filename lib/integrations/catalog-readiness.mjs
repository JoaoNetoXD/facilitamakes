import { getHiperSku, getHiperBillingRoute } from "./catalog-rules.mjs";
import { buildHiperPricePlan } from "./price-sync.mjs";
import { isValidGtin, sameBarcode, conflictingGtin } from "./gtin.mjs";
import { getStockIdentityHold } from "./stock-identity-holds.mjs";

export { isValidGtin } from "./gtin.mjs";

// Pure, read-only audit. It deliberately never returns permission to publish or
// a stock mutation: a filled field is not evidence of a physically tested parcel.
const text = (value) => typeof value === "object" && value !== null
  ? String(value.pt || value["pt-BR"] || value.es || value.en || "") : String(value ?? "");
const plain = (value) => text(value).replace(/<[^>]*>/g, " ").replace(/&(?:nbsp|#160);/gi, " ").replace(/\s+/g, " ").trim();
const finite = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
const positive = (value) => finite(value) && Number(value) > 0;
const tagsOf = (product) => String(product.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean);
const managed = (sku) => /^HIPER-(CAIXA|LOJA)-.+$/.test(String(sku || ""));
const dimensionsFilled = (variant) => ["depth", "width", "height"].every((key) => positive(variant[key]));
const zeroUuid = "00000000-0000-0000-0000-000000000000";
const genericBrand = (value) => /^(?:|geral|diversos?|sem marca|outros?|nao informado|não informado)$/i.test(text(value).trim());
const bucket = (rows, key) => {
  const map = new Map();
  for (const row of rows) { const id = key(row); if (id) { if (!map.has(id)) map.set(id, []); map.get(id).push(row); } }
  return map;
};

// A shared code or a master record cannot establish which physical colour is
// available. Keep stock unresolved unless one active unit is identified.
export function resolvePhysicalUnit(variant, rows = []) {
  const hold = getStockIdentityHold(variant.sku);
  if (hold) return { status: "ambiguous", source: null, reason: hold.reason, evidence: hold.evidence };
  const active = rows.filter((row) => row.ativo !== false && !row.removido && row.variacaoAtiva !== false);
  if (!rows.length) return { status: "missing", source: null, reason: "sku_ausente_no_hiper" };
  if (!active.length) return { status: "inactive", source: null, reason: "produto_inativo_no_hiper" };
  const barcode = String(variant.barcode || "").trim();
  const exact = barcode ? active.filter((row) => sameBarcode(row.codigoDeBarras, barcode)) : [];
  const selected = exact.length === 1 ? exact[0] : rows.length === 1 ? active[0] : null;
  if (!selected) return { status: "ambiguous", source: null, reason: "grade_ou_codigo_compartilhado_sem_unidade_univoca", candidates: active.length };
  if (conflictingGtin(barcode, selected.codigoDeBarras)) {
    return { status: "ambiguous", source: null, reason: "ean_valido_diferente_do_hiper", candidates: active.length };
  }
  const isMaster = !selected.produtoPrimarioId || selected.produtoPrimarioId === zeroUuid;
  if (isMaster && (selected.grade || selected.variacao?.length || active.length > 1)) {
    return { status: "ambiguous", source: null, reason: "saldo_de_grade_mestre_nao_e_saldo_de_uma_cor", candidates: active.length };
  }
  return { status: "matched", source: selected, reason: exact.length === 1 ? "ean_exato_univoco" : "sku_univoco" };
}

export function resolveStockSource(variant, rows = []) {
  const unit = resolvePhysicalUnit(variant, rows);
  if (unit.status === "matched" && !finite(unit.source.quantidadeEmEstoque)) return { status: "unknown", source: null, reason: "saldo_hiper_invalido" };
  return unit;
}

export const ACTIONS = {
  reconcile_stock: "Conciliar saldo por SKU/EAN e vendas/reservas pendentes antes de corrigir estoque.",
  resolve_stock_identity: "Mapear unidade/cor ao ID Hiper; não somar mestre e filhos nem distribuir saldo por palpite.",
  review_source_link: "Conferir vínculo com Hiper, atividade do produto e código; preservar preço até resolver.",
  review_price: "Revalidar fonte Hiper recente e aplicar somente preço conciliável, sem preço varejista.",
  resolve_photo: "Obter ou conferir foto do produto exato; imagem de referência exige confirmação de cor.",
  complete_shipping: "Pesquisar peso bruto e medidas confiáveis; propor caixa documentada que acomode a unidade.",
  calibrate_parcel: "Testar a caixa real, proteção e pacote completo; pesar e medir antes da ativação.",
  resolve_identity: "Conferir identificação formal, cor/modelo e grade com produto físico ou fonte inequívoca.",
  finish_content: "Completar marca, descrição, categoria e SEO com fatos comprovados.",
  review_legacy: "Revisar vitrine antiga sem vínculo Hiper; definir continuidade, vínculo ou ocultação.",
  review_identifier: "Conferir SKU/EAN e duplicidade física, sem fundir produtos automaticamente.",
  review_fiscal_route: "Conferir rota Hiper por SKU e tags; validar operação e emissão com responsável fiscal.",
  final_review: "Concluir revisão do cadastro no aplicativo; a auditoria não autoriza publicação automática.",
};

export function auditCatalogReadiness({ nuvemSnapshot, hiperSnapshot, pending = {}, generatedAt = new Date().toISOString(), sourceFiles = {} }) {
  if (!Array.isArray(nuvemSnapshot?.rawProducts)) throw new Error("Snapshot Nuvemshop precisa de rawProducts; gere com --raw.");
  if (!Array.isArray(hiperSnapshot?.products)) throw new Error("Snapshot Hiper precisa da lista products.");
  const products = nuvemSnapshot.rawProducts;
  const hiperProducts = hiperSnapshot.products;
  for (const [name, data] of [["Nuvemshop", nuvemSnapshot], ["Hiper", hiperSnapshot]]) {
    if (!Number.isFinite(Date.parse(data.summary?.generatedAt))) throw new Error(`Snapshot ${name} sem data de coleta válida.`);
  }
  if (nuvemSnapshot.summary?.storeProducts !== products.length || hiperSnapshot.summary?.products !== hiperProducts.length) {
    throw new Error("Quantidade do snapshot difere da lista de produtos; não emitir auditoria com fonte incompleta.");
  }
  if (new Set(products.map((p) => p.id)).size !== products.length) throw new Error("Snapshot Nuvemshop contém IDs de produto repetidos.");
  if (new Set(hiperProducts.map((p) => p.id)).size !== hiperProducts.length) throw new Error("Snapshot Hiper contém IDs de produto repetidos.");
  const pendingById = new Map((pending.products || []).map((row) => [row.id, row]));
  const sourceBySku = bucket(hiperProducts, (row) => row.codigo != null ? getHiperSku(row) : "");
  const sourceByCode = bucket(hiperProducts, (row) => String(row.codigo ?? ""));
  const allVariants = products.flatMap((product) => (product.variants || []).map((variant) => ({ product, variant })));
  const bySku = bucket(allVariants, ({ variant }) => String(variant.sku || "").trim());
  const byBarcode = bucket(allVariants, ({ variant }) => String(variant.barcode || "").trim());
  const duplicateSkus = [...bySku].filter(([, rows]) => rows.length > 1).map(([sku, rows]) => ({ sku, variants: rows.map(({ product, variant }) => ({ productId: product.id, variantId: variant.id, published: Boolean(product.published) })) }));
  const duplicateBarcodes = [...byBarcode].filter(([, rows]) => rows.length > 1).map(([barcode, rows]) => ({ barcode, validGtin: isValidGtin(barcode), variants: rows.map(({ product, variant }) => ({ productId: product.id, variantId: variant.id, sku: variant.sku, name: text(product.name), published: Boolean(product.published), stock: variant.stock })) }));
  const pricePlan = buildHiperPricePlan(hiperProducts, products);
  const prices = new Map([...["updates", "unchanged", "review", "unmanaged"].flatMap((status) => pricePlan[status].map((row) => [row.variantId, { ...row, status }]))]);
  const records = products.map((product) => {
    const tags = tagsOf(product);
    const proof = pendingById.get(product.id);
    const issues = new Set();
    const actions = new Set();
    const add = (issue, action) => { issues.add(issue); if (action) actions.add(action); };
    const assisted = tags.includes("hiper_assistido_20261030");
    const photoReference = tags.includes("foto_referencia_validar_cor");
    const photoReview = photoReference || tags.includes("revisar_foto");
    const proposedBox = tags.includes("caixa_proposta_validar") || Boolean(proof?.proposedBox);
    const baseWeight = tags.includes("peso_envio_base_calculado") || Boolean(proof?.calculatedBaseWeight);
    const resolution = proof?.identityResolution;
    const resolvedIdentity = tags.includes("identidade_conferida") && isValidGtin(resolution?.ean)
      && product.variants.some(v => v.sku === resolution.sku && sameBarcode(v.barcode, resolution.ean))
      && Array.isArray(resolution.sources) && resolution.sources.length > 0
      && Date.parse(resolution.verifiedAt) <= Date.parse(nuvemSnapshot.summary.generatedAt);
    const formalIdentity = tags.includes("identificacao_pendente") || (Boolean(proof?.originalFormalIdentityPending) && !resolvedIdentity);
    const colorOrGrade = tags.some((tag) => /^(?:revisar_cor|revisar_grade|conferir_cor_)/.test(tag));
    if (!(product.images || []).length) add("missing_photo", "resolve_photo");
    if (photoReference) add("reference_photo_needs_color_confirmation", "resolve_photo");
    else if (photoReview) add("photo_requires_review", "resolve_photo");
    if (formalIdentity) add("formal_identity_pending", "resolve_identity");
    if (colorOrGrade || (proof?.specificQuestion && proof.specificQuestionType !== "price")) add("specific_identity_or_color_question", "resolve_identity");
    if (tags.includes("revisar_identidade")) add("legacy_generic_identity_review_tag", "final_review");
    if (genericBrand(product.brand)) add("missing_or_generic_brand", "finish_content");
    if (!plain(product.description)) add("missing_description", "finish_content");
    if (!plain(product.seo_title) || !plain(product.seo_description)) add("missing_seo", "finish_content");
    if (!(product.categories || []).length) add("missing_category", "finish_content");
    if (product.requires_shipping === false) add("physical_product_without_shipping", "complete_shipping");
    if (proposedBox) add("proposed_box_not_physically_validated", "calibrate_parcel");
    if (baseWeight) add("base_weight_excludes_protection", "calibrate_parcel");
    if (tags.some((tag) => /^(?:revisar_embalagem(?:_envio)?|validar_peso_protecao)$/.test(tag))) add("parcel_needs_validation", "calibrate_parcel");
    if (tags.includes("revisao_catalogo")) add("catalog_review_pending", "final_review");
    const variantRows = (product.variants || []).map((variant) => {
      const sku = String(variant.sku || "");
      const isManaged = managed(sku);
      const sourceRows = sourceBySku.get(sku) || [];
      const linked = isManaged ? resolveStockSource(variant, sourceRows) : { status: "unmanaged", source: null, reason: "sem_sku_gerenciado" };
      const source = linked.source;
      const price = prices.get(variant.id);
      const stockKnown = finite(variant.stock);
      const sellable = variant.stock_management === false || (stockKnown && Number(variant.stock) > 0);
      const delta = source && stockKnown ? Number(variant.stock) - Number(source.quantidadeEmEstoque) : null;
      if (!positive(variant.weight)) add("missing_weight", "complete_shipping");
      if (!dimensionsFilled(variant)) add("missing_dimensions", "complete_shipping");
      if (!isManaged) add("unmanaged_legacy_sku", "review_legacy");
      if (!sku || (bySku.get(sku)?.length || 0) > 1) add(!sku ? "missing_sku" : "duplicate_sku", "review_identifier");
      if ((byBarcode.get(String(variant.barcode || ""))?.length || 0) > 1) add("barcode_shared_between_skus", "review_identifier");
      if (!isValidGtin(variant.barcode)) add("barcode_missing_or_not_valid_gtin", "review_identifier");
      if (variant.stock_management !== true) add("stock_control_disabled_or_unknown", "reconcile_stock");
      if (!stockKnown && variant.stock_management !== false) add("stock_value_unknown", "reconcile_stock");
      if (["ambiguous", "unknown"].includes(linked.status)) add("stock_source_ambiguous", "resolve_stock_identity");
      if (linked.reason === "ean_valido_diferente_do_hiper" || price?.reasons?.includes("ean_valido_diferente_do_hiper")) add("barcode_conflict_with_hiper", "resolve_identity");
      if (["missing", "inactive"].includes(linked.status)) add(`source_${linked.status}`, "review_source_link");
      if (delta !== null && delta !== 0) add(delta > 0 ? "site_stock_above_hiper_snapshot" : "site_stock_below_hiper_snapshot", "reconcile_stock");
      if (sellable && source && Number(source.quantidadeEmEstoque) <= 0) add("site_sellable_hiper_nonpositive", "reconcile_stock");
      if (source && positive(source.quantidadeEmEstoqueReservado)) add("hiper_has_reservations", "reconcile_stock");
      if (price?.status === "updates") add("price_differs_from_hiper_policy", "review_price");
      if (price?.status === "review") add("price_requires_source_review", "review_source_link");
      if (sourceRows.some((row) => positive(row.preco) && Number(row.preco) < 5)) add("low_hiper_price_needs_business_review", "review_price");
      const code = sku.match(/^HIPER-(?:CAIXA|LOJA)-(.+)$/)?.[1];
      const routes = [...new Set((sourceByCode.get(code) || []).map(getHiperBillingRoute))];
      const expectedRoute = sku.startsWith("HIPER-LOJA-") ? "hiper_loja" : sku.startsWith("HIPER-CAIXA-") ? "hiper_caixa" : null;
      if (isManaged && (!tags.includes(expectedRoute) || (routes.length && !routes.includes(expectedRoute)))) add("billing_route_tag_or_source_mismatch", "review_fiscal_route");
      return {
        id: variant.id, sku, barcode: String(variant.barcode || ""), validGtin: isValidGtin(variant.barcode),
        managed: isManaged, sellable, stock: stockKnown ? Number(variant.stock) : null, stockManagement: variant.stock_management,
        sourceStatus: linked.status, sourceMatchReason: linked.reason, sourceProductId: source?.id || null,
        sourceBarcodes: [...new Set(sourceRows.map((row) => String(row.codigoDeBarras || "")).filter(Boolean))],
        hiperStock: source ? Number(source.quantidadeEmEstoque) : null,
        hiperReserved: source && finite(source.quantidadeEmEstoqueReservado) ? Number(source.quantidadeEmEstoqueReservado) : null,
        stockDifference: delta,
        stockNote: "Diferença entre fotografias, sem inferir disponibilidade líquida, pedidos em trânsito ou reposição segura.",
        price: variant.price, promotionalPrice: variant.promotional_price ?? null, hiperPrice: price?.price || price?.next?.price || null,
        priceStatus: price?.status || "unknown", priceReasons: price?.reasons || [],
        weightKg: variant.weight, dimensionsCm: { depth: variant.depth, width: variant.width, height: variant.height },
        weightFilled: positive(variant.weight), dimensionsFilled: dimensionsFilled(variant), billingRoute: expectedRoute,
      };
    });
    if (!variantRows.length) add("missing_variants", "finish_content");
    const published = Boolean(product.published);
    const sellable = variantRows.some((v) => v.sellable);
    const mandatory = ["missing_photo", "missing_weight", "missing_dimensions", "missing_description", "missing_seo", "missing_category", "missing_or_generic_brand", "missing_variants", "missing_sku", "duplicate_sku", "physical_product_without_shipping"];
    const mandatoryFieldsComplete = !mandatory.some((issue) => issues.has(issue));
    const directSaleRisk = published && sellable && ["site_sellable_hiper_nonpositive", "source_inactive", "source_missing", "duplicate_sku", "stock_control_disabled_or_unknown", "unmanaged_legacy_sku"].some((issue) => issues.has(issue));
    const exposureReview = published && sellable && (!mandatoryFieldsComplete || ["site_stock_above_hiper_snapshot", "stock_source_ambiguous", "price_differs_from_hiper_policy", "billing_route_tag_or_source_mismatch", "barcode_shared_between_skus", "formal_identity_pending", "reference_photo_needs_color_confirmation"].some((issue) => issues.has(issue)));
    const priority = directSaleRisk ? "P0" : exposureReview ? "P1" : published ? "P2" : "P3";
    return {
      id: product.id, name: text(product.name), published, sellable, assisted, brand: product.brand || "", imageCount: (product.images || []).length,
      adminUrl: `https://facilitamakes4.lojavirtualnuvem.com.br/admin/products/${product.id}`,
      adminUrlStatus: "constructed_from_product_id_not_ui_verified",
      publicUrl: product.canonical_url || "", priority, mandatoryFieldsComplete,
      activationDecision: "not_authorized_by_audit", physicalPackingConfirmed: proposedBox ? false : null,
      photoReference, photoReview, formalIdentityPending: formalIdentity, proposedBox, calculatedBaseWeight: baseWeight,
      specificQuestion: proof?.specificQuestion || null,
      tags, issues: [...issues], actionGroups: [...actions], actions: [...actions].map((key) => ACTIONS[key]), variants: variantRows,
    };
  });
  const stats = (rows) => ({
    products: rows.length, variants: rows.reduce((sum, row) => sum + row.variants.length, 0), sellableProducts: rows.filter((row) => row.sellable).length,
    mandatoryFieldsComplete: rows.filter((row) => row.mandatoryFieldsComplete).length,
    missingPhoto: rows.filter((row) => row.issues.includes("missing_photo")).length,
    missingWeight: rows.filter((row) => row.issues.includes("missing_weight")).length,
    missingDimensions: rows.filter((row) => row.issues.includes("missing_dimensions")).length,
    missingSeo: rows.filter((row) => row.issues.includes("missing_seo")).length,
    missingBrand: rows.filter((row) => row.issues.includes("missing_or_generic_brand")).length,
    proposedBox: rows.filter((row) => row.proposedBox).length,
    calculatedBaseWeight: rows.filter((row) => row.calculatedBaseWeight).length,
    referencePhoto: rows.filter((row) => row.photoReference).length,
    formalIdentityPending: rows.filter((row) => row.formalIdentityPending).length,
    specificQuestion: rows.filter((row) => row.specificQuestion).length,
    priceMatchedVariants: rows.flatMap((row) => row.variants).filter((v) => v.priceStatus === "unchanged").length,
    sourceStockMatchedVariants: rows.flatMap((row) => row.variants).filter((v) => v.sourceStatus === "matched").length,
    stockAboveHiperVariants: rows.flatMap((row) => row.variants).filter((v) => v.stockDifference !== null && v.stockDifference > 0).length,
    stockBelowHiperVariants: rows.flatMap((row) => row.variants).filter((v) => v.stockDifference !== null && v.stockDifference < 0).length,
    stockAmbiguousVariants: rows.flatMap((row) => row.variants).filter((v) => v.sourceStatus === "ambiguous").length,
    barcodeConflictsWithHiper: rows.filter((row) => row.issues.includes("barcode_conflict_with_hiper")).length,
    sellableWithHiperNonpositive: rows.filter((row) => row.issues.includes("site_sellable_hiper_nonpositive")).length,
    unmanagedProducts: rows.filter((row) => row.issues.includes("unmanaged_legacy_sku")).length,
    priorities: Object.fromEntries(["P0", "P1", "P2", "P3"].map((priority) => [priority, rows.filter((row) => row.priority === priority).length])),
  });
  const published = records.filter((row) => row.published);
  const hidden = records.filter((row) => !row.published);
  const categories = [...new Map(products.flatMap((p) => (p.categories || []).map((c) => [c.id, c]))).values()];
  const actionQueue = Object.entries(ACTIONS).map(([key, instruction]) => ({ key, instruction, products: records.filter((row) => row.actionGroups.includes(key)).length, published: records.filter((row) => row.published && row.actionGroups.includes(key)).length, ids: records.filter((row) => row.actionGroups.includes(key)).map((row) => row.id) })).filter((row) => row.products);
  return {
    schemaVersion: 1, generatedAt, readOnly: true, sourceFiles,
    snapshotTimes: { nuvemshop: nuvemSnapshot.summary.generatedAt, hiper: hiperSnapshot.summary.generatedAt, skewSeconds: Math.abs(Date.parse(nuvemSnapshot.summary.generatedAt) - Date.parse(hiperSnapshot.summary.generatedAt)) / 1000 },
    limitations: [
      "Auditoria de fotografias salvas; não é verificação de estoque em tempo real nem autorização para ativar produtos.",
      "Saldo Hiper comparado somente em vínculo unitário inequívoco; não soma mestre e filhos nem deduz cor por EAN compartilhado.",
      "Campos de frete preenchidos não comprovam caixa comprada/testada, peso de proteção, tarifa ou prazo disponíveis no checkout.",
      "EAN repetido é sinal de revisão, não prova de cadastro duplicado: pode existir código compartilhado pelo fabricante.",
      "Tags antigas de revisar_identidade são separadas dos casos formais e das perguntas específicas; não inflar o número de identificações não resolvidas.",
      "CNPJ, regime tributário, NCM e emissão fiscal não são homologados por este auditor; rotas são apenas vínculos técnicos por SKU/tag.",
    ],
    summary: { all: stats(records), published: stats(published), hidden: stats(hidden), assisted: stats(records.filter((row) => row.assisted)), price: pricePlan.summary, duplicateSkus: duplicateSkus.length, duplicateBarcodes: duplicateBarcodes.length, webhooksObserved: Array.isArray(nuvemSnapshot.webhooks) ? nuvemSnapshot.webhooks.length : null, webhooksReadError: nuvemSnapshot.summary.webhookReadError || null },
    hiperDataQuality: {
      rows: hiperProducts.length, activeRows: hiperProducts.filter((p) => p.ativo !== false && !p.removido).length,
      positiveStockRows: hiperProducts.filter((p) => positive(p.quantidadeEmEstoque)).length,
      withWeight: hiperProducts.filter((p) => positive(p.peso)).length,
      withCompleteDimensions: hiperProducts.filter((p) => [p.altura, p.largura, p.comprimento].every(positive)).length,
      missingBrand: hiperProducts.filter((p) => genericBrand(p.marca)).length,
      missingCategory: hiperProducts.filter((p) => !text(p.categoria).trim()).length,
      missingDescription: hiperProducts.filter((p) => !plain(p.descricao)).length,
      repeatedCodeGroups: [...sourceByCode].filter(([, rows]) => rows.length > 1).length,
      reservationRows: hiperProducts.filter((p) => positive(p.quantidadeEmEstoqueReservado)).length,
    },
    categoryQuality: { totalCategoriesInSnapshot: nuvemSnapshot.summary.categories ?? null, categoriesObservedOnProducts: categories.length, withoutParentAmongObserved: categories.filter((c) => c.parent === null).length, missingSeoAmongObserved: categories.filter((c) => !plain(c.seo_title) || !plain(c.seo_description)).length, note: "Detalhes auditados apenas das categorias presentes nos produtos; o resumo geral também inclui categorias vazias." },
    duplicateSkus, duplicateBarcodes, priceReview: pricePlan.review, actionQueue,
    products: records.sort((a, b) => a.priority.localeCompare(b.priority) || Number(b.sellable) - Number(a.sellable) || a.name.localeCompare(b.name, "pt-BR")),
  };
}
