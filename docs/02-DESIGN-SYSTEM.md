# Design System — Facilita Makes & Acessórios

**Direção: editorial de beleza.** Referência visual: revista de moda + campanha de cosmético premium (Fenty/Charlotte Tilbury), nunca "template de loja". Cantos retos, linhas finas (hairlines), tipografia serifada com itálico, fotografia grande, dourado só em detalhe.

## Paleta de cores

**Vermelho oficial:** vinho/bordô `#7D0925` — extraído do PDF da logo atualizada (RGB 125, 9, 37). O dourado da logo é vivo (CMYK 0/15/100/0); no site usamos versões calibradas para elegância.

| Token | Hex | Uso |
|-------|-----|-----|
| `brand-ivory` | `#FDFBF7` | Fundo base de todo o site (nunca branco puro) |
| `brand-ink` | `#1C1216` | Texto, footer, seção viral, CTAs secundários |
| `brand-red` | `#7D0925` | **Vinho da logo** — preços, badges, CTAs primários, itálicos |
| `brand-red-deep` | `#54051A` | Fundo da seção newsletter |
| `brand-red-dark` | `#620920` | Hover de CTAs |
| `brand-gold` | `#C6A55C` | Hairlines e filetes |
| `brand-gold-strong` | `#D9A62E` | Estrelas, numeração, molduras, botões dourados |
| `brand-gold-light` | `#F5D77A` | Destaques sobre fundo vinho/escuro |
| `brand-champagne` | `#F6EFE4` | Fundos alternados de seção, fundo das fotos |
| `brand-blush` / `brand-rose` | `#F4E4E0` / `#DCA9AE` | Avatares, detalhes rosados |

**Regra:** 70% ivory/champagne · 20% ink · 7% vermelho · 3% dourado. Vermelho só onde queremos o clique; dourado nunca em massa.

## Tipografia

| Papel | Fonte | Uso |
|-------|-------|-----|
| Display | **Fraunces** (serif, normal + *itálico*) | Todos os títulos, preços grandes, numeração editorial |
| Script (marca) | **Pacifico** | Somente a logo |
| Sans | **Manrope** 300–800 | Corpo, botões, microcopy |

- Títulos: Fraunces tracking-tight, com 1 palavra em *itálico vermelho* (assinatura da marca)
- Rótulos de seção: classe `.label` — filete dourado + caps 11px `tracking-micro` (0.22em)
- Botões: retangulares, caps, `tracking-micro`, 12px bold (`.btn-primary`, `.btn-outline`, `.btn-ghost`)
- Numeração editorial: "01, 02, 03" em Fraunces itálico dourado em cards, kits e menu mobile

## Assinaturas visuais da marca

- **Moldura dourada deslocada** em torno das fotos principais (hero, página de produto)
- **Separador estrela de 8 pontas** (SVG) no ticker e nas listas de kits — eco da lótus
- **Lótus** como marca d'água gigante (newsletter) e no logo
- **Ticker contínuo** no topo (frete grátis · PIX · 12x) e **selo circular giratório** "10% OFF NO PIX" no hero
- **Grid com gap de 1px** sobre fundo hairline (depoimentos, Instagram) — efeito "tabela editorial"
- Fotos: produtos sobre champagne, campanha sobre vermelho profundo, UGC 9:16 natural

## Componentes (já implementados em /components)

| Componente | Arquivo | Padrão |
|------------|---------|--------|
| Logo | `Logo.jsx` | Script + lótus SVG + linha dourada, variantes red/white |
| TopBar | `TopBar.jsx` | Ticker contínuo com separador estrela dourada |
| Header | `Header.jsx` | Nav esquerda — logo central — nav direita (editorial); sublinhado animado nos links |
| ProductCard | `ProductCard.jsx` | Foto 4:5, badge caps, numeração itálica, CTA desliza sobre a foto no hover |
| CartDrawer | `CartDrawer.jsx` | Barra de frete grátis (3px gold→red) + cross-sell + PIX |
| Botões | `globals.css` | `.btn-primary` (vermelho→ink no hover), `.btn-outline`, `.btn-ghost` (sublinhado + seta) |
| Selo de confiança | — | Grid com divisórias hairline, caps 10px |

**Raio padrão:** nenhum — cantos retos em tudo (editorial). Círculo apenas em avatares e no selo giratório.
**Sombras:** quase ausentes; profundidade vem de hairlines e do gap de 1px. `shadow-lift` só em overlays.
**Animações:** `fade-up 0.7s` com easing expo, zoom lento (700ms) nas fotos no hover, ticker 28s. Nada pisca.

## Wireframe — Home (ordem das seções)

```
[TopBar rotativa]
[Header sticky: logo · menu · busca/conta/carrinho]
[HERO vermelho: countdown · H1 · 2 CTAs · prova social]
[Faixa de benefícios: frete/12x/seguro/troca]
[Queridinhos: grid 2col mobile / 4col desktop]
[Categorias: 7 cards circulares]
[Seção viral (fundo preto): carrossel 9:16 estilo TikTok]
[Kits inteligentes: 3 cards com % economia]
[Prova social (fundo blush): stats + 6 depoimentos]
[Feed Instagram: grid 3/6]
[Newsletter vermelha: 10% OFF]
[Footer preto: 4 colunas + selos de pagamento]
[WhatsApp flutuante + toast de compra]
```

## Wireframe — Página de produto

```
[breadcrumb]
[galeria + thumbs c/ vídeo]  |  [nome · estrelas · short]
                             |  [bloco de preço champagne: de/por · PIX · 12x]
                             |  [alerta de escassez]
                             |  [qty + ADICIONAR AO CARRINHO]
                             |  [COMPRA RÁPIDA]
                             |  [3 selos] [cálculo de frete]
                             |  [accordions: benefícios · como usar · FAQ]
[bloco de avaliações: nota + barras + depoimentos verificados]
[relacionados: "Você também vai amar"]
```

## Mobile first — regras de ouro

- Todo CTA tem no mínimo 48px de altura e largura total no mobile
- Grid de produtos: **2 colunas** no mobile (padrão Shein/Shopee que a cliente já conhece)
- Carrosséis com `snap-x` e scroll horizontal natural, sem setas
- Cliente vem do link da bio/anúncio → o hero carrega em < 2,5s (sem imagens pesadas acima da dobra)
- Drawer de carrinho em vez de página (não perde o contexto da navegação)

## Fotos (quando substituir os placeholders)

- Fundo branco puro ou champagne para produtos (padrão Sephora)
- Fotos de uso em pele real, diversidade de tons — obrigatório para base/corretivo
- Formato 1:1 para cards, 9:16 para a seção viral
- Trocar em `ProductImage.jsx`: renderizar `<img src>` quando o produto tiver campo `image`
