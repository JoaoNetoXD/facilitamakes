import test from "node:test";
import assert from "node:assert/strict";
import { classifyBarcodes, parseCaptureLine } from "../lib/integrations/barcode-class.mjs";
import { formatCsv } from "../scripts/hiper-nuvemshop/barcode-classes.mjs";

const codigo = "900001";
const classify = (codes, fields = {}) => classifyBarcodes({ codigo, codes, ...fields });

test("deduplica o EAN da NIVEA, descarta o próprio código e ignora entradas vazias", () => {
  assert.deepEqual(classify([" 0000042389248 ", "42389248", "000900001", " "]), {
    classe: "um_ean", motivo: "ok", eans: ["42389248"], duns: [], internos: [], invalidos: [],
  });
});

test("preserva códigos alfanuméricos em inválidos", () => {
  assert.deepEqual(classify([" ABC-12 "]), {
    classe: null, motivo: "codigo_invalido", eans: [], duns: [], internos: [], invalidos: ["ABC-12"],
  });
});

test("classifica lista vazia ou só com códigos internos como sem EAN comercial", () => {
  assert.deepEqual(classify(["9990000012398", "000004242", "900001"]), {
    classe: "sem_ean_comercial", motivo: "so_codigo_interno", eans: [], duns: [], internos: ["9990000012398", "4242"], invalidos: [],
  });
  assert.equal(classify([]).classe, "sem_ean_comercial");
});

test("DUN-14 válido tem prioridade sobre inválidos e EANs", () => {
  assert.deepEqual(classify(["017898506254221", "42389249", "4006381333931"]), {
    classe: null, motivo: "dun", eans: ["4006381333931"], duns: ["17898506254221"], internos: [], invalidos: ["42389249"],
  });
});

test("dígito verificador incorreto e comprimento incompatível bloqueiam a classe", () => {
  assert.deepEqual(classify(["017898506254222", "123456789", "42389248"]), {
    classe: null, motivo: "codigo_invalido", eans: ["42389248"], duns: [], internos: [], invalidos: ["17898506254222", "123456789"],
  });
});

test("quatro EANs válidos de 8, 12 e 13 dígitos ficam em revisão de tons", () => {
  assert.deepEqual(classify(["5901234123457", "42389248", "123456789012", "4006381333931"]), {
    classe: "varios_eans_revisar_tons", motivo: "varios_eans", eans: ["123456789012", "4006381333931", "42389248", "5901234123457"],
    duns: [], internos: [], invalidos: [],
  });
});

test("grade tem prioridade sobre inativo e ambos têm prioridade sobre os códigos de barras", () => {
  const codes = ["17898506254221", "42389249", "42389248"];
  const barcodes = { eans: ["42389248"], duns: ["17898506254221"], internos: [], invalidos: ["42389249"] };
  assert.deepEqual(classify(codes, { tipo: "Produto com grade", situacao: "Inativo" }), {
    classe: null, motivo: "grade_no_hiper", ...barcodes,
  });
  assert.deepEqual(classify(codes, { situacao: "Inativo" }), { classe: null, motivo: "inativo_no_hiper", ...barcodes });
});

test("lê inteiros pt-BR, saldos negativos e preserva os zeros do código Hiper", () => {
  const at = "2026-12-02T12:58:00.000-03:00";
  assert.deepEqual(parseCaptureLine(` 0900001|g1|42389248, 4006381333931 |1|1.234|-3|S|A|${at}`), {
    codigo: "0900001", produtoId: "g1", codes: ["42389248", "4006381333931"], incl: true, matriz: 1234, filial: -3, tipo: "S", situacao: "A", at,
  });
  const empty = parseCaptureLine(`900002|g2||0|0|0|Produto com grade|Inativo|${at}`);
  assert.deepEqual(empty, { codigo: "900002", produtoId: "g2", codes: [], incl: false, matriz: 0, filial: 0, tipo: "Produto com grade", situacao: "Inativo", at });
});

test("protege células de texto com prefixos de fórmula e mantém inteiros", () => {
  assert.equal(
    formatCsv([["=1+1", "+1", "-nome", "@nome", "\ttexto", "\rtexto", "=\"a;b\"", "-3", "0042", -3]]),
    "\uFEFF'=1+1;'+1;'-nome;'@nome;'\ttexto;\"'\rtexto\";\"'=\"\"a;b\"\"\";-3;0042;-3\r\n",
  );
});

test("rejeita campos ausentes, código não numérico, data inválida e saldos malformados", () => {
  const valid = "900001|g1||0|12|0|S|A|2026-12-02T15:58:00.000Z";
  assert.throws(() => parseCaptureLine(valid + "|extra"), /9 campos/);
  assert.throws(() => parseCaptureLine("900001|g1"), /9 campos/);
  assert.throws(() => parseCaptureLine(valid.replace(codigo, "9e5")), /só dígitos/);
  assert.throws(() => parseCaptureLine(valid.replace("g1", "")), /ID do produto/);
  assert.throws(() => parseCaptureLine(valid.replace("||0|", "||2|")), /incl/);
  for (const date of ["ontem", "2026-12-02", "2026-02-30T15:58:00Z"]) {
    assert.throws(() => parseCaptureLine(valid.replace("2026-12-02T15:58:00.000Z", date)), /Data da leitura inválida/);
  }
  assert.throws(() => parseCaptureLine(valid.replace("|12|", "|1,2|")), /MATRIZ/);
  assert.throws(() => parseCaptureLine(valid.replace("|0|S|", "|1.23|S|")), /FILIAL/);
});
