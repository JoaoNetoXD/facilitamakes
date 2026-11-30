import { fetchJson, IntegrationHttpError } from "../http.mjs";

const DEFAULT_BASE_URL = "https://ms-ecommerce.hiper.com.br/api/v1";

const isLastPageResponse = (error) =>
  error instanceof IntegrationHttpError &&
  error.status === 400 &&
  /nenhum produto encontrado/i.test(
    typeof error.body === "string"
      ? error.body
      : JSON.stringify(error.body || {}),
  );

export class HiperClient {
  constructor({ securityKey, baseUrl = DEFAULT_BASE_URL } = {}) {
    if (!securityKey) throw new Error("HIPER_SECURITY_KEY não configurada.");

    this.securityKey = securityKey;
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.token = null;
  }

  async authenticate() {
    const { body } = await fetchJson(
      `${this.baseUrl}/auth/gerar-token/${encodeURIComponent(this.securityKey)}`,
      { retries: 2 },
    );

    const token = body?.token || body?.access_token || body;
    if (typeof token !== "string" || token.length < 20) {
      throw new Error("O Hiper não devolveu um token de autenticação válido.");
    }

    this.token = token;
    return token;
  }

  async request(path, options = {}) {
    if (!this.token) await this.authenticate();

    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${this.token}`);
    headers.set("Accept", "application/json");

    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    try {
      return await fetchJson(`${this.baseUrl}${path}`, { ...options, headers });
    } catch (error) {
      if (error instanceof IntegrationHttpError && error.status === 401) {
        await this.authenticate();
        headers.set("Authorization", `Bearer ${this.token}`);
        return fetchJson(`${this.baseUrl}${path}`, { ...options, headers });
      }
      throw error;
    }
  }

  async listProductsPage({ syncPoint = 0, page = 1 } = {}) {
    const query = new URLSearchParams({
      pontoDeSincronizacao: String(syncPoint),
      pagina: String(page),
    });

    try {
      const { body } = await this.request(
        `/produtos/listagemDeProdutos?${query.toString()}`,
      );
      const products = Array.isArray(body) ? body : body?.produtos;
      if (!Array.isArray(products)) throw new Error("Resposta de catálogo Hiper inválida; leitura completa não confirmada.");
      return products;
    } catch (error) {
      if (isLastPageResponse(error)) return [];
      throw error;
    }
  }

  async listAllProducts({ syncPoint = 0, maxPages = 1000, concurrency = 1, onPageGroup } = {}) {
    if (!Number.isSafeInteger(maxPages) || maxPages < 1 || !Number.isSafeInteger(concurrency) || concurrency < 1 || concurrency > 6) {
      throw new Error("Limite ou concorrência de páginas Hiper inválidos.");
    }
    const products = [];
    for (let firstPage = 1; firstPage <= maxPages; firstPage += concurrency) {
      const pages = Array.from({ length: Math.min(concurrency, maxPages - firstPage + 1) }, (_, index) => firstPage + index);
      const batches = await Promise.all(pages.map(page => this.listProductsPage({ syncPoint, page })));
      const firstEmpty = batches.findIndex(batch => batch.length === 0);
      if (firstEmpty >= 0 && batches.slice(firstEmpty + 1).some(batch => batch.length > 0)) throw new Error("Paginação Hiper inconsistente: página vazia seguida de produtos.");
      for (const batch of batches) products.push(...batch);
      onPageGroup?.({ firstPage, lastPage: pages.at(-1), rows: batches.reduce((sum, batch) => sum + batch.length, 0) });
      if (firstEmpty >= 0) return products;
    }
    throw new Error("Limite de páginas Hiper atingido; catálogo parcial não pode ser usado para sincronização.");
  }

  async getStock(productId, options = {}) {
    const query = new URLSearchParams({ ProdutoId: String(productId) });
    const { body } = await this.request(
      `/estoques/pontoDeSincronizacao?${query.toString()}`,
      options,
    );
    return body;
  }

  async createSalesOrder(order) {
    const { body } = await this.request("/pedido-de-venda/", {
      method: "POST",
      body: JSON.stringify(order),
      retries: 0,
    });
    return body;
  }

  async getSalesOrderEvents(orderId) {
    const { body } = await this.request(
      `/pedido-de-venda/eventos/${encodeURIComponent(orderId)}`,
    );
    return body;
  }

  async cancelSalesOrder(orderId) {
    const { body } = await this.request(
      `/pedido-de-venda/cancelar/${encodeURIComponent(orderId)}`,
      { method: "PUT", retries: 0 },
    );
    return body;
  }
}

export const createHiperClientFromEnv = () =>
  new HiperClient({ securityKey: process.env.HIPER_SECURITY_KEY });
