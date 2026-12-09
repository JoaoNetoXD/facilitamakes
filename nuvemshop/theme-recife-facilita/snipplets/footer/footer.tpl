{# Facilita footer — exact replica of the original Footer component. #}

{{ component('nubesdk-slot', { type: "before_footer" }) }}

<footer class="js-footer facilita-footer display-when-content-ready overflow-none" data-store="footer">

    {# Editorial signature strip #}
    <div class="facilita-footer__signature">
        <div class="facilita-container">
            <p class="facilita-footer__signature-line">
                <span class="facilita-footer__signature-left">
                    <span>Beleza que</span>
                    <span class="facilita-footer__wordmark-wrap">
                        <img src="{{ 'images/facilita/facilita-logo-light.svg' | static_url }}"
                             width="124" height="80"
                             alt="Facilita"
                             class="facilita-footer__wordmark">
                    </span>
                </span>
                <span>a sua rotina.</span>
            </p>
        </div>
    </div>

    {# Main footer grid #}
    <div class="facilita-container facilita-footer__grid">

        {% set facilita_footer_help_menu = settings.footer_menu_secondary ? menus[settings.footer_menu_secondary] : false %}

        <div class="facilita-footer__brand">
            <div class="facilita-footer__brand-note">
                <span class="facilita-footer__brand-note-line" aria-hidden="true"></span>
                <span>Da nossa loja para você</span>
            </div>
            <p class="facilita-footer__about">
                Maquiagens, skincare, pincéis e acessórios escolhidos com carinho para
                facilitar a rotina de mulheres reais, em todo o Brasil.
            </p>
            <div class="facilita-footer__social">
                <a href="https://www.instagram.com/facilitamakeseacessorios/"
                   target="_blank" rel="noopener noreferrer"
                   aria-label="Instagram"
                   class="facilita-footer__social-link facilita-footer__social-link--instagram">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <rect x="3" y="3" width="18" height="18" rx="5" ry="5"/>
                        <circle cx="12" cy="12" r="4"/>
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                    </svg>
                </a>
                <a href="https://wa.me/5589981079259"
                   target="_blank" rel="noopener noreferrer"
                   aria-label="WhatsApp"
                   class="facilita-footer__social-link facilita-footer__social-link--whatsapp">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/>
                        <path d="M9.5 9.2c.4 1.6 1.9 3.6 4.1 4.4l1.1-.8c.3-.2.7-.2 1 .1l1.1.9c.3.2.3.7 0 1-.6.6-1.5 1-2.5.8-2.9-.6-5.7-3.4-6.3-6.3-.2-1 .2-1.9.8-2.5.3-.3.8-.3 1 0l.9 1.1c.2.3.2.7 0 1l-.7.8"/>
                    </svg>
                </a>
            </div>
        </div>

        {# Compact mobile navigation. The desktop columns below stay untouched. #}
        <nav class="facilita-footer__mobile-sections" aria-label="Informações da loja">
            <details class="facilita-footer__mobile-panel" name="facilita-footer-panel">
                <summary class="facilita-footer__mobile-summary">
                    <span>Comprar</span>
                    <span class="facilita-footer__mobile-summary-icon" aria-hidden="true"></span>
                </summary>
                <div class="facilita-footer__mobile-panel-body">
                    <ul class="facilita-footer__links facilita-footer__mobile-links">
                        <li><a href="/maquiagem/">Maquiagem</a></li>
                        <li><a href="/skincare/">Skincare</a></li>
                        <li><a href="/acessorios/">Acessórios</a></li>
                        <li><a href="/esponjas/">Esponjas</a></li>
                        <li><a href="{{ store.products_url }}">Todos os produtos</a></li>
                        <li><a href="/#queridinhos">Destaques</a></li>
                        <li><a href="/como-comprar/">Como comprar</a></li>
                    </ul>
                </div>
            </details>

            <details class="facilita-footer__mobile-panel" name="facilita-footer-panel">
                <summary class="facilita-footer__mobile-summary">
                    <span>Ajuda</span>
                    <span class="facilita-footer__mobile-summary-icon" aria-hidden="true"></span>
                </summary>
                <div class="facilita-footer__mobile-panel-body">
                    {% if settings.footer_menu_secondary_show and facilita_footer_help_menu %}
                        <ul class="facilita-footer__links facilita-footer__mobile-links">
                            {% for item in facilita_footer_help_menu %}
                                <li><a href="{{ item.url }}"{% if item.url | is_external %} target="_blank" rel="noopener noreferrer"{% endif %}>{{ item.name }}</a></li>
                            {% endfor %}
                        </ul>
                    {% else %}
                        <ul class="facilita-footer__links facilita-footer__mobile-links">
                            <li><a href="/account/orders/">Acompanhar pedido</a></li>
                            <li><a href="/como-comprar/">Como comprar</a></li>
                            <li><a href="/perguntas-frequentes/">Perguntas frequentes</a></li>
                            <li><a href="/entregas-e-retirada/">Entregas e retirada</a></li>
                            <li><a href="/trocas-devolucoes-e-reembolsos/">Trocas e devoluções</a></li>
                            <li><a href="/politica-de-privacidade/">Política de privacidade</a></li>
                            <li><a href="/termos-de-uso/">Termos de uso</a></li>
                        </ul>
                    {% endif %}
                </div>
            </details>

            <details class="facilita-footer__mobile-panel" name="facilita-footer-panel">
                <summary class="facilita-footer__mobile-summary facilita-footer__mobile-summary--store">
                    <span>Loja física</span>
                    <span class="facilita-footer__mobile-summary-icon" aria-hidden="true"></span>
                </summary>
                <div class="facilita-footer__mobile-panel-body facilita-footer__mobile-contact">
                    <address class="facilita-footer__address">
                        <p class="facilita-footer__address-line">Rua Ângelo Acelino, 435 · Centro</p>
                        <p>CEP 64770-000</p>
                    </address>
                    <div class="facilita-footer__mobile-hours">
                        <p>Seg a Sex · 8h às 18h</p>
                        <p>Sábado · 8h às 14h</p>
                    </div>
                    <a href="https://wa.me/5589981079259"
                       target="_blank" rel="noopener noreferrer"
                       class="facilita-footer__whatsapp-btn facilita-footer__mobile-whatsapp">
                        Falar no WhatsApp
                    </a>
                    {% if settings.payments %}
                        <div class="facilita-footer__payments facilita-footer__mobile-payments">
                            <p class="facilita-footer__subheading facilita-footer__subheading--faded">Formas de pagamento</p>
                            <div class="facilita-footer__payment-logos">
                                {{ component('payment-shipping-logos', {'type': 'payments'}) }}
                            </div>
                        </div>
                    {% endif %}
                </div>
            </details>
        </nav>

        <div class="facilita-footer__col facilita-footer__col--loja">
            <h3 class="facilita-footer__heading">Loja</h3>
            <ul class="facilita-footer__links">
                <li><a href="/maquiagem/">Maquiagem</a></li>
                <li><a href="/skincare/">Skincare</a></li>
                <li><a href="/acessorios/">Acessórios</a></li>
                <li><a href="/esponjas/">Esponjas</a></li>
                <li><a href="{{ store.products_url }}">Todos os produtos</a></li>
                <li><a href="/#queridinhos">Destaques</a></li>
                <li><a href="/como-comprar/">Como comprar</a></li>
            </ul>
        </div>

        <div class="facilita-footer__col facilita-footer__col--ajuda">
            <h3 class="facilita-footer__heading">Ajuda</h3>
            {% if settings.footer_menu_secondary_show and facilita_footer_help_menu %}
                <ul class="facilita-footer__links">
                    {% for item in facilita_footer_help_menu %}
                        <li><a href="{{ item.url }}"{% if item.url | is_external %} target="_blank" rel="noopener noreferrer"{% endif %}>{{ item.name }}</a></li>
                    {% endfor %}
                </ul>
            {% else %}
                <ul class="facilita-footer__links">
                    <li><a href="/account/orders/">Acompanhar pedido</a></li>
                    <li><a href="/como-comprar/">Como comprar</a></li>
                    <li><a href="/perguntas-frequentes/">Perguntas frequentes</a></li>
                    <li><a href="/entregas-e-retirada/">Entregas e retirada</a></li>
                    <li><a href="/trocas-devolucoes-e-reembolsos/">Trocas e devoluções</a></li>
                    <li><a href="/politica-de-privacidade/">Política de privacidade</a></li>
                    <li><a href="/termos-de-uso/">Termos de uso</a></li>
                </ul>
            {% endif %}
        </div>

        <div class="facilita-footer__col facilita-footer__col--contato">
            <h3 class="facilita-footer__heading">Loja &amp; Atendimento</h3>
            <div class="facilita-footer__contact-grid">
                <address class="facilita-footer__address">
                    <p class="facilita-footer__subheading">Loja física</p>
                    <p class="facilita-footer__address-line">Rua Ângelo Acelino, 435 · Centro</p>
                    <p>São Raimundo Nonato — PI · CEP 64770-000</p>
                </address>
                <div>
                    <p class="facilita-footer__subheading">Horários</p>
                    <p>Seg a Sex · 8h às 18h</p>
                    <p>Sábado · 8h às 14h</p>
                    <a href="https://wa.me/5589981079259"
                       target="_blank" rel="noopener noreferrer"
                       class="facilita-footer__whatsapp-btn">
                        Falar no WhatsApp
                    </a>
                </div>
            </div>
            {% if settings.payments %}
                <div class="facilita-footer__payments">
                    <p class="facilita-footer__subheading facilita-footer__subheading--faded">Formas de pagamento</p>
                    <div class="facilita-footer__payment-logos">
                        {{ component('payment-shipping-logos', {'type': 'payments'}) }}
                    </div>
                </div>
            {% endif %}
        </div>
    </div>

    {{ component('nubesdk-slot', { type: "inside_footer" }) }}

    {# Legal bar #}
    <div class="js-footer-legal facilita-footer__legal">
        <div class="facilita-container facilita-footer__legal-row">
            <span>© {{ "now" | date('Y') }} Facilita Makes &amp; Acessórios. Todos os direitos reservados.</span>
            <span class="facilita-footer__legal-right">
                <span>São Raimundo Nonato · PI</span>
                <span class="facilita-footer__credits">
                    <span class="facilita-footer__dev-signature" role="img" aria-label="João Neto, desenvolvedor.">
                        <span class="facilita-footer__dev-copy" aria-hidden="true">
                            <span class="facilita-footer__dev-name">João Neto</span>
                            <span class="facilita-footer__dev-role">Desenvolvedor</span>
                        </span>
                    </span>
                </span>
            </span>
        </div>
        <div class="facilita-container facilita-footer__claims">
            <span>Castro &amp; Oliveira Variedades LTDA · CNPJ 28.308.522/0001-74 · Praça José Ferreira, 435, Centro, São Raimundo Nonato - PI, CEP 64770-000</span>
        </div>
        <div class="facilita-container facilita-footer__claims">
            {{ component('claim-info', {
                    container_classes: "d-md-inline-block mt-md-0 mt-3",
                    divider_classes: "mx-1 d-none d-md-inline-block",
                    text_classes: {text_consumer_defense: 'd-inline-block mb-2 mb-md-0'},
                    link_classes: {
                        link_consumer_defense: "btn-link font-smallest",
                        link_order_cancellation: "btn-link font-smallest d-md-inline-block d-block mb-2 mb-md-0 w-100 w-md-auto",
                    },
                })
            }}
        </div>
    </div>
</footer>

{{ component('nubesdk-slot', { type: "after_footer" }) }}
