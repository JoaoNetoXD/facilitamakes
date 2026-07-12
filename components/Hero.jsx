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
      {/* ===== MOBILE: imagem grande primeiro, texto sobreposto ===== */}
      <div className="lg:hidden px-4 pt-4 pb-10">
        <div className="relative rounded-[28px] overflow-hidden animate-fade-up shadow-lift">
          <div className="aspect-[4/5] bg-brand-champagne">
            <img
              src="/images/hero.jpg"
              alt="Mulher com maquiagem Facilita: batom vermelho e pele iluminada"
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
          {/* gradiente para leitura do texto */}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/85 via-brand-ink/10 to-transparent" />

          {/* selo de oferta no topo */}
          <div className="absolute top-4 left-4 bg-brand-red text-white text-[10px] font-bold uppercase tracking-micro px-3.5 py-2 rounded-full">
            10% OFF no PIX
          </div>

          {/* conteúdo na base */}
          <div className="absolute bottom-0 inset-x-0 p-6 text-white text-center">
            <p className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">
              Nova coleção
            </p>
            <h1 className="mt-2 font-display text-[42px] leading-[0.98] tracking-tight">
              Realce sua beleza.
              <br />
              <em className="text-brand-gold-light font-light">Facilite</em> sua rotina.
            </h1>
            <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-white/85">
              <span className="text-brand-gold-light">★★★★★</span>
              <span>4,9 · +10.000 clientes</span>
            </div>
          </div>
        </div>

        {/* botões fora da imagem, grandes e fáceis de tocar */}
        <div className="mt-5 flex flex-col gap-3">
          <Link href="/#queridinhos" className="btn-primary w-full rounded-full text-center">
            Comprar agora
          </Link>
          <Link
            href="/#lancamentos"
            className="w-full text-center border border-brand-ink/20 rounded-full text-[12px] font-bold uppercase tracking-micro py-[15px] hover:border-brand-red hover:text-brand-red transition-colors"
          >
            Ver lançamentos
          </Link>
        </div>
      </div>

      {/* ===== DESKTOP: editorial texto-esquerda / imagem-direita ===== */}
      <div className="hidden lg:grid max-w-[1400px] mx-auto px-8 grid-cols-12 gap-0 items-center py-24">
        <div className="col-span-6 xl:col-span-5 relative z-10 animate-fade-up">
          <p className="label text-brand-ink/60">Nova coleção · Julho 2026</p>

          <h1 className="mt-7 font-display text-7xl xl:text-[84px] leading-[0.95] tracking-tight text-balance">
            Realce sua
            <br />
            beleza.
            <br />
            <em className="text-brand-red font-light">Facilite</em>{" "}
            <span className="font-light">sua rotina.</span>
          </h1>

          <p className="mt-7 text-brand-ink/65 text-lg max-w-md leading-relaxed">
            Maquiagens e acessórios escolhidos a dedo para mulheres que querem se
            sentir incríveis todos os dias — sem pesar no bolso.
          </p>

          <div className="mt-9 flex gap-4 items-center">
            <Link href="/#queridinhos" className="btn-primary">
              Comprar agora
            </Link>
            <Link href="/#lancamentos" className="btn-ghost">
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
            <span className="w-px h-4 bg-brand-ink/15" />
            <span>
              Oferta do dia termina em <Countdown />
            </span>
          </div>
        </div>

        <div className="col-span-6 xl:col-span-7 pl-14 animate-fade-up" style={{ animationDelay: "0.12s" }}>
          <div className="relative">
            <div className="absolute -inset-4 border border-brand-gold/60 translate-x-6 translate-y-6 pointer-events-none" />
            <div className="relative aspect-[3/2] overflow-hidden bg-brand-champagne">
              <img
                src="/images/hero.jpg"
                alt="Mulher com maquiagem Facilita: batom vermelho e pele iluminada"
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <div className="absolute -bottom-10 -left-10 w-28 h-28">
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
