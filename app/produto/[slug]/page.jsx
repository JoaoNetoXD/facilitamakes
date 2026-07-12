import { notFound } from "next/navigation";
import { ALL, getProduct, getRelated } from "@/lib/products";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";

export function generateStaticParams() {
  return ALL.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const product = getProduct(params.slug);
  if (!product) return {};
  return {
    title: `${product.name} | Facilita Makes & Acessórios`,
    description: product.short,
  };
}

export default function ProductPage({ params }) {
  const product = getProduct(params.slug);
  if (!product) notFound();

  const related = getRelated(product);

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 md:py-14">
      <ProductView product={product} />

      <section className="mt-20 md:mt-28">
        <div className="mb-10">
          <p className="label text-brand-ink/60">Continue descobrindo</p>
          <h2 className="mt-4 font-display text-3xl md:text-4xl tracking-tight">
            Você também vai <em className="text-brand-red font-light">amar</em>
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
