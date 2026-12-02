import { isValidGtin } from "./gtin.mjs";

const digits = /^\d+$/;
const stripZeros = (value) => value.replace(/^0+(?=\d)/, "");

export function classifyBarcodes({ codigo, codes, tipo = "S", situacao = "A" }) {
  const codigoInterno = stripZeros(String(codigo).trim());
  const eans = new Set(), duns = [], internos = [], invalidos = [];
  for (const code of codes) {
    const trimmed = String(code).trim();
    if (!trimmed) continue;
    if (!digits.test(trimmed)) {
      invalidos.push(trimmed);
      continue;
    }
    const value = stripZeros(trimmed);
    if (value === codigoInterno) continue;
    // EAN-8 com zero na frente (08782991) continua EAN: confere o dígito no valor como veio.
    const valid = isValidGtin(trimmed) || isValidGtin(value);
    if (value.length === 13 && value.startsWith("999")) internos.push(value);
    else if (!valid) (value.length < 8 ? internos : invalidos).push(value);
    else if (value.length === 14) duns.push(value);
    else eans.add(value);
  }

  // DUN da caixa do mesmo item (17898449400204 embala 7898449400207) não cria outra identidade e nunca vira EAN.
  const wraps = (dun) => [...eans].some((ean) => dun.slice(1, 13) === ean.padStart(13, "0").slice(0, 12));
  const barcodes = { eans: [...eans].sort(), duns, internos, invalidos };
  if (tipo !== "S") return { classe: null, motivo: "grade_no_hiper", ...barcodes };
  if (situacao !== "A") return { classe: null, motivo: "inativo_no_hiper", ...barcodes };
  if (duns.some((dun) => !wraps(dun))) return { classe: null, motivo: "dun", ...barcodes };
  if (invalidos.length) return { classe: null, motivo: "codigo_invalido", ...barcodes };
  // Mais de uma etiqueta 999 da loja no mesmo código = possível grade de tons escondida.
  if (new Set(internos.filter((code) => code.length === 13 && code.startsWith("999"))).size > 1) {
    return { classe: "varios_eans_revisar_tons", motivo: "varios_codigos_internos", ...barcodes };
  }
  if (!eans.size) return { classe: "sem_ean_comercial", motivo: "so_codigo_interno", ...barcodes };
  if (eans.size === 1) return { classe: "um_ean", motivo: "ok", ...barcodes };
  return { classe: "varios_eans_revisar_tons", motivo: "varios_eans", ...barcodes };
}

function parseStock(value, field) {
  const stock = Number(value.replaceAll(".", ""));
  if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(value) || !Number.isSafeInteger(stock)) {
    throw new Error(`Saldo de ${field} inválido.`);
  }
  return stock;
}

export function parseCaptureLine(line) {
  const fields = line.split("|").map((value) => value.trim());
  if (fields.length !== 9) throw new Error("Esperados 9 campos separados por |.");
  const [codigo, produtoId, codes, incl, matriz, filial, tipo, situacao, at] = fields;
  if (!digits.test(codigo)) throw new Error("Código Hiper deve conter só dígitos.");
  if (!produtoId) throw new Error("ID do produto ausente.");
  if (incl !== "0" && incl !== "1") throw new Error("Campo incl deve ser 0 ou 1.");

  const iso = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;
  const date = iso.exec(at)?.[1];
  const day = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(Date.parse(at)) || !Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date) {
    throw new Error("Data da leitura inválida. Use um timestamp ISO com fuso horário.");
  }

  return {
    codigo, produtoId, codes: codes ? codes.split(",").map((code) => code.trim()) : [],
    incl: incl === "1", matriz: parseStock(matriz, "MATRIZ"), filial: parseStock(filial, "FILIAL"), tipo, situacao, at,
  };
}
