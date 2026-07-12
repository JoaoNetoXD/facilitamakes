"use client";

import Link from "next/link";
import { KITS, brl, discountPct } from "@/lib/products";
import { useCart } from "@/lib/cart-context";
import ProductImage from "@/components/ProductImage";
import BrandMark from "@/components/BrandMark";

export default function KitsSection() {
  const { add } = useCart();
  const featured = KITS.slice(0, 3);

  return (
    <section id="lancamentos" className="max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-xl mb-12 md:mb-16">
        <p className="label text-brand-ink/60 flex items-center gap-2.5">
          <BrandMark className="w-7 h-auto shrink-0 text-brand-gold-strong" />
          Comprar junto = economizar
        </p>
        <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight">
          Kits <em className="text-brand-red font-light">inteligentes</em>
        </h2>
        <p className="mt-4 text-brand-ink/60 leading-relaxed">
          Combinações montadas pelas nossas especialistas: produtos que funcionam juntos,
          até 33% mais baratos que avulsos — e com guia de uso incluso.
        </p>
      </div>

      <div className="space-y-14 md:space-y-20">
        {featured.map((kit, i) => {
          const pct = discountPct(kit);
          const reversed = i % 2 === 1;
          return (
            <article key={kit.slug} className={`grid lg:grid-cols-12 gap-8 lg:gap-14 items-center`}>
              {/* Imagem */}
              <Link
                href={`/produto/${kit.slug}`}
                className={`group relative block lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-brand-champagne">
                  <div className="w-full h-full transition-transform duration-700 group-hover:scale-[1.04]">
                    <ProductImage product={kit} className="w-full h-full" />
                  </div>
                </div>
                <span className="absolute top-4 left-4 bg-brand-red text-white text-[10px] font-bold uppercase tracking-micro px-4 py-2">
                  Economize {pct}%
                </span>
              </Link>

              {/* Conteúdo */}
              <div className={`lg:col-span-5 ${reversed ? "lg:order-1 lg:text-right" : ""}`}>
                <span className="font-display italic text-brand-gold-strong text-xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-micro text-brand-ink/50">{kit.badge}</p>
                <Link href={`/produto/${kit.slug}`}>
                  <h3 className="mt-2 font-display text-3xl md:text-4xl tracking-tight hover:text-brand-red transition-colors">
                    {kit.name}
                  </h3>
                </Link>
                <p className="mt-3 text-brand-ink/60">{kit.short}</p>

                <ul className={`mt-6 border-t hairline ${reversed ? "lg:[direction:rtl]" : ""}`}>
                  {kit.items.map((item) => (
                    <li key={item} className="flex items-center gap-3 py-2.5 border-b hairline text-[14px]">
                      <svg viewBox="0 0 10 10" className="w-2 h-2 text-brand-gold-strong shrink-0" fill="currentColor">
                        <path d="M5 0L6.1 3.9L10 5L6.1 6.1L5 10L3.9 6.1L0 5L3.9 3.9Z" />
                      </svg>
                      <span className="[direction:ltr]">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className={`mt-6 flex items-baseline gap-3 ${reversed ? "lg:justify-end" : ""}`}>
                  <span className="text-[14px] text-brand-ink/35 line-through">{brl(kit.oldPrice)}</span>
                  <span className="font-display text-3xl text-brand-red">{brl(kit.price)}</span>
                </div>

                <button onClick={() => add(kit.slug)} className="btn-primary mt-6 w-full sm:w-auto">
                  Quero esse kit
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-14 text-center">
        <Link href="/kits" className="btn-outline">
          Ver todos os kits
        </Link>
      </div>
    </section>
  );
}
