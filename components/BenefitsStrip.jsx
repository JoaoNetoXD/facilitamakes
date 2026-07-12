const BENEFITS = [
  {
    title: "Frete grátis",
    sub: "acima de R$ 199",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
        <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" strokeLinejoin="round" />
        <circle cx="7" cy="17.5" r="1.8" />
        <circle cx="17" cy="17.5" r="1.8" />
      </svg>
    ),
  },
  {
    title: "Até 12x sem juros",
    sub: "no cartão de crédito",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
        <rect x="2.5" y="5.5" width="19" height="13" rx="1.5" />
        <path d="M2.5 10h19" />
      </svg>
    ),
  },
  {
    title: "Compra protegida",
    sub: "pagamento 100% seguro",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
        <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" strokeLinejoin="round" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Retire na loja",
    sub: "grátis, no mesmo dia",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
        <path d="M4 9l1-4h14l1 4M4 9v11h16V9M4 9h16" strokeLinejoin="round" />
        <path d="M9 20v-6h6v6" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function BenefitsStrip() {
  return (
    <section className="border-y hairline">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 grid grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b, i) => (
          <div
            key={b.title}
            className={`flex items-center gap-4 py-6 px-2 md:px-6 ${i > 0 ? "lg:border-l hairline" : ""} ${i % 2 === 1 ? "border-l hairline lg:border-l" : ""}`}
          >
            <span className="text-brand-gold-strong shrink-0">{b.icon}</span>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider">{b.title}</p>
              <p className="text-[12px] text-brand-ink/50 mt-0.5">{b.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
