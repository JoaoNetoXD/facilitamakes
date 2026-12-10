import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { proporAjustes } from "./analise-ia.mjs";
import { candidatosPara, carregarCatalogo } from "./catalogo.mjs";
import { conferirProposta } from "./conferir.mjs";
import { lerNota } from "./conversor-box.mjs";

export async function analisarNota({ xml, respostas = {}, deps = {} }) {
  const nota = lerNota(xml);
  const lojaCnpjs = deps.lojaCnpjs ?? process.env.LOJA_CNPJS;
  const falhasEntrada = [];
  if (nota.chaveProtocolo !== null && nota.chaveId !== nota.chaveProtocolo) {
    falhasEntrada.push("A chave da nota não bate com a chave do protocolo.");
  }
  if (lojaCnpjs && !lojaCnpjs.split(",").map((cnpj) => cnpj.trim()).filter(Boolean).includes(nota.destinatario.cnpj)) {
    falhasEntrada.push("Essa nota não é para a loja.");
  }
  if (falhasEntrada.length) {
    return {
      status: "falhou", resumo: falhasEntrada[0], anomalias: [], perguntas: [], falhas: falhasEntrada,
      mudancas: [], xml: null, receitasSugeridas: {}, catalogoAntigo: false,
    };
  }

  const catalogo = await carregarCatalogo({ hiper: deps.hiper, redis: deps.redis });
  const catalogoAntigo = catalogo.catalogoAntigo === true;
  const candidatos = Object.fromEntries(nota.itens.map((item) => [item.nItem, candidatosPara(item, catalogo)]));
  const receitasArquivo = deps.receitas ?? JSON.parse(await readFile(join(process.cwd(), "data", "receitas-box.json"), "utf8"));
  const receitasDisponiveis = {
    ...receitasArquivo,
    ...Object.fromEntries((deps.regrasBanco ?? []).map(({ emitente_cnpj, cprod, receita }) =>
      [`${emitente_cnpj ?? nota.emitente.cnpj}:${cprod}`, receita])),
  };
  const chaveReceita = (cProd) => `${nota.emitente.cnpj}:${cProd}`;
  const chaves = nota.itens.map(({ cProd }) => chaveReceita(cProd));
  const receitas = Object.fromEntries(chaves.filter((chave) => Object.hasOwn(receitasDisponiveis, chave))
    .map((chave) => [chave, receitasDisponiveis[chave]]));

  const entrada = {
    nota, candidatos, receitas, fetchImpl: deps.fetchImpl, apiKey: deps.apiKey, model: deps.model, onUsage: deps.onUsage,
  };
  const conferir = { xml, nota, catalogo, candidatos, respostas };
  const itensComFalha = new Set();
  let proposta = await proporAjustes(entrada);
  let conferida = conferirProposta({ ...conferir, proposta, itensComFalha });
  if (conferida.falhas.length) {
    const correcao = await proporAjustes({ ...entrada, falhas: conferida.falhas });
    if (Array.isArray(correcao.itens)) {
      const originais = new Set(nota.itens.map(({ nItem }) => nItem));
      const corrigidos = correcao.itens.filter((item) => itensComFalha.has(item?.nItem) || !originais.has(item?.nItem));
      const substituidos = new Set(corrigidos.map((item) => item?.nItem));
      const preservados = (Array.isArray(proposta.itens) ? proposta.itens : [])
        .filter((item) => originais.has(item?.nItem) && !substituidos.has(item.nItem));
      proposta = { ...proposta, itens: [...preservados, ...corrigidos] };
      conferida = conferirProposta({ ...conferir, proposta });
    }
  }

  const { ok, falhas, perguntas, mudancas } = conferida;
  const status = ok ? "pronto" : falhas.length ? "falhou" : "perguntas";
  const itensPropostos = new Map((Array.isArray(proposta.itens) ? proposta.itens : []).map((item) => [item?.nItem, item]));
  const anomalias = [];
  const receitasSugeridas = {};
  for (const { nItem, cProd } of nota.itens) {
    const item = Object.hasOwn(respostas, nItem) ? respostas[nItem] : itensPropostos.get(nItem);
    if (Array.isArray(item?.anomalias)) {
      for (const texto of item.anomalias) {
        if (typeof texto === "string") anomalias.push({ nItem, texto });
      }
    }
    if (ok && item.acao === "dividir_cores") {
      const { porBox, modo, cores } = item;
      receitasSugeridas[chaveReceita(cProd)] = {
        ...(porBox === undefined ? {} : { porBox }),
        ...(modo === undefined ? {} : { modo }),
        cores: cores.map(({ hiperCodigo, qtd }) => ({ hiperCodigo, qtd })),
      };
    }
  }

  const resumo = typeof proposta.resumo === "string" ? proposta.resumo : "Confira o resultado da análise da nota.";
  return { status, resumo, anomalias, perguntas, falhas, mudancas, xml: conferida.xml, receitasSugeridas, catalogoAntigo };
}
