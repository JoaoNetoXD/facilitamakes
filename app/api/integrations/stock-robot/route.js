import { NextResponse } from "next/server";
import { compactReport, createRobotStoreFromEnv, formatRobotReport, runStockRobotFromEnv } from "../../../../lib/integrations/stock-robot.mjs";

export const runtime = "nodejs";
export const maxDuration = 300;

const store = createRobotStoreFromEnv();
const authorized = (request) => {
  const expected = process.env.SYNC_SECRET || process.env.CRON_SECRET;
  if (!expected) return false;
  return request.headers.get("authorization") === `Bearer ${expected}`;
};

// Rodada manual (o agendamento usa a função privada em ./scheduled). ?report=1 devolve o último relatório quando há Redis.
export async function POST(request) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    if (new URL(request.url).searchParams.get("report") === "1") {
      const last = await store.getReport();
      return NextResponse.json({ ok: Boolean(last), report: last && formatRobotReport(last), last });
    }
    const report = await runStockRobotFromEnv({ store });
    console.log("[stock-robot]", compactReport(report));
    return NextResponse.json({
      ok: !report.stopped || report.stopped.code === "desligado",
      mode: report.mode,
      stopped: report.stopped,
      report: formatRobotReport(report),
      resumo: report.resumo,
      writes: report.writes,
    });
  } catch (error) {
    console.error("[stock-robot]", { message: error.message, status: error.status });
    return NextResponse.json({ ok: false, error: "robot_failed", message: error.message }, { status: 500 });
  }
}

export const GET = POST;
