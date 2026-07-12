"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function Countdown() {
  const [left, setLeft] = useState(null);

  useEffect(() => {
    // Oferta renova à meia-noite — urgência real, diária.
    function tick() {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = end - now;
      const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setLeft(`${h}:${m}:${s}`);
    }
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <span className="tabular-nums font-semibold text-brand-red">{left ?? "--:--:--"}</span>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-10 lg:gap-0 items-center py-12 md:py-20 lg:py-24">
        {/* Texto */}
        <div className="lg:col-span-6 xl:col-span-5 relative z-10 animate-fade-up">
          <p className="label text-brand-ink/60">Nova coleção · Julho 2026</p>

          <h1 className="mt-7 font-display text-[13vw] leading-[0.95] sm:text-6xl lg:text-7xl xl:text-[84px] tracking-tight text-balance">
            Realce sua
            <br />
            beleza.
            <br />
            <em className="text-brand-red font-light">Facilite</em>{" "}
            <span className="font-light">sua rotina.</span>
          </h1>

          <p className="mt-7 text-brand-ink/65 text-base md:text-lg max-w-md leading-relaxed">
            Maquiagens e acessórios escolhidos a dedo para mulheres que querem se
            sentir incríveis todos os dias — sem pesar no bolso.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-4 sm:items-center">
            <Link href="/#queridinhos" className="btn-primary">
              Comprar agora
            </Link>
            <Link href="/#lancamentos" className="btn-ghost self-start sm:self-auto">
              Ver lançamentos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-6 text-[13px] text-brand-ink/55">
            <span>
              <strong className="text-brand-ink font-semibold">4,9</strong>
              <span className="text-brand-gold-strong ml-1">★★★★★</span>
              <span className="ml-2">+10.000 clientes</span>
            </span>
            <span className="hidden sm:block w-px h-4 bg-brand-ink/15" />
            <span className="hidden sm:block">
              Oferta do dia termina em <Countdown />
            </span>
          </div>
        </div>

        {/* Imagem editorial com moldura dourada deslocada */}
        <div className="lg:col-span-6 xl:col-span-7 lg:pl-14 animate-fade-up" style={{ animationDelay: "0.12s" }}>
          <div className="relative">
            <div className="absolute -inset-3 md:-inset-4 border border-brand-gold/60 translate-x-4 translate-y-4 md:translate-x-6 md:translate-y-6 pointer-events-none" />
            <div className="relative aspect-[3/2] overflow-hidden bg-brand-champagne">
              <img
                src="/images/hero.jpg"
                alt="Mulher com maquiagem Facilita: batom vermelho e pele iluminada"
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
              />
            </div>
            {/* selo circular giratório */}
            <div className="absolute -bottom-8 -left-8 md:-bottom-10 md:-left-10 w-24 h-24 md:w-28 md:h-28 hidden sm:block">
              <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_14s_linear_infinite]">
                <defs>
                  <path id="circlePath" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
                </defs>
                <circle cx="50" cy="50" r="49" className="fill-brand-red" />
                <text className="fill-white" style={{ fontSize: "10.5px", letterSpacing: "2.5px", fontWeight: 600 }}>
                  <textPath href="#circlePath">10% OFF NO PIX · FRETE GRÁTIS R$199+ ·</textPath>
                </text>
                <circle cx="50" cy="50" r="3" className="fill-brand-gold-light" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
