import test from "node:test";
import assert from "node:assert/strict";
import { parseCaptureLine } from "../lib/integrations/barcode-class.mjs";
import { dryRun } from "../scripts/hiper-nuvemshop/stock-robot-dry-run.mjs";

const at = "2026-12-02T15:58:00.000Z";
const snapshotAt = "2026-12-02T15:55:00.000Z";

function snapshots(codigos) {
  const rawProducts = codigos.map((codigo) => ({
    id: codigo, published: true, name: { pt: `Produto ${codigo}` },
    variants: [{ id: 10 * codigo, sku: `HIPER-CAIXA-${codigo}`, stock: 1, stock_management: true }],
  }));
  const products = codigos.map((codigo) => ({
    id: `g${codigo}`, codigo, ativo: true, codigoDeBarras: "", quantidadeEmEstoque: 2, quantidadeEmEstoqueReservado: 0,
  }));
  return {
    nuvemSnapshot: { summary: { generatedAt: snapshotAt, storeProducts: rawProducts.length }, rawProducts },
    hiperSnapshot: { summary: { generatedAt: snapshotAt, collectionStartedAt: snapshotAt, complete: true, products: products.length, uniqueIds: products.length }, products },
  };
}

test("mede aumentos liberados, mantém revisão de tons e separa divergência de MATRIZ", () => {
  const capture = [
    "900001|g900001|42389248|1|2|3|S|A|2026-12-02T14:58:00.000Z",
    `3364|g3364|42389248,4006381333931|1|2|3|S|A|${at}`,
    "900003|g900003||1|3|1|S|A|2026-12-02T15:57:00.000Z",
  ].map(parseCaptureLine);
  const { summary, raises, blocked } = dryRun({
    ...snapshots([900001, 3364, 900003]), capture,
    extraClasses: { 900001: "um_ean", 900003: "sem_ean_comercial" },
  });

  assert.equal(summary.referencia, at);
  assert.deepEqual(summary.antes, {
    subir: { variants: 0, pecas: 0 }, baixar: { variants: 0, pecas: 0 },
    bloqueadoPorMotivo: { sem_classe: 1, varios_eans: 1 }, divergente: 1, semLeitura: 0,
  });
  assert.deepEqual(summary.depois, {
    subir: { variants: 1, pecas: 4 }, baixar: { variants: 0, pecas: 0 },
    bloqueadoPorMotivo: { varios_eans: 1 }, divergente: 1, semLeitura: 0,
  });
  assert.deepEqual(summary.ganho, { variants: 1, pecas: 4 });
  assert.deepEqual(raises.map(({ codigo, site, target, classe }) => [codigo, site, target, classe]), [["900001", 1, 5, "um_ean"]]);
  assert.deepEqual(blocked.map(({ codigo, sku, reason }) => [codigo, sku, reason]), [["3364", "HIPER-CAIXA-3364", "varios_eans"]]);
});

test("descarta GUID diferente e mantém a redução do outro produto", () => {
  const inputs = snapshots([900001, 900002]);
  inputs.nuvemSnapshot.rawProducts[0].variants[0].stock = 8;
  const capture = [
    `900001|g900001||1|2|3|S|A|${at}`,
    `900002|outro-guid||1|2|3|S|A|${at}`,
  ].map(parseCaptureLine);
  const { summary } = dryRun({ ...inputs, capture });
  assert.deepEqual(summary.antes, summary.depois);
  assert.deepEqual(summary.depois.baixar, { variants: 1, pecas: 3 });
  assert.equal(summary.depois.semLeitura, 1);
  assert.deepEqual(summary.leiturasDescartadas, { saldoNegativo: [], guidDiferente: ["900002"], foraDaApi: [] });
});

test("descarta saldos negativos de MATRIZ e FILIAL e mantém o aumento válido", () => {
  const capture = [
    `900001|g900001||1|2|3|S|A|${at}`,
    `900002|g900002||1|-2|3|S|A|${at}`,
    `900003|g900003||1|2|-3|S|A|${at}`,
  ].map(parseCaptureLine);
  const { summary, raises } = dryRun({
    ...snapshots([900001, 900002, 900003]), capture,
    extraClasses: { 900001: "um_ean", 900002: "um_ean", 900003: "um_ean" },
  });
  assert.deepEqual(summary.leiturasDescartadas, { saldoNegativo: ["900002", "900003"], guidDiferente: [], foraDaApi: [] });
  assert.equal(summary.depois.semLeitura, 2);
  assert.deepEqual(raises.map(({ codigo }) => codigo), ["900001"]);
});

test("distingue código fora da API de GUID correspondente apenas a produto removido", () => {
  const inputs = snapshots([900001, 900002]);
  inputs.hiperSnapshot.products[1].removido = true;
  const capture = [
    `900001|g900001||1|2|3|S|A|${at}`,
    `900002|g900002||1|2|3|S|A|${at}`,
    `900003|g900003||1|2|3|S|A|${at}`,
  ].map(parseCaptureLine);
  const { summary, raises } = dryRun({ ...inputs, capture, extraClasses: { 900001: "um_ean" } });
  assert.deepEqual(summary.leiturasDescartadas, { saldoNegativo: [], guidDiferente: ["900002"], foraDaApi: ["900003"] });
  assert.deepEqual(raises.map(({ codigo }) => codigo), ["900001"]);
});

test("descarta leitura quando a soma dos saldos excede o intervalo seguro", () => {
  const capture = [
    `900001|g900001||1|2|3|S|A|${at}`,
    `900002|g900002||1|${Number.MAX_SAFE_INTEGER}|1|S|A|${at}`,
  ].map(parseCaptureLine);
  const { summary, raises } = dryRun({
    ...snapshots([900001, 900002]), capture, extraClasses: { 900001: "um_ean", 900002: "um_ean" },
  });
  assert.deepEqual(summary.leiturasDescartadas.saldoInvalido, ["900002"]);
  assert.equal(summary.depois.semLeitura, 1);
  assert.deepEqual(raises.map(({ codigo }) => codigo), ["900001"]);
});
