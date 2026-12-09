{# Somente catálogo nativo: preço, imagem, disponibilidade e URL vêm da Nuvemshop.
   Os destaques são configurados em Produtos > Organizar > Destacar.
   A seleção é filtrada antes do limite e não cria produtos de campanha. #}
{% set facilita_favorite_candidates = []
    | merge(sections.best_seller.products | default([]))
    | merge(sections.primary.products | default([]))
    | merge(sections.new.products | default([]))
    | merge(sections.sale.products | default([]))
    | merge(sections.promotion.products | default([]))
    | merge(products | default([])) %}
{% set facilita_favorite_products = [] %}
{% set facilita_favorite_ids = [] %}
{% for candidate in facilita_favorite_candidates %}
    {% if candidate.id and candidate.available and candidate.display_price
        and candidate.featured_image.id | default(0) != 0
        and candidate.id not in facilita_favorite_ids %}
        {% set facilita_favorite_products = facilita_favorite_products | merge([candidate]) %}
        {% set facilita_favorite_ids = facilita_favorite_ids | merge([candidate.id]) %}
    {% endif %}
{% endfor %}

<section id="queridinhos"
         class="facilita-queridinhos"
         aria-labelledby="queridinhos-title"
         data-store="facilita-home-queridinhos">
    <div class="facilita-container">
        <div class="facilita-queridinhos__header">
            <div>
                <p class="facilita-label facilita-label--muted">
                    <svg class="facilita-label__mark facilita-gold-strong"><use xlink:href="#facilita-mark"/></svg>
                    Seleção Facilita
                </p>
                <h2 id="queridinhos-title" class="facilita-queridinhos__title">
                    Os mais <em>procurados</em>
                </h2>
            </div>
            <a href="{{ store.products_url }}" class="facilita-btn-ghost facilita-queridinhos__link">
                Explorar produtos
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
            </a>
        </div>

        {% if facilita_favorite_products %}
            <p id="queridinhos-hint" class="facilita-slider-hint">
                <span class="facilita-slider-hint__line" aria-hidden="true"></span>
                Deslize para descobrir mais
                <span aria-hidden="true">&rarr;</span>
            </p>
            <div class="facilita-queridinhos__track" role="list" aria-describedby="queridinhos-hint">
                {% for product in facilita_favorite_products | take(6) %}
                    <div class="facilita-queridinhos__item" role="listitem">
                        {% include 'snipplets/facilita-static-card.tpl' with {
                            card_product: product,
                            card_brand: product.brand,
                            card_badge: false,
                            card_index: '0' ~ loop.index
                        } %}
                    </div>
                {% endfor %}
            </div>
        {% else %}
            <p>Explore o catálogo para consultar os produtos disponíveis.</p>
        {% endif %}

        <a href="{{ store.products_url }}" class="facilita-queridinhos__mobile-btn">Explorar produtos</a>
    </div>
</section>
