"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import SearchOverlay from "@/components/SearchOverlay";
import ThemeToggle from "@/components/ThemeToggle";
import { useCart } from "@/lib/cart-context";

const NAV_LEFT = [
  { label: "Maquiagem", href: "/categoria/base" },
  { label: "Acessórios", href: "/categoria/pinceis" },
  { label: "Kits", href: "/kits" },
];
const NAV_RIGHT = [
  { label: "Lançamentos", href: "/#lancamentos" },
  { label: "Mais Vendidos", href: "/#queridinhos" },
  { label: "Blog", href: "/blog" },
];
const NAV_ALL = [{ label: "Início", href: "/" }, ...NAV_LEFT, ...NAV_RIGHT, { label: "Contato", href: "/#contato" }];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, setDrawerOpen } = useCart();

  const icons = (
    <div className="flex items-center gap-1 md:gap-2 justify-end">
      <ThemeToggle />
      <button onClick={() => setSearchOpen(true)} className="p-2 hover:text-brand-red transition-colors" aria-label="Buscar">
        <svg className="w-[19px] h-[19px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
      </button>
      <Link href="/checkout" className="p-2 hover:text-brand-red transition-colors hidden md:block" aria-label="Minha conta">
        <svg className="w-[19px] h-[19px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="4" />
          <path strokeLinecap="round" d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
      </Link>
      <button onClick={() => setDrawerOpen(true)} className="relative p-2 hover:text-brand-red transition-colors" aria-label="Sacola">
        <svg className="w-[19px] h-[19px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <path d="M5 8h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.3H7.8a1.6 1.6 0 0 1-1.6-1.3L5 8z" />
          <path d="M9 10V6a3 3 0 0 1 6 0v4" strokeLinecap="round" />
        </svg>
        {count > 0 && (
          <span className="absolute top-0 right-0 bg-brand-red text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
            {count}
          </span>
        )}
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 bg-brand-ivory/95 backdrop-blur border-b hairline">
      {/* Desktop: nav esquerda — logo central — nav direita + ícones */}
      <div className="hidden lg:grid max-w-[1400px] mx-auto px-8 py-2.5 grid-cols-[1fr_auto_1fr] items-center gap-8">
        <nav className="flex items-center gap-8">
          {NAV_LEFT.map((item) => (
            <Link key={item.label} href={item.href} className="nav-link">{item.label}</Link>
          ))}
        </nav>
        <Logo />
        <div className="flex items-center gap-8 justify-end">
          <nav className="flex items-center gap-8">
            {NAV_RIGHT.map((item) => (
              <Link key={item.label} href={item.href} className="nav-link">{item.label}</Link>
            ))}
          </nav>
          {icons}
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2">
        <button className="p-2 -ml-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" d="M4 8h16M4 16h10" />
            )}
          </svg>
        </button>
        <Logo />
        {icons}
      </div>

      {menuOpen && (
        <nav className="lg:hidden border-t hairline bg-brand-ivory px-6 py-2 animate-fade-up">
          {NAV_ALL.map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-baseline gap-4 py-4 border-b hairline last:border-0 group"
            >
              <span className="text-[10px] text-brand-gold font-semibold tabular-nums">0{i + 1}</span>
              <span className="font-display text-2xl group-hover:text-brand-red transition-colors">{item.label}</span>
            </Link>
          ))}
        </nav>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
