import Link from "next/link";

const TILES = [
  { slug: "batom", name: "Batom", image: "/images/products/batom-matte-vermelho-poder.jpg" },
  { slug: "base", name: "Base", image: "/images/products/base-pele-de-veludo.jpg" },
  { slug: "olhos", name: "Olhos", image: "/images/products/paleta-sombras-golden-hour.jpg" },
  { slug: "pele", name: "Pele", image: "/images/products/blush-rose-natural.jpg" },
  { slug: "pinceis", name: "Pincéis", image: "/images/products/kit-12-pinceis-profissionais.jpg" },
  { slug: "esponjas", name: "Esponjas", image: "/images/products/esponja-blend-perfeito.jpg" },
  { slug: "kits", name: "Kits", image: "/images/products/kit-presente.jpg", href: "/kits" },
];

export default function Categories() {
  return (
    <section className="border-y hairline bg-brand-champagne/50 py-16 md:py-24 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="label text-brand-ink/60">Navegue pelo desejo</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight">
              Compre por <em className="text-brand-red font-light">categoria</em>
            </h2>
          </div>
        </div>

        <div className="flex gap-3 md:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2">
          {TILES.map((t, i) => (
            <Link
              key={t.slug}
              href={t.href || `/categoria/${t.slug}`}
              className="group relative snap-start shrink-0 w-40 md:w-52 lg:flex-1"
            >
              <div className="aspect-[3/4] overflow-hidden bg-brand-champagne">
                <img
                  src={t.image}
                  alt={t.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-4 flex items-end justify-between">
                <div>
                  <span className="block text-[9px] text-brand-gold-light font-semibold tracking-micro uppercase">
                    0{i + 1}
                  </span>
                  <span className="font-display text-white text-xl md:text-2xl">{t.name}</span>
                </div>
                <svg className="w-4 h-4 text-white opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
