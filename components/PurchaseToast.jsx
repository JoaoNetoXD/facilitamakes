"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PRODUCTS, KITS } from "@/lib/products";
import ProductImage from "@/components/ProductImage";

const BUYERS = [
  { name: "Maria", city: "São Paulo, SP" },
  { name: "Ana", city: "Fortaleza, CE" },
  { name: "Fernanda", city: "Porto Alegre, RS" },
  { name: "Patrícia", city: "Goiânia, GO" },
  { name: "Letícia", city: "Manaus, AM" },
  { name: "Gabriela", city: "Florianópolis, SC" },
];

const POOL = [...PRODUCTS.filter((p) => p.badge), ...KITS.slice(0, 2)];

export default function PurchaseToast() {
  const [toast, setToast] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Primeira notificação após 9s, depois a cada ~28s.
    const first = setTimeout(() => setTick(1), 9000);
    return () => clearTimeout(first);
  }, []);

  useEffect(() => {
    if (tick === 0) return;
    const buyer = BUYERS[tick % BUYERS.length];
    const product = POOL[tick % POOL.length];
    const minutes = 2 + ((tick * 7) % 12);
    setToast({ buyer, product, minutes });

    const hide = setTimeout(() => setToast(null), 6000);
    const next = setTimeout(() => setTick((t) => t + 1), 28000);
    return () => {
      clearTimeout(hide);
      clearTimeout(next);
    };
  }, [tick]);

  if (!toast) return null;

  return (
    <Link
      href={`/produto/${toast.product.slug}`}
      className="fixed bottom-24 left-5 z-40 flex items-center gap-3 bg-brand-ivory shadow-lift border hairline p-3 pr-5 max-w-[300px] animate-slide-in"
    >
      <ProductImage product={toast.product} className="w-12 h-14 shrink-0" />
      <div className="text-[11.5px] leading-snug">
        <p className="text-brand-ink/70">
          <strong className="text-brand-ink">{toast.buyer.name}</strong> · {toast.buyer.city}
        </p>
        <p className="font-semibold text-brand-red truncate mt-0.5">{toast.product.name}</p>
        <p className="text-brand-ink/40 mt-0.5 uppercase tracking-wider text-[9px]">
          há {toast.minutes} min · compra verificada
        </p>
      </div>
    </Link>
  );
}
