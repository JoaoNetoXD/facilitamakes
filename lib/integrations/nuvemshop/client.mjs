import { fetchJson, sleep } from "../http.mjs";

const DEFAULT_API_BASE = "https://api.nuvemshop.com.br/v1";

export class NuvemshopClient {
  constructor({
    storeId,
    accessToken,
    userAgent = "FacilitaMakesSync/1.0 (facilitamakes4.lojavirtualnuvem.com.br)",
    apiBase = DEFAULT_API_BASE,
  } = {}) {
    if (!storeId) throw new Error("NUVEMSHOP_STORE_ID não configurada.");
    if (!accessToken) throw new Error("NUVEMSHOP_ACCESS_TOKEN não configurada.");

    this.storeId = storeId;
    this.accessToken = accessToken;
    this.userAgent = userAgent;
    this.baseUrl = `${apiBase.replace(/\/$/, "")}/${storeId}`;
    this.lastRequestAt = 0;
  }

  async throttle() {
    const elapsed = Date.now() - this.lastRequestAt;
    if (elapsed < 550) await sleep(550 - elapsed);
    this.lastRequestAt = Date.now();
  }

  async request(path, options = {}) {
    await this.throttle();

    const headers = new Headers(options.headers || {});
    headers.set("Authentication", `bearer ${this.accessToken}`);
    headers.set("User-Agent", this.userAgent);
    headers.set("Accept", "application/json");

    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    return fetchJson(`${this.baseUrl}${path}`, {
      ...options,
      headers,
      retries: options.retries ?? (String(options.method || "GET").toUpperCase() === "POST" ? 0 : 5),
      baseDelayMs: 600,
    });
  }

  async listAll(path, { perPage = 200, maxPages = 1000 } = {}) {
    const records = [];

    for (let page = 1; page <= maxPages; page += 1) {
      const separator = path.includes("?") ? "&" : "?";
      const { body, headers } = await this.request(
        `${path}${separator}page=${page}&per_page=${perPage}`,
      );
      if (!Array.isArray(body)) throw new Error("Resposta de listagem Nuvemshop inválida; leitura completa não confirmada.");
      const batch = body;
      records.push(...batch);
      const totalHeader = headers?.get("x-total-count");
      if (totalHeader != null) {
        const total = Number(totalHeader);
        if (!/^\d+$/.test(totalHeader) || !Number.isSafeInteger(total) || records.length > total ||
            (batch.length < perPage && records.length < total)) {
          throw new Error("Total da listagem Nuvemshop diverge; leitura parcial não pode ser usada para sincronização.");
        }
        if (records.length === total) return records;
      }
      if (batch.length < perPage) return records;
    }

    throw new Error("Limite de páginas Nuvemshop atingido; listagem parcial não pode ser usada para sincronização.");
  }

  listProducts() {
    return this.listAll("/products");
  }

  listCategories() {
    return this.listAll("/categories");
  }

  async createProduct(payload) {
    const { body } = await this.request("/products", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return body;
  }

  async updateProduct(productId, payload) {
    const { body } = await this.request(`/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return body;
  }

  async updateVariant(productId, variantId, payload) {
    const { body } = await this.request(
      `/products/${productId}/variants/${variantId}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
    return body;
  }

  async createCategory(name) {
    const { body } = await this.request("/categories", {
      method: "POST",
      body: JSON.stringify({ name: { pt: name } }),
    });
    return body;
  }

  // Pedidos criados desde `sinceIso`, todas as páginas. A Nuvemshop responde 404 ("Last page is N") depois da última página.
  async listRecentOrders(sinceIso, { perPage = 200, maxPages = 50 } = {}) {
    const records = [];
    for (let page = 1; page <= maxPages; page += 1) {
      let body;
      try {
        ({ body } = await this.request(`/orders?created_at_min=${encodeURIComponent(sinceIso)}&fields=id,status,created_at,products&page=${page}&per_page=${perPage}`));
      } catch (error) {
        if (error.status === 404 && /last page/i.test(JSON.stringify(error.body ?? ""))) return records;
        throw error;
      }
      if (!Array.isArray(body)) throw new Error("Resposta de pedidos Nuvemshop inválida; leitura completa não confirmada.");
      records.push(...body);
      if (body.length < perPage) return records;
    }
    throw new Error("Limite de páginas de pedidos atingido; leitura parcial não pode ser usada.");
  }

  async getOrder(orderId) {
    const { body } = await this.request(`/orders/${orderId}`);
    return body;
  }

  async createWebhook(event, url) {
    const { body } = await this.request("/webhooks", {
      method: "POST",
      body: JSON.stringify({ event, url }),
    });
    return body;
  }

  listWebhooks() {
    return this.listAll("/webhooks");
  }
}

export const createNuvemshopClientFromEnv = () =>
  new NuvemshopClient({
    storeId: process.env.NUVEMSHOP_STORE_ID,
    accessToken: process.env.NUVEMSHOP_ACCESS_TOKEN,
    userAgent: process.env.NUVEMSHOP_USER_AGENT,
  });
