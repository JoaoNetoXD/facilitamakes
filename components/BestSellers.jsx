import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import BrandMark from "@/components/BrandMark";

export default function BestSellers() {
  // Ordena por mais vendidos (com badge primeiro). Mobile mostra todos; desktop, 8.
  const best = [...PRODUCTS].sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));

  return (
    <section id="queridinhos" className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 md:py-24">
      <div className="flex items-end justify-between gap-6 mb-6 md:mb-14">
        <div>
          <p className="label text-brand-ink/60 flex items-center gap-2.5">
            <BrandMark className="w-7 h-auto shrink-0 text-brand-gold-strong" />
            Provados e aprovados
          </p>
          <h2 className="mt-3 md:mt-4 font-display text-3xl md:text-5xl tracking-tight">
            Os queridinhos <em className="text-brand-red font-light">das clientes</em>
          </h2>
        </div>
        <Link href="/categoria/batom" className="btn-ghost shrink-0 hidden md:inline-flex">
          Ver tudo
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-14">
        {best.map((p, i) => (
          <ProductCard key={p.slug} product={p} index={i} className={i >= 8 ? "lg:hidden" : ""} />
        ))}
      </div>

      <Link
        href="/categoria/batom"
        className="md:hidden mt-8 block w-full text-center border border-brand-ink text-[11px] font-bold uppercase tracking-micro py-3.5 rounded-full active:bg-brand-ink active:text-white transition-colors"
      >
        Ver todos os produtos
      </Link>
    </section>
  );
}
