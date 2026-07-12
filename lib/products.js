// Catálogo mock — em produção vem da plataforma (Shopify/Nuvemshop) via API.

export const CATEGORIES = [
  { slug: "batom", name: "Batom", emoji: "💄", colors: ["#7D0925", "#4A0313"] },
  { slug: "base", name: "Base", emoji: "🧴", colors: ["#EAD9CD", "#C9A987"] },
  { slug: "olhos", name: "Olhos", emoji: "👁️", colors: ["#D4AF37", "#8A6D1F"] },
  { slug: "pele", name: "Pele", emoji: "✨", colors: ["#E8B4B8", "#C98A90"] },
  { slug: "pinceis", name: "Pincéis", emoji: "🖌️", colors: ["#111111", "#4A4A4A"] },
  { slug: "esponjas", name: "Esponjas", emoji: "🫧", colors: ["#F4C2C2", "#E08A8A"] },
  { slug: "kits", name: "Kits Presenteáveis", emoji: "🎁", colors: ["#7D0925", "#D4AF37"] },
];

export const PRODUCTS = [
  {
    id: 1,
    slug: "batom-matte-vermelho-poder",
    name: "Batom Matte Vermelho Poder",
    category: "batom",
    price: 29.9,
    oldPrice: 39.9,
    rating: 4.9,
    reviews: 312,
    badge: "Mais vendido",
    stock: 7,
    emoji: "💄",
    colors: ["#7D0925", "#3E0210"],
    short: "O vermelho que não sai nem no café, nem no beijo.",
    description:
      "Sabe aquele batom que segura o dia inteiro sem marcar os lábios? É esse. Cor intensa na primeira passada, acabamento matte aveludado e zero ressecamento. O Vermelho Poder virou ritual de autoconfiança de milhares de clientes: passou, já se sente pronta.",
    benefits: [
      "Até 8 horas de duração sem retoque",
      "Não transfere para copos e máscaras",
      "Fórmula com vitamina E — não resseca",
      "Cor intensa em uma única camada",
    ],
    howToUse:
      "Aplique direto no lábio limpo e seco, começando pelo centro. Para maior precisão no contorno, use um pincel de lábios. Uma camada basta.",
  },
  {
    id: 2,
    slug: "gloss-labios-de-mel",
    name: "Gloss Lábios de Mel",
    category: "batom",
    price: 24.9,
    oldPrice: 34.9,
    rating: 4.8,
    reviews: 198,
    badge: "Queridinho",
    stock: 15,
    emoji: "🍯",
    colors: ["#F0DFA6", "#D4AF37"],
    short: "Brilho espelhado com efeito boca preenchida.",
    description:
      "O gloss que viralizou pelo efeito 'boca de mel': brilho espelhado, sensação hidratante e aquele volume natural que fica lindo sozinho ou por cima do batom. Não gruda, não pesa.",
    benefits: [
      "Efeito volume instantâneo",
      "Hidratação com ácido hialurônico",
      "Não gruda nos cabelos",
      "Perfume suave de baunilha",
    ],
    howToUse:
      "Aplique sozinho para um look natural ou por cima do batom para efeito 3D. Reaplique quando quiser — ele também trata os lábios.",
  },
  {
    id: 3,
    slug: "base-pele-de-veludo",
    name: "Base Pele de Veludo",
    category: "base",
    price: 49.9,
    oldPrice: 69.9,
    rating: 4.9,
    reviews: 421,
    badge: "Mais vendido",
    stock: 9,
    emoji: "🧴",
    colors: ["#EAD9CD", "#B08D64"],
    short: "Cobertura média construível com efeito 'pele real'.",
    description:
      "Aquela base que as pessoas perguntam 'que pele é essa?'. Cobertura média que uniformiza sem marcar poros nem craquelar, com acabamento veludo que dura o dia todo. Disponível em 12 tons pensados para a pele brasileira.",
    benefits: [
      "12 tons para pele brasileira",
      "Não marca poros nem linhas",
      "Resistente ao suor e à umidade",
      "Efeito segunda pele — leve de verdade",
    ],
    howToUse:
      "Aplique uma gota em cada região do rosto e espalhe com esponja úmida, do centro para fora. Construa cobertura onde precisar.",
  },
  {
    id: 4,
    slug: "corretivo-alta-cobertura",
    name: "Corretivo Alta Cobertura",
    category: "base",
    price: 27.9,
    oldPrice: null,
    rating: 4.7,
    reviews: 156,
    badge: null,
    stock: 22,
    emoji: "💧",
    colors: ["#F5E6D3", "#C9A987"],
    short: "Adeus olheiras em uma passada.",
    description:
      "Cobre olheira, espinha e manchinha sem craquelar. Textura cremosa que desliza fácil, seca rápido e fica intacta até o fim do dia.",
    benefits: [
      "Alta cobertura sem pesar",
      "Não acumula em linhas finas",
      "Aplicador macio de precisão",
      "8 tons disponíveis",
    ],
    howToUse:
      "Aplique em formato de triângulo invertido abaixo dos olhos e esfume com o dedo ou esponja. Para cobrir imperfeições, aplique pontualmente e dê leves batidinhas.",
  },
  {
    id: 5,
    slug: "paleta-sombras-golden-hour",
    name: "Paleta de Sombras Golden Hour",
    category: "olhos",
    price: 59.9,
    oldPrice: 89.9,
    rating: 5.0,
    reviews: 267,
    badge: "Viral no TikTok",
    stock: 5,
    emoji: "🌅",
    colors: ["#D4AF37", "#B87333"],
    short: "12 tons quentes que combinam com todo tom de pele.",
    description:
      "A paleta que dominou o TikTok. 12 tons entre matte, shimmer e glitter inspirados no pôr do sol: dourados, cobres, terracotas e um marrom profundo para o esfumado perfeito. Pigmentação absurda — encosta, marca.",
    benefits: [
      "Pigmentação intensa na primeira passada",
      "Fácil de esfumar, não empoeira",
      "Combinações prontas para dia e noite",
      "Espelho grande embutido",
    ],
    howToUse:
      "Comece com os tons matte na pálpebra como transição, aprofunde o côncavo com o marrom e finalize com shimmer no centro. O tom glitter vai no cantinho interno para abrir o olhar.",
  },
  {
    id: 6,
    slug: "mascara-cilios-volume-extremo",
    name: "Máscara de Cílios Volume Extremo",
    category: "olhos",
    price: 32.9,
    oldPrice: 44.9,
    rating: 4.8,
    reviews: 289,
    badge: "Queridinho",
    stock: 12,
    emoji: "👁️",
    colors: ["#111111", "#3D3D3D"],
    short: "Efeito cílios postiços sem colar nada.",
    description:
      "Volume, alongamento e curvatura em uma máscara só. O escovinha de silicone separa fio por fio, sem grumos e sem borrar — nem no calor, nem na academia.",
    benefits: [
      "Efeito postiço em 2 camadas",
      "À prova d'água e de suor",
      "Não esfarela ao longo do dia",
      "Remove fácil com água morna",
    ],
    howToUse:
      "Posicione a escovinha na raiz e faça movimentos em zigue-zague até as pontas. Aplique a segunda camada antes da primeira secar totalmente.",
  },
  {
    id: 7,
    slug: "delineador-gatinho-perfeito",
    name: "Delineador Gatinho Perfeito",
    category: "olhos",
    price: 26.9,
    oldPrice: null,
    rating: 4.6,
    reviews: 134,
    badge: null,
    stock: 18,
    emoji: "🐈‍⬛",
    colors: ["#111111", "#2B2B2B"],
    short: "Ponta ultrafina que obedece até mão tremida.",
    description:
      "O delineador para quem 'não sabe fazer gatinho'. Ponta de feltro ultrafina e firme que desliza sem falhar, preto intenso de verdade e secagem rápida que não borra.",
    benefits: [
      "Ponta firme de precisão — fácil para iniciantes",
      "Preto carbono intenso",
      "Seca em segundos, não craquela",
      "Dura até 12 horas",
    ],
    howToUse:
      "Apoie o cotovelo, trace do meio do olho para o canto externo e depois complete do canto interno. Para o gatinho, puxe um traço na direção da sobrancelha e preencha.",
  },
  {
    id: 8,
    slug: "blush-rose-natural",
    name: "Blush Rosé Natural",
    category: "pele",
    price: 29.9,
    oldPrice: null,
    rating: 4.8,
    reviews: 176,
    badge: null,
    stock: 14,
    emoji: "🌷",
    colors: ["#E8B4B8", "#C97A81"],
    short: "Aquele ar de 'acabei de voltar da praia'.",
    description:
      "O blush que devolve vida ao rosto em segundos. Tom rosé universal que funciona em todos os tons de pele, textura sedosa que esfuma sozinha e acabamento natural — parece que você nasceu corada.",
    benefits: [
      "Tom universal — combina com toda pele",
      "Esfumado fácil, sem manchas",
      "Longa duração sem oxidar",
      "Efeito saudável instantâneo",
    ],
    howToUse:
      "Sorria e aplique nas maçãs do rosto com pincel, esfumando em direção às têmporas. Para efeito sunkissed, passe levemente no nariz.",
  },
  {
    id: 9,
    slug: "iluminador-glow-dourado",
    name: "Iluminador Glow Dourado",
    category: "pele",
    price: 34.9,
    oldPrice: 49.9,
    rating: 4.9,
    reviews: 203,
    badge: "Lançamento",
    stock: 8,
    emoji: "✨",
    colors: ["#F0DFA6", "#D4AF37"],
    short: "Glow de diva sem parecer purpurina.",
    description:
      "Brilho molhado, sofisticado, daqueles que refletem na foto. Partículas finíssimas que criam luz natural na pele — sem glitter grosso, sem marcar textura.",
    benefits: [
      "Glow espelhado sem partículas grossas",
      "Funciona em pó, cremoso no calor da pele",
      "Não marca poros",
      "Perfeito para clicks e vídeos",
    ],
    howToUse:
      "Aplique no topo das maçãs do rosto, arco do cupido e cantinho interno dos olhos. Para glow corporal, passe nos ombros e colo.",
  },
  {
    id: 10,
    slug: "po-translucido-zero-brilho",
    name: "Pó Translúcido Zero Brilho",
    category: "pele",
    price: 39.9,
    oldPrice: null,
    rating: 4.7,
    reviews: 141,
    badge: null,
    stock: 20,
    emoji: "🤍",
    colors: ["#FBF7F1", "#D9C9B8"],
    short: "Sela a make e segura a oleosidade o dia todo.",
    description:
      "O segredo das makes que duram 12 horas. Pó finíssimo que sela base e corretivo sem pesar, controla o brilho da zona T e não deixa flashback nas fotos.",
    benefits: [
      "Controle de oleosidade prolongado",
      "Zero flashback em fotos com flash",
      "Textura invisível na pele",
      "Serve para técnica de baking",
    ],
    howToUse:
      "Após a base, aplique com esponja nas áreas de maior oleosidade e varra o excesso com pincel fofo. Retoque ao longo do dia direto sobre a make.",
  },
  {
    id: 11,
    slug: "kit-12-pinceis-profissionais",
    name: "Kit 12 Pincéis Profissionais",
    category: "pinceis",
    price: 79.9,
    oldPrice: 119.9,
    rating: 4.9,
    reviews: 258,
    badge: "Mais vendido",
    stock: 6,
    emoji: "🖌️",
    colors: ["#111111", "#D4AF37"],
    short: "Todos os pincéis que você precisa, do básico ao esfumado.",
    description:
      "12 pincéis com cerdas sintéticas macias e cabo dourado que parecem de bancada profissional. Do pincel de base ao de esfumar, cada um foi pensado para facilitar sua make — mesmo se você está começando.",
    benefits: [
      "Cerdas macias que não soltam fios",
      "Não absorvem produto — economia real",
      "Cabo ergonômico dourado",
      "Acompanha nécessaire de veludo",
    ],
    howToUse:
      "Lave a cada 15 dias com shampoo neutro e seque na horizontal. Cada pincel tem gravação no cabo indicando seu uso.",
  },
  {
    id: 12,
    slug: "esponja-blend-perfeito",
    name: "Esponja Blend Perfeito",
    category: "esponjas",
    price: 19.9,
    oldPrice: 29.9,
    rating: 4.8,
    reviews: 322,
    badge: "Queridinho",
    stock: 30,
    emoji: "🫧",
    colors: ["#F4C2C2", "#E08A8A"],
    short: "Base uniforme sem desperdiçar produto.",
    description:
      "A esponja que dobra de tamanho na água e deixa a base com acabamento aerografado. Ponta fina para cantinhos, base larga para o rosto todo. Macia, durável e não bebe seu produto.",
    benefits: [
      "Acabamento aerografado profissional",
      "Absorve menos produto que esponjas comuns",
      "Ponta de precisão para área dos olhos",
      "Livre de látex — não causa alergia",
    ],
    howToUse:
      "Umedeça, aperte para tirar o excesso de água e aplique a base com batidinhas suaves. Nunca arraste — o segredo é quicar.",
  },
];

export const KITS = [
  {
    id: 101,
    slug: "kit-iniciante",
    name: "Kit Iniciante",
    category: "kits",
    price: 99.9,
    oldPrice: 149.6,
    rating: 4.9,
    reviews: 187,
    badge: "Ideal para começar",
    stock: 10,
    emoji: "🌸",
    colors: ["#E8B4B8", "#7D0925"],
    short: "Tudo que você precisa para a primeira make completa.",
    items: ["Base Pele de Veludo", "Batom Matte Vermelho Poder", "Máscara Volume Extremo", "Esponja Blend Perfeito"],
    description:
      "Montamos a make completa para quem está começando: base, batom, máscara de cílios e esponja. Sem erro, sem produto sobrando na gaveta — e economizando 33% em relação a comprar separado.",
    benefits: ["Economia de 33% vs. itens avulsos", "Guia de primeira make incluso", "Produtos que combinam entre si", "Embalagem linda de abrir"],
    howToUse: "Siga o mini guia ilustrado que acompanha o kit: pele primeiro, olhos depois, boca por último.",
  },
  {
    id: 102,
    slug: "kit-mulher-poderosa",
    name: "Kit Mulher Poderosa",
    category: "kits",
    price: 159.9,
    oldPrice: 229.5,
    rating: 5.0,
    reviews: 143,
    badge: "Mais completo",
    stock: 7,
    emoji: "👑",
    colors: ["#7D0925", "#D4AF37"],
    short: "A make completa de quem chega e domina.",
    items: ["Base Pele de Veludo", "Paleta Golden Hour", "Batom Vermelho Poder", "Iluminador Glow Dourado", "Delineador Gatinho"],
    description:
      "Nosso kit mais desejado: base impecável, olhos dourados, gatinho afiado, glow de diva e o vermelho que fecha qualquer look. 30% mais barato que comprar separado.",
    benefits: ["Economia de 30%", "Look completo dia e noite", "Os 5 produtos mais amados da loja", "Embalagem presenteável premium"],
    howToUse: "Acompanha card com 3 combinações de looks: trabalho, jantar e festa.",
  },
  {
    id: 103,
    slug: "kit-make-festa",
    name: "Kit Make Festa",
    category: "kits",
    price: 139.9,
    oldPrice: 199.6,
    rating: 4.8,
    reviews: 96,
    badge: "Brilha na foto",
    stock: 8,
    emoji: "🎉",
    colors: ["#D4AF37", "#111111"],
    short: "Para noites que merecem flash.",
    items: ["Paleta Golden Hour", "Iluminador Glow Dourado", "Gloss Lábios de Mel", "Máscara Volume Extremo"],
    description:
      "Esfumado dourado, cílios dramáticos, glow espelhado e boca de mel. O kit pensado para makes de festa que aparecem bem em qualquer foto — com 30% de economia.",
    benefits: ["Economia de 30%", "Produtos à prova de suor e calor", "Zero flashback nas fotos", "Tutorial de make de festa incluso"],
    howToUse: "Acompanha tutorial passo a passo do esfumado dourado clássico.",
  },
  {
    id: 104,
    slug: "kit-basico-diario",
    name: "Kit Básico Diário",
    category: "kits",
    price: 89.9,
    oldPrice: 127.6,
    rating: 4.8,
    reviews: 112,
    badge: "Rotina prática",
    stock: 12,
    emoji: "☀️",
    colors: ["#F0DFA6", "#E8B4B8"],
    short: "Make pronta em 5 minutos, todos os dias.",
    items: ["Corretivo Alta Cobertura", "Blush Rosé Natural", "Gloss Lábios de Mel", "Pó Translúcido"],
    description:
      "Para a correria de verdade: corretivo, blush, gloss e pó. A make 'arrumada sem esforço' que resolve o dia a dia em 5 minutos, economizando 30%.",
    benefits: ["Economia de 30%", "Make completa em 5 minutos", "Cabe em qualquer nécessaire", "Produtos leves para uso diário"],
    howToUse: "Corretivo nas olheiras, pó para selar, blush nas maçãs e gloss. Pronta.",
  },
  {
    id: 105,
    slug: "kit-presente",
    name: "Kit Presente",
    category: "kits",
    price: 119.9,
    oldPrice: 169.7,
    rating: 4.9,
    reviews: 88,
    badge: "Pronto para presentear",
    stock: 9,
    emoji: "🎁",
    colors: ["#7D0925", "#F0DFA6"],
    short: "O presente que toda mulher ama receber.",
    items: ["Batom Vermelho Poder", "Iluminador Glow Dourado", "Blush Rosé Natural", "Esponja Blend Perfeito"],
    description:
      "Já vai embalado em caixa premium com laço dourado e cartãozinho para sua mensagem. O presente certeiro para aniversário, amiga secreta ou aquele mimo merecido — 29% mais barato que avulso.",
    benefits: ["Embalagem presente inclusa", "Cartão personalizável grátis", "Economia de 29%", "Tons universais — agrada qualquer estilo"],
    howToUse: "Escreva sua mensagem no checkout e nós caprichamos no cartão.",
  },
];

export const ALL = [...PRODUCTS, ...KITS];

export const TESTIMONIALS = [
  { name: "Mariana S.", city: "São Paulo, SP", stars: 5, text: "A base é surreal, parece pele mesmo. Chegou super rápido e a embalagem é um luxo. Já virei cliente fiel!", product: "Base Pele de Veludo", avatar: "🧕🏽" },
  { name: "Juliana R.", city: "Belo Horizonte, MG", stars: 5, text: "Comprei o Kit Mulher Poderosa e me apaixonei. A paleta dourada é a coisa mais linda que já tive. Recebo elogio toda vez que uso.", product: "Kit Mulher Poderosa", avatar: "👩🏻" },
  { name: "Camila F.", city: "Salvador, BA", stars: 5, text: "O batom vermelho NÃO SAI. Almocei, tomei café e ele continuou perfeito. Nunca mais outro batom.", product: "Batom Matte Vermelho Poder", avatar: "👩🏾‍🦱" },
  { name: "Beatriz L.", city: "Curitiba, PR", stars: 5, text: "Sou iniciante total e o Kit Iniciante veio com um guia que me salvou. Aprendi a me maquiar sozinha em uma semana!", product: "Kit Iniciante", avatar: "👱🏻‍♀️" },
  { name: "Amanda T.", city: "Recife, PE", stars: 4, text: "Atendimento pelo WhatsApp super atencioso, me ajudaram a escolher o tom da base certinho. Amei a experiência.", product: "Base Pele de Veludo", avatar: "👩🏽‍🦰" },
  { name: "Larissa M.", city: "Rio de Janeiro, RJ", stars: 5, text: "A paleta Golden Hour é idêntica aos vídeos do TikTok. Pigmento absurdo! Vale cada centavo.", product: "Paleta Golden Hour", avatar: "👩🏿" },
];

export const FREE_SHIPPING_THRESHOLD = 199;

export function getProduct(slug) {
  return ALL.find((p) => p.slug === slug) || null;
}

export function getByCategory(slug) {
  if (slug === "kits") return KITS;
  return PRODUCTS.filter((p) => p.category === slug);
}

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug) || null;
}

export function getRelated(product, count = 4) {
  const same = ALL.filter((p) => p.slug !== product.slug && p.category === product.category);
  const rest = ALL.filter((p) => p.slug !== product.slug && p.category !== product.category);
  return [...same, ...rest].slice(0, count);
}

export function brl(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function pixPrice(value) {
  return value * 0.9; // 10% de desconto no PIX
}

export function installment(value) {
  return `3x de ${brl(value / 3)} sem juros`;
}

export function discountPct(product) {
  if (!product.oldPrice) return null;
  return Math.round((1 - product.price / product.oldPrice) * 100);
}
