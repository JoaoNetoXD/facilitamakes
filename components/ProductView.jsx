"use client";

import { useState } from "react";
import Link from "next/link";
import { brl, pixPrice, discountPct, getCategory } from "@/lib/products";
import { useCart } from "@/lib/cart-context";
import ProductImage from "@/components/ProductImage";

const FAQS = [
  { q: "Em quanto tempo meu pedido chega?", a: "Postamos em até 1 dia útil. O prazo varia de 2 a 8 dias úteis dependendo da sua região — você acompanha tudo por código de rastreio." },
  { q: "O produto é original?", a: "Sim. Trabalhamos apenas com fornecedores autorizados e produtos regularizados pela Anvisa." },
  { q: "E se eu não gostar?", a: "Você tem 7 dias para trocar ou devolver sem custo e sem perguntas. Só chamar a gente no WhatsApp." },
  { q: "Posso parcelar?", a: "Sim, em até 12x no cartão. No PIX você ganha 10% de desconto na hora." },
];

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b hairline">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group"
      >
        <span className="font-display text-lg group-hover:text-brand-red transition-colors">{title}</span>
        <span className={`text-brand-gold-strong text-2xl font-light leading-none transition-transform duration-300 ${open ? "rotate-45" : ""}`}>
          +
        </span>
      </button>
      {open && <div className="pb-6 text-brand-ink/65 text-[14px] leading-relaxed animate-fade-up">{children}</div>}
    </div>
  );
}

export default function ProductView({ product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [cep, setCep] = useState("");
  const [freight, setFreight] = useState(null);
  const pct = discountPct(product);
  const category = getCategory(product.category);

  function calcFreight(e) {
    e.preventDefault();
    if (cep.replace(/\D/g, "").length !== 8) return;
    // Mock — em produção consulta API dos Correios/Melhor Envio.
    setFreight([
      { name: "PAC", price: 12.9, days: "5 a 8 dias úteis" },
      { name: "SEDEX", price: 24.9, days: "2 a 4 dias úteis" },
    ]);
  }

  return (
    <div>
      {/* breadcrumb */}
      <nav className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/40 mb-8">
        <Link href="/" className="hover:text-brand-red transition-colors">Início</Link>
        <span className="mx-2 text-brand-gold-strong">/</span>
        <Link href={product.category === "kits" ? "/kits" : `/categoria/${product.category}`} className="hover:text-brand-red transition-colors">
          {category?.name || product.category}
        </Link>
        <span className="mx-2 text-brand-gold-strong">/</span>
        <span className="text-brand-ink/70">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-20">
        {/* Imagem com moldura dourada deslocada */}
        <div>
          <div className="relative">
            <div className="absolute -inset-2.5 border border-brand-gold/50 translate-x-1.5 translate-y-1.5 md:translate-x-5 md:translate-y-5 pointer-events-none" />
            <ProductImage product={product} className="relative aspect-square w-full" eager />
            <div className="absolute top-4 left-4 flex flex-col items-start gap-1.5">
              {product.badge && (
                <span className="bg-brand-ink text-white text-[9px] font-bold uppercase tracking-micro px-3.5 py-1.5">
                  {product.badge}
                </span>
              )}
              {pct && (
                <span className="bg-brand-red text-white text-[9px] font-bold uppercase tracking-micro px-3.5 py-1.5">
                  −{pct}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Infos e compra */}
        <div>
          <h1 className="font-display text-3xl md:text-5xl tracking-tight leading-[1.05]">{product.name}</h1>

          <div className="mt-4 flex items-center gap-3 flex-wrap text-[13px]">
            <span className="text-brand-gold-strong tracking-widest">
              {"★".repeat(Math.round(product.rating))}
              <span className="text-brand-ink/15">{"★".repeat(5 - Math.round(product.rating))}</span>
            </span>
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <a href="#avaliacoes" className="text-brand-ink/45 underline underline-offset-4 hover:text-brand-red transition-colors">
              {product.reviews} avaliações
            </a>
          </div>

          <p className="mt-5 text-lg text-brand-ink/65 leading-relaxed">{product.short}</p>

          {/* preço */}
          <div className="mt-7 border-y hairline py-6">
            {product.oldPrice && (
              <p className="text-[14px] text-brand-ink/35 line-through">{brl(product.oldPrice)}</p>
            )}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-5xl text-brand-red">{brl(product.price)}</span>
              {pct && (
                <span className="text-[10px] font-bold uppercase tracking-micro bg-brand-red text-white px-3 py-1.5">
                  economize {pct}%
                </span>
              )}
            </div>
            <p className="mt-3 text-green-700 font-semibold text-[15px]">
              {brl(pixPrice(product.price))} no PIX <span className="font-normal text-green-700/70">· 10% de desconto</span>
            </p>
            <p className="text-[13px] text-brand-ink/50 mt-1">
              ou 12x de {brl(product.price / 12)} sem juros no cartão
            </p>
          </div>

          {product.stock <= 10 && (
            <p className="mt-5 text-[12px] font-bold uppercase tracking-wider text-brand-red flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse" />
              Restam apenas {product.stock} unidades em estoque
            </p>
          )}

          {/* quantidade + CTA */}
          <div className="mt-6 flex gap-3">
            <div className="flex items-center border border-brand-ink/20">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-5 py-4 hover:text-brand-red transition-colors" aria-label="Diminuir quantidade">−</button>
              <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-5 py-4 hover:text-brand-red transition-colors" aria-label="Aumentar quantidade">+</button>
            </div>
            <button onClick={() => add(product.slug, qty)} className="btn-primary flex-1">
              Adicionar à sacola
            </button>
          </div>
          <Link
            href="/checkout"
            onClick={() => add(product.slug, qty)}
            className="btn-outline mt-3 block w-full"
          >
            Compra rápida
          </Link>

          {/* selos */}
          <div className="mt-6 grid grid-cols-3 border hairline divide-x divide-brand-ink/10 text-center text-[10px] uppercase tracking-wider text-brand-ink/55">
            <div className="py-4 px-2">Compra<br /><strong className="text-brand-ink">100% segura</strong></div>
            <div className="py-4 px-2">Envio em<br /><strong className="text-brand-ink">24h úteis</strong></div>
            <div className="py-4 px-2">Troca fácil<br /><strong className="text-brand-ink">em 7 dias</strong></div>
          </div>

          {/* frete */}
          <form onSubmit={calcFreight} className="mt-7">
            <label className="label text-brand-ink/60">Calcular frete e prazo</label>
            <div className="mt-3 flex">
              <input
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="Digite seu CEP"
                inputMode="numeric"
                className="flex-1 bg-transparent border border-brand-ink/20 border-r-0 px-5 py-3.5 outline-none focus:border-brand-red transition-colors text-[14px]"
              />
              <button type="submit" className="bg-brand-ink text-white text-[11px] font-bold uppercase tracking-micro px-7 hover:bg-brand-red transition-colors">
                OK
              </button>
            </div>
            {freight && (
              <div className="mt-3 border hairline divide-y divide-brand-ink/10 animate-fade-up">
                {freight.map((f) => (
                  <div key={f.name} className="flex justify-between text-[13px] px-4 py-3">
                    <span><strong>{f.name}</strong> · {f.days}</span>
                    <span className="font-semibold">{brl(f.price)}</span>
                  </div>
                ))}
                <p className="text-[11px] text-green-700 font-semibold px-4 py-2.5">
                  Frete grátis em pedidos acima de R$ 199
                </p>
              </div>
            )}
          </form>

          {/* accordions */}
          <div className="mt-9 border-t hairline">
            <Accordion title="Por que você vai amar" defaultOpen>
              <p className="mb-4">{product.description}</p>
              <ul className="space-y-2.5">
                {product.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <svg viewBox="0 0 10 10" className="w-2 h-2 mt-1.5 text-brand-gold-strong shrink-0" fill="currentColor">
                      <path d="M5 0L6.1 3.9L10 5L6.1 6.1L5 10L3.9 6.1L0 5L3.9 3.9Z" />
                    </svg>
                    {b}
                  </li>
                ))}
              </ul>
            </Accordion>
            <Accordion title="Como usar">{product.howToUse}</Accordion>
            <Accordion title="Perguntas frequentes">
              <div className="space-y-5">
                {FAQS.map((f) => (
                  <div key={f.q}>
                    <p className="font-semibold text-brand-ink">{f.q}</p>
                    <p className="mt-1">{f.a}</p>
                  </div>
                ))}
              </div>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Avaliações */}
      <section id="avaliacoes" className="mt-20 border hairline p-7 md:p-12 bg-brand-champagne/40">
        <div className="grid md:grid-cols-12 gap-8 mb-10">
          <div className="md:col-span-4 md:border-r hairline md:pr-8">
            <p className="label text-brand-ink/60">Avaliações</p>
            <p className="mt-4 font-display text-6xl text-brand-red">{product.rating.toFixed(1)}</p>
            <p className="text-brand-gold-strong text-lg tracking-widest mt-2">{"★".repeat(5)}</p>
            <p className="text-[12px] text-brand-ink/50 mt-2">{product.reviews} avaliações verificadas</p>
          </div>
          <div className="md:col-span-8 space-y-2 self-center">
            {[
              [5, 88],
              [4, 9],
              [3, 2],
              [2, 1],
              [1, 0],
            ].map(([stars, pctBar]) => (
              <div key={stars} className="flex items-center gap-4 text-[12px]">
                <span className="w-7 tabular-nums text-brand-ink/60">{stars} ★</span>
                <div className="flex-1 h-[3px] bg-brand-ink/10">
                  <div className="h-full bg-brand-gold-strong" style={{ width: `${pctBar}%` }} />
                </div>
                <span className="w-9 text-right text-brand-ink/40 tabular-nums">{pctBar}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-brand-ink/10 border hairline">
          {[
            { name: "Vanessa M.", stars: 5, text: "Superou minhas expectativas. Qualidade de marca cara pagando muito menos — já quero recomprar." },
            { name: "Tatiane R.", stars: 5, text: "Entrega rápida, embalagem linda e o produto é maravilhoso. Nota mil pro atendimento no WhatsApp." },
          ].map((r) => (
            <figure key={r.name} className="bg-brand-ivory p-6">
              <div className="flex items-center justify-between">
                <figcaption className="text-[13px] font-semibold">{r.name}</figcaption>
                <span className="text-[9px] font-bold uppercase tracking-wider text-green-700">✓ Compra verificada</span>
              </div>
              <p className="text-brand-gold-strong text-[13px] tracking-widest mt-1.5">{"★".repeat(r.stars)}</p>
              <blockquote className="mt-3 text-[14px] leading-relaxed text-brand-ink/75">“{r.text}”</blockquote>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
