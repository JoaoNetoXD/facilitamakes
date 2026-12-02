// Webhook "Loja virtual" do Hiper (Estoque, Pedido de venda, Produto). Não tem assinatura e o formato
// não está documentado em público (busca de 30/11/2026): o payload só diz QUAIS produtos reler.
// Quantidade do payload nunca é usada; a verdade vem da API do Hiper e do painel.

import { timingSafeEqual } from "node:crypto";

export function checkHiperWebhookToken(expectedToken, providedToken) {
  if (expectedToken === undefined) return { ok: true, warnMissingToken: true };
  if (typeof expectedToken !== "string" || [...expectedToken].length < 16 || typeof providedToken !== "string") {
    return { ok: false, warnMissingToken: false };
  }
  const expected = Buffer.from(expectedToken);
  const provided = Buffer.from(providedToken);
  return { ok: expected.length === provided.length && timingSafeEqual(expected, provided), warnMissingToken: false };
}

const CODE_KEYS = /^(codigo|codigoproduto|codigodoproduto|codigointerno|produtocodigo)$/i;
const ID_KEYS = /^(produtoid|idproduto|iddoproduto|produtoprimarioid)$/i;
const MAX_DEPTH = 6;
const MAX_NODES = 2000;
const code = (value) => (typeof value === "number" && Number.isSafeInteger(value) && value > 0) || (typeof value === "string" && /^\d{1,12}$/.test(value.trim())) ? String(value).trim() : null;
const id = (value) => (typeof value === "string" && /^[\w-]{1,64}$/.test(value.trim())) || (typeof value === "number" && Number.isSafeInteger(value)) ? String(value).trim() : null;

// Aceita objeto único, lista, envelopes ({dados|data|produtos|itens: ...}) e chaves PT/camelCase/PascalCase.
export function extractHiperHints(payload, { maxCodes = 30 } = {}) {
  const codes = new Set(), ids = new Set();
  let nodes = 0;
  const walk = (value, depth, parentKey) => {
    if (depth > MAX_DEPTH || ++nodes > MAX_NODES || value == null || typeof value !== "object") return;
    for (const [key, child] of Array.isArray(value) ? value.map((v) => [parentKey, v]) : Object.entries(value)) {
      if (!Array.isArray(value)) {
        if (CODE_KEYS.test(key) && code(child)) codes.add(code(child));
        else if (ID_KEYS.test(key) && id(child)) ids.add(id(child));
        // {produto: {id}} ou {produtos: [{id}]}: "id" só conta dentro de algo chamado produto.
        else if (/^id$/i.test(key) && /produto/i.test(parentKey || "") && id(child)) ids.add(id(child));
      }
      if (child && typeof child === "object") walk(child, depth + 1, Array.isArray(value) ? parentKey : key);
    }
  };
  walk(payload, 0, "");
  return { codes: [...codes].slice(0, maxCodes), ids: [...ids].slice(0, maxCodes) };
}

// Só nomes de chave (até 2 níveis), para aprender o formato pelo log sem gravar dados.
export function payloadShape(payload) {
  if (payload == null || typeof payload !== "object") return typeof payload;
  const keys = new Set();
  const visit = (value, prefix, depth) => {
    const node = Array.isArray(value) ? value[0] : value;
    if (!node || typeof node !== "object" || depth > 2) return;
    for (const [key, child] of Object.entries(node).slice(0, 50)) {
      const list = Array.isArray(value) ? "[]" : "";
      const path = prefix ? `${prefix}${list}.${key}` : `${list ? "[]." : ""}${key}`;
      keys.add(path);
      visit(child, path, depth + 1);
    }
  };
  visit(payload, "", 0);
  return [...keys].sort();
}

// shortcut: trava em memória por instância; várias instâncias quentes podem rodar juntas. Trocar por Redis se o Hiper mandar rajadas.
export function createWebhookThrottle({ minIntervalMs = 60000, maxPending = 30, clock = () => Date.now() } = {}) {
  let lastRunAt = -Infinity, running = false;
  const pending = { codes: new Set(), ids: new Set() };
  return {
    // Junta as dicas e devolve o lote a rodar agora, ou null se ficou na fila.
    offer(hints) {
      for (const kind of ["codes", "ids"]) for (const value of hints[kind] || []) if (pending[kind].size < maxPending) pending[kind].add(value);
      if (running || clock() - lastRunAt < minIntervalMs || (!pending.codes.size && !pending.ids.size)) return null;
      const batch = { codes: [...pending.codes], ids: [...pending.ids] };
      pending.codes.clear();
      pending.ids.clear();
      running = true;
      lastRunAt = clock();
      return batch;
    },
    done() { running = false; },
    pendingSize: () => pending.codes.size + pending.ids.size,
  };
}
