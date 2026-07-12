const ITEMS = [
  "Frete grátis acima de R$ 199",
  "10% OFF no PIX em todo o site",
  "Retire grátis na loja no mesmo dia",
  "Parcele em até 12x sem juros",
  "Troca fácil em 7 dias",
];

export default function TopBar() {
  const sequence = [...ITEMS, ...ITEMS];
  return (
    <div className="bg-brand-ink text-brand-gold-light overflow-hidden select-none" aria-hidden="true">
      <div className="flex whitespace-nowrap animate-ticker py-2.5">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {sequence.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center text-[10px] font-semibold uppercase tracking-micro">
                <span className="px-6">{item}</span>
                <svg viewBox="0 0 10 10" className="w-2 h-2 text-brand-gold" fill="currentColor">
                  <path d="M5 0L6.1 3.9L10 5L6.1 6.1L5 10L3.9 6.1L0 5L3.9 3.9Z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
