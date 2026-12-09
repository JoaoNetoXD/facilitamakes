{#
  Honest product-page upsell carousel. Complementary products configured in Nuvemshop
  take priority; related products and category items fill up to 10 in-stock suggestions
  for horizontal browsing on mobile and desktop.
#}
{% set facilita_upsell_products = [] %}
{% set facilita_upsell_ids = [product.id] %}

{% if complementary_product_list | length > 0 %}
    {% for facilita_candidate in complementary_product_list %}
        {% if facilita_upsell_products | length < 10 and facilita_candidate.id not in facilita_upsell_ids and (facilita_candidate.stock is null or facilita_candidate.stock > 0) %}
            {% set facilita_upsell_products = facilita_upsell_products | merge([facilita_candidate]) %}
            {% set facilita_upsell_ids = facilita_upsell_ids | merge([facilita_candidate.id]) %}
        {% endif %}
    {% endfor %}
{% endif %}

{% if facilita_upsell_products | length < 10 %}
    {% set facilita_related_ids = product.metafields.related_products.related_products_ids %}
    {% set facilita_related_products = facilita_related_ids | get_products %}
    {% if facilita_related_products | length > 0 %}
        {% for facilita_candidate in facilita_related_products %}
            {% if facilita_upsell_products | length < 10 and facilita_candidate.id not in facilita_upsell_ids and (facilita_candidate.stock is null or facilita_candidate.stock > 0) %}
                {% set facilita_upsell_products = facilita_upsell_products | merge([facilita_candidate]) %}
                {% set facilita_upsell_ids = facilita_upsell_ids | merge([facilita_candidate.id]) %}
            {% endif %}
        {% endfor %}
    {% endif %}
{% endif %}

{% if facilita_upsell_products | length < 10 and category.products | length > 0 %}
    {% for facilita_candidate in category.products %}
        {% if facilita_upsell_products | length < 10 and facilita_candidate.id not in facilita_upsell_ids and (facilita_candidate.stock is null or facilita_candidate.stock > 0) %}
            {% set facilita_upsell_products = facilita_upsell_products | merge([facilita_candidate]) %}
            {% set facilita_upsell_ids = facilita_upsell_ids | merge([facilita_candidate.id]) %}
        {% endif %}
    {% endfor %}
{% endif %}

{% if facilita_upsell_products | length > 0 %}
    <section class="facilita-product-upsell facilita-product-upsell--section" aria-labelledby="facilita-product-upsell-title">
        <div class="container">
            <div class="facilita-product-upsell__top">
                <header class="facilita-product-upsell__header">
                    <p>Compre junto</p>
                    <h2 id="facilita-product-upsell-title">Complete sua rotina</h2>
                    <span>Escolhas que combinam com este produto. Deslize para ver mais.</span>
                </header>

                {% if facilita_upsell_products | length > 2 %}
                    <div class="facilita-product-upsell__controls d-none d-md-flex" aria-label="Navegar pelos produtos do Compre junto">
                        <button type="button" class="facilita-product-upsell__nav" data-facilita-upsell-prev aria-label="Produtos anteriores">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8 10 12.5"/></svg>
                        </button>
                        <button type="button" class="facilita-product-upsell__nav" data-facilita-upsell-next aria-label="Próximos produtos">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>
                        </button>
                    </div>
                {% endif %}
            </div>

            <div class="facilita-product-upsell__carousel" data-facilita-upsell-carousel>
                <div class="facilita-product-upsell__products" data-facilita-upsell-track>
                    {% for facilita_upsell_product in facilita_upsell_products %}
                        {% include 'snipplets/grid/item.tpl' with {
                            product: facilita_upsell_product,
                            slide_item: false,
                            reduced_item: false,
                            facilita_upsell_item: true,
                            image_priority_high: loop.index <= 6
                        } %}
                    {% endfor %}
                </div>
            </div>

            <p class="facilita-product-upsell__note">Adicione os seus favoritos à sacola e monte o seu combo.</p>
        </div>
    </section>
{% endif %}
