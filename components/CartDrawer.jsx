"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { ALL, brl, pixPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/products";
import ProductImage from "@/components/ProductImage";

const CROSS_SELL_SLUGS = ["esponja-blend-perfeito", "batom-matte-vermelho-poder", "kit-12-pinceis-profissionais"];

export default function CartDrawer() {
  const { items, subtotal, discount, total, coupon, freeShippingGap, add, remove, setQty, drawerOpen, setDrawerOpen } = useCart();

  if (!drawerOpen) return null;

  const inCart = new Set(items.map((i) => i.slug));
  const suggestions = CROSS_SELL_SLUGS.filter((s) => !inCart.has(s))
    .map((s) => ALL.find((p) => p.slug === s))
    .slice(0, 2);

  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Carrinho">
      <div className="absolute inset-0 bg-brand-ink/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-brand-ivory shadow-lift flex flex-col animate-slide-in">
        <div className="flex items-center justify-between px-6 py-5 border-b hairline">
          <h2 className="font-display text-2xl">Sua sacola</h2>
          <button onClick={() => setDrawerOpen(false)} className="p-2 hover:text-brand-red transition-colors" aria-label="Fechar carrinho">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Barra de frete grátis */}
        <div className="px-6 py-4 border-b hairline bg-brand-champagne/60">
          {freeShippingGap > 0 ? (
            <p className="text-[13px]">
              Faltam <strong className="text-brand-red">{brl(freeShippingGap)}</strong> para o{" "}
              <strong>frete grátis</strong>
            </p>
          ) : (
            <p className="text-[13px] font-semibold text-green-700">Você ganhou frete grátis</p>
          )}
          <div className="mt-2.5 h-[3px] bg-brand-ink/10">
            <div
              className="h-full bg-gradient-to-r from-brand-gold-strong to-brand-red transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 && (
            <div className="text-center py-14">
              <p className="font-display text-2xl">Sua sacola está vazia</p>
              <p className="text-[13px] text-brand-ink/50 mt-2">Que tal começar pelos queridinhos?</p>
              <Link
                href="/#queridinhos"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary mt-7 inline-block"
              >
                Ver mais vendidos
              </Link>
            </div>
          )}

          <div className="divide-y divide-brand-ink/8">
            {items.map(({ product, qty }) => (
              <div key={product.slug} className="flex gap-4 py-4">
                <ProductImage product={product} className="w-20 h-24 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-display text-[15px] leading-snug">{product.name}</p>
                  <p className="text-brand-red font-semibold mt-1">{brl(product.price)}</p>
                  <div className="mt-2.5 flex items-center gap-4">
                    <div className="flex items-center border hairline">
                      <button onClick={() => setQty(product.slug, qty - 1)} className="px-3 py-1.5 hover:text-brand-red" aria-label="Diminuir">−</button>
                      <span className="text-[13px] font-semibold w-6 text-center tabular-nums">{qty}</span>
                      <button onClick={() => setQty(product.slug, qty + 1)} className="px-3 py-1.5 hover:text-brand-red" aria-label="Aumentar">+</button>
                    </div>
                    <button
                      onClick={() => remove(product.slug)}
                      className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/35 hover:text-brand-red transition-colors"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cross-sell */}
          {items.length > 0 && suggestions.length > 0 && (
            <div className="mt-6 pt-5 border-t hairline">
              <p className="label text-brand-ink/60 mb-4">Complete sua make</p>
              <div className="space-y-3">
                {suggestions.map((p) => (
                  <div key={p.slug} className="flex items-center gap-3 border hairline p-2.5">
                    <ProductImage product={p} className="w-12 h-14 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-medium truncate">{p.name}</p>
                      <p className="text-[13px] font-semibold text-brand-red">{brl(p.price)}</p>
                    </div>
                    <button
                      onClick={() => add(p.slug)}
                      className="text-[9px] font-bold uppercase tracking-micro border border-brand-ink px-3.5 py-2.5 hover:bg-brand-ink hover:text-white transition-colors shrink-0"
                    >
                      Adicionar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t hairline px-6 py-5 space-y-2.5 bg-brand-ivory">
            <div className="flex justify-between text-[13px] text-brand-ink/70">
              <span>Subtotal</span>
              <span>{brl(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[13px] text-green-700">
                <span>Cupom {coupon}</span>
                <span>−{brl(discount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline font-semibold text-lg">
              <span>Total</span>
              <span className="text-brand-red font-display text-2xl">{brl(total)}</span>
            </div>
            <p className="text-[12px] text-green-700 text-right">
              ou {brl(pixPrice(total))} no PIX · 10% OFF
            </p>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="btn-primary block w-full mt-2"
            >
              Finalizar compra
            </Link>
            <Link
              href="/carrinho"
              onClick={() => setDrawerOpen(false)}
              className="block text-center text-[10px] font-bold uppercase tracking-micro text-brand-ink/45 hover:text-brand-red pt-1 transition-colors"
            >
              Ver carrinho completo
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
