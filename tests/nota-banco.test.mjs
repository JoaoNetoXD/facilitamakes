import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bancoConfigurado, criarBanco } from "../lib/nota-fiscal/banco.mjs";
import { lerNota } from "../lib/nota-fiscal/conversor-box.mjs";
import {
  criarGetNota, criarGetXmlNota, criarPostAnalisarNota, criarPostLancadaNota,
  criarPostReservarNota, criarPostResponderNota,
} from "../lib/nota-fiscal/rotas-nota.mjs";

const fixture = (arquivo) => readFileSync(new URL(`./fixtures/conversor-nota/${arquivo}`, import.meta.url), "utf8");
const xml = fixture("nota-castro-5754.xml");
const notaOriginal = lerNota(xml);
const id = "11a11111-aaaa-4111-8111-111111111111";
const outroId = "22b22222-bbbb-4222-8222-222222222222";
const secret = "segredo-de-teste";
const bearer = `Bearer ${secret}`;
const agora = "2026-12-10T00:00:00.000Z";
const hash = (texto) => createHash("sha256").update(texto).digest("hex");

function conflito(code) {
  throw Object.assign(new Error(code), { code, status: 400 });
}

function bancoEmMemoria(regras = []) {
  const banco = {
    nota: null,
    eventos: [],
    async rpc(nome, args) {
      const { nota } = banco;
      if (nome !== "facilita_nota_ler" && nome !== "facilita_nota_regras_ativas") assert.equal(args.p_ator, "muse");
      if (args.p_id && args.p_id !== nota?.id) {
        assert.equal(nome, "facilita_nota_ler");
        return null;
      }
      switch (nome) {
        case "facilita_nota_registrar":
          if (nota) {
            assert.equal(args.p_chave, nota.chave);
            if (args.p_xml_hash !== nota.xml_hash) conflito("nota_chave_hash_divergente");
            return { ...nota, existente: true };
          }
          banco.nota = {
            id, chave: args.p_chave, xml_hash: args.p_xml_hash, xml_original: args.p_xml_original,
            emitente_cnpj: args.p_emitente_cnpj, numero: args.p_numero, status: "recebida", revisao: 0,
            respostas: {}, proposta: null, xml_aprovado: null,
            tokens_entrada: 0, tokens_saida: 0, custo_usd: 0, criado_em: agora, atualizado_em: agora,
          };
          return { ...banco.nota, existente: false };
        case "facilita_nota_ler":
          return structuredClone(nota);
        case "facilita_nota_regras_ativas":
          assert.equal(args.p_emitente_cnpj, nota.emitente_cnpj);
          return regras;
        case "facilita_nota_evento":
          banco.eventos.push(args);
          return null;
        case "facilita_nota_salvar_analise":
          if (args.p_revisao !== nota.revisao) conflito("nota_revisao_ou_estado");
          if (!["analisada", "aguardando_pai", "falhou"].includes(args.p_status)) conflito("nota_status_invalido");
          Object.assign(nota, {
            status: args.p_status, proposta: args.p_proposta, conferencia: args.p_conferencia,
            revisao: nota.revisao + 1, tokens_entrada: nota.tokens_entrada + args.p_tokens_entrada,
            tokens_saida: nota.tokens_saida + args.p_tokens_saida, custo_usd: nota.custo_usd + args.p_custo_usd,
          });
          return structuredClone(nota);
        case "facilita_nota_responder":
          if (nota.status !== "aguardando_pai" || args.p_revisao !== nota.revisao) conflito("nota_revisao_ou_estado");
          nota.respostas = { ...nota.respostas, ...args.p_respostas };
          nota.revisao++;
          return structuredClone(nota);
        case "facilita_nota_reservar_lancamento":
          if (nota.status !== "aprovada" || args.p_xml_aprovado_hash !== nota.xml_aprovado_hash) {
            conflito("nota_nao_reservavel");
          }
          nota.status = "lancando";
          return structuredClone(nota);
        case "facilita_nota_lancada":
          if (nota.status !== "lancando") conflito("nota_revisao_ou_estado");
          nota.status = "lancada";
          banco.detalheLancamento = args.p_detalhe;
          return structuredClone(nota);
        default:
          assert.fail(`RPC inesperada: ${nome}`);
      }
    },
  };
  return banco;
}

const endpoints = {
  analisar: ["POST", "/analisar", criarPostAnalisarNota],
  status: ["GET", "/:id", criarGetNota],
  responder: ["POST", "/:id/responder", criarPostResponderNota],
  xml: ["GET", "/:id/xml", criarGetXmlNota],
  reservar: ["POST", "/:id/reservar", criarPostReservarNota],
  lancada: ["POST", "/:id/lancada", criarPostLancadaNota],
};

function cliente(deps) {
  return Object.fromEntries(Object.entries(endpoints).map(([nome, [method, caminho, criar]]) => {
    const handler = criar({ secret, deps });
    return [nome, (body, { authorization = bearer, notaId = id } = {}) => handler(new Request(
      `http://localhost/api/nota${caminho.replace(":id", notaId)}`,
      { method, headers: authorization === null ? {} : { authorization }, body: JSON.stringify(body) },
    ), { params: { id: notaId } })];
  }));
}

function proposta(status = "pronto") {
  return {
    status, resumo: "Resumo de teste", anomalias: [], mudancas: [], receitasSugeridas: {}, catalogoAntigo: false,
    perguntas: status === "perguntas" ? [{ nItem: 1, texto: "Confirmar quantidade?" }] : [],
    falhas: status === "falhou" ? ["Falha de conferência"] : [],
    xml: status === "pronto" ? "<xml-corrigido/>" : null,
  };
}

test("cliente RPC envia argumentos nomeados com timeout, rejeita redirects, preserva erros e aceita 204", async (t) => {
  const sinal = new AbortController().signal;
  const timeout = t.mock.method(AbortSignal, "timeout", (ms) => {
    assert.equal(ms, 15_000);
    return sinal;
  });
  const respostas = [
    Response.json({ id }),
    Response.json({ message: "nota_revisao_ou_estado" }, { status: 400 }),
    new Response(null, { status: 307, headers: { Location: "https://outro-banco.invalid" } }),
    new Response(null, { status: 204 }),
  ];
  const nomes = ["facilita_nota_ler", "facilita_nota_responder", "facilita_nota_ler", "facilita_nota_evento"];
  const fetchImpl = t.mock.fn(async (url, opcoes) => {
    assert.equal(url, `https://banco.invalid/rest/v1/rpc/${nomes.shift()}`);
    assert.equal(opcoes.method, "POST");
    assert.equal(opcoes.redirect, "manual");
    assert.deepEqual(opcoes.headers, {
      apikey: "chave-teste", Authorization: "Bearer chave-teste", "Content-Type": "application/json",
    });
    assert.equal(opcoes.cache, "no-store");
    assert.equal(opcoes.signal, sinal);
    assert.deepEqual(JSON.parse(opcoes.body), { p_id: id });
    return respostas.shift();
  });
  const banco = criarBanco({ url: "https://banco.invalid/", chave: "chave-teste", fetchImpl });
  assert.deepEqual(await banco.rpc("facilita_nota_ler", { p_id: id }), { id });
  await assert.rejects(banco.rpc("facilita_nota_responder", { p_id: id }), {
    code: "nota_revisao_ou_estado", status: 400,
  });
  await assert.rejects(banco.rpc("facilita_nota_ler", { p_id: id }), { status: 307 });
  assert.equal(await banco.rpc("facilita_nota_evento", { p_id: id }), null);
  assert.equal(timeout.mock.callCount(), 4);
});

test("registra e salva a nota, reutiliza a proposta e recusa outro XML com a mesma chave", async (t) => {
  const banco = bancoEmMemoria();
  const analisar = t.mock.fn(async ({ xml: entrada, respostas }) => {
    assert.equal(entrada, xml);
    assert.deepEqual(respostas, {});
    return proposta();
  });
  const api = cliente({ banco, analisar });
  const primeira = await api.analisar({ xml });
  assert.equal(primeira.status, 200);
  const resultado = await primeira.json();
  assert.deepEqual(resultado, {
    id, revisao: 1, status: "analisada", resumo: "Resumo de teste", anomalias: [],
    perguntas: [], falhas: [], mudancas: [], catalogoAntigo: false, existente: false,
  });
  assert.equal(banco.nota.chave, notaOriginal.chave);
  assert.equal(banco.nota.numero, notaOriginal.numero);
  assert.equal(banco.nota.emitente_cnpj, notaOriginal.emitente.cnpj);
  assert.equal(banco.nota.xml_hash, hash(xml));
  assert.equal(banco.nota.xml_original, xml);
  assert.deepEqual(banco.nota.proposta, { ...proposta(), revisaoBase: 0 });
  assert.deepEqual(banco.nota.conferencia, { ok: true, falhas: [], perguntas: [], mudancas: [] });

  const repetida = await api.analisar({ xml });
  assert.equal(repetida.status, 200);
  assert.deepEqual(await repetida.json(), { ...resultado, existente: true });
  const divergente = await api.analisar({ xml: xml + "\n" });
  assert.equal(divergente.status, 409);
  assert.equal((await divergente.json()).codigo, "nota_chave_hash_divergente");
  assert.equal((await api.analisar({ xml: xml.replace(`NFe${notaOriginal.chave}`, "NFe123") })).status, 400);
  assert.equal(analisar.mock.callCount(), 1);
});

test("retorna 400 quando o XML não pode ser lido", async () => {
  const banco = bancoEmMemoria();
  const resposta = await cliente({ banco }).analisar({ xml: "<xml/>" });
  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: "XML da nota inválido." });
  assert.equal(banco.nota, null);
});

test("duas análises concorrentes devolvem a proposta salva e registram o uso descartado", { timeout: 3_000 }, async (t) => {
  const banco = bancoEmMemoria();
  let iniciou;
  let liberar;
  const primeiraIniciada = new Promise((resolve) => { iniciou = resolve; });
  const primeiraLiberada = new Promise((resolve) => { liberar = resolve; });
  const analisar = t.mock.fn(async () => ({ ...proposta(), resumo: "Proposta salva" }));
  analisar.mock.mockImplementationOnce(async ({ deps }) => {
    deps.onUsage({ input_tokens: 1000, output_tokens: 200 });
    iniciou();
    await primeiraLiberada;
    return { ...proposta(), resumo: "Proposta descartada" };
  });
  const api = cliente({ banco, analisar });
  const primeira = api.analisar({ xml });
  try {
    await primeiraIniciada;
    const segunda = await api.analisar({ xml });
    assert.equal(segunda.status, 200);
    assert.equal((await segunda.json()).resumo, "Proposta salva");
  } finally {
    liberar();
  }
  const resposta = await primeira;
  assert.equal(resposta.status, 200);
  const resultado = await resposta.json();
  assert.equal(resultado.existente, true);
  assert.equal(resultado.resumo, "Proposta salva");
  assert.equal(resultado.revisao, 1);
  assert.equal(analisar.mock.callCount(), 2);
  assert.deepEqual(banco.eventos, [{
    p_id: id, p_tipo: "analise_descartada", p_ator: "muse",
    p_detalhe: { tokens_entrada: 1000, tokens_saida: 200, custo_usd: 0.004 },
  }]);
});

test("recusa revisão antiga e reanalisa o XML original com as respostas mescladas", async (t) => {
  const banco = bancoEmMemoria();
  const antigas = { 1: { acao: "manter" } };
  const novas = { 2: { acao: "converter_box", porBox: 12 } };
  const analisar = t.mock.fn(async () => proposta("perguntas"));
  const api = cliente({ banco, analisar });
  const inicial = await (await api.analisar({ xml })).json();
  assert.equal(inicial.status, "aguardando_pai");
  assert.deepEqual(banco.nota.conferencia, {
    ok: false, falhas: [], perguntas: proposta("perguntas").perguntas, mudancas: [],
  });
  banco.nota.respostas = antigas;

  const desatualizada = await api.responder({ revisao: inicial.revisao - 1, respostas: novas });
  assert.equal(desatualizada.status, 409);
  assert.equal((await desatualizada.json()).codigo, "nota_revisao_ou_estado");
  assert.equal((await api.responder({ revisao: "1", respostas: novas })).status, 400);
  assert.equal((await api.responder({ revisao: inicial.revisao, respostas: [] })).status, 400);
  assert.equal(analisar.mock.callCount(), 1);

  analisar.mock.mockImplementationOnce(async (entrada) => {
    assert.equal(entrada.xml, xml);
    assert.deepEqual(entrada.respostas, { ...antigas, ...novas });
    return proposta("falhou");
  });
  const respondida = await api.responder({ revisao: inicial.revisao, respostas: novas });
  assert.equal(respondida.status, 200);
  assert.deepEqual(await respondida.json(), {
    ...inicial, revisao: inicial.revisao + 2, status: "falhou", perguntas: [],
    falhas: ["Falha de conferência"], existente: true,
  });
  assert.deepEqual(banco.nota.proposta, { ...proposta("falhou"), revisaoBase: inicial.revisao + 1 });
  assert.deepEqual(banco.nota.conferencia, { ok: false, falhas: ["Falha de conferência"], perguntas: [], mudancas: [] });
  assert.equal(analisar.mock.callCount(), 2);
});

test("responder rejeita um corpo de 65 KB antes de gravar as respostas", async (t) => {
  const banco = bancoEmMemoria();
  const analisar = t.mock.fn(async () => proposta("perguntas"));
  const api = cliente({ banco, analisar });
  const inicial = await (await api.analisar({ xml })).json();
  const body = { revisao: inicial.revisao, respostas: { texto: "" } };
  const bytesDisponiveis = 65 * 1024 - Buffer.byteLength(JSON.stringify(body));
  body.respostas.texto = "á".repeat(Math.floor(bytesDisponiveis / 2)) + "a".repeat(bytesDisponiveis % 2);

  assert.equal(Buffer.byteLength(JSON.stringify(body)), 65 * 1024);
  assert.equal((await api.responder(body)).status, 413);
  assert.equal(banco.nota.revisao, inicial.revisao);
  assert.deepEqual(banco.nota.respostas, {});
  assert.equal(analisar.mock.callCount(), 1);
});

test("reanalisar o mesmo XML retoma as respostas gravadas quando responder falha", async (t) => {
  const banco = bancoEmMemoria();
  const respostas = { 1: { acao: "manter" } };
  const analisar = t.mock.fn(async (entrada) => {
    assert.equal(entrada.xml, xml);
    assert.deepEqual(entrada.respostas, respostas);
    return { ...proposta(), resumo: "Respostas aplicadas" };
  });
  analisar.mock.mockImplementationOnce(async () => proposta("perguntas"), 0);
  analisar.mock.mockImplementationOnce(async () => { throw new Error("Falha na reanálise"); }, 1);
  const api = cliente({ banco, analisar });
  const inicial = await (await api.analisar({ xml })).json();

  assert.equal((await api.responder({ revisao: inicial.revisao, respostas })).status, 502);
  const pendente = await (await api.status()).json();
  assert.equal(pendente.pendente, true);
  assert.equal(pendente.revisao, inicial.revisao + 1);
  assert.deepEqual(banco.nota.respostas, respostas);

  const retomada = await api.analisar({ xml });
  assert.equal(retomada.status, 200);
  const resultado = await retomada.json();
  assert.equal(resultado.existente, true);
  assert.equal(resultado.status, "analisada");
  assert.equal(resultado.resumo, "Respostas aplicadas");
  assert.equal(resultado.revisao, pendente.revisao + 1);
  assert.equal((await (await api.status()).json()).pendente, false);
  assert.equal(analisar.mock.callCount(), 3);
});

test("status omite XML e o lançamento exige o XML aprovado e a reserva", async () => {
  const banco = bancoEmMemoria();
  const api = cliente({ banco, analisar: async () => proposta() });
  assert.equal((await api.analisar({ xml })).status, 200);
  const aprovado = "<xml-aprovado/>";
  banco.nota.xml_aprovado = aprovado;
  banco.nota.xml_aprovado_hash = hash(aprovado);
  const status = await api.status();
  assert.equal(status.status, 200);
  assert.deepEqual(await status.json(), {
    id, chave: notaOriginal.chave, numero: notaOriginal.numero, emitente_cnpj: notaOriginal.emitente.cnpj,
    status: "analisada", revisao: 1, pendente: false, resumo: "Resumo de teste", anomalias: [], perguntas: [], falhas: [], mudancas: [],
    tokens_entrada: 0, tokens_saida: 0, custo_usd: 0, criado_em: agora, atualizado_em: agora,
  });
  assert.equal((await api.xml()).status, 409);
  assert.equal((await api.lancada({})).status, 409);
  banco.nota.status = "aprovada";
  banco.nota.revisao += 1; // approval bumps the revision; an approved note is never "pendente"
  assert.equal((await (await api.status()).json()).pendente, false);
  const liberado = await api.xml();
  assert.equal(liberado.status, 200);
  assert.equal(liberado.headers.get("content-type"), "application/xml; charset=utf-8");
  const xml_hash = liberado.headers.get("x-nota-xml-hash");
  assert.equal(xml_hash, hash(aprovado));
  assert.equal(await liberado.text(), aprovado);

  assert.equal((await api.reservar({ xml_hash: "outro-hash" })).status, 409);
  const reserva = await api.reservar({ xml_hash });
  assert.equal(reserva.status, 200);
  assert.deepEqual(await reserva.json(), { id, status: "lancando", revisao: banco.nota.revisao });
  const segunda = await api.reservar({ xml_hash });
  assert.equal(segunda.status, 409);
  assert.equal((await segunda.json()).codigo, "nota_nao_reservavel");
  assert.equal((await api.lancada({ detalhe: [] })).status, 400);
  const detalhe = { codigoHiper: "123" };
  const lancada = await api.lancada({ detalhe });
  assert.equal(lancada.status, 200);
  assert.deepEqual(await lancada.json(), { id, status: "lancada", revisao: banco.nota.revisao });
  assert.deepEqual(banco.detalheLancamento, detalhe);
  assert.equal((await api.xml()).status, 200);
});

test("rotas exigem Bearer, retornam 503 sem configuração e rejeitam IDs inválidos ou desconhecidos", async () => {
  const banco = bancoEmMemoria();
  const api = cliente({ banco });
  for (const chamar of Object.values(api)) {
    for (const authorization of [null, "Bearer errado"]) {
      assert.equal((await chamar(undefined, { authorization })).status, 401);
    }
  }
  assert.equal(banco.nota, null);

  const ambiente = process.env;
  try {
    process.env = { SUPABASE_URL: "https://banco.invalid" };
    assert.equal(bancoConfigurado(), false);
    process.env = { SUPABASE_SERVICE_ROLE_KEY: "chave-teste" };
    assert.equal(bancoConfigurado(), false);
    for (const chamar of Object.values(cliente())) {
      const resposta = await chamar();
      assert.equal(resposta.status, 503);
      assert.equal(typeof (await resposta.json()).erro, "string");
    }
  } finally {
    process.env = ambiente;
  }

  for (const [nome, chamar] of Object.entries(api)) {
    if (nome === "analisar") continue;
    for (const notaId of ["id-invalido", outroId]) {
      assert.equal((await chamar(undefined, { notaId })).status, 404);
    }
  }
});

test("falhas inesperadas retornam 502 sem expor a mensagem do banco", async () => {
  const api = cliente({ banco: { rpc: async () => { throw new Error("marcador-privado-do-banco"); } } });
  const resposta = await api.status();
  assert.equal(resposta.status, 502);
  assert.doesNotMatch((await resposta.json()).erro, /marcador-privado/);
});

test("usa a receita do banco e soma o uso da IA nas duas tentativas da análise", async (t) => {
  const { itens, emitente } = notaOriginal;
  const chaveArquivo = `${emitente.cnpj}:${itens[0].cProd}`;
  const chaveBanco = `${emitente.cnpj}:AD103`;
  const receitaArquivo = { porBox: 9 };
  const receitaBanco = {
    modo: "porBox", cores: [200, 250, 300].map((hiperCodigo) => ({ hiperCodigo, qtd: 4 })),
  };
  const banco = bancoEmMemoria([{ cprod: "AD103", versao: 2, receita: receitaBanco }]);
  const fetchImpl = t.mock.fn(async (_url, opcoes) => {
    const tentativa = fetchImpl.mock.callCount();
    const linhas = JSON.parse(opcoes.body).messages[0].content.split("\n");
    const dados = JSON.parse(linhas.find((linha) => linha.startsWith('{"itens"')));
    assert.deepEqual(dados.receitas, { [chaveArquivo]: receitaArquivo, [chaveBanco]: receitaBanco });
    const cores = receitaBanco.cores.map((cor, indice) =>
      tentativa === 0 && indice === 0 ? { ...cor, hiperCodigo: 999999 } : cor);
    const propostaIA = {
      resumo: "Nota ajustada",
      itens: itens.map(({ nItem, cProd, ehBox }) => cProd === "AD103"
        ? { nItem, acao: "dividir_cores", modo: "porBox", cores, anomalias: [] }
        : { nItem, acao: ehBox ? "converter_box" : "manter", anomalias: [] }),
    };
    return Response.json({
      content: [{ type: "tool_use", name: "proposta", input: propostaIA }],
      usage: tentativa === 0 ? { input_tokens: 600, output_tokens: 50 } : { input_tokens: 400, output_tokens: 150 },
    });
  });
  const api = cliente({
    banco, fetchImpl, apiKey: "chave-ia-teste", model: "modelo-teste", lojaCnpjs: "", redis: null,
    hiper: { listAllProducts: async () => JSON.parse(fixture("catalogo-hiper.json")) },
    receitas: { [chaveArquivo]: receitaArquivo, [chaveBanco]: { porBox: 99 } },
  });
  const resposta = await api.analisar({ xml });
  assert.equal(resposta.status, 200);
  assert.equal((await resposta.json()).status, "analisada");
  assert.equal(fetchImpl.mock.callCount(), 2);
  const status = await (await api.status()).json();
  assert.equal(status.tokens_entrada, 1000);
  assert.equal(status.tokens_saida, 200);
  assert.equal(status.custo_usd, 0.004);
});
