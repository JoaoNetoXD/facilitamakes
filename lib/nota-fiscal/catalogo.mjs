import { isValidGtin } from "../integrations/gtin.mjs";
import { createHiperClientFromEnv } from "../integrations/hiper/client.mjs";
import { hasIdempotencyStore, redisCommand } from "../integrations/idempotency.mjs";

const validade = 10 * 60 * 1000;
const idadeMaximaSnapshot = 2 * 60 * 60 * 1000;
const cache = new WeakMap();
const fontePadrao = {};
const ignorados = new Set(["BOX", "UND", "UN", "PC", "C", "CX", "LIQUIDO", "LIQUIDA", "1PC"]);
export const CHAVE_CATALOGO_HIPER = "nota:catalogo:hiper";

export function normalizarCatalogo(produtos) {
  return produtos.map(({ codigo, nome, marca, codigoDeBarras }) => {
    const ean = String(codigoDeBarras ?? "").trim();
    return { codigo, nome, marca: marca ?? "", ean: ean.length !== 14 && isValidGtin(ean) ? ean : null };
  });
}

// shortcut: na fase 1, o catálogo vem apenas do Hiper.
export async function carregarCatalogo({ hiper, redis = hasIdempotencyStore() ? redisCommand : null } = {}) {
  if (redis) {
    const valor = await redis(["GET", CHAVE_CATALOGO_HIPER]);
    if (valor !== null) {
      const snapshot = JSON.parse(valor);
      if (!Number.isFinite(snapshot?.at) || !Array.isArray(snapshot.produtos)) {
        throw new Error("A cópia do catálogo Hiper está inválida.");
      }
      return Object.defineProperty(snapshot.produtos, "catalogoAntigo", {
        value: Date.now() - snapshot.at >= idadeMaximaSnapshot,
      });
    }
  }

  const fonte = hiper ?? fontePadrao;
  const anterior = cache.get(fonte);
  if (anterior && Date.now() < anterior.expiraEm) return anterior.produtos;

  const entrada = { expiraEm: Infinity };
  entrada.produtos = Promise.resolve().then(async () => {
    try {
      const produtos = await (hiper ?? createHiperClientFromEnv()).listAllProducts();
      const catalogo = normalizarCatalogo(produtos);
      entrada.expiraEm = Date.now() + validade;
      return catalogo;
    } catch (erro) {
      cache.delete(fonte);
      throw erro;
    }
  });
  cache.set(fonte, entrada);
  return entrada.produtos;
}

function tokens(valor) {
  const palavras = String(valor ?? "").normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().match(/[A-Z0-9]+/g) ?? [];
  return palavras.filter((palavra) => !ignorados.has(palavra));
}

export function candidatosPara(item, catalogo, limite = 8) {
  const descricao = new Set(tokens(item.xProd));
  const marcas = new Map();
  for (const { marca } of catalogo) {
    const palavras = tokens(marca);
    if (palavras.length && palavras.every((palavra) => descricao.has(palavra))) {
      marcas.set(palavras.join(" "), palavras);
    }
  }
  const marcaConhecida = marcas.size === 1 ? marcas.values().next().value : [];

  const classificados = [];
  for (const { codigo, nome, marca, ean } of catalogo) {
    const exato = Boolean(ean && ean === item.cEAN);
    const palavras = new Set([...tokens(nome), ...tokens(marca)]);
    if (!exato && !marcaConhecida.every((palavra) => palavras.has(palavra))) continue;

    const pontos = [...palavras].filter((palavra) => descricao.has(palavra)).length;
    if (exato || pontos) classificados.push({ produto: { codigo, nome, marca, ean }, exato, pontos });
  }
  return classificados.sort((a, b) => {
    const diferenca = Number(b.exato) - Number(a.exato) || b.pontos - a.pontos;
    if (diferenca) return diferenca;
    const codigoA = String(a.produto.codigo);
    const codigoB = String(b.produto.codigo);
    return codigoA < codigoB ? -1 : Number(codigoA > codigoB);
  }).slice(0, limite).map(({ produto }) => produto);
}
