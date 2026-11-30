// Leitura da posição de estoque (MATRIZ + FILIAL) pelo painel web do Hiper, somente consulta.
// A API ms-ecommerce só devolve a MATRIZ; a FILIAL só aparece no painel.
// Campos do login conferidos no bundle público /wwwroot/login/main.*.js (efetuarLogin), 30/11/2026.

export const DEFAULT_PANEL_URL = "https://facilitasrn.hiper.com.br";
const PAGE_SIZE = 25;
export const FILIAIS = Object.freeze({ matriz: "FACILITA - MATRIZ", filial: "FACILITA - FILIAL" });

// Parar a rodada inteira: nada de nova tentativa de login nem escrita.
export class HiperPanelStop extends Error {
  constructor(code, message) {
    super(message);
    this.name = "HiperPanelStop";
    this.code = code;
  }
}

// Leitura de um código inválida; a rodada segue sem esse código.
export class HiperPanelReadError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "HiperPanelReadError";
    this.code = code;
  }
}

const quantidade = (value) => {
  const n = typeof value === "number" ? value
    : typeof value === "string" && value.trim() ? Number(value.trim().replace(/\./g, "").replace(",", ".")) : NaN;
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
};

// body: resposta JSON de /estoque/posicao-de-estoque//estoque. A busca por "parametro" não é exata, por isso casa Codigo.
export function parsePosicao(body, codigo) {
  if (!body || typeof body !== "object" || !Array.isArray(body.Lista)) throw new HiperPanelStop("resposta_invalida", "Painel não devolveu a lista de posição de estoque.");
  const alvo = String(codigo).trim();
  const rows = body.Lista.filter((row) => String(row?.Codigo ?? "").trim() === alvo);
  // Página fixa de 25: lista cheia pode ter linhas do código na página seguinte.
  if (body.Lista.length >= PAGE_SIZE) throw new HiperPanelReadError("paginacao_incompleta", `Busca por ${alvo} encheu a página; leitura não confirmada.`);
  if (!rows.length) return null;
  const ids = new Set(rows.map((row) => String(row.ProdutoId ?? "")));
  if (ids.size !== 1 || ids.has("")) throw new HiperPanelReadError("produto_ambiguo", `Código ${alvo} com mais de um produto no painel.`);
  const saldo = { matriz: 0, filial: 0 };
  for (const row of rows) {
    const qtd = quantidade(row.QuantidadeEmEstoque);
    if (qtd === null) throw new HiperPanelReadError("quantidade_invalida", `Quantidade inválida ou negativa para ${alvo}.`);
    const nome = String(row.NomeDaFilial ?? "").trim();
    if (nome === FILIAIS.matriz) saldo.matriz += qtd;
    else if (nome === FILIAIS.filial) saldo.filial += qtd;
    else throw new HiperPanelReadError("filial_desconhecida", `Filial inesperada para ${alvo}.`);
  }
  return { ...saldo, produtoId: [...ids][0] };
}

// Sessão perdida costuma voltar como redirect ou a página de login em HTML no lugar do JSON.
export function classifyPanelResponse({ status, contentType = "", text = "" }) {
  if (status === 429) return { stop: "limite_429" };
  if ((status >= 300 && status < 400) || status === 401 || status === 403) return { stop: "sessao_expirada" };
  if (status >= 400) return { stop: "erro_painel_http" };
  if (/text\/html/i.test(contentType) || /^\s*</.test(text)) return { stop: "sessao_expirada" };
  try {
    return { body: JSON.parse(text) };
  } catch {
    return { stop: "resposta_invalida" };
  }
}

const sameSite = (url, base) => {
  const host = new URL(url, base).hostname;
  return host === "hiper.com.br" || host.endsWith(".hiper.com.br");
};

export function createHiperPanel({ user, password, baseUrl = DEFAULT_PANEL_URL, fetch: doFetch = globalThis.fetch, session = null, timeoutMs = 15000, delayMs = 150, takeOver = true } = {}) {
  if (!user || !password) throw new HiperPanelStop("credenciais_ausentes", "HIPER_PANEL_USER/HIPER_PANEL_PASSWORD não configuradas.");
  const base = baseUrl.replace(/\/$/, "");
  const dominio = new URL(base).hostname.split(".")[0];
  // shortcut: um jar só, sem escopo de domínio/caminho; basta enquanto tudo fica em *.hiper.com.br.
  const jar = new Map(Object.entries(session?.cookies || {}));
  let restored = jar.size > 0, loggedIn = jar.size > 0, loginAttempted = false, lastAt = 0;

  const absorb = (response) => {
    for (const line of response.headers.getSetCookie?.() || []) {
      const [pair, ...attrs] = line.split(";");
      const eq = pair.indexOf("=");
      if (eq < 1) continue;
      const name = pair.slice(0, eq).trim(), value = pair.slice(eq + 1).trim();
      const expired = attrs.some((attr) => /^\s*max-age\s*=\s*(0|-)/i.test(attr)) ||
        attrs.some((attr) => /^\s*expires\s*=/i.test(attr) && Date.parse(attr.split("=").slice(1).join("=")) < Date.now());
      if (expired || value === "") jar.delete(name); else jar.set(name, value);
    }
  };

  const send = async (url, { method = "GET", headers = {}, body } = {}) => {
    if (/\/sair\b/i.test(new URL(url, base).pathname)) throw new Error("Robô nunca encerra a sessão do painel.");
    const wait = lastAt + delayMs - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastAt = Date.now();
    const h = new Headers(headers);
    if (jar.size) h.set("Cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; "));
    if (jar.has("XSRF-TOKEN")) h.set("X-XSRF-TOKEN", decodeURIComponent(jar.get("XSRF-TOKEN")));
    h.set("User-Agent", "FacilitaStockRobot/1.0 (somente consulta)");
    const response = await doFetch(new URL(url, base).href, { method, headers: h, body, redirect: "manual", signal: AbortSignal.timeout(timeoutMs) });
    absorb(response);
    return response;
  };

  const follow = async (url) => {
    for (let hop = 0; url && hop < 5; hop++) {
      if (!sameSite(url, base)) throw new HiperPanelStop("redirect_externo", "Login redirecionou para fora do Hiper.");
      const response = await send(url);
      if (response.status === 429) throw new HiperPanelStop("limite_429", "Painel pediu para esperar (429).");
      url = response.status >= 300 && response.status < 400 ? response.headers.get("location") : null;
    }
  };

  async function login() {
    // Uma tentativa por rodada: senha errada repetida pode bloquear o usuário.
    if (loginAttempted) throw new HiperPanelStop("login_ja_tentado", "Login já tentado nesta rodada.");
    loginAttempted = true;
    jar.clear();
    await follow("/");
    const post = async (jaConectado) => {
      const response = await send("/Home/Login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/plain, */*" },
        body: JSON.stringify({
          Email: user, Password: password, RememberMe: false, Dominio: dominio, Latitude: 0, Longitude: 0,
          UsuarioJaConectado: jaConectado, IgnorarSessionId: jaConectado, Codigo2FA: "", CodigoDeRecuperacao2FA: "",
        }),
      });
      if (response.status === 429) throw new HiperPanelStop("limite_429", "Painel pediu para esperar (429).");
      const result = classifyPanelResponse({ status: response.status, contentType: response.headers.get("content-type") || "", text: await response.text() });
      if (result.stop) throw new HiperPanelStop("login_falhou", `Login no painel não confirmado (${result.stop}, HTTP ${response.status}).`);
      return result.body || {};
    };
    let r = await post(false);
    // Senha aceita, mas a sessão da rodada anterior segue aberta: igual ao "conectar mesmo assim" da tela.
    // Não é nova tentativa de senha. Só serve para o usuário exclusivo do robô.
    if (!r.SucessoNoLogin && r.UsuarioJaConectado && takeOver) r = await post(true);
    if (r.Autenticacao2FA) throw new HiperPanelStop("2fa_exigido", "Usuário do robô pede 2FA; desligar 2FA desse usuário.");
    if (!r.SucessoNoLogin) {
      if (r.UsuarioJaConectado) throw new HiperPanelStop("usuario_ja_conectado", "Usuário do robô já está conectado em outro lugar.");
      const flags = ["UsuarioInvalido", "SenhaInvalida", "UsuarioBloqueado", "ContaBloqueada", "ContaExpirada", "ContaCancelada"].filter((key) => r[key]);
      throw new HiperPanelStop("login_recusado", `Login recusado pelo painel${flags.length ? ` (${flags.join(", ")})` : ""}.`);
    }
    if (r.UrlRedirecionamento) await follow(r.UrlRedirecionamento);
    loggedIn = true;
    restored = false;
  }

  async function readPosicao(codigo) {
    if (!loggedIn) await login();
    let response;
    try {
      response = await send(`/estoque/posicao-de-estoque//estoque?parametro=${encodeURIComponent(String(codigo).trim())}`, {
        headers: { "X-Requested-With": "XMLHttpRequest", Accept: "application/json, text/plain, */*" },
      });
    } catch (error) {
      if (error?.name === "TimeoutError") throw new HiperPanelReadError("timeout", `Painel não respondeu para ${codigo}.`);
      throw error;
    }
    const result = classifyPanelResponse({ status: response.status, contentType: response.headers.get("content-type") || "", text: await response.text() });
    if (result.stop === "sessao_expirada" && restored) {
      // Sessão guardada de rodada anterior venceu: um login novo é esperado, não é falha de senha.
      restored = false;
      loggedIn = false;
      return readPosicao(codigo);
    }
    if (result.stop) throw new HiperPanelStop(result.stop, `Leitura do painel interrompida (${result.stop}, HTTP ${response.status}).`);
    restored = false;
    const saldo = parsePosicao(result.body, codigo);
    return saldo && { ...saldo, at: new Date().toISOString() };
  }

  return { login, readPosicao, exportSession: () => (jar.size ? { cookies: Object.fromEntries(jar), at: new Date().toISOString() } : null) };
}

export const createHiperPanelFromEnv = (options = {}) => createHiperPanel({
  user: process.env.HIPER_PANEL_USER,
  password: process.env.HIPER_PANEL_PASSWORD,
  baseUrl: process.env.HIPER_PANEL_URL || DEFAULT_PANEL_URL,
  takeOver: process.env.HIPER_PANEL_TAKEOVER !== "false",
  ...options,
});
