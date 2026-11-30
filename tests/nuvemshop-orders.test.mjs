import test from "node:test";
import assert from "node:assert/strict";
import { NuvemshopClient } from "../lib/integrations/nuvemshop/client.mjs";

const client = (pages) => {
  const c = new NuvemshopClient({ storeId: "1", accessToken: "t" });
  c.paths = [];
  c.request = async (path) => {
    c.paths.push(path);
    const page = Number(new URL(path, "http://x").searchParams.get("page"));
    if (page > pages.length) throw Object.assign(new Error("HTTP 404"), { status: 404, body: { description: `Last page is ${pages.length}` } });
    return { body: pages[page - 1] };
  };
  return c;
};

test("listRecentOrders junta páginas e para no 404 de última página", async () => {
  const full = Array.from({ length: 2 }, (_, i) => ({ id: i }));
  const c = client([full, full]);
  assert.equal((await c.listRecentOrders("2026-11-23T00:00:00.000Z", { perPage: 2 })).length, 4);
  assert.match(c.paths[0], /created_at_min=2026-11-23T00%3A00%3A00.000Z/);
  assert.deepEqual(await client([]).listRecentOrders("2026-11-23T00:00:00.000Z"), []);
});

test("listRecentOrders não engole outros erros nem resposta estranha", async () => {
  const c = new NuvemshopClient({ storeId: "1", accessToken: "t" });
  c.request = async () => { throw Object.assign(new Error("HTTP 403"), { status: 403, body: {} }); };
  await assert.rejects(c.listRecentOrders("2026-11-23T00:00:00.000Z"), /403/);
  c.request = async () => ({ body: { erro: 1 } });
  await assert.rejects(c.listRecentOrders("2026-11-23T00:00:00.000Z"), /inválida/);
});
