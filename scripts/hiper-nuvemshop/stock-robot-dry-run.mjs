import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { buildStockReconciliationPlan } from "../../lib/integrations/stock-reconciliation.mjs";
import { BARCODE_CLASSES } from "../../lib/integrations/stock-robot-classes.mjs";
import { planRound } from "../../lib/integrations/stock-robot.mjs";
import { formatCsv, readCapture } from "./barcode-classes.mjs";

function summarize({ result, planned, plannedRaises }) {
  const bloqueadoPorMotivo = {};
  for (const { reason } of result.subirBloqueado) {
    bloqueadoPorMotivo[reason] = (bloqueadoPorMotivo[reason] ?? 0) + 1;
  }
  return {
    subir: { variants: plannedRaises.length, pecas: plannedRaises.reduce((sum, row) => sum + row.target - row.site, 0) },
    baixar: { variants: planned.length, pecas: planned.reduce((sum, row) => sum + row.site - row.target, 0) },
    bloqueadoPorMotivo,
    divergente: result.divergente.length,
    semLeitura: result.semLeitura.length,
  };
}

export function dryRun({ nuvemSnapshot, hiperSnapshot, capture, extraClasses = {} }) {
  if (!capture.length) throw new Error("A captura está vazia. É necessária uma leitura para definir a data de referência.");
  // Referência = o mais recente entre leituras e fotos; foto tirada depois da leitura não pode parecer "do futuro".
  const snapshotTimes = [nuvemSnapshot?.summary?.generatedAt, hiperSnapshot?.summary?.generatedAt].map((value) => Date.parse(value)).filter(Number.isFinite);
  const now = [...snapshotTimes, ...capture.map((row) => Date.parse(row.at))].reduce((a, b) => Math.max(a, b), -Infinity);
  const at = new Date(now).toISOString();
  const plan = buildStockReconciliationPlan({
    nuvemSnapshot, hiperSnapshot, orderSnapshot: { storeCapabilities: { has_multicd: false } }, now,
  });
  const hiperById = new Map(hiperSnapshot.products.map((row) => [String(row.id), row]));
  const linkedBySku = new Map();
  for (const row of [...plan.reductions, ...plan.increasesBlocked, ...plan.unchanged]) {
    const codigo = hiperById.get(String(row.hiperProductId))?.codigo;
    if (row.published === true && row.hiperProductId && codigo != null && String(codigo).trim()) {
      linkedBySku.set(row.sku, String(codigo));
    }
  }
  const linkedCodes = new Set(linkedBySku.values());
  const slice = capture.map(({ codigo }) => codigo).filter((codigo) => linkedCodes.has(codigo));
  const hiperCodes = new Set(hiperSnapshot.products.map(({ codigo }) => String(codigo)));
  const leiturasDescartadas = { saldoNegativo: [], guidDiferente: [], foraDaApi: [] };
  const readings = {};
  for (const { codigo, matriz, filial, produtoId } of capture) {
    const source = hiperById.get(produtoId);
    if (matriz < 0 || filial < 0) leiturasDescartadas.saldoNegativo.push(codigo);
    else if (!hiperCodes.has(codigo)) leiturasDescartadas.foraDaApi.push(codigo);
    else if (!source || source.removido || String(source.codigo) !== codigo) leiturasDescartadas.guidDiferente.push(codigo);
    else if (!Number.isSafeInteger(matriz + filial)) (leiturasDescartadas.saldoInvalido ??= []).push(codigo);
    else readings[codigo] = { matriz, filial, produtoId, at };
  }
  const input = { plan, hiperById, readings, slice, maxChanges: Infinity, now, reserved: new Map(), increases: true };
  const antes = summarize(planRound({ ...input, classes: BARCODE_CLASSES }));
  const classes = { ...BARCODE_CLASSES, ...extraClasses };
  const round = planRound({ ...input, classes });
  const depois = summarize(round);
  return {
    summary: {
      referencia: at,
      leituras: "As leituras aceitas são tratadas como frescas na data de referência (a mais recente entre as leituras e os snapshots).",
      leiturasDescartadas,
      pedidosOnline: "Pedidos online não considerados na simulação.",
      antes,
      depois,
      ganho: { variants: depois.subir.variants - antes.subir.variants, pecas: depois.subir.pecas - antes.subir.pecas },
    },
    raises: round.plannedRaises.map((row) => ({ ...row, classe: classes[row.codigo] })),
    blocked: round.result.subirBloqueado.map((row) => ({ ...row, codigo: linkedBySku.get(row.sku) })),
  };
}

function main() {
  const { values } = parseArgs({ options: {
    nuvem: { type: "string" }, hiper: { type: "string" }, capture: { type: "string" },
    out: { type: "string" }, "extra-classes": { type: "string" },
  } });
  if (!values.nuvem || !values.hiper || !values.capture || !values.out) {
    throw new Error("Uso: stock-robot-dry-run.mjs --nuvem <nuvemshop-live.json> --hiper <hiper-live.json> --capture <arquivo> --out <diretório> [--extra-classes <classes-novas.json>]");
  }
  const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
  const { summary, raises, blocked } = dryRun({
    nuvemSnapshot: readJson(values.nuvem), hiperSnapshot: readJson(values.hiper), capture: readCapture(values.capture),
    extraClasses: values["extra-classes"] ? readJson(values["extra-classes"]) : undefined,
  });
  const subir = [["codigo", "sku", "nome", "site", "matriz", "filial", "alvo", "pecas", "classe"],
    ...raises.map(({ codigo, sku, nome, site, matriz, filial, target, classe }) => [codigo, sku, nome, site, matriz, filial, target, target - site, classe])];
  const bloqueados = [["codigo", "sku", "nome", "site", "matriz", "filial", "motivo"],
    ...blocked.map(({ codigo, sku, nome, site, matriz, filial, reason }) => [codigo, sku, nome, site, matriz, filial, reason])];
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, "dry-run.json"), `${JSON.stringify(summary, null, 2)}\n`, "utf8");
  writeFileSync(join(values.out, "subir-depois.csv"), formatCsv(subir), "utf8");
  writeFileSync(join(values.out, "ainda-bloqueados.csv"), formatCsv(bloqueados), "utf8");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
