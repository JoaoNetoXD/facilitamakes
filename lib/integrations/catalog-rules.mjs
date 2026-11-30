const SMALL_ACCESSORY_TERMS = [
  "alianca",
  "anel",
  "argola",
  "brinco",
  "colar",
  "gargantilha",
  "piercing",
  "pulseira",
  "tornozeleira",
];

export const normalizeCatalogText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const getSearchableText = (product) =>
  normalizeCatalogText(
    [
      product?.nome,
      product?.descricao,
      product?.categoria,
      product?.marca,
    ].join(" "),
  );

export const isSmallAccessory = (product) => {
  const text = getSearchableText(product);
  return SMALL_ACCESSORY_TERMS.some((term) =>
    new RegExp(`(^|\\s)${term}(s|es)?(\\s|$)`, "i").test(text),
  );
};

// Bolsas serão cadastradas manualmente; não entram na carga automática.
export const isManualBag = (product) =>
  /\b(?:bols(?:as?|inhas?)|carteiras?)|\b(?:mochilas?|pochetes?|necess(?:aire|ere|er)s?|bags?|ecobags?|clutch(?:es)?|malas?|frasqueiras?)\b/.test(
    normalizeCatalogText([product?.nome, product?.categoria].join(" ")),
  );

export const isNonFiscalHiperProduct = (product) =>
  /^\s*\*{3}/.test(String(product?.nome || ""));

export const isNailPolish = (product) => {
  const text = getSearchableText(product);
  return (
    /(^|\s)esm(?:\.|altes?)?(?=\s|\.|$)/i.test(text) ||
    /\bremovedor(?:es)?(?: de)? esm/i.test(text) ||
    /\btop coat\b|\boleo secante\b|\bverniz extra brilho\b/i.test(text) ||
    /\bbase\b.*\b(?:casco|incolor|oleo secante|seda|unhas?|vitaminada|fortalecedora?)\b/i.test(text)
  );
};

export const isOutOfSiteScope = (product) => {
  const text = getSearchableText(product);
  return [
    /\bpanelas?\b|\bfrigideiras?\b|\btalheres?\b|\bmantimentos?\b/,
    /\bcooler\b|\bgarrafa inox\b|\bgarrafa termica\b|\bcanecas?\b/,
    /\bcadernos?\b|\bcad\.cred\b|\blapis\b.*\b(?:borracha|tris|hot wheels)\b/,
    /\bpincel hidr(?:ografico)?\b|\bestojo esc(?:olar)?\b/,
  ].some((pattern) => pattern.test(text));
};

export const getHiperBillingRoute = (product) =>
  product?.faturamentoHiper === "hiper_loja" || isNonFiscalHiperProduct(product)
    ? "hiper_loja"
    : "hiper_caixa";

export const getHiperPublicName = (product) =>
  String(product?.nome || "").replace(/^\s*\*{3}\s*/, "").trim();

export const getHiperSku = (product) =>
  `HIPER-${getHiperBillingRoute(product) === "hiper_loja" ? "LOJA" : "CAIXA"}-${product.codigo}`;

export function classifyHiperProduct(product, { imageUrls = [] } = {}) {
  const reasons = [];
  const stock = Math.max(0, Number(product?.quantidadeEmEstoque || 0));
  const price = Number(product?.preco || 0);

  if (product?.removido || product?.ativo === false) reasons.push("inativo");
  if (isNailPolish(product)) reasons.push("esmalte_fora_desta_fase");
  if (isSmallAccessory(product)) reasons.push("miudeza_excluida");
  if (isManualBag(product)) reasons.push("bolsa_cadastro_manual");
  if (isOutOfSiteScope(product)) reasons.push("fora_do_escopo_da_loja");
  if (!Number.isFinite(price) || price <= 0) reasons.push("preco_invalido");

  const syncable = reasons.length === 0;
  const review = [];

  if (!String(product?.categoria || "").trim()) review.push("sem_categoria");
  if (!String(product?.marca || "").trim()) review.push("sem_marca");
  if (!imageUrls.length) review.push("sem_imagem");
  if (stock <= 0) review.push("sem_estoque");
  if (price > 0 && price < 5) review.push("preco_suspeito");

  return {
    sku: getHiperSku(product),
    syncable,
    readyToPublish: syncable && review.length === 0,
    published: syncable && review.length === 0,
    reasons,
    review,
    billingRoute: getHiperBillingRoute(product),
    stock,
    price,
  };
}
