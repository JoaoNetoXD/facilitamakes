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
  const receitasDisponiveis = deps.receitas ?? JSON.parse(await readFile(join(process.cwd(), "data", "receitas-box.json"), "utf8"));
  const chaveReceita = (cProd) => `${nota.emitente.cnpj}:${cProd}`;
  const chaves = nota.itens.map(({ cProd }) => chaveReceita(cProd));
  const receitas = Object.fromEntries(chaves.filter((chave) => Object.hasOwn(receitasDisponiveis, chave))
    .map((chave) => [chave, receitasDisponiveis[chave]]));

  const entrada = { nota, candidatos, receitas, fetchImpl: deps.fetchImpl, apiKey: deps.apiKey, model: deps.model };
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

export function criarPostAnalisarNota({ secret, deps } = {}) {
  const limite = 2 * 1024 * 1024;
  const corpoMuitoGrande = () => Response.json({ erro: "Envie um corpo JSON com até 2 MB." }, { status: 413 });
  return async function POST(request) {
    const esperado = secret ?? process.env.NOTA_SECRET;
    if (!esperado || request.headers.get("authorization") !== `Bearer ${esperado}`) {
      return Response.json({ erro: "Acesso não autorizado." }, { status: 401 });
    }

    if (Number(request.headers.get("content-length")) > limite) return corpoMuitoGrande();

    let body;
    let leitor;
    try {
      leitor = request.body?.getReader();
      const decoder = new TextDecoder();
      let texto = "";
      let bytes = 0;
      if (leitor) {
        for (;;) {
          const { done, value } = await leitor.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > limite) {
            void leitor.cancel().catch(() => {});
            return corpoMuitoGrande();
          }
          texto += decoder.decode(value, { stream: true });
        }
      }
      body = JSON.parse(texto + decoder.decode());
    } catch {
      return Response.json({ erro: "Envie um corpo JSON válido." }, { status: 400 });
    } finally {
      leitor?.releaseLock();
    }
    const { xml, respostas } = body ?? {};
    if (typeof xml !== "string" || !xml.trim() || Buffer.byteLength(xml, "utf8") > limite) {
      return Response.json({ erro: "Envie o XML da nota com até 2 MB." }, { status: 400 });
    }
    if (respostas !== undefined && (!respostas || typeof respostas !== "object" || Array.isArray(respostas))) {
      return Response.json({ erro: "Envie as respostas em um objeto com o número de cada item." }, { status: 400 });
    }

    try {
      return Response.json(await analisarNota({ xml, respostas, deps }));
    } catch {
      return Response.json({ erro: "Não foi possível analisar a nota. Confira o XML e tente novamente." }, { status: 502 });
    }
  };
}
