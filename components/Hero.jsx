"use client";

import Link from "next/link";
import { getProduct, brl } from "@/lib/products";
import BrandMark from "@/components/BrandMark";

// Tríptico de arcos: produtos em destaque na abertura da home.
const ARCHES = [
  { slug: "paleta-sombras-golden-hour", tag: "Viral" },
  { slug: "batom-matte-vermelho-poder", tag: "Nº 1 em vendas" },
  { slug: "iluminador-glow-dourado", tag: "Novo" },
];

// Fita-manifesto da marca (benefícios objetivos já vivem no TopBar).
const TICKER = [
  "Beleza que facilita a sua rotina",
  "Escolhidos a dedo, com carinho",
  "+10.000 clientes felizes",
  "De São Raimundo Nonato para todo o Brasil",
  "Nova coleção · Julho 2026",
];

function Arch({ slug, tag, className = "", delay = "0s" }) {
  const p = getProduct(slug);
  if (!p) return null;
  return (
    <Link
      href={`/produto/${p.slug}`}
      className={`group relative block animate-fade-up ${className}`}
      style={{ animationDelay: delay }}
    >
      {/* moldura em arco — assinatura visual da abertura */}
      <div className="relative overflow-hidden rounded-t-full rounded-b-[22px] bg-brand-champagne ring-1 ring-brand-ink/10 transition-shadow duration-500 group-hover:shadow-lift">
        <div className="aspect-[3/4.3]">
          <img
            src={`/images/products/${p.slug}.jpg`}
            alt={p.name}
            loading="eager"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
        </div>
        {/* filete dourado interno acompanhando o arco */}
        <div className="pointer-events-none absolute inset-2 rounded-t-full rounded-b-[16px] border border-brand-gold/40" />
      </div>

      <span className="absolute top-4 left-1/2 -translate-x-1/2 bg-brand-ivory/90 backdrop-blur text-brand-ink text-[9px] font-bold uppercase tracking-micro px-3 py-1 rounded-full whitespace-nowrap">
        {tag}
      </span>

      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-baseline gap-2 bg-brand-ink text-white text-[11px] font-semibold pl-3.5 pr-3 py-1.5 rounded-full whitespace-nowrap shadow-soft transition-colors duration-300 group-hover:bg-brand-red">
        <span className="hidden md:block max-w-[140px] truncate">{p.name}</span>
        <span className="text-brand-gold-light font-bold">{brl(p.price)}</span>
      </div>
    </Link>
  );
}

// Selo giratório "escolhidos a dedo" com o símbolo oficial ao centro.
function RotatingSeal({ className = "" }) {
  return (
    <div className={`pointer-events-none select-none ${className}`}>
      <div className="relative w-full h-full rounded-full bg-brand-red text-brand-gold-light shadow-lift">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin-slow">
          <defs>
            <path id="hero-seal-circle" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
          </defs>
          <text fill="currentColor" fontSize="7" letterSpacing="1.5" fontWeight="700">
            <textPath href="#hero-seal-circle">ESCOLHIDOS A DEDO · FACILITA MAKES ·</textPath>
          </text>
        </svg>
        <BrandMark className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-auto" />
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* símbolo gigante ao fundo, cortado pela borda — textura de marca */}
      <BrandMark className="absolute -right-40 -top-24 w-[620px] h-auto text-brand-gold/[0.10] rotate-12 pointer-events-none" />

      <div className="relative max-w-[1400px] mx-auto px-4 md:px-8 pt-8 md:pt-16 pb-12 md:pb-16">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Texto editorial */}
          <div className="lg:col-span-6 animate-fade-up">
            <p className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-micro text-brand-red">
              <BrandMark className="w-6 h-auto shrink-0 text-brand-gold-strong" />
              Nova coleção · Julho 2026
            </p>

            <h1 className="mt-5 font-display text-[46px] md:text-[72px] xl:text-[84px] leading-[0.95] tracking-tight text-balance">
              Tudo de <em className="text-brand-red font-light">beleza,</em>
              <br />
              num{" "}
              <span className="relative inline-block">
                só lugar.
                {/* sublinhado dourado — eco do filete do logo */}
                <svg
                  className="absolute -bottom-1 md:-bottom-2 left-0 w-full h-[10px] text-brand-gold-strong"
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M3 9 Q 100 1 197 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-6 text-brand-ink/60 text-[15px] md:text-base leading-relaxed max-w-md">
              Maquiagens e acessórios escolhidos a dedo, com preço que cabe no
              bolso e entrega para todo o Brasil.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/#queridinhos"
                className="inline-block bg-brand-red text-white text-[12px] font-bold uppercase tracking-micro px-10 py-[17px] rounded-full hover:bg-brand-ink transition-colors"
              >
                Comprar agora
              </Link>
              <Link href="/kits" className="btn-ghost">
                Ver os kits
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2.5 text-[12.5px] text-brand-ink/60">
              <span className="text-brand-gold-strong tracking-wider">★★★★★</span>
              <span>
                <strong className="text-brand-ink">4,9</strong> · +10.000 clientes felizes
              </span>
            </div>
          </div>

          {/* Tríptico de arcos */}
          <div className="lg:col-span-6 relative">
            <div className="relative flex items-end gap-3 md:gap-5 pb-6">
              <Arch slug={ARCHES[0].slug} tag={ARCHES[0].tag} className="flex-1 lg:mb-2" delay="0.1s" />
              <Arch slug={ARCHES[1].slug} tag={ARCHES[1].tag} className="flex-[1.25] -translate-y-5 md:-translate-y-8" delay="0.2s" />
              <Arch slug={ARCHES[2].slug} tag={ARCHES[2].tag} className="flex-1 lg:mb-2" delay="0.3s" />
            </div>

            <RotatingSeal className="absolute -top-10 right-0 md:top-auto md:right-auto md:-left-12 md:-bottom-10 w-24 h-24 md:w-32 md:h-32 animate-fade-up" />
          </div>
        </div>
      </div>

      {/* fita de benefícios — dourado sobre vinho, com o símbolo separando */}
      <div className="relative bg-brand-red border-y border-brand-gold/30 py-3 md:py-3.5 overflow-hidden">
        <div className="flex w-max whitespace-nowrap animate-ticker">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-8 pr-8 text-brand-gold-light text-[11px] font-bold uppercase tracking-micro"
            >
              {item}
              <BrandMark className="w-5 h-auto shrink-0 text-brand-gold-light/60" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
