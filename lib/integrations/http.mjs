const DEFAULT_RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const IDEMPOTENT_METHODS = new Set(["GET", "HEAD", "OPTIONS", "PUT", "DELETE"]);

const safeUrl = (url) => String(url).replace(
  /(\/auth\/gerar-token\/)[^/?#]+/i, "$1[redacted]",
);

export const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const responseBody = async (response) => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export class IntegrationHttpError extends Error {
  constructor(message, { status, body, url, method }) {
    super(message);
    this.name = "IntegrationHttpError";
    this.status = status;
    this.body = body;
    this.url = safeUrl(url);
    this.method = method;
  }
}

export async function fetchJson(
  url,
  {
    retries,
    retryableStatus = DEFAULT_RETRYABLE_STATUS,
    baseDelayMs = 500,
    ...options
  } = {},
) {
  const method = String(options.method || "GET").toUpperCase();
  // A timeout after POST may mean the remote creation succeeded. Only an
  // explicitly idempotent caller (e.g. Redis commands) may opt into retries.
  retries ??= IDEMPOTENT_METHODS.has(method) ? 4 : 0;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, options);
      const body = await responseBody(response);

      if (response.ok) {
        return { body, headers: response.headers, status: response.status };
      }

      const error = new IntegrationHttpError(
        `${method} ${safeUrl(url)} respondeu com HTTP ${response.status}`,
        { status: response.status, body, url, method },
      );

      if (!retryableStatus.has(response.status) || attempt === retries) {
        throw error;
      }

      lastError = error;
      const retryAfterHeader = response.headers.get("retry-after");
      const retryAfter = retryAfterHeader == null ? NaN : Number(retryAfterHeader);
      const delay = Number.isFinite(retryAfter) && retryAfter >= 0
        ? retryAfter * 1000
        : baseDelayMs * 2 ** attempt + Math.floor(Math.random() * 150);

      await sleep(delay);
    } catch (error) {
      if (error instanceof IntegrationHttpError) throw error;

      lastError = error;
      if (attempt === retries) throw error;
      await sleep(baseDelayMs * 2 ** attempt + Math.floor(Math.random() * 150));
    }
  }

  throw lastError;
}
