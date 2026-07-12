"use client";

import { useState } from "react";
import BrandMark from "@/components/BrandMark";

export default function Newsletter() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.includes("@")) return;
    // Em produção: enviar para a plataforma de e-mail marketing (Klaviyo/Mailchimp/RD).
    setSent(true);
  }

  return (
    <section id="contato" className="relative overflow-hidden bg-brand-red-deep text-white">
      {/* símbolo oficial gigante como marca d'água */}
      <BrandMark className="absolute -right-24 -top-20 w-[480px] h-auto text-white/[0.05] rotate-12 pointer-events-none" />

      <div className="relative max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="label text-brand-gold-light flex items-center gap-2.5">
            <BrandMark className="w-7 h-auto shrink-0" />
            Clube Facilita
          </p>
          <h2 className="mt-4 font-display text-4xl md:text-6xl tracking-tight leading-[1.02]">
            Ganhe <em className="text-brand-gold-light font-light">10% OFF</em>
            <br />
            na primeira compra
          </h2>
          <p className="mt-5 text-white/65 max-w-md leading-relaxed">
            Ofertas exclusivas, lançamentos antes de todo mundo e dicas de make
            direto no seu e-mail. Sem spam — só o que interessa.
          </p>
        </div>

        <div>
          {sent ? (
            <div className="border border-brand-gold/50 p-10 animate-fade-up">
              <p className="font-display text-3xl">Bem-vinda ao clube, {name.split(" ")[0]}.</p>
              <p className="mt-4 text-white/70">Seu cupom para usar na sacola:</p>
              <p className="mt-3 inline-block bg-brand-gold-strong text-brand-ink font-bold tracking-micro uppercase px-6 py-3">
                BEMVINDA10
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-micro text-white/50 mb-2">
                  Seu nome
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Como podemos te chamar?"
                  className="w-full bg-transparent border-b border-white/30 focus:border-brand-gold-light outline-none py-3 text-lg placeholder:text-white/25 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-micro text-white/50 mb-2">
                  Seu melhor e-mail
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                  placeholder="voce@email.com"
                  className="w-full bg-transparent border-b border-white/30 focus:border-brand-gold-light outline-none py-3 text-lg placeholder:text-white/25 transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto bg-brand-gold-strong text-brand-ink text-[12px] font-bold uppercase tracking-micro px-12 py-[18px] hover:bg-brand-gold-light transition-colors"
              >
                Quero meu cupom
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
