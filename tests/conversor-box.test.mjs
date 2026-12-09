import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { converter, lerNota, tamanhoDoBox } from "../lib/nota-fiscal/conversor-box.mjs";

const fixture = (nome) => readFileSync(new URL(`./fixtures/conversor-nota/${nome}.xml`, import.meta.url), "utf8");
const castro = fixture("nota-castro-5754");
const fornecedorB = fixture("fornecedor-b");
const itensCastro = Object.fromEntries(lerNota(castro).itens.map((item) => [item.cProd, item]));
const ajustesAD103 = {
  AD103: {
    cores: [
      { nome: "200", ean: "7891000002001", qtd: 4 },
      { nome: "250", ean: itensCastro.COR250.cEAN, qtd: 4 },
      { nome: "300", ean: itensCastro.COR300.cEAN, qtd: 4 },
    ],
  },
};
const ajustesBX900 = { BX900: { cores: [{ nome: "Cor 1", qtd: 25 }, { nome: "Cor 2", qtd: 20 }, { nome: "Cor 3", qtd: 15 }] } };
const detalhes = /<det\b[^>]*>[\s\S]*?<\/det>/g;
const campo = (xml, nome) => xml.match(new RegExp(`<${nome}>([^<]*)</${nome}>`))[1];
const localizar = (xml, codigo) => xml.match(detalhes).find((det) => campo(det, "cProd") === codigo);
const somaEmCentavos = (dets, nome) => dets.reduce((soma, det) => soma + Number(campo(det, nome).replace(".", "")), 0);

test("lê a nota Castro e aplica a ordem das regras de tamanho de box", () => {
  const nota = lerNota(castro);
  assert.equal(nota.itens.length, 17);
  assert.equal(nota.chave, "35261157127637000160550010000057541097420481");
  assert.equal(nota.numero, "5754");
  assert.deepEqual(nota.emitente, { cnpj: "57127637000160", nome: "ANGEL COGI COSMETICOS LTDA" });
  assert.deepEqual(Object.fromEntries(nota.itens.map(({ cProd, xProd, porBox }) => {
    assert.equal(tamanhoDoBox(xProd), porBox);
    return [cProd, porBox];
  })), {
    MTCL24: 24, COR250: 1, "3175.1.1": 36, FZ27008: 24, CS6804: 48,
    B104A: 24, BF10015: 12, 3283: 12, AD600MC: 24, AD600C: 24, AD600M: 24,
    COR500: 1, COR450: 1, COR400: 1, COR350: 1, COR300: 1, AD103: 12,
  });
  assert.equal(tamanhoDoBox("box c/ 12 und box/36und"), 36);
  assert.equal(tamanhoDoBox("c/12 und 1pc"), 1);
  assert.equal(tamanhoDoBox("Produto avulso"), null);
  for (const xml of ["<html></html>", "<infNFe></infNFe>", "<det nItem=\"1\"></det>"]) {
    assert.throws(() => lerNota(xml), { message: "Esse arquivo não é o XML de uma nota fiscal." });
  }
});

test("converte os boxes e divide AD103 sem mexer no restante da nota", () => {
  const entrada = "\uFEFF" + castro.replace(/\r?\n/g, "\r\n").replaceAll("</det><det", "</det>\r\n<det");
  const resultado = converter(entrada, ajustesAD103);
  assert.equal(resultado.ok, true);
  assert.deepEqual(resultado.pendencias, []);
  const { xml } = resultado;
  const dets = xml.match(detalhes);
  assert.equal(dets.length, 19);
  assert.deepEqual(lerNota(xml).itens.map(({ nItem }) => nItem), Array.from({ length: 19 }, (_, i) => i + 1));
  for (const { nome, ean } of ajustesAD103.AD103.cores) {
    const det = localizar(xml, `AD103-${nome}`);
    assert.equal(campo(det, "qCom"), "20.0000");
    assert.equal(campo(det, "qTrib"), "20.0000");
    assert.equal(campo(det, "vProd"), "44.00");
    assert.equal(campo(det, "vUnCom"), "2.20");
    assert.equal(campo(det, "vUnTrib"), "2.20");
    assert.equal(campo(det, "cEAN"), ean);
    assert.equal(campo(det, "cEANTrib"), ean);
  }
  assert.deepEqual(resultado.linhas.find(({ cProd }) => cProd === "AD103"), {
    nItem: 17, cProd: "AD103", xProd: itensCastro.AD103.xProd, comoVeio: "5 BOX",
    vaiEntrar: ["20 x 200", "20 x 250", "20 x 300"], situacao: "dividido_cores", confiraCores: true,
  });
  const mtcl = localizar(xml, "MTCL24");
  assert.equal(campo(mtcl, "qCom"), "72.0000");
  assert.equal(campo(mtcl, "uCom"), "UN");
  assert.equal(campo(mtcl, "uTrib"), "UN");
  assert.equal(campo(mtcl, "vUnCom"), "0.2916666667");
  assert.equal(campo(mtcl, "vProd"), "21.00");
  const algodao = localizar(xml, "3283");
  assert.equal(campo(algodao, "qCom"), "12.0000");
  assert.equal(campo(algodao, "uCom"), "UN");
  const cor500 = localizar(xml, "COR500");
  assert.equal(campo(cor500, "uCom"), "UN");
  assert.equal(campo(cor500, "qCom"), "24.0000");
  assert.equal(campo(cor500, "vUnCom"), "2.40");
  assert.equal(resultado.linhas.find(({ cProd }) => cProd === "COR500").situacao, "rotulo_corrigido");
  assert.equal(localizar(xml, "COR250"), localizar(entrada, "COR250"));
  assert.equal(somaEmCentavos(dets, "vProd"), 105480);
  assert.equal(xml.replace(detalhes, ""), entrada.replace(detalhes, ""));
  for (const tag of ["Signature", "protNFe"]) {
    const padrao = new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`);
    assert.equal(xml.match(padrao)[0], entrada.match(padrao)[0]);
  }
  assert.ok(!xml.includes(itensCastro.AD103.cEAN));
});

test("converte sem ajustes, apaga o DUN do box e sinaliza possíveis cores", () => {
  const resultado = converter(castro);
  assert.equal(resultado.ok, true);
  const ad103 = localizar(resultado.xml, "AD103");
  assert.equal(campo(ad103, "qCom"), "60.0000");
  assert.equal(campo(ad103, "uCom"), "UN");
  assert.equal(campo(ad103, "cEAN"), "SEM GTIN");
  assert.equal(campo(ad103, "cEANTrib"), "SEM GTIN");
  assert.equal(resultado.linhas.find(({ cProd }) => cProd === "AD103").situacao, "box_convertido");
  for (const codigo of ["AD103", "AD600MC", "B104A"]) {
    assert.equal(resultado.linhas.find(({ cProd }) => cProd === codigo).confiraCores, true);
  }
});

test("pede o tamanho desconhecido e aceita a correção", () => {
  const xml = castro.replace(itensCastro.MTCL24.xProd, "MANTEIGA DE CACAU LIQUIDO");
  const falta = converter(xml);
  assert.equal(falta.ok, false);
  assert.equal(falta.xml, null);
  assert.equal(falta.linhas[0].situacao, "pendente");
  assert.deepEqual(falta.pendencias, [{ nItem: 1, cProd: "MTCL24", motivo: "Não sei quantas unidades vêm em cada box" }]);
  const corrigido = converter(xml, { MTCL24: { porBox: 6 } });
  assert.equal(corrigido.ok, true);
  assert.equal(campo(localizar(corrigido.xml, "MTCL24"), "qCom"), "18.0000");
});

test("bloqueia soma incorreta, quantidade fracionária e códigos de barras inválidos", () => {
  for (const [cor, mensagem] of [
    [{ qtd: 3 }, /As cores somam 11, mas o box tem 12/],
    [{ qtd: 1.5 }, /quantidade inteira/],
    [{ ean: itensCastro.AD103.cEAN }, /bipe a peça/],
    [{ ean: "7891000002002" }, /bipe a peça/],
  ]) {
    const [primeira, ...outras] = ajustesAD103.AD103.cores;
    const resultado = converter(castro, { AD103: { cores: [{ ...primeira, ...cor }, ...outras] } });
    assert.equal(resultado.ok, false);
    assert.equal(resultado.xml, null);
    assert.equal(resultado.pendencias[0].cProd, "AD103");
    assert.match(resultado.pendencias[0].motivo, mensagem);
  }
});

test("divide unidades em cores, preservando o total em centavos e as alíquotas", () => {
  const resultado = converter(fornecedorB, ajustesBX900);
  assert.equal(resultado.ok, true);
  const dets = resultado.xml.match(detalhes);
  assert.equal(dets.length, 3);
  assert.deepEqual(dets.map((det) => campo(det, "cProd")), ["BX900-COR-1", "BX900-COR-2", "BX900-COR-3"]);
  assert.deepEqual(dets.map((det) => campo(det, "qCom")), ["25.0000", "20.0000", "15.0000"]);
  assert.deepEqual(dets.map((det) => campo(det, "vProd")), ["250.00", "200.00", "150.00"]);
  assert.deepEqual(dets.map((det) => campo(det, "vFrete")), ["4.16", "3.33", "2.51"]);
  assert.equal(somaEmCentavos(dets, "vFrete"), 1000);
  assert.equal(somaEmCentavos(dets, "vBC"), 61000);
  assert.equal(somaEmCentavos(dets, "vICMS"), 4270);
  assert.deepEqual(dets.map((det) => campo(det, "pICMS")), ["7.00", "7.00", "7.00"]);
  const falta = converter(fornecedorB, { BX900: { modo: "total", cores: [{ nome: "Cor 1", qtd: 59 }] } });
  assert.equal(falta.ok, false);
  assert.match(falta.pendencias[0].motivo, /As cores somam 59, mas a nota tem 60/);
});

test("aceita divisão de box por total, código explícito e texto escapado", () => {
  const xml = castro.replace(itensCastro.AD103.xProd, "BASE &amp; COR BOX/12");
  const resultado = converter(xml, {
    AD103: { modo: "total", cores: [{ nome: 'Rósa & <2>"', qtd: 20 }, { nome: "Nude", codigo: "EX-2", qtd: 40 }] },
  });
  assert.equal(resultado.ok, true);
  const primeira = localizar(resultado.xml, "AD103-ROSA-2");
  assert.equal(campo(primeira, "xProd"), "BASE &amp; COR BOX/12 Rósa &amp; &lt;2&gt;&quot;");
  assert.equal(campo(primeira, "cEAN"), "SEM GTIN");
  assert.equal(campo(localizar(resultado.xml, "EX-2"), "qCom"), "40.0000");
});

test("bloqueia divergência no total e notas com mais de 990 itens", () => {
  const divergente = converter(castro.replace("<vProd>1054.80</vProd>", "<vProd>1054.81</vProd>"));
  assert.equal(divergente.xml, null);
  assert.match(divergente.pendencias[0].motivo, /soma.*total/);
  const item = fornecedorB.match(detalhes)[0];
  const limite = converter(fornecedorB.replace(item, item.repeat(991)).replace("<ICMSTot><vBC>610.00</vBC><vICMS>42.70</vICMS><vProd>600.00", "<ICMSTot><vBC>610.00</vBC><vICMS>42.70</vICMS><vProd>594600.00"));
  assert.equal(limite.xml, null);
  assert.match(limite.pendencias[0].motivo, /mais de 990 itens/);
});

test("reconverter o XML pronto devolve o mesmo texto", () => {
  const primeira = converter(castro, ajustesAD103);
  assert.equal(primeira.ok, true);
  const segunda = converter(primeira.xml);
  assert.equal(segunda.ok, true);
  assert.equal(segunda.xml, primeira.xml);
});

test("recusa comentários e CDATA, inclusive fora dos itens da nota", () => {
  const formatos = [
    castro.replace("</nfeProc>", "<!-- comentário --></nfeProc>"),
    castro.replace("<xNome>ANGEL COGI COSMETICOS LTDA</xNome>", "<xNome><![CDATA[ANGEL COGI COSMETICOS LTDA]]></xNome>"),
  ];
  for (const xml of formatos) {
    const erro = { message: "Esse XML tem um formato diferente do normal. Mande o arquivo para o João." };
    assert.throws(() => lerNota(xml), erro);
    assert.throws(() => converter(xml), erro);
  }
});

test("encurta a base do código gerado e mantém o sufixo de cada cor", () => {
  const base = "A".repeat(60);
  const xml = fornecedorB.replace("<cProd>BX900</cProd>", `<cProd>${base}</cProd>`);
  const resultado = converter(xml, { [base]: ajustesBX900.BX900 });
  assert.equal(resultado.ok, true);
  assert.deepEqual(lerNota(resultado.xml).itens.map(({ cProd }) => cProd),
    [1, 2, 3].map((numero) => `${base.slice(0, 54)}-COR-${numero}`));
});

test("bloqueia código explícito longo e códigos ou códigos de barras repetidos entre cores", () => {
  for (const [campos, motivo] of [
    [[{ codigo: "A".repeat(61) }, {}], /60 caracteres/],
    [[{ nome: "Rósa 2" }, { nome: "Rosa-2" }], /^Duas cores ficaram com o mesmo código$/],
    [[{ codigo: "AD103-250" }, {}], /^Duas cores ficaram com o mesmo código$/],
    [[{}, { ean: ajustesAD103.AD103.cores[0].ean }], /^Duas cores ficaram com o mesmo código$/],
  ]) {
    const cores = ajustesAD103.AD103.cores.map((cor, i) => ({ ...cor, ...campos[i] }));
    const resultado = converter(castro, { AD103: { cores } });
    assert.equal(resultado.ok, false);
    assert.equal(resultado.xml, null);
    assert.equal(resultado.linhas.at(-1).situacao, "pendente");
    assert.equal(resultado.pendencias[0].nItem, 17);
    assert.match(resultado.pendencias[0].motivo, motivo);
  }
});

test("insere nItem ausente e renumera todos os itens após a divisão", () => {
  const entrada = castro.replace(' nItem="2"', "").replace(' nItem="17"', "");
  const resultado = converter(entrada, ajustesAD103);
  assert.equal(resultado.ok, true);
  assert.deepEqual(lerNota(resultado.xml).itens.map(({ nItem }) => nItem),
    Array.from({ length: 19 }, (_, i) => i + 1));
});

test("ajustes por nItem afetam só a linha indicada e têm prioridade sobre o cProd", () => {
  const entrada = castro.replace("<cProd>COR250</cProd>", "<cProd>AD103</cProd>");
  const receita = ajustesAD103.AD103;
  const porItem = converter(entrada, {}, { 17: receita });
  assert.equal(porItem.ok, true);
  assert.equal(porItem.linhas[1].situacao, "igual");
  assert.equal(porItem.linhas[16].situacao, "dividido_cores");
  assert.equal(localizar(porItem.xml, "AD103"), localizar(entrada, "AD103"));

  const comPrioridade = converter(entrada, ajustesAD103, { 2: {} });
  assert.equal(comPrioridade.ok, true);
  assert.equal(comPrioridade.xml, porItem.xml);
});
