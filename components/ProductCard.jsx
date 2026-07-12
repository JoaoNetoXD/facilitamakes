"use client";

import Link from "next/link";
import { brl, discountPct } from "@/lib/products";
import { useCart } from "@/lib/cart-context";
import ProductImage from "@/components/ProductImage";

export default function ProductCard({ product, index, className = "" }) {
  const { add, wishlist, toggleWishlist } = useCart();
  const pct = discountPct(product);
  const loved = wishlist.includes(product.slug);

  return (
    <div className={`group flex flex-col ${className}`}>
      <div className="relative overflow-hidden">
        <Link href={`/produto/${product.slug}`} className="block">
          <div className="aspect-[4/5] overflow-hidden bg-brand-champagne">
            <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.06]">
              <ProductImage product={product} className="w-full h-full" />
            </div>
          </div>
        </Link>

        {/* badges editoriais */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {product.badge && (
            <span className="bg-brand-ink text-white text-[9px] font-bold uppercase tracking-micro px-3 py-1.5">
              {product.badge}
            </span>
          )}
          {pct && (
            <span className="bg-brand-red text-white text-[9px] font-bold uppercase tracking-micro px-3 py-1.5">
              −{pct}%
            </span>
          )}
        </div>

        {/* numeração editorial */}
        {typeof index === "number" && (
          <span className="absolute top-3 right-12 font-display italic text-brand-ink/25 text-lg pointer-events-none">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        <button
          onClick={() => toggleWishlist(product.slug)}
          aria-label="Adicionar aos favoritos"
          className={`absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center transition-colors ${
            loved ? "text-brand-red" : "text-brand-ink/40 hover:text-brand-red"
          }`}
        >
          <svg className="w-[18px] h-[18px]" fill={loved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21C7 16.5 3 13.3 3 9.2 3 6.3 5.2 4 8 4c1.6 0 3.1.8 4 2 0.9-1.2 2.4-2 4-2 2.8 0 5 2.3 5 5.2 0 4.1-4 7.3-9 11.8z" />
          </svg>
        </button>

        {/* CTA desliza sobre a foto no hover (desktop) */}
        <button
          onClick={() => add(product.slug)}
          className="hidden md:block absolute inset-x-0 bottom-0 bg-brand-ink text-white text-[11px] font-bold uppercase tracking-micro py-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 hover:bg-brand-red"
        >
          Adicionar à sacola
        </button>
      </div>

      <div className="pt-2.5 md:pt-4 flex flex-col flex-1">
        <Link href={`/produto/${product.slug}`} className="hover:text-brand-red transition-colors">
          <h3 className="font-display text-[14px] md:text-[17px] leading-snug line-clamp-2 md:line-clamp-none">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-[11px] text-brand-ink/45 truncate">
          <span className="text-brand-gold-strong tracking-wider">{"★".repeat(Math.round(product.rating))}</span>
          <span className="ml-1.5">{product.rating.toFixed(1)} ({product.reviews})</span>
        </p>

        <div className="mt-1.5 md:mt-2.5 flex items-baseline gap-2 flex-wrap">
          {product.oldPrice && (
            <span className="text-[12px] md:text-[13px] text-brand-ink/35 line-through">{brl(product.oldPrice)}</span>
          )}
          <span className="text-[17px] md:text-lg font-semibold text-brand-red">{brl(product.price)}</span>
          <span className="hidden md:inline text-[11px] text-brand-ink/45">· 3x sem juros</span>
        </div>
        <p className="md:hidden text-[10px] text-brand-ink/45">3x de {brl(product.price / 3)} sem juros</p>

        {product.stock <= 8 && (
          <p className="mt-1 text-[11px] font-semibold text-brand-red/80">Restam {product.stock} unidades</p>
        )}

        {/* CTA mobile persistente — sólido vermelho, comprável */}
        <button
          onClick={() => add(product.slug)}
          className="md:hidden mt-3 bg-brand-red text-white text-[11px] font-bold uppercase tracking-micro py-2.5 rounded-full active:scale-95 transition-transform"
        >
          Comprar
        </button>
      </div>
    </div>
  );
}
