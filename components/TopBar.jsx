import BrandMark from "@/components/BrandMark";

const ITEMS = [
  "Frete grátis acima de R$ 199",
  "10% OFF no PIX em todo o site",
  "Retire grátis na loja no mesmo dia",
  "Parcele em até 12x sem juros",
  "Troca fácil em 7 dias",
];

// Mesmo estilo da fita do hero: dourado sobre vinho, símbolo separando.
export default function TopBar() {
  const sequence = [...ITEMS, ...ITEMS];
  return (
    <div className="bg-brand-red border-b border-brand-gold/30 text-brand-gold-light overflow-hidden select-none" aria-hidden="true">
      <div className="flex whitespace-nowrap animate-ticker py-2.5">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {sequence.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center text-[10px] font-bold uppercase tracking-micro">
                <span className="px-6">{item}</span>
                <BrandMark className="w-4 h-auto shrink-0 text-brand-gold-light/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
