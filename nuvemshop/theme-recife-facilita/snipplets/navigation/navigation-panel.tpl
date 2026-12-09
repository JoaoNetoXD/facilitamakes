<div class="facilita-nav-panel__head">
    <div class="facilita-nav-panel__brand">
        <span class="facilita-nav-panel__eyebrow">Menu</span>
        <a href="{{ store.url }}" class="facilita-nav-panel__logo-link" aria-label="{{ store.name }}">
            <img src="{{ 'images/facilita/facilita-logo-light.svg' | static_url }}"
                 alt="Facilita Makes & Acessórios"
                 width="156"
                 height="54"
                 class="facilita-nav-panel__logo">
        </a>
    </div>
    <a class="js-modal-close modal-close facilita-nav-panel__close" href="#" aria-label="Fechar menu">
        <svg class="icon-inline svg-icon-text" aria-hidden="true"><use xlink:href="#times"/></svg>
    </a>
</div>

<div class="nav-primary facilita-nav-panel__primary">
    <nav class="facilita-nav-panel__nav" aria-label="Categorias da Facilita" data-store="navigation" data-component="menu">
        <ol class="facilita-nav-panel__list">
            <li class="facilita-nav-panel__item facilita-nav-panel__item--department facilita-nav-panel__item--priority">
                <details class="facilita-nav-department">
                    <summary class="facilita-nav-row facilita-nav-department__summary">
                        <span class="facilita-nav-row__label">Maquiagens</span>
                        <span class="facilita-nav-row__arrow" aria-hidden="true">+</span>
                    </summary>
                    <div class="facilita-nav-department__links">
                        <a class="facilita-nav-department__link facilita-nav-department__link--all" href="/maquiagem/">
                            <span>Ver tudo</span><span aria-hidden="true">→</span>
                        </a>
                        <a class="facilita-nav-department__link" href="/base/">Bases</a>
                        <a class="facilita-nav-department__link" href="/corretivos/">Corretivos</a>
                        <a class="facilita-nav-department__link" href="/blushes/">Blushes</a>
                        <a class="facilita-nav-department__link" href="/po-facial/">Pó Facial</a>
                        <a class="facilita-nav-department__link" href="/gloss/">Gloss</a>
                        <a class="facilita-nav-department__link" href="/batom/">Batons</a>
                        <a class="facilita-nav-department__link" href="/olhos/">Olhos &amp; Cílios</a>
                        <a class="facilita-nav-department__link" href="/paletas/">Paletas</a>
                    </div>
                </details>
            </li>

            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="/skincare/">
                    <span class="facilita-nav-row__label">Skincare</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="/pinceis/">
                    <span class="facilita-nav-row__label">Pincéis</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="/acessorios/">
                    <span class="facilita-nav-row__label">Acessórios</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="/solar/">
                    <span class="facilita-nav-row__label">Proteção Solar</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="/#queridinhos">
                    <span class="facilita-nav-row__label">Mais procurados</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
            <li class="facilita-nav-panel__item">
                <a class="facilita-nav-row" href="{{ store.products_url }}">
                    <span class="facilita-nav-row__label">Todos os produtos</span>
                    <span class="facilita-nav-row__arrow" aria-hidden="true">→</span>
                </a>
            </li>
        </ol>
    </nav>
</div>

<div class="nav-secondary facilita-nav-panel__account" data-store="account-links">
    <div class="facilita-nav-panel__account-content">
        <div class="facilita-nav-panel__account-head">
            <span class="facilita-nav-panel__account-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="8" r="4"/>
                    <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>
                </svg>
            </span>
            <span class="facilita-nav-panel__account-label">
                {% if customer %}
                    {% set customer_short_name = customer.name|split(' ')|slice(0, 1)|join %}
                    Olá, {{ customer_short_name }}!
                {% else %}
                    Minha conta
                {% endif %}
            </span>
        </div>

        <div class="facilita-nav-panel__account-actions">
            {% if not customer %}
                <a href="{{ store.customer_login_url }}" class="facilita-nav-panel__account-btn facilita-nav-panel__account-btn--primary">
                    Entrar na minha conta
                </a>
                {% if 'mandatory' not in store.customer_accounts %}
                    <a href="{{ store.customer_register_url }}" class="facilita-nav-panel__account-btn facilita-nav-panel__account-btn--secondary">
                        Criar uma conta
                    </a>
                {% endif %}
            {% else %}
                <a href="{{ store.customer_home_url }}" class="facilita-nav-panel__account-btn facilita-nav-panel__account-btn--primary">
                    Meus pedidos e dados
                </a>
                <a href="{{ store.customer_logout_url }}" class="facilita-nav-panel__account-btn facilita-nav-panel__account-btn--secondary">
                    Sair da conta
                </a>
            {% endif %}
        </div>

        <a href="https://wa.me/5589981079259?text=Oi!%20Vim%20pelo%20site%20da%20Facilita%20e%20preciso%20de%20ajuda."
           target="_blank"
           rel="noopener noreferrer"
           class="facilita-nav-panel__help-link facilita-nav-panel__whatsapp-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/>
                <path d="M9.5 9.2c.4 1.6 1.9 3.6 4.1 4.4l1.1-.8c.3-.2.7-.2 1 .1l1.1.9c.3.2.3.7 0 1-.6.6-1.5 1-2.5.8-2.9-.6-5.7-3.4-6.3-6.3-.2-1 .2-1.9.8-2.5.3-.3.8-.3 1 0l.9 1.1c.2.3.2.7 0 1l-.7.8"/>
            </svg>
            <span>Atendimento no WhatsApp</span>
        </a>
    </div>
</div>
