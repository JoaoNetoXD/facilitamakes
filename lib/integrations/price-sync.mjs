import { getHiperSku } from "./catalog-rules.mjs";
import { sameBarcode, conflictingGtin } from "./gtin.mjs";

export const HIPER_PRICE_POLICY = "hiper_preco_sem_promocao_manual";

export function assertFreshPriceSource(sourceCheckedAt, now = Date.now()) {
  const age = now - Date.parse(sourceCheckedAt);
  if (!Number.isFinite(age) || age < -30_000 || age > 15 * 60_000) {
    throw new Error("Fonte de preço Hiper vencida ou sem data válida. Refaça a coleta completa.");
  }
}

function assertPriceSourceRows(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.some(row => !row?.id) || new Set(rows.map(row => String(row.id))).size !== rows.length) {
    throw new Error("A fonte de preço Hiper exige produtos com IDs únicos.");
  }
}

export function readPriceSnapshot(snapshot, { forApply = false } = {}) {
  const { summary, products } = snapshot;
  assertPriceSourceRows(products);
  if (summary?.products !== products.length || summary?.uniqueIds !== products.length || (forApply && (summary?.complete !== true || !summary?.collectionStartedAt))) {
    throw new Error("Snapshot de preços incompleto. Gere um snapshot Hiper novo com paginação completa.");
  }
  const sourceCheckedAt = summary.collectionStartedAt ?? summary.generatedAt;
  assertFreshPriceSource(sourceCheckedAt);
  return { sourceProducts: products, sourceCheckedAt };
}

const money = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : null;
};

const hasPromotion = (variant) =>
  variant.promotional_price !== null &&
  variant.promotional_price !== undefined &&
  variant.promotional_price !== "";

export function buildHiperPricePlan(sourceProducts, remoteProducts) {
  const bySku = new Map();
  for (const product of sourceProducts) {
    if (product.codigo === undefined || product.codigo === null) continue;
    const sku = getHiperSku(product);
    if (!bySku.has(sku)) bySku.set(sku, []);
    bySku.get(sku).push(product);
  }

  const variants = remoteProducts.flatMap((product) =>
    (product.variants || []).map((variant) => ({ product, variant })),
  );
  const counts = new Map();
  for (const { variant } of variants) {
    const sku = String(variant.sku || "");
    counts.set(sku, (counts.get(sku) || 0) + 1);
  }

  const plan = {
    generatedAt: new Date().toISOString(),
    policy: HIPER_PRICE_POLICY,
    updates: [],
    unchanged: [],
    review: [],
    unmanaged: [],
  };

  for (const { product, variant } of variants) {
    const sku = String(variant.sku || "");
    const identity = { sku, productId: product.id, variantId: variant.id };
    if (!/^HIPER-(CAIXA|LOJA)-.+$/.test(sku)) {
      plan.unmanaged.push(identity);
      continue;
    }
    const review = (reason) => plan.review.push({ ...identity, reasons: [reason] });
    if (counts.get(sku) !== 1) {
      review("sku_duplicado_na_nuvemshop");
      continue;
    }
    const rows = bySku.get(sku);
    if (!rows?.length) {
      review("sku_ausente_no_hiper");
      continue;
    }
    let candidates = rows.filter((row) => row.ativo !== false && !row.removido);
    if (!candidates.length) {
      review("produto_inativo_no_hiper");
      continue;
    }
    // Uma grade pode compartilhar código. O EAN identifica a variação; sem
    // correspondência exata, só é seguro usar um preço comum a toda a grade.
    const barcode = String(variant.barcode || "").trim();
    const exact = barcode
      ? candidates.filter((row) => sameBarcode(row.codigoDeBarras, barcode))
      : [];
    if (exact.length) candidates = exact;
    else if (candidates.some((row) => conflictingGtin(barcode, row.codigoDeBarras))) {
      review("ean_valido_diferente_do_hiper");
      continue;
    }
    const prices = new Set(candidates.map((row) => money(row.preco)));
    if (prices.has(null)) {
      review("preco_invalido_no_hiper");
      continue;
    }
    if (prices.size !== 1) {
      review("preco_ambiguo_na_grade_hiper");
      continue;
    }
    const price = [...prices][0];
    if (money(variant.price) === price && !hasPromotion(variant)) {
      plan.unchanged.push({ ...identity, price });
      continue;
    }
    plan.updates.push({
      ...identity,
      name: product.name?.pt || product.name || "",
      sourceProductIds: candidates.map((row) => row.id).filter(Boolean),
      previous: {
        price: variant.price,
        promotional_price: variant.promotional_price ?? null,
      },
      next: { price, promotional_price: null },
    });
  }

  plan.summary = {
    update: plan.updates.length,
    unchanged: plan.unchanged.length,
    review: plan.review.length,
    unmanaged: plan.unmanaged.length,
  };
  return plan;
}

export async function runHiperPriceSync({
  sourceProducts,
  sourceCheckedAt,
  nuvemshop,
  remoteProducts,
  dryRun = true,
  onProgress = () => {},
}) {
  if (!dryRun) {
    assertFreshPriceSource(sourceCheckedAt);
    assertPriceSourceRows(sourceProducts);
  }
  const plan = buildHiperPricePlan(
    sourceProducts,
    remoteProducts || await nuvemshop.listProducts(),
  );
  const result = {
    dryRun,
    policy: HIPER_PRICE_POLICY,
    source: { type: "hiper", total: sourceProducts.length },
    created: [], hidden: [], excluded: [],
    updated: [], unchanged: plan.unchanged, review: plan.review, errors: [],
    plan,
  };
  for (const change of plan.updates) {
    if (!dryRun) {
      // A batch may outlive its snapshot while awaiting API throttling.
      assertFreshPriceSource(sourceCheckedAt);
      try {
        const variant = await nuvemshop.updateVariant(
          change.productId, change.variantId, change.next,
        );
        if (money(variant.price) !== change.next.price || hasPromotion(variant)) {
          throw new Error("A Nuvemshop não confirmou o preço do Hiper sem promoção manual.");
        }
      } catch (error) {
        result.errors.push({ sku: change.sku, message: error.message, status: error.status });
        await onProgress({ stage: "price:error", change, result });
        continue;
      }
    }
    result.updated.push(change);
    await onProgress({ stage: "price:updated", change, result });
  }
  result.summary = {
    totalHiper: sourceProducts.length,
    create: 0, update: result.updated.length,
    unchanged: result.unchanged.length, hide: 0, excluded: 0,
    review: result.review.length, errors: result.errors.length,
  };
  return result;
}
