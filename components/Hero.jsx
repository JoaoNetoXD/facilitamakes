"use client";

import Link from "next/link";
import { getProduct, brl } from "@/lib/products";
import { LotusIcon } from "@/components/Logo";

// Produtos em destaque no mosaico do hero.
const TILES = [
  { slug: "paleta-sombras-golden-hour", tag: "Viral" },
  { slug: "kit-presente", tag: "Presente" },
  { slug: "batom-matte-vermelho-poder", tag: "Nº 1" },
  { slug: "iluminador-glow-dourado", tag: "Novo" },
];

function Tile({ slug, tag }) {
  const p = getProduct(slug);
  if (!p) return null;
  return (
    <Link href={`/produto/${p.slug}`} className="group relative block overflow-hidden rounded-2xl bg-brand-champagne">
      <div className="aspect-square">
        <img
          src={`/images/products/${p.slug}.jpg`}
          alt={p.name}
          loading="eager"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
      </div>
      <span className="absolute top-2.5 left-2.5 bg-brand-ivory/90 backdrop-blur text-brand-ink text-[9px] font-bold uppercase tracking-micro px-2.5 py-1 rounded-full">
        {tag}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-brand-ink/80 via-brand-ink/10 to-transparent">
        <p className="text-white text-[12px] font-semibold leading-tight line-clamp-1">{p.name}</p>
        <p className="text-brand-gold-light text-[13px] font-bold">{brl(p.price)}</p>
      </div>
    </Link>
  );
}

export default function Hero() {
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-4 md:pt-10 pb-10 md:pb-16">
      <div className="grid lg:grid-cols-12 gap-4 md:gap-6 items-stretch">
        {/* Painel promocional da marca */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-red via-brand-red to-brand-red-deep text-white p-7 md:p-10 flex flex-col justify-center animate-fade-up">
          {/* lótus marca d'água */}
          <LotusIcon className="absolute -right-10 -top-8 w-56 h-40 text-white/[0.07] pointer-events-none" />

          <p className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">
            Nova coleção · Julho 2026
          </p>
          <h1 className="mt-4 font-display text-[40px] md:text-[52px] xl:text-6xl leading-[0.98] tracking-tight">
            Tudo de beleza,
            <br />
            <em className="text-brand-gold-light font-light">num só lugar.</em>
          </h1>
          <p className="mt-4 text-white/75 text-[15px] leading-relaxed max-w-sm">
            Maquiagens e acessórios escolhidos a dedo, com preço que cabe no bolso
            e entrega para todo o Brasil.
          </p>

          <div className="mt-7">
            <Link
              href="/#queridinhos"
              className="inline-block bg-brand-gold-strong text-brand-ink text-[12px] font-bold uppercase tracking-micro px-9 py-[16px] rounded-full hover:bg-brand-gold-light transition-colors"
            >
              Comprar agora
            </Link>
          </div>

          {/* selos de oferta */}
          <div className="mt-6 flex flex-wrap gap-2">
            {["10% OFF no PIX", "Frete grátis R$199+", "Até 12x"].map((chip) => (
              <span
                key={chip}
                className="text-[11px] font-semibold bg-white/12 border border-white/15 rounded-full px-3.5 py-1.5"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 text-[12px] text-white/80">
            <span className="text-brand-gold-light tracking-wider">★★★★★</span>
            <span>4,9 · +10.000 clientes felizes</span>
          </div>
        </div>

        {/* Mosaico de produtos clicáveis */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-3 md:gap-4 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          {TILES.map((t) => (
            <Tile key={t.slug} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}
