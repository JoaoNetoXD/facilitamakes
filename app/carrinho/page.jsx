"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { ALL, brl, pixPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/products";
import ProductImage from "@/components/ProductImage";

const CROSS_SELL = ["esponja-blend-perfeito", "batom-matte-vermelho-poder", "kit-12-pinceis-profissionais", "gloss-labios-de-mel"];

export default function CartPage() {
  const { items, subtotal, discount, total, coupon, freeShippingGap, add, remove, setQty, applyCoupon, clearCoupon } = useCart();
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState(null);

  const inCart = new Set(items.map((i) => i.slug));
  const suggestions = CROSS_SELL.filter((s) => !inCart.has(s)).map((s) => ALL.find((p) => p.slug === s)).slice(0, 3);
  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);

  function handleCoupon(e) {
    e.preventDefault();
    const ok = applyCoupon(code);
    setCouponMsg(ok ? { type: "ok", text: "Cupom aplicado." } : { type: "err", text: "Cupom inválido. Confere o código?" });
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-10 md:py-16">
      <p className="label text-brand-ink/60">Sua seleção</p>
      <h1 className="mt-4 font-display text-5xl tracking-tight mb-10">Sacola</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 border hairline">
          <p className="font-display text-3xl">Sua sacola está vazia</p>
          <p className="text-brand-ink/50 mt-2">Bora escolher seus novos queridinhos?</p>
          <Link href="/#queridinhos" className="btn-primary mt-8 inline-block">
            Ver mais vendidos
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {/* barra frete grátis */}
            <div className="border hairline p-5 mb-6">
              {freeShippingGap > 0 ? (
                <p className="text-[13px]">
                  Faltam <strong className="text-brand-red">{brl(freeShippingGap)}</strong> para o <strong>frete grátis</strong>
                </p>
              ) : (
                <p className="text-[13px] font-semibold text-green-700">Parabéns — você ganhou frete grátis</p>
              )}
              <div className="mt-2.5 h-[3px] bg-brand-ink/10">
                <div className="h-full bg-gradient-to-r from-brand-gold-strong to-brand-red transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="border-t hairline">
              {items.map(({ product, qty }) => (
                <div key={product.slug} className="flex gap-5 py-6 border-b hairline">
                  <Link href={`/produto/${product.slug}`}>
                    <ProductImage product={product} className="w-24 h-28 md:w-28 md:h-32 shrink-0" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/produto/${product.slug}`} className="font-display text-lg md:text-xl hover:text-brand-red transition-colors leading-snug">
                      {product.name}
                    </Link>
                    <p className="text-brand-red font-semibold text-lg mt-1">{brl(product.price)}</p>
                    <div className="mt-3 flex items-center gap-5 flex-wrap">
                      <div className="flex items-center border hairline">
                        <button onClick={() => setQty(product.slug, qty - 1)} className="px-4 py-2 hover:text-brand-red" aria-label="Diminuir">−</button>
                        <span className="w-6 text-center text-[13px] font-semibold tabular-nums">{qty}</span>
                        <button onClick={() => setQty(product.slug, qty + 1)} className="px-4 py-2 hover:text-brand-red" aria-label="Aumentar">+</button>
                      </div>
                      <button onClick={() => remove(product.slug)} className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/35 hover:text-brand-red transition-colors">
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Complete sua make */}
            {suggestions.length > 0 && (
              <div className="mt-10">
                <p className="label text-brand-ink/60 mb-5">Complete sua make</p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {suggestions.map((p) => (
                    <div key={p.slug} className="border hairline p-4 text-center">
                      <ProductImage product={p} className="w-full aspect-square mb-3" />
                      <p className="text-[12.5px] font-medium leading-snug min-h-[2.2rem]">{p.name}</p>
                      <p className="text-brand-red font-semibold mt-1">{brl(p.price)}</p>
                      <button
                        onClick={() => add(p.slug)}
                        className="mt-3 w-full text-[9px] font-bold uppercase tracking-micro border border-brand-ink py-3 hover:bg-brand-ink hover:text-white transition-colors"
                      >
                        Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* resumo */}
          <aside className="border hairline p-7 h-fit lg:sticky lg:top-28 bg-brand-champagne/40">
            <h2 className="font-display text-2xl mb-6">Resumo do pedido</h2>

            <form onSubmit={handleCoupon} className="flex mb-4">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Cupom de desconto"
                className="flex-1 bg-transparent border border-brand-ink/20 border-r-0 px-4 py-3 text-[13px] outline-none focus:border-brand-red transition-colors"
              />
              <button type="submit" className="bg-brand-ink text-white text-[10px] font-bold uppercase tracking-micro px-5 hover:bg-brand-red transition-colors">
                Aplicar
              </button>
            </form>
            {couponMsg && (
              <p className={`text-[12px] mb-3 ${couponMsg.type === "ok" ? "text-green-700" : "text-brand-red"}`}>{couponMsg.text}</p>
            )}
            {coupon && (
              <p className="text-[12px] mb-3 text-green-700">
                Cupom <strong>{coupon}</strong> ativo ·{" "}
                <button onClick={clearCoupon} className="underline underline-offset-2">remover</button>
              </p>
            )}

            <div className="space-y-2.5 text-[13.5px] border-t hairline pt-5 text-brand-ink/70">
              <div className="flex justify-between"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700"><span>Desconto</span><span>−{brl(discount)}</span></div>
              )}
              <div className="flex justify-between">
                <span>Frete</span>
                <span>{freeShippingGap === 0 ? <span className="text-green-700 font-semibold">Grátis</span> : "calculado no checkout"}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline mt-5 pt-5 border-t hairline">
              <span className="font-semibold">Total</span>
              <span className="font-display text-3xl text-brand-red">{brl(total)}</span>
            </div>
            <p className="text-[12.5px] text-green-700 font-semibold text-right mt-1">
              {brl(pixPrice(total))} no PIX · 10% OFF
            </p>

            <Link href="/checkout" className="btn-primary block w-full mt-6">
              Finalizar compra
            </Link>

            <div className="mt-5 flex items-center justify-center gap-5 text-[9px] font-bold uppercase tracking-wider text-brand-ink/45">
              <span>Compra segura</span>
              <span>·</span>
              <span>Até 12x</span>
              <span>·</span>
              <span>Troca fácil</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
