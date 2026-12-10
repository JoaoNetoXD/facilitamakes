import { isValidGtin } from "../integrations/gtin.mjs";

const embalagens = new Set(["BOX", "BX", "CX", "CXA", "CAIXA", "DP", "DSP", "DISPLAY", "FD", "FARDO"]);
const regrasDeBox = [
  /BOX\s*\/\s*(\d+)/i,
  /BOX\s+C\s*\/\s*(\d+)/i,
  /\b1\s*PC\b/i,
  /\bC\s*\/\s*(\d+)\s*(UND|UNID|UN|PCS|PC)\b/i,
  /\b(\d+)\s*UND\b/i,
];
const detalhes = /<det(?=[\s>])[^>]*>[\s\S]*?<\/det>/g;

export function tamanhoDoBox(xProd) {
  for (const regra of regrasDeBox) {
    const achou = regra.exec(xProd);
    if (achou) return Number(achou[1] ?? 1);
  }
  return null;
}

const entidades = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function lerCampo(xml, nome) {
  return xml.match(new RegExp(`<${nome}>([^<]*)</${nome}>`))?.[1].trim() ?? "";
}

function bloco(xml, nome) {
  return xml.match(new RegExp(`<${nome}>([\\s\\S]*?)</${nome}>`))?.[1] ?? "";
}

function decodificar(valor) {
  return valor.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (referencia, nome) => {
    if (nome[0] !== "#") return entidades[nome];
    const codigo = nome[1] === "x" ? Number.parseInt(nome.slice(2), 16) : Number(nome.slice(1));
    return codigo <= 0x10ffff ? String.fromCodePoint(codigo) : referencia;
  });
}

function escapar(valor) {
  return String(valor).replace(/[&<>"']/g, (caractere) => {
    const nome = Object.keys(entidades).find((chave) => entidades[chave] === caractere);
    return `&${nome};`;
  });
}

function lerXml(xml) {
  if (xml.includes("<!--") || xml.includes("<![CDATA[") ||
      /<\/?[A-Za-z_][\w.-]*:[A-Za-z_]/.test(xml) ||
      /<infNFe(?=[\s/>])[\s\S]*?<infNFe(?=[\s/>])/.test(xml)) {
    throw new Error("Esse XML tem um formato diferente do normal. Mande o arquivo para o João.");
  }
  const inf = /<infNFe(?=[\s>])[^>]*>([\s\S]*?)<\/infNFe>/.exec(xml);
  const dets = inf?.[1].match(detalhes) ?? [];
  if (!dets.length) throw new Error("Esse arquivo não é o XML de uma nota fiscal.");

  const emit = bloco(inf[1], "emit");
  const chaveId = /^<infNFe[^>]*\sId\s*=\s*["']NFe([^"']+)["']/.exec(inf[0])?.[1];
  const protocolo = /<protNFe(?=[\s>])[^>]*>([\s\S]*?)<\/protNFe\s*>/.exec(xml)?.[1];
  const chaveProtocolo = protocolo?.match(/<chNFe\s*>([^<]*)<\/chNFe\s*>|<chNFe\s*\/>/);
  const itens = dets.map((det) => {
    const prod = bloco(det, "prod");
    const xProd = decodificar(lerCampo(prod, "xProd"));
    const uCom = decodificar(lerCampo(prod, "uCom"));
    const imposto = /<imposto(?=[\s>])[^>]*>([\s\S]*?)<\/imposto\s*>/.exec(det)?.[1] ?? "";
    const rateioFiscalNaoSuportado = /<q\w+(?=[\s/>])/.test(imposto) ||
      [...imposto.matchAll(/<vICMSST(?=[\s>])[^>]*>([^<]*)<\/vICMSST\s*>/g)].some(([, valor]) => Number(decodificar(valor)) > 0);
    return {
      nItem: Number(/^<det[^>]*\snItem\s*=\s*["'](\d+)["']/.exec(det)?.[1]),
      cProd: decodificar(lerCampo(prod, "cProd")),
      cEAN: decodificar(lerCampo(prod, "cEAN")),
      xProd,
      uCom,
      qCom: Number(lerCampo(prod, "qCom")),
      vUnCom: Number(lerCampo(prod, "vUnCom")),
      vProd: Number(lerCampo(prod, "vProd")),
      ehBox: embalagens.has(uCom.toUpperCase()),
      porBox: tamanhoDoBox(xProd),
      confiraCores: /\b(TONS?|GRUPO|CORES|SORTID\w*|VARIAD\w*)\b/i.test(xProd),
      rateioFiscalNaoSuportado,
    };
  });
  const nota = {
    chave: chaveId ?? lerCampo(xml, "chNFe"),
    chaveId,
    chaveProtocolo: chaveProtocolo ? (chaveProtocolo[1] ?? "").trim() : null,
    numero: lerCampo(bloco(inf[1], "ide"), "nNF"),
    emitente: { cnpj: lerCampo(emit, "CNPJ"), nome: decodificar(lerCampo(emit, "xNome")) },
    destinatario: { cnpj: lerCampo(bloco(inf[1], "dest"), "CNPJ") },
    itens,
  };
  return { nota, inf, dets };
}

export function lerNota(xml) {
  return lerXml(xml).nota;
}

function inteiroDecimal(valor, casas) {
  const partes = /^(-?)(\d+)(?:\.(\d+))?$/.exec(valor);
  if (!partes) return null;
  const fracao = (partes[3] ?? "").replace(/0+$/, "");
  if (fracao.length > casas) return null;
  return BigInt(partes[1] + partes[2] + fracao.padEnd(casas, "0"));
}

function decimal(valor, casas) {
  const digitos = String(valor < 0n ? -valor : valor).padStart(casas + 1, "0");
  return `${valor < 0n ? "-" : ""}${digitos.slice(0, -casas)}.${digitos.slice(-casas)}`;
}

function precoUnitario(centavos, quantidade) {
  // A quantidade está em décimos de milésimo e o resultado usa dez casas.
  const numerador = centavos * 10n ** 12n;
  const arredondado = (numerador < 0n ? -numerador : numerador) + quantidade / 2n;
  const preco = (numerador < 0n ? -1n : 1n) * (arredondado / quantidade);
  return decimal(preco, 10).replace(/(\.\d{2}\d*?)0+$/, "$1");
}

function editarCampos(prod, campos) {
  for (const [nome, valor] of Object.entries(campos)) {
    const tag = new RegExp(`<${nome}(?:>[^<]*</${nome}>|\\s*/>)`);
    const elemento = `<${nome}>${escapar(valor)}</${nome}>`;
    if (tag.test(prod)) {
      prod = prod.replace(tag, () => elemento);
    } else if (nome === "cEAN" || nome === "cEANTrib") {
      const seguinte = nome === "cEAN" ? "<xProd>" : "<uTrib>";
      prod = prod.replace(seguinte, () => elemento + seguinte);
    }
  }
  return prod;
}

function camposDeUnidade(quantidade, preco) {
  const qtd = decimal(quantidade, 4);
  return { uCom: "UN", uTrib: "UN", qCom: qtd, qTrib: qtd, vUnCom: preco, vUnTrib: preco };
}

function repartir(centavos, quantidades, total) {
  let resto = centavos;
  return quantidades.map((qtd, i) => {
    if (i === quantidades.length - 1) return decimal(resto, 2);
    const parcela = centavos * qtd;
    const valor = parcela / total - (parcela % total < 0n ? 1n : 0n);
    resto -= valor;
    return decimal(valor, 2);
  });
}

function dividirValores(xml, tags, quantidades, total) {
  const valores = [...xml.matchAll(tags)].map(([, , valor]) => {
    const centavos = inteiroDecimal(valor.trim(), 2);
    if (centavos === null) throw new Error("Um valor do item não pode ser dividido em centavos.");
    return repartir(centavos, quantidades, total);
  });
  return quantidades.map((_, i) => {
    let campo = 0;
    return xml.replace(tags, (_, nome) => `<${nome}>${valores[campo++][i]}</${nome}>`);
  });
}

function dividirCores(det, prod, item, cores, quantidades, total, centavos) {
  const preco = precoUnitario(centavos, total);
  const produtos = dividirValores(prod, /<(vProd|vFrete|vSeg|vDesc|vOutro)>([^<]*)<\/\1>/g, quantidades, total);
  const imposto = bloco(det, "imposto");
  // shortcut: quantity-based tax bases (qBCProd etc.) are not split.
  const impostos = dividirValores(imposto, /<(v[\w]*)>\s*(-?\d+(?:\.\d+)?)\s*<\/\1>/g, quantidades, total);
  return cores.map(({ nome, ean, codigo }, i) => {
    const campos = {
      cProd: codigo,
      cEAN: ean || "SEM GTIN",
      cEANTrib: ean || "SEM GTIN",
      xProd: Array.from(`${item.xProd} ${nome}`).slice(0, 120).join(""),
      ...camposDeUnidade(quantidades[i], preco),
    };
    return det.replace(/<prod>[\s\S]*?<\/prod>/, () => `<prod>${editarCampos(produtos[i], campos)}</prod>`)
      .replace(/<imposto>[\s\S]*?<\/imposto>/, () => `<imposto>${impostos[i]}</imposto>`);
  });
}

export function converter(xml, ajustes = {}, ajustesPorItem = {}) {
  const { nota, inf, dets } = lerXml(xml);
  const linhas = [];
  const pendencias = [];
  const mantidos = new Set();
  const novosDets = dets.map((det, i) => {
    const item = nota.itens[i];
    const { nItem, cProd, xProd, qCom, uCom, ehBox, confiraCores } = item;
    const ajuste = Object.hasOwn(ajustesPorItem, nItem) ? ajustesPorItem[nItem]
      : Object.hasOwn(ajustes, cProd) ? ajustes[cProd] : {};
    const linha = { nItem, cProd, xProd, comoVeio: `${qCom} ${uCom}`, vaiEntrar: "", situacao: "pendente", confiraCores };
    linhas.push(linha);
    const pendente = (motivo) => {
      pendencias.push({ nItem, cProd, motivo });
      return [det];
    };

    if (ajuste.manter === true) {
      mantidos.add(nItem);
      linha.situacao = "igual";
      linha.vaiEntrar = linha.comoVeio;
      return [det];
    }

    const cores = ajuste.cores ?? [];
    if (!ehBox && !cores.length) {
      linha.situacao = "igual";
      linha.vaiEntrar = `${qCom} unidades`;
      return [det];
    }

    const porBox = ajuste.porBox ?? item.porBox;
    if (ehBox && (!Number.isSafeInteger(porBox) || porBox < 1)) {
      return pendente("Não sei quantas unidades vêm em cada box");
    }
    const prod = bloco(det, "prod");
    const quantidade = inteiroDecimal(lerCampo(prod, "qCom"), 4);
    if (quantidade === null || quantidade <= 0n) return pendente("Confira a quantidade que veio na nota.");
    const unidades = ehBox ? quantidade * BigInt(porBox) : quantidade;
    const centavos = inteiroDecimal(lerCampo(prod, "vProd"), 2);
    if (centavos === null) return pendente("Confira o valor do produto na nota.");

    if (cores.length) {
      const modo = ajuste.modo ?? (ehBox ? "porBox" : "total");
      const porEmbalagem = modo === "porBox";
      if (porEmbalagem && !ehBox) return pendente("Informe quantas unidades de cada cor vieram na nota.");
      const coresLimpas = cores.map((cor) => ({ ...cor, nome: cor.nome?.trim(), ean: String(cor.ean ?? "").trim() }));
      const codigos = new Set();
      const barras = new Set();
      let soma = 0n;
      for (const cor of coresLimpas) {
        const { nome, ean, qtd } = cor;
        if (!Number.isSafeInteger(qtd) || qtd < 1) return pendente("Informe uma quantidade inteira maior que zero para cada cor.");
        if (ean && (ean.length === 14 || !isValidGtin(ean))) return pendente("Esse código é da caixa ou está errado: bipe a peça");
        if (!nome) return pendente("Informe o nome de cada cor.");
        if (cor.codigo) {
          if (Array.from(cor.codigo).length > 60) return pendente("O código da cor pode ter até 60 caracteres.");
        } else {
          const slug = nome.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
          if (slug.length > 60) return pendente("Use um nome de cor mais curto para caber no código.");
          const base = Array.from(cProd).slice(0, Math.max(0, 59 - slug.length)).join("");
          cor.codigo = base ? `${base}-${slug}` : slug;
        }
        if (codigos.has(cor.codigo) || (ean && barras.has(ean))) return pendente("Duas cores ficaram com o mesmo código");
        codigos.add(cor.codigo);
        if (ean) barras.add(ean);
        soma += BigInt(qtd);
      }
      const esperado = porEmbalagem ? BigInt(porBox) * 10000n : unidades;
      if (soma * 10000n !== esperado) {
        const origem = porEmbalagem ? "o box tem" : "a nota tem";
        return pendente(`As cores somam ${soma}, mas ${origem} ${Number(esperado) / 10000}`);
      }
      const quantidades = coresLimpas.map(({ qtd }) => BigInt(qtd) * (porEmbalagem ? quantidade : 10000n));
      let divididos;
      try {
        divididos = dividirCores(det, prod, item, coresLimpas, quantidades, unidades, centavos);
      } catch (erro) {
        return pendente(erro.message);
      }
      linha.situacao = "dividido_cores";
      linha.vaiEntrar = coresLimpas.map(({ nome }, j) => `${Number(quantidades[j]) / 10000} x ${nome}`);
      return divididos;
    }

    const campos = porBox === 1 ? { uCom: "UN", uTrib: "UN" } : camposDeUnidade(unidades, precoUnitario(centavos, unidades));
    if ([item.cEAN, lerCampo(prod, "cEANTrib")].some((ean) => /^\d{14}$/.test(ean))) {
      Object.assign(campos, { cEAN: "SEM GTIN", cEANTrib: "SEM GTIN" });
    }
    linha.situacao = porBox === 1 ? "rotulo_corrigido" : "box_convertido";
    linha.vaiEntrar = `${Number(unidades) / 10000} unidades`;
    return [det.replace(/<prod>[\s\S]*?<\/prod>/, () => `<prod>${editarCampos(prod, campos)}</prod>`)];
  });

  const saida = novosDets.flat();
  if (saida.length > 990) {
    pendencias.push({ nItem: null, cProd: "", motivo: "A nota ficou com mais de 990 itens. Reduza as divisões por cor." });
  }
  const total = inteiroDecimal(lerCampo(bloco(bloco(inf[1], "total"), "ICMSTot"), "vProd"), 2);
  const valores = saida.map((det) => inteiroDecimal(lerCampo(bloco(det, "prod"), "vProd"), 2));
  if (total === null || valores.includes(null) || valores.reduce((soma, valor) => soma + valor, 0n) !== total) {
    pendencias.push({ nItem: null, cProd: "", motivo: "A soma dos valores dos produtos não bate com o total da nota." });
  }
  if (pendencias.length) return { ok: false, xml: null, linhas, pendencias };

  let posicao = 0;
  let numero = 0;
  const conteudo = inf[0].replace(detalhes, () => {
    const i = posicao++;
    if (mantidos.has(nota.itens[i].nItem)) return dets[i];
    return novosDets[i].map((novoDet) => {
      // O nItem faz parte do det mantido e não pode ser reatribuído.
      do {
        numero += 1;
      } while (mantidos.has(numero));
      return novoDet.replace(/^<det[^>]*>/, (abertura) => {
        const atributo = /(\snItem\s*=\s*)(["']).*?\2/;
        return atributo.test(abertura)
          ? abertura.replace(atributo, (_, inicio, aspas) => inicio + aspas + numero + aspas)
          : abertura.slice(0, -1) + ` nItem="${numero}">`;
      });
    }).join("");
  });
  return { ok: true, xml: xml.slice(0, inf.index) + conteudo + xml.slice(inf.index + inf[0].length), linhas, pendencias };
}
