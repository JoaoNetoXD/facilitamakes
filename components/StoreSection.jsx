import BrandMark from "@/components/BrandMark";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Rua+Angelo+Acelino+435+Centro+Sao+Raimundo+Nonato+PI";

export default function StoreSection() {
  return (
    <section className="bg-brand-ink text-white overflow-hidden">
      <div className="grid lg:grid-cols-2 items-center">
        {/* Fachada inteira, sangrando até a borda esquerda da tela */}
        <div className="relative">
          <img
            src="/images/fachada.jpg"
            alt="Fachada da loja Facilita Makes & Acessórios"
            loading="lazy"
            className="block w-full h-auto"
          />
          {/* moldura dourada interna — acabamento editorial */}
          <div className="pointer-events-none absolute inset-3 md:inset-5 border border-brand-gold/50" />
          <span className="absolute top-6 left-6 md:top-9 md:left-9 bg-brand-gold-strong text-brand-ink text-[10px] font-bold uppercase tracking-micro px-4 py-2">
            Loja física
          </span>
        </div>

        {/* Conteúdo */}
        <div className="px-6 md:px-14 xl:px-24 py-14 lg:py-20 flex flex-col justify-center">
          <p className="label text-brand-gold-light flex items-center gap-2.5">
            <BrandMark className="w-7 h-auto shrink-0" />
            De porta aberta para você
          </p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight leading-[1.05]">
            Da nossa loja
            <br />
            para a <em className="text-brand-gold-light font-light">sua rotina</em>
          </h2>
          <p className="mt-5 text-white/60 leading-relaxed max-w-md">
            A Facilita nasceu como loja de bairro — daquelas em que você entra para
            comprar um batom e sai com a make resolvida e uma amiga nova. Agora, o
            mesmo carinho chega em todo o Brasil.
          </p>

          <div className="mt-9 grid sm:grid-cols-2 gap-x-8 gap-y-6 max-w-md">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">Endereço</p>
              <p className="mt-2 text-[14px] text-white/80 leading-relaxed">
                Rua Ângelo Acelino, 435 · Centro
                <br />
                São Raimundo Nonato — PI · CEP 64770-000
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">Horário</p>
              <p className="mt-2 text-[14px] text-white/80 leading-relaxed">
                Seg a Sex · 8h às 18h
                <br />
                Sábado · 8h às 14h
              </p>
            </div>
            <div className="sm:col-span-2 border-t border-white/10 pt-6">
              <p className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">
                Compre online, retire na loja
              </p>
              <p className="mt-2 text-[14px] text-white/80 leading-relaxed">
                Pediu no site? Retire <strong className="text-white">grátis no mesmo dia</strong> —
                sem frete, sem espera.
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-col sm:flex-row gap-4">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-brand-gold-strong text-brand-ink text-[12px] font-bold uppercase tracking-micro px-10 py-[18px] hover:bg-brand-gold-light transition-colors text-center"
            >
              Como chegar
            </a>
            <a
              href="https://wa.me/5589981079259?text=Oi!%20Quero%20retirar%20um%20pedido%20na%20loja"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border border-white/30 text-white text-[12px] font-bold uppercase tracking-micro px-10 py-[17px] hover:bg-white hover:text-brand-ink transition-all duration-300 text-center"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
