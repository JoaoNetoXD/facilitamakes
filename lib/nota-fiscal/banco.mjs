export function bancoConfigurado() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function criarBanco({
  url = process.env.SUPABASE_URL,
  chave = process.env.SUPABASE_SERVICE_ROLE_KEY,
  fetchImpl = fetch,
} = {}) {
  return {
    async rpc(nome, args) {
      const resposta = await fetchImpl(`${url.replace(/\/+$/, "")}/rest/v1/rpc/${nome}`, {
        method: "POST",
        redirect: "manual",
        headers: {
          apikey: chave,
          Authorization: `Bearer ${chave}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(args),
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      if (!resposta.ok) {
        const detalhe = await resposta.json().catch(() => null);
        const erro = new Error("Não foi possível executar a operação no banco de notas.");
        erro.code = detalhe?.message;
        erro.status = resposta.status;
        throw erro;
      }
      return resposta.status === 204 ? null : resposta.json();
    },
  };
}
