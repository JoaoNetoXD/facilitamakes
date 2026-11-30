import { fetchJson } from "./http.mjs";

const getRedisConfig = () => {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    return { url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN };
  }
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    return { url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN };
  }
  return {};
};

export const redisCommand = async (args) => {
  const { url, token } = getRedisConfig();
  if (!url || !token) {
    throw new Error(
      "Redis/Upstash não configurado; o envio de pedidos permanece bloqueado para evitar duplicidade.",
    );
  }

  const { body } = await fetchJson(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    // Retrying DEL after an ambiguous response could remove a lock acquired by
    // another worker; retrying SET could overwrite a newer ledger state.
    retries: args[0] === "GET" ? 3 : 0,
    signal: AbortSignal.timeout(2000),
  });
  if (!body || typeof body !== "object" || body.error || !("result" in body)) {
    throw new Error("Redis/Upstash não confirmou o comando de persistência.");
  }
  return body.result;
};

const command = redisCommand;

export const hasIdempotencyStore = () => {
  const { url, token } = getRedisConfig();
  return Boolean(url && token);
};

export async function claimEvent(key, ttlSeconds = 0) {
  const value = JSON.stringify({ state: "processing", claimedAt: Date.now() });
  const result = await command(["SET", key, value, "NX", ...(ttlSeconds > 0 ? ["EX", ttlSeconds] : [])]);
  if (result !== "OK" && result !== null) throw new Error("Resposta inesperada ao reservar evento.");
  return result === "OK";
}

export async function getEventState(key) {
  const value = await command(["GET", key]);
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return { state: String(value) };
  }
}

export async function completeEvent(key, value, ttlSeconds = 0) {
  // Keep order identifiers until an explicit reconciliation/retention policy
  // removes them; expiration must not allow a paid event to create a sale twice.
  const result = await command(["SET", key, JSON.stringify(value), ...(ttlSeconds > 0 ? ["EX", ttlSeconds] : [])]);
  if (result !== "OK") throw new Error("Redis/Upstash não confirmou a gravação do evento.");
}

export async function releaseEvent(key) {
  await command(["DEL", key]);
}
