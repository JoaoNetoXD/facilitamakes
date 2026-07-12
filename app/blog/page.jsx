import Link from "next/link";

export const metadata = {
  title: "Blog | Facilita Makes & Acessórios",
  description: "Dicas de maquiagem, tendências e tutoriais para facilitar sua rotina de beleza.",
};

const POSTS = [
  {
    slug: "como-escolher-base-ideal",
    image: "/images/products/base-pele-de-veludo.jpg",
    tag: "Guia",
    title: "Como escolher sua base ideal (sem errar o tom)",
    excerpt: "Subtom quente, frio ou neutro? Aprenda o truque do pulso e nunca mais compre base errada.",
    read: "6 min",
  },
  {
    slug: "5-maquiagens-para-iniciantes",
    image: "/images/ugc-1.jpg",
    tag: "Tutorial",
    title: "5 maquiagens para iniciantes (passo a passo)",
    excerpt: "Do look de 5 minutos ao esfumado básico: comece hoje mesmo com produtos que você já tem.",
    read: "8 min",
  },
  {
    slug: "tendencias-maquiagem-2026",
    image: "/images/ugc-3.jpg",
    tag: "Tendências",
    title: "Tendências de maquiagem 2026",
    excerpt: "Pele glow, blush lifted e boca de mel: o que vai dominar seu feed este ano.",
    read: "5 min",
  },
  {
    slug: "produtos-que-viralizaram",
    image: "/images/products/paleta-sombras-golden-hour.jpg",
    tag: "Virais",
    title: "Os produtos que viralizaram no TikTok (e valem a pena)",
    excerpt: "Testamos os hits da internet e contamos o que é hype e o que é essencial de verdade.",
    read: "7 min",
  },
];

export default function BlogPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-10 md:py-16">
      <div className="mb-12 max-w-xl">
        <p className="label text-brand-ink/60">Conteúdo que facilita</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl tracking-tight">
          Blog da <em className="text-brand-red font-light">Facilita</em>
        </h1>
        <p className="mt-5 text-brand-ink/60">Dicas, tutoriais e tendências para sua make render mais.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-12">
        {POSTS.map((post, i) => (
          <article key={post.slug} className="group">
            <div className="relative overflow-hidden aspect-[16/10] bg-brand-champagne">
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <span className="absolute top-4 left-4 bg-brand-ink text-white text-[9px] font-bold uppercase tracking-micro px-3.5 py-1.5">
                {post.tag}
              </span>
            </div>
            <div className="pt-5">
              <p className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/40">
                {String(i + 1).padStart(2, "0")} · {post.read} de leitura
              </p>
              <h2 className="mt-2 font-display text-2xl md:text-[28px] leading-snug tracking-tight group-hover:text-brand-red transition-colors">
                {post.title}
              </h2>
              <p className="mt-2.5 text-[14px] text-brand-ink/60 leading-relaxed">{post.excerpt}</p>
              <span className="btn-ghost mt-4">
                Ler artigo
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-14 text-center text-[12px] text-brand-ink/40">
        Artigos completos serão publicados junto com a loja — estrutura pronta para SEO.
      </p>
    </div>
  );
}
