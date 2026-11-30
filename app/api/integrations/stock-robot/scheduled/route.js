import { handleSchedule } from "@vercel/schedules";
import { compactReport, createRobotStoreFromEnv, runStockRobotFromEnv } from "../../../../../lib/integrations/stock-robot.mjs";

export const runtime = "nodejs";
export const maxDuration = 300;

const store = createRobotStoreFromEnv();

// Função privada (trigger schedule/v1beta em vercel.json): só o agendador da Vercel chama, sem segredo.
// scheduledAt não inclui o jitter, então cada ocorrência de 15 min pega sempre a mesma fatia.
export const POST = handleSchedule(async (metadata) => {
  const report = await runStockRobotFromEnv({ store, sliceAt: metadata.scheduledAt.getTime() });
  console.log("[stock-robot]", compactReport(report));
  // Sem retry em alvo function: erro vira 500 no histórico; rodada parada só aparece no log.
});
