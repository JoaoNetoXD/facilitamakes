"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL, brl } from "@/lib/products";
import ProductImage from "@/components/ProductImage";

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return ALL.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.short.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-brand-ink/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-brand-ivory max-w-2xl md:mx-auto mt-14 md:mt-28 p-6 md:p-10 mx-3 animate-fade-up shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <p className="label text-brand-ink/60">Buscar</p>
          <button onClick={onClose} className="text-[11px] font-bold uppercase tracking-micro text-brand-ink/50 hover:text-brand-red transition-colors">
            Fechar
          </button>
        </div>

        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="O que você procura hoje?"
          className="w-full bg-transparent font-display text-2xl md:text-4xl outline-none border-b border-brand-ink/20 focus:border-brand-red pb-4 placeholder:text-brand-ink/25 transition-colors"
        />

        {query.length >= 2 && results.length === 0 && (
          <p className="py-10 text-center text-brand-ink/50 text-sm">
            Nada por aqui ainda. Tente &quot;batom&quot;, &quot;base&quot; ou &quot;kit&quot;.
          </p>
        )}

        {results.length > 0 && (
          <ul className="mt-2 divide-y divide-brand-ink/8">
            {results.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/produto/${p.slug}`}
                  onClick={onClose}
                  className="group flex items-center gap-5 py-4"
                >
                  <ProductImage product={p} className="w-14 h-16 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-lg group-hover:text-brand-red transition-colors">{p.name}</p>
                    <p className="text-[12px] text-brand-ink/45 truncate">{p.short}</p>
                  </div>
                  <span className="font-semibold text-brand-red">{brl(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {query.length < 2 && (
          <div className="pt-6 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-micro text-brand-ink/40 w-full mb-1">
              Buscas populares
            </span>
            {["batom vermelho", "base", "paleta", "kit presente", "pincéis"].map((s) => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="text-[12px] border hairline px-4 py-2 hover:border-brand-red hover:text-brand-red transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
