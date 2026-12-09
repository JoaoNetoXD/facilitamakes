{# Physical store — exact replica of the original StoreSection. #}
<section id="contato"
         class="facilita-store"
         data-store="facilita-home-store">
    <div class="facilita-store__layout">
        <figure class="facilita-store__media">
            <img class="facilita-store__image"
                 src="{{ 'images/facilita/fachada.jpg' | static_url }}"
                 alt="Fachada da loja Facilita em São Raimundo Nonato"
                 loading="lazy">
        </figure>

        <div class="facilita-store__content">
            <p class="facilita-store__eyebrow">
                <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                Nossa loja · São Raimundo Nonato
            </p>
            <h2 class="facilita-store__title">Vem escolher com <em>a gente.</em></h2>
            <p class="facilita-store__intro">
                Veja de perto, experimente e escolha com calma.
            </p>

            <div class="facilita-store__visit" aria-label="Endereço e horário da loja">
                <div class="facilita-store__visit-item">
                    <span class="facilita-store__visit-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
                            <circle cx="12" cy="10" r="2.5"/>
                        </svg>
                    </span>
                    <p>
                        <strong>R. Ângelo Acelino, 435 · Centro</strong>
                        <span>São Raimundo Nonato · PI</span>
                    </p>
                </div>
                <div class="facilita-store__visit-item">
                    <span class="facilita-store__visit-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                            <circle cx="12" cy="12" r="9"/>
                            <path d="M12 7v5l3.4 2"/>
                        </svg>
                    </span>
                    <p>
                        <strong>Seg–sex · 8h–18h</strong>
                        <span>Sábado · 8h–14h</span>
                    </p>
                </div>
            </div>

            <div class="facilita-store__actions">
                <details class="facilita-store__map" data-facilita-store-map>
                    <summary class="facilita-store__map-summary">
                        <span class="facilita-store__map-summary-copy">
                            <svg class="facilita-store__map-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
                                <circle cx="12" cy="10" r="2.5"/>
                            </svg>
                            <span class="facilita-store__map-label facilita-store__map-label--closed">Ver no mapa</span>
                            <span class="facilita-store__map-label facilita-store__map-label--open">Fechar mapa</span>
                        </span>
                        <svg class="facilita-store__map-chevron" aria-hidden="true" focusable="false"><use xlink:href="#chevron-down"/></svg>
                    </summary>
                    <div class="facilita-store__map-body">
                        <iframe class="facilita-store__map-frame"
                                data-facilita-map-src="https://www.google.com/maps?q=Rua%20Angelo%20Acelino%2C%20435%2C%20Centro%2C%20Sao%20Raimundo%20Nonato%20PI&amp;output=embed"
                                title="Mapa da loja Facilita"
                                loading="lazy"
                                referrerpolicy="no-referrer-when-downgrade"
                                allowfullscreen></iframe>
                        <a class="facilita-store__map-route"
                           href="https://www.google.com/maps/search/?api=1&amp;query=Rua+Angelo+Acelino+435+Centro+Sao+Raimundo+Nonato+PI"
                           target="_blank"
                           rel="noopener noreferrer">
                            Abrir rota no Google Maps <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </details>

                <a class="facilita-store__whatsapp"
                   href="https://wa.me/5589981079259?text=Oi!%20Quero%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20loja"
                   target="_blank"
                   rel="noopener noreferrer">
                    <svg aria-hidden="true" focusable="false"><use xlink:href="#whatsapp-line"/></svg>
                    Falar com a loja
                </a>
            </div>
        </div>
    </div>
</section>
