import { candidatosPara } from "./catalogo.mjs";
import { converter, tamanhoDoBox } from "./conversor-box.mjs";

const acoes = new Set(["manter", "converter_box", "dividir_cores", "perguntar"]);

export function conferirProposta({ xml, nota, proposta, catalogo, candidatos, respostas = {}, itensComFalha = new Set() }) {
  const falhas = [];
  const perguntas = [];
  const bloqueado = { ok: false, xml: null, falhas, perguntas, mudancas: [] };
  const falhar = (nItem, texto) => {
    falhas.push(texto);
    if (nItem != null) itensComFalha.add(nItem);
  };
  const originais = new Map(nota.itens.map((item) => [item.nItem, item]));
  if (originais.size !== nota.itens.length || [...originais.keys()].some((id) => !Number.isSafeInteger(id) || id < 1)) {
    falhas.push("A nota tem numeração de itens ausente ou repetida.");
    return bloqueado;
  }

  const itens = Array.isArray(proposta?.itens) ? proposta.itens : [];
  const porItem = new Map();
  for (const item of itens) {
    if (!originais.has(item?.nItem)) falhas.push("A proposta incluiu um item que não existe na nota.");
    else if (porItem.has(item.nItem)) falhar(item.nItem, `O item ${item.nItem} foi repetido na proposta.`);
    else porItem.set(item.nItem, item);
  }
  for (const nItem of originais.keys()) {
    if (!porItem.has(nItem)) falhar(nItem, `O item ${nItem} sumiu da proposta.`);
  }

  const produtos = new Map(catalogo.map((produto) => [String(produto.codigo), produto]));
  const ajustesPorItem = {};
  const semResposta = new Set();
  for (const [nItem, original] of originais) {
    if (itensComFalha.has(nItem)) continue;
    const respondido = Object.hasOwn(respostas, nItem);
    const ajuste = respondido ? respostas[nItem] : porItem.get(nItem);
    if (!acoes.has(ajuste?.acao) || (ajuste.nItem !== undefined && ajuste.nItem !== nItem)) {
      falhar(nItem, `Confira a ação e o número de item informados para o item ${nItem}.`);
      continue;
    }

    const { acao, porBox, modo, cores, pergunta } = ajuste;
    if (acao === "perguntar") {
      perguntas.push({ nItem, texto: typeof pergunta === "string" && pergunta.trim() ? pergunta : `Pode confirmar como o item ${nItem} deve entrar?` });
      semResposta.add(nItem);
      continue;
    }
    if (porBox !== undefined && (!Number.isSafeInteger(porBox) || porBox < 1)) {
      falhar(nItem, `Informe uma quantidade inteira maior que zero por caixa para o item ${nItem}.`);
      continue;
    }
    if (acao === "dividir_cores" && original.rateioFiscalNaoSuportado) {
      falhar(nItem, `Item ${nItem}: rateio fiscal não suportado para divisão por cores.`);
      continue;
    }
    const porBoxDaDescricao = tamanhoDoBox(original.xProd);
    if (!respondido && porBox !== undefined && porBoxDaDescricao !== null && porBox !== porBoxDaDescricao) {
      perguntas.push({ nItem, texto: `A descrição do item ${nItem} indica ${porBoxDaDescricao} unidades por caixa. A proposta indica ${porBox}. Quantas unidades vieram por caixa?` });
      semResposta.add(nItem);
      continue;
    }
    if (acao === "manter") {
      ajustesPorItem[nItem] = { manter: true };
      continue;
    }
    if (acao === "converter_box") {
      if (porBox !== undefined) ajustesPorItem[nItem] = { porBox };
      continue;
    }

    if (!Array.isArray(cores) || !cores.length || (modo !== undefined && modo !== "porBox" && modo !== "total")) {
      falhar(nItem, `Confira a lista de cores e o modo de divisão do item ${nItem}.`);
      continue;
    }
    const candidatosDaLinha = candidatos === undefined ? candidatosPara(original, catalogo) : candidatos[nItem] ?? [];
    const codigosDaLinha = new Set(candidatosDaLinha.map(({ codigo }) => String(codigo)));
    const coresDoCatalogo = [];
    for (const cor of cores) {
      const codigo = cor?.hiperCodigo;
      const produto = Number.isSafeInteger(codigo) ? produtos.get(String(codigo)) : undefined;
      if (!produto) {
        const identificacao = Number.isSafeInteger(codigo) ? ` ${codigo}` : " da cor";
        falhar(nItem, `O código Hiper${identificacao} do item ${nItem} não foi encontrado no catálogo.`);
      } else if (!codigosDaLinha.has(String(codigo))) {
        falhar(nItem, `O código Hiper ${codigo} não está entre os candidatos do item ${nItem}.`);
      } else if (!produto.ean) {
        falhar(nItem, `O produto Hiper ${codigo} do item ${nItem} está sem EAN unitário no catálogo.`);
      } else {
        coresDoCatalogo.push({ nome: produto.nome, ean: produto.ean ?? undefined, codigo: String(produto.codigo), qtd: cor.qtd });
      }
    }
    ajustesPorItem[nItem] = { porBox, modo, cores: coresDoCatalogo };
  }
  for (const nItem of [...itensComFalha, ...semResposta]) ajustesPorItem[nItem] = { manter: true };

  const resultado = converter(xml, {}, ajustesPorItem);
  for (const { nItem, motivo } of resultado.pendencias) {
    falhar(nItem, nItem == null ? motivo : `Item ${nItem}. ${motivo}`);
  }
  if (!resultado.ok) return bloqueado;

  const eans = new Set(catalogo.map(({ ean }) => ean));
  // Após a divisão, o nItem da saída pode ser diferente do nItem original.
  const origens = resultado.linhas.flatMap(({ nItem, vaiEntrar }) =>
    Array.isArray(vaiEntrar) ? vaiEntrar.map(() => nItem) : [nItem]);
  let posicao = 0;
  let nItem = null;
  const tags = /<(?<abreDet>det)(?=[\s>])[^>]*>|<(?<fechaDet>\/det)\s*>|<cEAN(?=[\s/>])[^>]*>(?:(?<ean>[^<]*)<\/cEAN\s*>)?/g;
  for (const { groups } of resultado.xml.matchAll(tags)) {
    if (groups.abreDet) nItem = origens[posicao++];
    else if (groups.fechaDet) nItem = null;
    else if (!semResposta.has(nItem) && !itensComFalha.has(nItem)) {
      const ean = groups.ean?.trim() ?? "";
      const item = nItem == null ? "" : `Item ${nItem}. `;
      if (/^\d{14}$/.test(ean)) falhar(nItem, `${item}O EAN ${ean} tem 14 dígitos e identifica uma caixa.`);
      else if (ean !== "SEM GTIN" && !eans.has(ean)) falhar(nItem, `${item}O EAN ${ean || "vazio"} da nota não consta no catálogo.`);
    }
  }
  if (falhas.length || perguntas.length) return bloqueado;

  return { ok: true, xml: resultado.xml, falhas, perguntas, mudancas: resultado.linhas };
}
