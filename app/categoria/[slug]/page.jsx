import { notFound } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, getByCategory, getCategory } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "kits").map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }) {
  const cat = getCategory(params.slug);
  if (!cat) return {};
  return {
    title: `${cat.name} | Facilita Makes & Acessórios`,
    description: `Compre ${cat.name.toLowerCase()} com preço justo, frete rápido e até 12x no cartão.`,
  };
}

export default function CategoryPage({ params }) {
  const category = getCategory(params.slug);
  if (!category) notFound();

  const products = getByCategory(params.slug);

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 md:py-16">
      <nav className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/40 mb-8">
        <Link href="/" className="hover:text-brand-red transition-colors">Início</Link>
        <span className="mx-2 text-brand-gold-strong">/</span>
        <span className="text-brand-ink/70">{category.name}</span>
      </nav>

      <div className="mb-10">
        <p className="label text-brand-ink/60">Categoria</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl tracking-tight">
          {category.name}
        </h1>
      </div>

      {/* filtro por categoria */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar border-y hairline py-4 mb-12 -mx-4 px-4 md:mx-0 md:px-0">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={c.slug === "kits" ? "/kits" : `/categoria/${c.slug}`}
            className={`shrink-0 text-[11px] font-bold uppercase tracking-micro px-5 py-2.5 border transition-colors ${
              c.slug === category.slug
                ? "bg-brand-ink text-white border-brand-ink"
                : "border-brand-ink/15 hover:border-brand-red hover:text-brand-red"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="text-center text-brand-ink/50 py-20 font-display text-2xl">
          Novidades chegando em breve nesta categoria.
        </p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
