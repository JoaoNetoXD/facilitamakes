import Link from "next/link";
import Logo from "@/components/Logo";
import BrandMark from "@/components/BrandMark";

export default function Footer() {
  return (
    <footer className="bg-brand-ink text-white">
      {/* frase editorial */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 md:py-16 text-center">
          <BrandMark className="w-12 h-auto mx-auto mb-5 text-brand-gold-light" />
          <p className="font-display text-3xl md:text-5xl tracking-tight text-white/90">
            Beleza que <em className="text-brand-gold-light font-light">facilita</em> a sua rotina.
          </p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-14 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo variant="white" />
          <p className="mt-5 text-[13.5px] text-white/50 leading-relaxed max-w-xs">
            Maquiagens e acessórios escolhidos com carinho para facilitar a rotina
            de mulheres reais, em todo o Brasil.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href="https://www.instagram.com/facilitamakeseacessorios/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 border border-white/20 flex items-center justify-center hover:bg-brand-red hover:border-brand-red transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.9-.1zm0 5.4a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zm5.6-2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z" />
              </svg>
            </a>
            <a
              href="https://wa.me/5589981079259"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-10 h-10 border border-white/20 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5 0-.2 0-.3-.1-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.7 4.2 3.7.6.3 1.1.4 1.4.5.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0 0-.2-.1-.4-.2z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">Loja</h3>
          <ul className="mt-5 space-y-3 text-[13.5px] text-white/60">
            <li><Link href="/categoria/base" className="hover:text-white transition-colors">Maquiagem</Link></li>
            <li><Link href="/categoria/pinceis" className="hover:text-white transition-colors">Acessórios</Link></li>
            <li><Link href="/kits" className="hover:text-white transition-colors">Kits</Link></li>
            <li><Link href="/#lancamentos" className="hover:text-white transition-colors">Lançamentos</Link></li>
            <li><Link href="/#queridinhos" className="hover:text-white transition-colors">Mais vendidos</Link></li>
            <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">Ajuda</h3>
          <ul className="mt-5 space-y-3 text-[13.5px] text-white/60">
            <li><a href="#" className="hover:text-white transition-colors">Política de entrega</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Trocas e devoluções</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Formas de pagamento</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Política de privacidade</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Rastrear pedido</a></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-[10px] font-bold uppercase tracking-micro text-brand-gold-light">Loja &amp; Atendimento</h3>
          <ul className="mt-5 space-y-3 text-[13.5px] text-white/60">
            <li>Rua Ângelo Acelino, 435 · Centro</li>
            <li>São Raimundo Nonato — PI · CEP 64770-000</li>
            <li>Seg a Sex · 8h às 18h | Sáb · 8h às 14h</li>
            <li>
              <a href="https://wa.me/5589981079259" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                WhatsApp · (89) 98107-9259
              </a>
            </li>
          </ul>
          <div className="mt-7">
            <p className="text-[10px] font-bold uppercase tracking-micro text-white/35 mb-3">Pagamento seguro</p>
            <div className="flex gap-2 text-[9px] font-bold tracking-wider">
              {["PIX", "VISA", "MASTER", "ELO", "BOLETO"].map((p) => (
                <span key={p} className="border border-white/15 px-2.5 py-1.5 text-white/60">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-[11px] tracking-wider text-white/30 px-4">
        © {new Date().getFullYear()} FACILITA MAKES &amp; ACESSÓRIOS · TODOS OS DIREITOS RESERVADOS · CNPJ 00.000.000/0001-00
      </div>
    </footer>
  );
}
