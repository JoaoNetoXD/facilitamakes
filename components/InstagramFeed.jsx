const POSTS = [
  "/images/ugc-1.jpg",
  "/images/products/paleta-sombras-golden-hour.jpg",
  "/images/ugc-2.jpg",
  "/images/products/kit-mulher-poderosa.jpg",
  "/images/ugc-3.jpg",
  "/images/products/batom-matte-vermelho-poder.jpg",
];

export default function InstagramFeed() {
  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="label text-brand-ink/60">Comunidade Facilita</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl tracking-tight">
            Nos acompanhe <em className="text-brand-red font-light">de perto</em>
          </h2>
        </div>
        <a
          href="https://www.instagram.com/facilitamakeseacessorios/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost self-start md:self-auto"
        >
          @facilitamakeseacessorios
        </a>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-px md:bg-brand-ink/10 md:border md:hairline">
        {POSTS.map((src, i) => (
          <a
            key={i}
            href="https://www.instagram.com/facilitamakeseacessorios/"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-square overflow-hidden bg-brand-champagne rounded-2xl md:rounded-none"
          >
            <img
              src={src}
              alt="Post do Instagram da Facilita Makes"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]"
            />
            <div className="absolute inset-0 bg-brand-red/0 group-hover:bg-brand-red/80 transition-colors duration-300 flex items-center justify-center">
              <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.9-.1zm0 3.4a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zm0 7.2a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zm5.6-7.4a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
