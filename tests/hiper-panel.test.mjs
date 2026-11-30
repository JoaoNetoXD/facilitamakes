import test from "node:test";
import assert from "node:assert/strict";
import { classifyPanelResponse, createHiperPanel, HiperPanelReadError, HiperPanelStop, parsePosicao } from "../lib/integrations/hiper-panel.mjs";

const linha = (Codigo, NomeDaFilial, QuantidadeEmEstoque, extra = {}) => ({ Codigo, ProdutoId: `p${Codigo}`, NomeDaFilial, Local: "GERAL", QuantidadeEmEstoque, ...extra });
const M = "FACILITA - MATRIZ", F = "FACILITA - FILIAL";

test("parser soma matriz e filial por linha e casa só o código exato", () => {
  const body = { Lista: [linha("123", M, 2), linha("123", M, 1), linha("123", F, "4,00"), linha("1234", F, 9)], Paging: {} };
  assert.deepEqual(parsePosicao(body, 123), { matriz: 3, filial: 4, produtoId: "p123" });
  assert.equal(parsePosicao({ Lista: [linha("1234", M, 1)] }, "123"), null);
});

test("parser recusa leitura ambígua, negativa, filial estranha e página cheia", () => {
  const code = (fn) => { try { fn(); } catch (error) { assert.ok(error instanceof HiperPanelReadError); return error.code; } assert.fail("esperava erro"); };
  assert.equal(code(() => parsePosicao({ Lista: [linha("1", M, 1), linha("1", F, 1, { ProdutoId: "outro" })] }, "1")), "produto_ambiguo");
  assert.equal(code(() => parsePosicao({ Lista: [linha("1", M, -2)] }, "1")), "quantidade_invalida");
  assert.equal(code(() => parsePosicao({ Lista: [linha("1", M, 1.5)] }, "1")), "quantidade_invalida");
  assert.equal(code(() => parsePosicao({ Lista: [linha("1", "OUTRA LOJA", 1)] }, "1")), "filial_desconhecida");
  assert.equal(code(() => parsePosicao({ Lista: Array.from({ length: 25 }, () => linha("1", M, 1)) }, "1")), "paginacao_incompleta");
  assert.throws(() => parsePosicao({ erro: true }, "1"), HiperPanelStop);
});

test("detecta sessão expirada, login em HTML e 429", () => {
  assert.equal(classifyPanelResponse({ status: 302 }).stop, "sessao_expirada");
  assert.equal(classifyPanelResponse({ status: 401 }).stop, "sessao_expirada");
  assert.equal(classifyPanelResponse({ status: 200, contentType: "text/html; charset=utf-8", text: "<!DOCTYPE html><div id='app'>" }).stop, "sessao_expirada");
  assert.equal(classifyPanelResponse({ status: 200, contentType: "application/json", text: "  <html>" }).stop, "sessao_expirada");
  assert.equal(classifyPanelResponse({ status: 429 }).stop, "limite_429");
  assert.equal(classifyPanelResponse({ status: 500 }).stop, "erro_painel_http");
  assert.deepEqual(classifyPanelResponse({ status: 200, contentType: "application/json", text: '{"Lista":[]}' }).body, { Lista: [] });
});

// Fetch falso: responde por rota e guarda cada chamada.
function fakeFetch(routes) {
  const calls = [];
  const fn = async (url, init) => {
    const path = new URL(url).pathname;
    calls.push({ url, path, method: init.method, headers: init.headers, body: init.body });
    const handler = routes[`${init.method} ${path}`];
    if (!handler) throw new Error(`rota inesperada ${init.method} ${path}`);
    const { status = 200, json, html, cookies = [], location } = handler(calls.at(-1), calls);
    const headers = new Headers({ "content-type": html ? "text/html" : "application/json" });
    for (const cookie of cookies) headers.append("set-cookie", cookie);
    if (location) headers.set("location", location);
    return { status, headers, text: async () => (html ?? JSON.stringify(json ?? null)) };
  };
  return { fn, calls };
}

const posicaoOk = () => ({ json: { Lista: [linha("77", M, 2), linha("77", F, 5)], Paging: {} } });

test("login manda os campos do bundle, guarda cookie e lê a posição com X-Requested-With", async () => {
  const { fn, calls } = fakeFetch({
    "GET /": () => ({ html: "<html>", cookies: ["ASP.NET_SessionId=s1; path=/; HttpOnly"] }),
    "POST /Home/Login": () => ({ json: { SucessoNoLogin: true, UrlRedirecionamento: "/inicio" }, cookies: [".ASPXAUTH=tok; path=/"] }),
    "GET /inicio": () => ({ html: "<html>" }),
    "GET /estoque/posicao-de-estoque//estoque": posicaoOk,
  });
  const panel = createHiperPanel({ user: "robo@x", password: "segredo", fetch: fn, delayMs: 0 });
  const reading = await panel.readPosicao("77");
  assert.equal(reading.matriz, 2);
  assert.equal(reading.filial, 5);
  assert.equal(reading.produtoId, "p77");
  const login = calls.find((call) => call.path === "/Home/Login");
  const payload = JSON.parse(login.body);
  assert.deepEqual(Object.keys(payload).sort(), ["Codigo2FA", "CodigoDeRecuperacao2FA", "Dominio", "Email", "IgnorarSessionId", "Latitude", "Longitude", "Password", "RememberMe", "UsuarioJaConectado"]);
  assert.equal(payload.Dominio, "facilitasrn");
  const read = calls.at(-1);
  assert.match(read.url, /parametro=77$/);
  assert.equal(read.headers.get("x-requested-with"), "XMLHttpRequest");
  assert.match(read.headers.get("cookie"), /\.ASPXAUTH=tok/);
  assert.ok(calls.every((call) => !/sair/i.test(call.path)));
  assert.deepEqual(Object.keys(panel.exportSession().cookies).sort(), [".ASPXAUTH", "ASP.NET_SessionId"]);
});

test("2FA, login recusado e usuário já conectado param sem nova tentativa de login", async () => {
  for (const [json, code] of [[{ Autenticacao2FA: true }, "2fa_exigido"], [{ SenhaInvalida: true }, "login_recusado"], [{ UsuarioJaConectado: true }, "usuario_ja_conectado"]]) {
    const { fn, calls } = fakeFetch({ "GET /": () => ({ html: "<html>" }), "POST /Home/Login": () => ({ json }) });
    const panel = createHiperPanel({ user: "u", password: "p", fetch: fn, delayMs: 0, takeOver: false });
    await assert.rejects(panel.readPosicao("1"), (error) => error instanceof HiperPanelStop && error.code === code);
    await assert.rejects(panel.readPosicao("1"), (error) => error.code === "login_ja_tentado");
    assert.equal(calls.filter((call) => call.path === "/Home/Login").length, 1);
  }
});

test("mensagem de erro do login nunca carrega a senha", async () => {
  const { fn } = fakeFetch({ "GET /": () => ({ html: "<html>" }), "POST /Home/Login": () => ({ status: 500, json: {} }) });
  const panel = createHiperPanel({ user: "u", password: "SENHA-SECRETA", fetch: fn, delayMs: 0 });
  await assert.rejects(panel.readPosicao("1"), (error) => error.code === "login_falhou" && !error.message.includes("SENHA-SECRETA"));
});

test("HTML de login no lugar do JSON e 429 param a rodada", async () => {
  for (const [handler, code] of [[() => ({ html: "<!DOCTYPE html>" }), "sessao_expirada"], [() => ({ status: 429 }), "limite_429"]]) {
    const { fn, calls } = fakeFetch({
      "GET /": () => ({ html: "<html>" }),
      "POST /Home/Login": () => ({ json: { SucessoNoLogin: true } }),
      "GET /estoque/posicao-de-estoque//estoque": handler,
    });
    // Sessão aberta nesta rodada: sem relogar escondido.
    const panel = createHiperPanel({ user: "u", password: "p", fetch: fn, delayMs: 0 });
    await assert.rejects(panel.readPosicao("1"), (error) => error instanceof HiperPanelStop && error.code === code);
    assert.equal(calls.filter((call) => call.path === "/Home/Login").length, 1);
  }
});

test("sessão guardada vencida faz um login novo e segue", async () => {
  let reads = 0;
  const { fn, calls } = fakeFetch({
    "GET /": () => ({ html: "<html>" }),
    "POST /Home/Login": () => ({ json: { SucessoNoLogin: true } }),
    "GET /estoque/posicao-de-estoque//estoque": () => (++reads === 1 ? { status: 302, location: "/" } : posicaoOk()),
  });
  const panel = createHiperPanel({ user: "u", password: "p", fetch: fn, delayMs: 0, session: { cookies: { velho: "1" } } });
  assert.equal((await panel.readPosicao("77")).filial, 5);
  assert.equal(calls.filter((call) => call.path === "/Home/Login").length, 1);
});

test("sem credenciais não tenta nada", () => {
  assert.throws(() => createHiperPanel({ user: "", password: "" }), (error) => error.code === "credenciais_ausentes");
});

test("usuário já conectado: retoma a sessão uma vez, como o botão da tela; senha errada nunca repete", async () => {
  const { fn, calls } = fakeFetch({
    "GET /": () => ({ html: "<html>" }),
    "POST /Home/Login": (call) => ({ json: JSON.parse(call.body).IgnorarSessionId ? { SucessoNoLogin: true } : { UsuarioJaConectado: true } }),
    "GET /estoque/posicao-de-estoque//estoque": posicaoOk,
  });
  const panel = createHiperPanel({ user: "u", password: "p", fetch: fn, delayMs: 0 });
  assert.equal((await panel.readPosicao("77")).matriz, 2);
  const logins = calls.filter((call) => call.path === "/Home/Login").map((call) => JSON.parse(call.body));
  assert.deepEqual(logins.map((b) => [b.UsuarioJaConectado, b.IgnorarSessionId]), [[false, false], [true, true]]);

  const wrong = fakeFetch({ "GET /": () => ({ html: "<html>" }), "POST /Home/Login": () => ({ json: { SenhaInvalida: true } }) });
  await assert.rejects(createHiperPanel({ user: "u", password: "p", fetch: wrong.fn, delayMs: 0 }).readPosicao("1"), (e) => e.code === "login_recusado");
  assert.equal(wrong.calls.filter((call) => call.path === "/Home/Login").length, 1);
});
