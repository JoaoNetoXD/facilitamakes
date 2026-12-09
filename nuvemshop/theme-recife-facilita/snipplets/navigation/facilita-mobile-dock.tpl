{# Mobile-first dock: every item points to a real Facilita/Nuvemshop destination. #}
<nav class="facilita-mobile-dock" aria-label="Atalhos principais">
    <a href="/"
       class="facilita-mobile-dock__item{% if template == 'home' %} is-active{% endif %}"
       {% if template == 'home' %}aria-current="page"{% endif %}>
        <span class="facilita-mobile-dock__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4 10 8-6 8 6v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>
            </svg>
        </span>
        <span class="facilita-mobile-dock__label">Início</span>
    </a>

    <a href="{% if not customer %}{{ store.customer_login_url }}{% else %}{{ store.customer_home_url }}{% endif %}"
       class="facilita-mobile-dock__item{% if 'account' in template %} is-active{% endif %}"
       {% if 'account' in template %}aria-current="page"{% endif %}>
        <span class="facilita-mobile-dock__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <circle cx="12" cy="8" r="3.5"/>
                <path stroke-linecap="round" d="M5 20c.6-4 3-6 7-6s6.4 2 7 6"/>
            </svg>
        </span>
        <span class="facilita-mobile-dock__label">Conta</span>
    </a>

    <a href="{{ store.products_url }}"
       class="facilita-mobile-dock__item facilita-mobile-dock__item--main{% if template == 'category' or template == 'search' or template == 'product' %} is-active{% endif %}"
       {% if template == 'category' or template == 'search' or template == 'product' %}aria-current="page"{% endif %}>
        <span class="facilita-mobile-dock__icon facilita-mobile-dock__icon--main" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 9h16l-1-4H5zM5 9v10h14V9M9 19v-5h6v5"/>
                <path stroke-linecap="round" d="M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0"/>
            </svg>
        </span>
        <span class="facilita-mobile-dock__label">Comprar</span>
    </a>

    <button type="button"
            class="facilita-mobile-dock__item facilita-mobile-dock__favorite"
            data-facilita-favorites-open
            aria-label="Abrir meus produtos favoritos">
        <span class="facilita-mobile-dock__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z"/>
            </svg>
            <span class="facilita-mobile-dock__badge d-none" data-facilita-favorites-count>0</span>
        </span>
        <span class="facilita-mobile-dock__label">Favoritos</span>
    </button>

    <a {% if settings.ajax_cart and template != 'cart' %}href="#" data-toggle="#modal-cart" data-modal-url="modal-fullscreen-cart"{% else %}href="{{ store.cart_url }}"{% endif %}
       class="facilita-mobile-dock__item facilita-mobile-dock__cart{% if settings.ajax_cart and template != 'cart' %} js-modal-open js-fullscreen-modal-open{% endif %}{% if template == 'cart' %} is-active{% endif %}"
       aria-label="Sacola{% if cart.items_count %}, {{ cart.items_count }} item{% if cart.items_count != 1 %}s{% endif %}{% endif %}"
       {% if template == 'cart' %}aria-current="page"{% endif %}>
        <span class="facilita-mobile-dock__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <path stroke-linejoin="round" d="M5 8h14l-1.1 11H6.1z"/>
                <path stroke-linecap="round" d="M9 10V6a3 3 0 0 1 6 0v4"/>
            </svg>
            <span class="js-cart-widget-amount facilita-mobile-dock__badge{% if cart.items_count == 0 %} d-none{% endif %}">{{ cart.items_count }}</span>
        </span>
        <span class="facilita-mobile-dock__label">Sacola</span>
    </a>
</nav>
