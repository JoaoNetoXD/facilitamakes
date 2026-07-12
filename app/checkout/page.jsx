"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { brl, pixPrice } from "@/lib/products";

const inputCls =
  "w-full bg-transparent border border-brand-ink/20 px-5 py-3.5 outline-none focus:border-brand-red transition-colors text-[14px] placeholder:text-brand-ink/30";

function StepTitle({ n, children }) {
  return (
    <h2 className="flex items-center gap-3 mb-5">
      <span className="font-display italic text-brand-gold-strong text-xl">{n}</span>
      <span className="font-display text-2xl">{children}</span>
    </h2>
  );
}

export default function CheckoutPage() {
  const { items, total, count } = useCart();
  const [payment, setPayment] = useState("pix");
  const [delivery, setDelivery] = useState("envio");
  const [done, setDone] = useState(false);

  const finalTotal = payment === "pix" ? pixPrice(total) : total;

  function handleSubmit(e) {
    e.preventDefault();
    // Demo — em produção este passo é da plataforma (Shopify/Nuvemshop) ou gateway (Mercado Pago, Pagar.me).
    setDone(true);
  }

  if (done) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="label text-brand-ink/60 justify-center">Pedido confirmado</p>
        <h1 className="mt-5 font-display text-5xl tracking-tight">Obrigada pela sua compra.</h1>
        <p className="mt-5 text-brand-ink/60 leading-relaxed">
          (Demonstração) Em produção, aqui a cliente veria o QR Code PIX ou a confirmação
          do cartão, e receberia e-mail + WhatsApp com o rastreio.
        </p>
        <Link href="/" className="btn-primary mt-10 inline-block">
          Voltar para a loja
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-4xl tracking-tight">Sua sacola está vazia</h1>
        <Link href="/#queridinhos" className="btn-primary mt-8 inline-block">
          Ver produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-8 py-10 md:py-16">
      <div className="text-center mb-12">
        <h1 className="font-display text-5xl tracking-tight">Finalizar compra</h1>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-micro text-brand-ink/45">
          Ambiente seguro · Seus dados protegidos
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-10">
        <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-10">
          {/* Contato — poucos campos, mobile first */}
          <section>
            <StepTitle n="01">Seus dados</StepTitle>
            <div className="space-y-3">
              <input required placeholder="Nome completo" className={inputCls} />
              <input required type="tel" inputMode="tel" placeholder="WhatsApp (com DDD)" className={inputCls} />
              <input required type="email" placeholder="E-mail" className={inputCls} />
            </div>
          </section>

          {/* Entrega */}
          <section>
            <StepTitle n="02">Entrega</StepTitle>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <label className={`flex flex-col gap-1 border px-5 py-4 cursor-pointer transition-colors ${delivery === "envio" ? "border-brand-red bg-brand-red/5" : "border-brand-ink/20"}`}>
                <span className="flex items-center gap-2.5">
                  <input type="radio" name="delivery" checked={delivery === "envio"} onChange={() => setDelivery("envio")} className="accent-brand-red" />
                  <span className="font-semibold text-[14px]">Receber em casa</span>
                </span>
                <span className="text-[12px] text-brand-ink/50 pl-6">frete calculado pelo CEP</span>
              </label>
              <label className={`flex flex-col gap-1 border px-5 py-4 cursor-pointer transition-colors ${delivery === "retirada" ? "border-brand-red bg-brand-red/5" : "border-brand-ink/20"}`}>
                <span className="flex items-center gap-2.5">
                  <input type="radio" name="delivery" checked={delivery === "retirada"} onChange={() => setDelivery("retirada")} className="accent-brand-red" />
                  <span className="font-semibold text-[14px]">Retirar na loja</span>
                </span>
                <span className="text-[12px] text-green-700 font-semibold pl-6">grátis · pronto no mesmo dia</span>
              </label>
            </div>

            {delivery === "envio" ? (
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="CEP" inputMode="numeric" className={inputCls} />
                <input required placeholder="Número" className={inputCls} />
                <input required placeholder="Endereço" className={`${inputCls} col-span-2`} />
                <input placeholder="Complemento (opcional)" className={`${inputCls} col-span-2`} />
              </div>
            ) : (
              <div className="border border-brand-gold/40 bg-brand-champagne/50 px-5 py-4 text-[13.5px] leading-relaxed">
                <p className="font-semibold">Facilita Makes &amp; Acessórios</p>
                <p className="text-brand-ink/60 mt-1">
                  Rua Ângelo Acelino, 435 · Centro · São Raimundo Nonato — PI
                  <br />
                  Seg a Sex, 8h às 18h · Sáb, 8h às 14h · Avisamos por WhatsApp quando estiver pronto.
                </p>
              </div>
            )}
          </section>

          {/* Pagamento */}
          <section>
            <StepTitle n="03">Pagamento</StepTitle>
            <div className="space-y-3">
              <label className={`flex items-center gap-4 border px-5 py-4 cursor-pointer transition-colors ${payment === "pix" ? "border-green-600 bg-green-50/60" : "border-brand-ink/20"}`}>
                <input type="radio" name="payment" checked={payment === "pix"} onChange={() => setPayment("pix")} className="accent-green-600" />
                <div className="flex-1">
                  <p className="font-semibold text-[15px]">
                    PIX{" "}
                    <span className="text-green-700 text-[13px] font-bold ml-1">
                      10% OFF — {brl(pixPrice(total))}
                    </span>
                  </p>
                  <p className="text-[12px] text-brand-ink/50">Aprovação na hora</p>
                </div>
              </label>
              <label className={`flex items-center gap-4 border px-5 py-4 cursor-pointer transition-colors ${payment === "card" ? "border-brand-red bg-brand-red/5" : "border-brand-ink/20"}`}>
                <input type="radio" name="payment" checked={payment === "card"} onChange={() => setPayment("card")} className="accent-brand-red" />
                <div className="flex-1">
                  <p className="font-semibold text-[15px]">Cartão de crédito</p>
                  <p className="text-[12px] text-brand-ink/50">até 12x de {brl(total / 12)} sem juros</p>
                </div>
              </label>
            </div>
            <p className="mt-4 text-[11px] text-brand-ink/40 leading-relaxed">
              * Demonstração: nenhum dado de pagamento é coletado. Em produção, o cartão é
              digitado direto no ambiente seguro do gateway.
            </p>
          </section>

          <button type="submit" className="btn-primary w-full text-[13px] py-5">
            Confirmar pedido · {brl(finalTotal)}
          </button>

          <div className="flex items-center justify-center gap-5 text-[9px] font-bold uppercase tracking-wider text-brand-ink/45">
            <span>Pagamento seguro</span>
            <span>·</span>
            <span>Compra protegida</span>
            <span>·</span>
            <span>Entrega garantida</span>
          </div>
        </form>

        {/* resumo lateral */}
        <aside className="lg:col-span-2 border hairline bg-brand-champagne/40 p-7 h-fit lg:sticky lg:top-28">
          <h2 className="font-display text-2xl mb-5">
            Resumo <span className="text-brand-ink/40 text-lg">({count} {count === 1 ? "item" : "itens"})</span>
          </h2>
          <ul className="divide-y divide-brand-ink/8 text-[13.5px]">
            {items.map(({ product, qty }) => (
              <li key={product.slug} className="flex justify-between gap-4 py-3">
                <span className="text-brand-ink/75">{qty}× {product.name}</span>
                <span className="font-semibold whitespace-nowrap">{brl(product.price * qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-4 border-t hairline flex justify-between items-baseline">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl text-brand-red">{brl(finalTotal)}</span>
          </div>
          {payment === "pix" && (
            <p className="text-[12px] text-green-700 font-medium text-right mt-1">
              você economizou {brl(total - finalTotal)} pagando no PIX
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
