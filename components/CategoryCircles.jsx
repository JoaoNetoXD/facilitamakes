import Link from "next/link";

// Navegação rápida por categoria (círculos com foto) — padrão de loja de beleza.
// Mobile-first: no desktop existe a seção Categories completa.
const CIRCLES = [
  { slug: "batom", name: "Batom", image: "/images/products/batom-matte-vermelho-poder.jpg" },
  { slug: "base", name: "Base", image: "/images/products/base-pele-de-veludo.jpg" },
  { slug: "olhos", name: "Olhos", image: "/images/products/paleta-sombras-golden-hour.jpg" },
  { slug: "pele", name: "Pele", image: "/images/products/iluminador-glow-dourado.jpg" },
  { slug: "pinceis", name: "Pincéis", image: "/images/products/kit-12-pinceis-profissionais.jpg" },
  { slug: "esponjas", name: "Esponjas", image: "/images/products/esponja-blend-perfeito.jpg" },
  { slug: "kits", name: "Kits", image: "/images/products/kit-presente.jpg", href: "/kits" },
];

export default function CategoryCircles() {
  return (
    <nav className="lg:hidden pt-5 pb-2" aria-label="Categorias">
      <div className="flex gap-4 overflow-x-auto no-scrollbar px-4 md:justify-center">
        {CIRCLES.map((c) => (
          <Link
            key={c.slug}
            href={c.href || `/categoria/${c.slug}`}
            className="shrink-0 flex flex-col items-center gap-2 w-[72px]"
          >
            <span className="w-[68px] h-[68px] rounded-full overflow-hidden ring-1 ring-brand-ink/10 p-[3px] bg-brand-ivory">
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="w-full h-full object-cover rounded-full"
              />
            </span>
            <span className="text-[11px] font-semibold text-center leading-tight">{c.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
