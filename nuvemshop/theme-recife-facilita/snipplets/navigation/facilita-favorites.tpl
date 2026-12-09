<div class="facilita-favorites" data-facilita-favorites-modal hidden>
    <button type="button"
            class="facilita-favorites__backdrop"
            data-facilita-favorites-close
            aria-label="Fechar favoritos"></button>

    <section class="facilita-favorites__panel"
             role="dialog"
             aria-modal="true"
             aria-labelledby="facilita-favorites-title"
             tabindex="-1">
        <header class="facilita-favorites__header">
            <div>
                <span class="facilita-favorites__eyebrow">Sua seleção</span>
                <h2 id="facilita-favorites-title">Meus <em>favoritos.</em></h2>
                <p><span data-facilita-favorites-total>0</span> produto<span data-facilita-favorites-plural>s</span> guardado<span data-facilita-favorites-plural>s</span> neste aparelho.</p>
            </div>
            <button type="button"
                    class="facilita-favorites__close"
                    data-facilita-favorites-close
                    aria-label="Fechar favoritos">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                    <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/>
                </svg>
            </button>
        </header>

        <div class="facilita-favorites__content">
            <div class="facilita-favorites__empty" data-facilita-favorites-empty>
                <span class="facilita-favorites__empty-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z"/>
                    </svg>
                </span>
                <h3>Guarde o que fez seus olhos brilharem.</h3>
                <p>Toque no coração dos produtos para encontrá-los aqui quando quiser.</p>
                <a href="{{ store.products_url }}" class="facilita-favorites__empty-cta" data-facilita-favorites-close>Explorar produtos</a>
            </div>

            <ul class="facilita-favorites__list" data-facilita-favorites-list aria-live="polite"></ul>
        </div>
    </section>
</div>

<div class="facilita-favorites-toast" data-facilita-favorites-toast role="status" aria-live="polite" hidden>
    <span class="facilita-favorites-toast__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z"/>
        </svg>
    </span>
    <span data-facilita-favorites-toast-text></span>
</div>
