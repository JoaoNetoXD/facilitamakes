# Facilita Makes & Acessórios — E-commerce

Site premium de alta conversão para a marca Facilita Makes & Acessórios.
Next.js 14 + Tailwind CSS, mobile-first, identidade baseada na logo oficial (vermelho #E50914 + dourado #D4AF37 + lótus).

## Rodar localmente

```bash
npm install
npm run dev
# abre http://localhost:3000
```

## Estrutura

```
app/
  page.jsx                  Home (hero, queridinhos, categorias, viral, kits, prova social, newsletter)
  produto/[slug]/           Página de produto otimizada (preço PIX, escassez, frete, FAQ, avaliações)
  categoria/[slug]/         Listagem por categoria com filtros
  kits/                     Todos os kits inteligentes
  carrinho/                 Carrinho com barra de frete grátis + cross-sell + cupom
  checkout/                 Checkout 3 passos com selos de confiança (demo)
  blog/                     Blog com 4 pautas SEO
components/                 20 componentes reutilizáveis (design system)
lib/products.js             Catálogo mock (12 produtos + 5 kits) — trocar pela API da plataforma
lib/cart-context.jsx        Carrinho, wishlist e cupons com persistência localStorage
docs/                       Estratégia, design system, copywriting e marketing
```

## Funcionalidades implementadas

- Carrinho drawer com **barra de progresso de frete grátis** e cross-sell "Complete sua make"
- **Cupons**: BEMVINDA10 (10%) e FACILITA15 (15%)
- Desconto **PIX 10%** em todo o site
- **Busca inteligente** (nome, categoria, descrição)
- **Lista de desejos** (coração nos cards)
- **Notificações de compra** ("Maria de SP comprou há 3 min")
- **Countdown de oferta diária** no hero
- Badges de **escassez** ("Restam só X unidades") e social ("Mais vendido", "Viral no TikTok")
- Integração WhatsApp (botão flutuante + links) e Instagram (feed + UGC)
- SEO: metadata por página, URLs amigáveis, generateStaticParams

## Plataforma de e-commerce — recomendação

Este projeto é o **front-end/vitrine**. Para vender de verdade, conectar a uma plataforma:

| Plataforma | Custo | Prós | Contras | Veredito |
|------------|-------|------|---------|----------|
| **Nuvemshop** | R$ 59-249/mês | Feita para o Brasil: PIX, Correios/Melhor Envio, boleto e WhatsApp nativos; suporte em PT | Menos apps que Shopify | ✅ **Recomendada para começar** |
| Shopify | US$ 19+/mês + taxas | Melhor ecossistema de apps e temas do mundo | Custo em dólar, gateways BR via apps | Boa quando escalar/internacionalizar |
| WooCommerce | Grátis + hospedagem | Controle total, sem mensalidade | Exige manutenção técnica constante | Só com dev disponível |

**Caminho sugerido:**
1. **Agora:** Nuvemshop com tema customizado usando este design system (cores, copy, seções) — no ar em dias.
2. **Depois (R$ 100k+/mês):** este front-end Next.js como headless storefront (Nuvemshop API ou Shopify Hydrogen) — performance máxima e experiência 100% própria.

## Próximos passos

1. Fotos reais dos produtos (substituir placeholders em `ProductImage.jsx` — basta adicionar campo `image` no catálogo)
2. Conectar plataforma/gateway de pagamento
3. Número real do WhatsApp (buscar `5500000000000` no código)
4. E-mail marketing (Klaviyo/RD) para o funil de recuperação de carrinho
5. Pixel Meta + TikTok + GA4
6. Publicar os 4 artigos do blog

## Documentação estratégica

- [Estratégia e conversão](docs/01-ESTRATEGIA-E-CONVERSAO.md) — funil, alavancas de conversão, ticket médio, fidelidade
- [Design system](docs/02-DESIGN-SYSTEM.md) — paleta, tipografia, componentes, wireframes
- [Copywriting](docs/03-COPYWRITING.md) — voz da marca, AIDA, gatilhos, e-mails
- [Marketing](docs/04-MARKETING.md) — Facebook Ads, TikTok, Instagram, SEO, influenciadoras
