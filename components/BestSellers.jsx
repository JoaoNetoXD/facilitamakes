import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export default function BestSellers() {
  const best = PRODUCTS.filter((p) => p.badge).slice(0, 8);

  return (
    <section id="queridinhos" className="max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24">
      <div className="flex items-end justify-between gap-6 mb-10 md:mb-14">
        <div>
          <p className="label text-brand-ink/60">Provados e aprovados</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight">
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14">
        {best.map((p, i) => (
          <ProductCard key={p.slug} product={p} index={i} />
        ))}
      </div>
    </section>
  );
}
