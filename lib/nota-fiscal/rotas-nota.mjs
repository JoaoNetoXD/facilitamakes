import { createHash } from "node:crypto";
import { analisarNota } from "./analisar-nota.mjs";
import { bancoConfigurado, criarBanco } from "./banco.mjs";
import { lerNota } from "./conversor-box.mjs";

const ator = "muse";
const limite = 2 * 1024 * 1024;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const conflitos = {
  nota_chave_hash_divergente: "Já existe uma nota com essa chave e outro XML.",
  nota_revisao_ou_estado: "A revisão ou o estado da nota mudou.",
  nota_nao_reservavel: "A nota não pode ser reservada para lançamento.",
  nota_status_invalido: "O estado da nota não permite esta operação.",
};
const estadosAnalise = { pronto: "analisada", perguntas: "aguardando_pai", falhou: "falhou" };
const estadosEmAnalise = { analisada: true, aguardando_pai: true, falhou: true };
const estadosComXml =new Set(["aprovada", "lancando", "lancada", "conferida", "divergente", "inconclusivo"]);

function erroHttp(status, erro) {
  return Response.json({ erro }, { status });
}

function criarRota({ secret, deps = {} } = {}, executar, {
  porId = true,
  mensagemFalha = "Não foi possível concluir a operação da nota. Tente novamente.",
} = {}) {
  return async (request, { params } = {}) => {
    const esperado = secret ?? process.env.NOTA_SECRET;
    if (!esperado || request.headers.get("authorization") !== `Bearer ${esperado}`) {
      return erroHttp(401, "Acesso não autorizado.");
    }
    if (!deps.banco && !bancoConfigurado()) return erroHttp(503, "O banco de notas não está configurado.");

    try {
      const banco = deps.banco ?? criarBanco();
      let nota;
      if (porId) {
        const id = params?.id;
        if (typeof id !== "string" || !uuid.test(id)) return erroHttp(404, "Nota não encontrada.");
        nota = await banco.rpc("facilita_nota_ler", { p_id: id });
        if (!nota) return erroHttp(404, "Nota não encontrada.");
      }
      return await executar({ request, banco, deps, nota });
    } catch (erro) {
      const codigo = erro?.code;
      if (Object.hasOwn(conflitos, codigo)) {
        return Response.json({ erro: conflitos[codigo], codigo }, { status: 409 });
      }
      return erroHttp(502, mensagemFalha);
    }
  };
}

async function lerCorpo(request, maximo = 64 * 1024) {
  const tamanhoMaximo = maximo === limite ? "2 MB" : "64 KB";
  const corpoMuitoGrande = () => erroHttp(413, `Envie um corpo JSON com até ${tamanhoMaximo}.`);
  if (Number(request.headers.get("content-length")) > maximo) return corpoMuitoGrande();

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
        if (bytes > maximo) {
          void leitor.cancel().catch(() => {});
          return corpoMuitoGrande();
        }
        texto += decoder.decode(value, { stream: true });
      }
    }
    const body = JSON.parse(texto + decoder.decode());
    if (ehObjeto(body)) return body;
  } catch {
    return erroHttp(400, "Envie um corpo JSON válido.");
  } finally {
    leitor?.releaseLock();
  }
  return erroHttp(400, "Envie um objeto JSON.");
}

function ehObjeto(valor) {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

function estadoDaNota({ id, status, revisao }) {
  return { id, status, revisao };
}

function detalhesDaAnalise(proposta) {
  const { resumo = null, anomalias = [], perguntas = [], falhas = [], mudancas = [] } = proposta ?? {};
  return { resumo, anomalias, perguntas, falhas, mudancas };
}

function analisePendente(nota) {
  // Approval and launch also bump the revision, so only analysis states can be pending.
  return Boolean(nota.proposta && Object.hasOwn(estadosEmAnalise, nota.status)
    && nota.revisao !== nota.proposta.revisaoBase + 1);
}

function resultadoDaAnalise(nota, existente) {
  return Response.json({
    ...estadoDaNota(nota),
    ...detalhesDaAnalise(nota.proposta),
    catalogoAntigo: nota.proposta?.catalogoAntigo ?? false,
    existente,
  });
}

async function prepararAnalise(banco, nota, deps) {
  const regrasBanco = await banco.rpc("facilita_nota_regras_ativas", { p_emitente_cnpj: nota.emitente_cnpj });
  let entrada = 0;
  let saida = 0;
  const onUsage = ({ input_tokens = 0, output_tokens = 0 } = {}) => {
    entrada += input_tokens;
    saida += output_tokens;
  };

  const analisar = deps.analisar ?? analisarNota;
  const proposta = await analisar({
    xml: nota.xml_original,
    respostas: nota.respostas ?? {},
    deps: { ...deps, regrasBanco, onUsage },
  });
  const { status, falhas, perguntas, mudancas } = proposta;
  return {
    p_id: nota.id,
    p_revisao: nota.revisao,
    p_status: estadosAnalise[status],
    p_proposta: { ...proposta, revisaoBase: nota.revisao },
    p_conferencia: { ok: status === "pronto", falhas, perguntas, mudancas },
    p_tokens_entrada: entrada,
    p_tokens_saida: saida,
    p_custo_usd: Number(((entrada * 2 + saida * 10) / 1e6).toFixed(6)),
    p_ator: ator,
  };
}

export function criarPostAnalisarNota(opcoes) {
  return criarRota(opcoes, async ({ request, banco, deps }) => {
    const body = await lerCorpo(request, limite);
    if (body instanceof Response) return body;
    if (Object.hasOwn(body, "respostas")) {
      return erroHttp(400, "Envie as respostas em /api/nota/[id]/responder.");
    }
    const { xml } = body;
    if (typeof xml !== "string" || !xml.trim() || Buffer.byteLength(xml, "utf8") > limite) {
      return erroHttp(400, "Envie o XML da nota com até 2 MB.");
    }

    let dados;
    try {
      dados = lerNota(xml);
    } catch {
      return erroHttp(400, "XML da nota inválido.");
    }
    const { chave, numero, emitente } = dados;
    if (!/^\d{44}$/.test(chave)) return erroHttp(400, "A chave da nota deve ter 44 dígitos.");
    const registrada = await banco.rpc("facilita_nota_registrar", {
      p_chave: chave,
      p_xml_hash: createHash("sha256").update(xml).digest("hex"),
      p_emitente_cnpj: emitente.cnpj,
      p_numero: numero,
      p_xml_original: xml,
      p_ator: ator,
    });
    if (registrada.proposta && !analisePendente(registrada)) {
      return resultadoDaAnalise(registrada, registrada.existente);
    }

    const args = await prepararAnalise(banco, registrada, deps);
    let nota;
    try {
      nota = await banco.rpc("facilita_nota_salvar_analise", args);
    } catch (erro) {
      if (erro?.code !== "nota_revisao_ou_estado") throw erro;
      const salva = await banco.rpc("facilita_nota_ler", { p_id: registrada.id });
      if (!salva?.proposta) throw erro;
      await banco.rpc("facilita_nota_evento", {
        p_id: registrada.id,
        p_tipo: "analise_descartada",
        p_ator: ator,
        p_detalhe: {
          tokens_entrada: args.p_tokens_entrada,
          tokens_saida: args.p_tokens_saida,
          custo_usd: args.p_custo_usd,
        },
      });
      return resultadoDaAnalise(salva, true);
    }
    return resultadoDaAnalise(nota, registrada.existente);
  }, { porId: false, mensagemFalha: "Não foi possível analisar a nota. Confira o XML e tente novamente." });
}

export function criarPostResponderNota(opcoes) {
  return criarRota(opcoes, async ({ request, banco, deps, nota }) => {
    const body = await lerCorpo(request);
    if (body instanceof Response) return body;
    const { revisao, respostas } = body;
    if (!Number.isInteger(revisao) || !ehObjeto(respostas)) {
      return erroHttp(400, "Envie a revisão como número inteiro e as respostas em um objeto.");
    }
    const respondida = await banco.rpc("facilita_nota_responder", {
      p_id: nota.id, p_revisao: revisao, p_respostas: respostas, p_ator: ator,
    });
    const args = await prepararAnalise(banco, respondida, deps);
    const salva = await banco.rpc("facilita_nota_salvar_analise", args);
    return resultadoDaAnalise(salva, true);
  });
}

export function criarGetNota(opcoes) {
  return criarRota(opcoes, ({ nota }) => Response.json({
    ...estadoDaNota(nota),
    pendente: analisePendente(nota),
    chave: nota.chave,
    numero: nota.numero,
    emitente_cnpj: nota.emitente_cnpj,
    ...detalhesDaAnalise(nota.proposta),
    tokens_entrada: nota.tokens_entrada,
    tokens_saida: nota.tokens_saida,
    custo_usd: nota.custo_usd,
    criado_em: nota.criado_em,
    atualizado_em: nota.atualizado_em,
  }));
}

export function criarGetXmlNota(opcoes) {
  return criarRota(opcoes, ({ nota }) => {
    if (!nota.xml_aprovado || !estadosComXml.has(nota.status)) {
      return erroHttp(409, "O XML aprovado da nota ainda não está disponível.");
    }
    return new Response(nota.xml_aprovado, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "x-nota-xml-hash": nota.xml_aprovado_hash,
      },
    });
  });
}

export function criarPostReservarNota(opcoes) {
  return criarRota(opcoes, async ({ request, banco, nota }) => {
    const body = await lerCorpo(request);
    if (body instanceof Response) return body;
    const { xml_hash } = body;
    if (typeof xml_hash !== "string" || !xml_hash.trim()) {
      return erroHttp(400, "Envie o hash do XML aprovado.");
    }
    const reservada = await banco.rpc("facilita_nota_reservar_lancamento", {
      p_id: nota.id, p_xml_aprovado_hash: xml_hash, p_ator: ator,
    });
    return Response.json(estadoDaNota(reservada));
  });
}

export function criarPostLancadaNota(opcoes) {
  return criarRota(opcoes, async ({ request, banco, nota }) => {
    const body = await lerCorpo(request);
    if (body instanceof Response) return body;
    const { detalhe = {} } = body;
    if (!ehObjeto(detalhe)) return erroHttp(400, "Envie o detalhe do lançamento em um objeto.");
    const lancada = await banco.rpc("facilita_nota_lancada", {
      p_id: nota.id, p_ator: ator, p_detalhe: detalhe,
    });
    return Response.json(estadoDaNota(lancada));
  });
}
