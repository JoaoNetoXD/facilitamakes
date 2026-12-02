import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { classifyBarcodes, parseCaptureLine } from "../../lib/integrations/barcode-class.mjs";
import { BARCODE_CLASSES } from "../../lib/integrations/stock-robot-classes.mjs";

export function readCapture(file) {
  const rows = [];
  const seen = new Set();
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    try {
      const row = parseCaptureLine(trimmed);
      if (seen.has(row.codigo)) throw new Error(`Código Hiper duplicado (${row.codigo}).`);
      seen.add(row.codigo);
      rows.push(row);
    } catch (error) {
      throw new Error(`${file}, linha ${index + 1}: ${error.message}`, { cause: error });
    }
  }
  return rows;
}

export function formatCsv(rows) {
  const escape = (value) => {
    let text = String(value ?? "");
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text) && !/^-?\d+$/.test(text)) {
      text = `'${text}`;
    }
    return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `\uFEFF${rows.map((row) => row.map(escape).join(";")).join("\r\n")}\r\n`;
}

const tableFile = new URL("../../lib/integrations/stock-robot-classes.mjs", import.meta.url);

function expandedTable(newClasses) {
  const original = readFileSync(tableFile, "utf8");
  const newline = original.includes("\r\n") ? "\r\n" : "\n";
  const header = original.split("export const BARCODE_CLASSES =", 1)[0];
  const date = new Date().toISOString().slice(0, 10);
  const added = Object.keys(newClasses).length;
  const entries = Object.entries({ ...BARCODE_CLASSES, ...newClasses });
  if (entries.some(([codigo]) => !Number.isSafeInteger(Number(codigo)))) {
    throw new Error("A tabela contém um código Hiper fora do intervalo de inteiros seguros.");
  }
  entries.sort(([a], [b]) => Number(a) - Number(b));
  return header + [
    `// Ampliada em ${date} com ${added} códigos lidos no painel (/produto/cadastro/{guid}, só leitura); DUN, inválido, grade e inativo ficam sem classe.`,
    "export const BARCODE_CLASSES = Object.freeze({",
    ...entries.map(([codigo, classe]) => {
      const key = /^0\d/.test(codigo) ? JSON.stringify(codigo) : codigo;
      return `  ${key}: ${JSON.stringify(classe)},`;
    }),
    "});",
    "",
  ].join(newline);
}

function main() {
  const { values } = parseArgs({ options: {
    capture: { type: "string" }, out: { type: "string" }, names: { type: "string" }, "write-table": { type: "boolean" },
  } });
  if (!values.capture || !values.out) {
    throw new Error("Uso: barcode-classes.mjs --capture <arquivo> --out <diretório> [--names <hiper-live.json>] [--write-table]");
  }
  const rows = readCapture(values.capture);
  const names = new Map(values.names
    ? JSON.parse(readFileSync(values.names, "utf8")).products.map(({ codigo, nome }) => [String(codigo), nome])
    : []);
  const newClasses = {};
  const csv = [["codigo", "classe", "motivo", "eans", "duns", "internos", "invalidos", "matriz", "filial", "nome"]];
  const summary = { total: rows.length, porClasse: {}, porMotivo: {}, jaNaTabela: 0, divergeDaTabela: [] };
  for (const row of rows) {
    const { codigo, matriz, filial } = row;
    const { classe, motivo, eans, duns, internos, invalidos } = classifyBarcodes(row);
    const bucket = classe ?? "sem_classe";
    summary.porClasse[bucket] = (summary.porClasse[bucket] ?? 0) + 1;
    summary.porMotivo[motivo] = (summary.porMotivo[motivo] ?? 0) + 1;
    if (Object.hasOwn(BARCODE_CLASSES, codigo)) {
      summary.jaNaTabela++;
      const classeAtual = BARCODE_CLASSES[codigo];
      if (classe !== classeAtual) summary.divergeDaTabela.push({ codigo, classeAtual, classeCaptura: classe });
    } else if (classe !== null) {
      newClasses[codigo] = classe;
    }
    csv.push([codigo, classe, motivo, eans.join(","), duns.join(","), internos.join(","), invalidos.join(","), matriz, filial, names.get(codigo)]);
  }

  const table = values["write-table"] ? expandedTable(newClasses) : null;
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, "classes-novas.json"), `${JSON.stringify(newClasses, null, 2)}\n`, "utf8");
  writeFileSync(join(values.out, "classificacao.csv"), formatCsv(csv), "utf8");
  writeFileSync(join(values.out, "resumo.json"), `${JSON.stringify(summary, null, 2)}\n`, "utf8");
  if (table !== null) writeFileSync(tableFile, table, "utf8");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
