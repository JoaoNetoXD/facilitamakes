import Link from "next/link";
import BrandMark from "@/components/BrandMark";

const UGC = [
  { image: "/images/ugc-1.jpg", label: "GRWM com a Golden Hour", views: "312 mil", handle: "@duda.makes", slug: "paleta-sombras-golden-hour" },
  { image: "/images/ugc-3.jpg", label: "Pele de veludo em 1 camada", views: "184 mil", handle: "@carolbeleza", slug: "base-pele-de-veludo" },
  { image: "/images/ugc-2.jpg", label: "Teste do beijo: Vermelho Poder", views: "521 mil", handle: "@amandinha.mk", slug: "batom-matte-vermelho-poder" },
];

export default function ViralSection() {
  return (
    <section className="bg-brand-ink text-white py-16 md:py-24 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* texto à esquerda */}
          <div className="lg:col-span-4">
            <p className="label text-brand-gold-light flex items-center gap-2.5">
              <BrandMark className="w-7 h-auto shrink-0" />
              Visto no seu feed
            </p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight leading-[1.05]">
              Todo mundo <em className="text-brand-gold-light font-light">está usando</em>
            </h2>
            <p className="mt-5 text-white/55 leading-relaxed max-w-sm">
              Conteúdo real, de clientes reais. Poste sua make, marque{" "}
              <a
                href="https://www.instagram.com/facilitamakeseacessorios/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-gold-light underline underline-offset-4 hover:text-white transition-colors"
              >
                @facilitamakeseacessorios
              </a>{" "}
              e apareça aqui.
            </p>
            <a
              href="https://www.instagram.com/facilitamakeseacessorios/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block border border-brand-gold text-brand-gold-light text-[12px] font-bold uppercase tracking-micro px-10 py-[17px] hover:bg-brand-gold hover:text-brand-ink transition-all duration-300"
            >
              Seguir no Instagram
            </a>
          </div>

          {/* cards 9:16 */}
          <div className="lg:col-span-8 flex gap-4 md:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0">
            {UGC.map((item, i) => (
              <Link
                key={item.label}
                href={`/produto/${item.slug}`}
                className={`group relative snap-start shrink-0 w-52 md:w-60 lg:flex-1 ${i === 1 ? "lg:translate-y-8" : ""}`}
              >
                <div className="aspect-[9/16] overflow-hidden bg-white/5">
                  <img
                    src={item.image}
                    alt={item.label}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </div>
                {/* play */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full border border-white/60 bg-brand-ink/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-brand-red group-hover:border-brand-red transition-colors duration-300">
                    <svg className="w-4 h-4 ml-0.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5.5v13l11-6.5-11-6.5z" />
                    </svg>
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/85 via-black/30 to-transparent">
                  <p className="font-display text-lg leading-snug">{item.label}</p>
                  <p className="text-[11px] text-white/55 mt-1 uppercase tracking-wider">
                    {item.handle} · {item.views} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
