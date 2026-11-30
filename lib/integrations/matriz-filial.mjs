import { assertFreshStockEvidence } from "./stock-reconciliation.mjs";
import { PANEL_READING_MAX_AGE_MS } from "./stock-increase.mjs";

function motivoBloqueio(sku, classe, reservado) {
  if (!/^HIPER-CAIXA-/.test(sku)) return "rota_loja";
  if (!classe) return "sem_classe";
  if (!["um_ean", "sem_ean_comercial"].includes(classe)) return "varios_eans";
  if (reservado !== 0) return "reservado";
  return null;
}

const totais = (rows, unidades) => ({
  produtos: rows.length,
  pecas: unidades ? rows.reduce((sum, row) => sum + unidades(row), 0) : null,
});

export function planMatrizFilial({ plan, posicao, classes, now }) {
  const agora = typeof now === "string" ? Date.parse(now) : now;
  if (!Number.isFinite(agora)) throw new Error("Data de referência inválida.");

  const leituras = new Map();
  for (const [codigo, reading] of Object.entries(posicao)) {
    if (reading?.id) leituras.set(reading.id, leituras.has(reading.id) ? null : { codigo, reading });
  }

  const baixar = [], subir = [], subirBloqueado = [], semLeitura = [], divergente = [];
  const panel = Object.create(null);
  let ok = 0, pecasOk = 0;

  for (const row of [...plan.reductions, ...plan.increasesBlocked, ...plan.unchanged]) {
    if (row.published !== true || !row.hiperProductId) continue;
    if (typeof row.sku !== "string" || !row.sku.trim() || /[\r\n]/.test(row.sku)) throw new Error(`SKU inválido: ${JSON.stringify(row.sku)}.`);
    const site = typeof row.currentStock === "string" && row.currentStock.trim() ? Number(row.currentStock) : row.currentStock;
    if (!Number.isSafeInteger(site) || site < 0) throw new Error(`Saldo do site inválido para ${row.sku}.`);
    const base = { sku: row.sku, nome: row.name, site };
    const leitura = leituras.get(row.hiperProductId);
    if (leitura === null) throw new Error(`Mais de uma leitura para ${row.sku}.`);
    if (!leitura) {
      semLeitura.push({ ...base, matriz: row.hiperStock, filial: null, fisico: null });
      continue;
    }

    const { codigo, reading: { m: matriz, f: filial, at } } = leitura;
    if (![matriz, filial].every((saldo) => Number.isSafeInteger(saldo) && saldo >= 0) || !Number.isSafeInteger(matriz + filial)) {
      throw new Error(`Saldo físico inválido para ${row.sku}.`);
    }
    const fisico = matriz + filial;
    try {
      assertFreshStockEvidence(at, agora, PANEL_READING_MAX_AGE_MS);
    } catch (cause) {
      throw new Error(`Leitura vencida ou com data inválida para ${row.sku}.`, { cause });
    }

    const item = { ...base, matriz, filial, fisico };
    if (matriz !== row.hiperStock) {
      divergente.push({ ...item, matrizApi: row.hiperStock });
      continue;
    }

    const reason = motivoBloqueio(row.sku, classes[codigo], row.hiperReserved);
    // FILIAL 0 still allows raising to MATRIZ; only the post-reduction refill needs FILIAL > 0.
    const reporDepois = !reason && filial > 0;
    if (base.site > fisico) {
      baixar.push(reporDepois ? { ...item, subirDepois: true } : reason && filial > 0 ? { ...item, reason } : item);
    } else if (base.site === fisico || (reason && base.site > matriz)) {
      ok++;
      pecasOk += base.site;
      continue;
    } else if (reason) {
      subirBloqueado.push({ ...item, reason });
    } else {
      subir.push(item);
    }

    if (!reason && (base.site < fisico || reporDepois)) panel[row.hiperProductId] = { locais: [`MATRIZ=${matriz}`, `FILIAL=${filial}`], em: at };
  }

  const subirDepois = baixar.filter((row) => row.subirDepois);
  const reposicaoBloqueada = baixar.filter((row) => row.reason);
  const resumo = {
    baixar: {
      ...totais(baixar, (row) => row.site - row.fisico),
      zerados: baixar.filter((row) => row.fisico === 0).length,
      zeradosNaReducao: baixar.filter((row) => row.matriz === 0).length,
      pecasNaReducao: baixar.reduce((sum, row) => sum + row.site - row.matriz, 0),
    },
    subir: totais(subir, (row) => row.fisico - row.site),
    subirDepois: totais(subirDepois, (row) => row.filial),
    subirBloqueado: totais(subirBloqueado, (row) => row.fisico - row.site),
    reposicaoBloqueada: totais(reposicaoBloqueada, (row) => row.filial),
    ok: { produtos: ok, pecas: pecasOk },
    divergente: totais(divergente, (row) => Math.abs(row.matriz - row.matrizApi)),
    semLeitura: totais(semLeitura),
  };

  return { baixar, subir, subirBloqueado, ok, semLeitura, divergente, panel: { ...panel }, resumo };
}
