import Link from "next/link";
import { KITS } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export const metadata = {
  title: "Kits de Maquiagem | Facilita Makes & Acessórios",
  description: "Kits inteligentes montados por especialistas. Economize até 33% comprando em conjunto.",
};

export default function KitsPage() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 md:py-16">
      <nav className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/40 mb-8">
        <Link href="/" className="hover:text-brand-red transition-colors">Início</Link>
        <span className="mx-2 text-brand-gold-strong">/</span>
        <span className="text-brand-ink/70">Kits</span>
      </nav>

      <div className="mb-12 max-w-xl">
        <p className="label text-brand-ink/60">Comprar junto = economizar</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl tracking-tight">
          Kits <em className="text-brand-red font-light">inteligentes</em>
        </h1>
        <p className="mt-5 text-brand-ink/60 leading-relaxed">
          Combinações que fazem sentido juntas — e no seu bolso. Economize até 33%
          em relação aos produtos avulsos, com guia de uso incluso.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
        {KITS.map((kit, i) => (
          <ProductCard key={kit.slug} product={kit} index={i} />
        ))}
      </div>
    </div>
  );
}
