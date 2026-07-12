import { TESTIMONIALS } from "@/lib/products";

function initials(name) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2);
}

export default function SocialProof() {
  return (
    <section className="border-y hairline bg-brand-champagne/50 py-16 md:py-24">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="label text-brand-ink/60 justify-center after:content-[''] after:block after:h-px after:w-8 after:bg-brand-gold">
            Quem compra, ama
          </p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight">
            Mais de <em className="text-brand-red font-light">10.000 mulheres</em>
            <br />
            já compraram
          </h2>
        </div>

        {/* stats em filete */}
        <div className="mt-12 grid grid-cols-3 max-w-2xl mx-auto border-y hairline divide-x divide-brand-ink/10">
          {[
            ["10 mil+", "clientes felizes"],
            ["4,9 de 5", "avaliação média"],
            ["98%", "recomendam"],
          ].map(([value, label]) => (
            <div key={label} className="py-6 text-center">
              <p className="font-display text-2xl md:text-4xl text-brand-red">{value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-brand-ink/50">{label}</p>
            </div>
          ))}
        </div>

        {/* Mobile: carrossel de cards arredondados / Desktop: grade editorial */}
        <div className="mt-10 flex md:grid md:grid-cols-3 gap-4 md:gap-px md:bg-brand-ink/10 md:border md:hairline overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
          {TESTIMONIALS.slice(0, 6).map((t) => (
            <figure
              key={t.name}
              className="shrink-0 w-[80%] sm:w-[45%] md:w-auto snap-start bg-brand-ivory rounded-3xl md:rounded-none border hairline md:border-0 p-6 md:p-7 flex flex-col shadow-soft md:shadow-none"
            >
              <span className="font-display text-5xl text-brand-gold-strong leading-none select-none">“</span>
              <blockquote className="mt-2 text-[14.5px] leading-relaxed text-brand-ink/80 flex-1">
                {t.text}
              </blockquote>
              <p className="mt-4 text-brand-gold-strong text-[13px] tracking-widest" aria-label={`${t.stars} estrelas`}>
                {"★".repeat(t.stars)}
                <span className="text-brand-ink/15">{"★".repeat(5 - t.stars)}</span>
              </p>
              <figcaption className="mt-4 pt-4 border-t hairline flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-brand-blush flex items-center justify-center font-display text-sm text-brand-red shrink-0">
                  {initials(t.name)}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold truncate">{t.name} · {t.city.split(",")[1]}</span>
                  <span className="block text-[11px] text-brand-ink/45 truncate">Comprou {t.product}</span>
                </span>
                <span className="ml-auto text-[9px] font-bold uppercase tracking-wider text-green-700 shrink-0">
                  ✓ Verificada
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
