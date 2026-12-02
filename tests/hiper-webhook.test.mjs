import test from "node:test";
import assert from "node:assert/strict";
import { checkHiperWebhookToken, createWebhookThrottle, extractHiperHints, payloadShape } from "../lib/integrations/hiper-webhook.mjs";

test("token do webhook exige configuração válida e valor correspondente", () => {
  const token = "configured-token";
  const reject = { ok: false, warnMissingToken: false };
  assert.deepEqual(checkHiperWebhookToken(token, null), reject);
  assert.deepEqual(checkHiperWebhookToken(token, "configureX-token"), reject);
  assert.deepEqual(checkHiperWebhookToken(token, "curto"), reject);
  assert.deepEqual(checkHiperWebhookToken("curto", "curto"), reject);
  assert.deepEqual(checkHiperWebhookToken("", ""), reject);
  assert.deepEqual(checkHiperWebhookToken(token, token), { ok: true, warnMissingToken: false });
  assert.deepEqual(checkHiperWebhookToken(undefined, null), { ok: true, warnMissingToken: true });
});

test("extrai códigos e ids de formatos comuns, sem ler quantidade", () => {
  assert.deepEqual(extractHiperHints({ codigo: 123, quantidadeEmEstoque: 999 }), { codes: ["123"], ids: [] });
  assert.deepEqual(extractHiperHints({ Evento: "Estoque", Dados: [{ ProdutoId: "a1-b2", Codigo: "77", Quantidade: 5 }] }), { codes: ["77"], ids: ["a1-b2"] });
  assert.deepEqual(extractHiperHints({ id: "pedido-1", itens: [{ produtoId: "x9", quantidade: 2 }, { produto: { id: "y8", codigo: 55 } }] }), { codes: ["55"], ids: ["x9", "y8"] });
  assert.deepEqual(extractHiperHints([{ produto: { id: 4 } }]), { codes: [], ids: ["4"] });
});

test("ignora lixo e limita a 30 dicas", () => {
  assert.deepEqual(extractHiperHints({ codigo: "12a", produtoId: "<script>", Codigo: -1 }), { codes: [], ids: [] });
  const many = extractHiperHints({ itens: Array.from({ length: 80 }, (_, i) => ({ codigo: i + 1 })) });
  assert.equal(many.codes.length, 30);
  let deep = { codigo: 1 };
  for (let i = 0; i < 20; i++) deep = { x: deep };
  assert.deepEqual(extractHiperHints(deep).codes, []);
});

test("formato do payload no log tem só nomes de chave", () => {
  const shape = payloadShape({ evento: "Produto", dados: [{ codigo: 1, nome: "Batom secreto" }] });
  assert.deepEqual(shape, ["dados", "dados[].codigo", "dados[].nome", "evento"]);
  assert.ok(!JSON.stringify(shape).includes("Batom"));
  assert.equal(payloadShape("nao_json"), "string");
});

test("trava: uma rodada por vez e no máximo uma por minuto; dicas esperando entram no próximo lote", () => {
  let now = 0;
  const throttle = createWebhookThrottle({ clock: () => now });
  assert.deepEqual(throttle.offer({ codes: ["1"] }), { codes: ["1"], ids: [] });
  assert.equal(throttle.offer({ codes: ["2"] }), null); // rodando
  throttle.done();
  now = 30000;
  assert.equal(throttle.offer({ ids: ["g3"] }), null); // menos de 1 min
  now = 61000;
  assert.deepEqual(throttle.offer({}), { codes: ["2"], ids: ["g3"] });
  throttle.done();
  now = 200000;
  assert.equal(throttle.offer({}), null); // nada pendente
});
