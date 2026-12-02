import { waitUntil } from "@vercel/functions";
import { NextResponse } from "next/server";
import { checkHiperWebhookToken, createWebhookThrottle, extractHiperHints, payloadShape } from "../../../../lib/integrations/hiper-webhook.mjs";
import { compactReport, createRobotStoreFromEnv, resolveRobotMode, runStockRobotFromEnv } from "../../../../lib/integrations/stock-robot.mjs";

export const runtime = "nodejs";
export const maxDuration = 300;

const store = createRobotStoreFromEnv();
const throttle = createWebhookThrottle();
let warnedMissingToken = false;

// O payload escolhe o que reler; quantidade e saldo vêm sempre da API do Hiper e do painel.
export async function POST(request) {
  const { ok, warnMissingToken } = checkHiperWebhookToken(process.env.HIPER_WEBHOOK_TOKEN, new URL(request.url).searchParams.get("t"));
  if (!ok) {
    console.warn("[hiper-webhook] token_invalido");
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (warnMissingToken && !warnedMissingToken) {
    warnedMissingToken = true;
    console.warn("[hiper-webhook] sem_token");
  }

  let payload = null;
  try {
    const text = (await request.text()).slice(0, 256 * 1024);
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = "nao_json";
  }
  const hints = payload && typeof payload === "object" ? extractHiperHints(payload) : { codes: [], ids: [] };
  console.log("[hiper-webhook]", JSON.stringify({ shape: payloadShape(payload), codes: hints.codes.length, ids: hints.ids.length }));

  let mode = "simulate";
  try { mode = resolveRobotMode(process.env.STOCK_ROBOT_MODE); } catch { mode = "off"; }
  if (mode === "off") return NextResponse.json({ ok: true, ignored: "robo_desligado" });

  const batch = throttle.offer(hints);
  if (batch) {
    waitUntil(runStockRobotFromEnv({ store, hints: batch })
      .then((report) => console.log("[hiper-webhook]", compactReport(report)))
      .catch((error) => console.error("[hiper-webhook]", { message: error.message, status: error.status }))
      .finally(() => throttle.done()));
  }
  // Fila em memória: se nenhum webhook novo chegar, a rotação de 15 min cobre esses códigos.
  return NextResponse.json({ ok: true, queued: !batch, codes: hints.codes.length, ids: hints.ids.length });
}

// Alguns painéis testam a URL com GET antes de salvar.
export const GET = () => NextResponse.json({ ok: true });
