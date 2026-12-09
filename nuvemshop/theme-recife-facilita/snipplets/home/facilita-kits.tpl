{# "Um kit para cada versão de você." — five independent slots with native commerce data or search fallback. #}
{% set facilita_all_products = []
    | merge(sections.primary.products | default([]))
    | merge(sections.new.products | default([]))
    | merge(sections.sale.products | default([]))
    | merge(sections.promotion.products | default([]))
    | merge(sections.best_seller.products | default([])) %}

{% set facilita_kits = [
    {
        'sku': 'FAC-017',
        'name': 'Base BT Skin',
        'image': 'bruna-tavares-bt-skin.png',
        'query': 'Bruna Tavares',
        'badge': 'Bruna Tavares',
        'short': 'Uma referência real para começar a curadoria da pele.',
        'featured': true
    },
    {
        'sku': 'FAC-019',
        'name': 'Base Fluida Feels Mood',
        'image': 'ruby-rose-feels-mood.jpg',
        'query': 'Ruby Rose',
        'badge': 'Ruby Rose',
        'short': '',
        'featured': false
    },
    {
        'sku': 'FAC-018',
        'name': 'Gloss LipHoney',
        'image': 'fran-liphoney.png',
        'query': 'Fran',
        'badge': 'Fran',
        'short': '',
        'featured': false
    },
    {
        'sku': 'FAC-016',
        'name': 'Blush Dá Uma Segurada',
        'image': 'dailus-blush-segurada.png',
        'query': 'Dailus',
        'badge': 'Dailus',
        'short': '',
        'featured': false
    },
    {
        'sku': 'FAC-020',
        'name': 'Máscara No Panda',
        'image': 'vizzela-no-panda.jpg',
        'query': 'Vizzela',
        'badge': 'Vizzela',
        'short': '',
        'featured': false
    }
] %}

<section id="lancamentos"
         class="facilita-kits"
         data-store="facilita-home-kits">
    <div class="facilita-kits__ring" aria-hidden="true"></div>

    <div class="facilita-container facilita-kits__container">
        <header class="facilita-kits__intro">
            <p class="facilita-kits__eyebrow">
                <span class="facilita-label__line" aria-hidden="true"></span>
                <svg class="facilita-label__mark facilita-gold-strong"><use xlink:href="#facilita-mark"/></svg>
                Combinações que valem mais
            </p>
            <h2 class="facilita-kits__title">
                Uma marca para cada versão de <em>você.</em>
            </h2>
            <p class="facilita-kits__subtitle">
                Produtos reais, embalagens reconhecíveis e uma curadoria que facilita a sua escolha.
            </p>

            <div class="facilita-kits__stats">
                <span>Para cada momento</span>
                <span>Escolha mais simples</span>
                <span>Marcas que você conhece</span>
            </div>
        </header>

        <p id="facilita-kits-hint" class="facilita-slider-hint">
            <span class="facilita-slider-hint__line" aria-hidden="true"></span>
            Deslize para comparar
            <span aria-hidden="true">&rarr;</span>
        </p>

        <div class="facilita-kits__grid" aria-describedby="facilita-kits-hint">
            {# Each campaign slot resolves independently; a partial native catalog keeps the whole story visible. #}
            {% for facilita_kit in facilita_kits %}
                {% set facilita_kit_product = false %}
                {% for facilita_candidate in facilita_all_products %}
                    {% if (facilita_candidate.sku | lower == facilita_kit.sku | lower) or (facilita_candidate.name | lower == facilita_kit.name | lower) %}
                        {% set facilita_kit_product = facilita_candidate %}
                    {% endif %}
                {% endfor %}

                {% set facilita_kit_url = facilita_kit_product ? facilita_kit_product.url : (store.search_url | add_param('q', facilita_kit.query)) %}
                {% set facilita_kit_name = facilita_kit_product ? facilita_kit_product.name : facilita_kit.name %}
                {% set facilita_kit_image_id = facilita_kit_product ? (facilita_kit_product.featured_image.id | default(0)) : 0 %}
                {% set facilita_kit_fallback %}
                    {% if facilita_kit_product %}
                        {% include 'snipplets/product/facilita-image-fallback.tpl' with { product: facilita_kit_product } %}
                    {% endif %}
                {% endset %}
                {% set facilita_kit_fallback = facilita_kit_fallback | trim %}

                {% if facilita_kit_product %}
                    {% set facilita_kit_price = facilita_kit_product.display_price ? (facilita_kit_product.price | money) : 'Consulte o preço' %}
                    {% set facilita_kit_old_price = facilita_kit_product.display_price and facilita_kit_product.compare_at_price and facilita_kit_product.price < facilita_kit_product.compare_at_price ? (facilita_kit_product.compare_at_price | money) : false %}
                    {% if facilita_kit_old_price %}
                        {% set facilita_kit_pct = (((facilita_kit_product.compare_at_price - facilita_kit_product.price) * 100 / facilita_kit_product.compare_at_price) | round) %}
                    {% else %}
                        {% set facilita_kit_pct = false %}
                    {% endif %}
                {% else %}
                    {% set facilita_kit_price = false %}
                    {% set facilita_kit_old_price = false %}
                    {% set facilita_kit_pct = false %}
                {% endif %}

                <article class="facilita-kit{% if facilita_kit.featured %} facilita-kit--featured{% endif %}{% if facilita_kit_product %} js-product-container{% endif %}"{% if facilita_kit_product %} data-product-id="{{ facilita_kit_product.id }}" data-store="product-item-{{ facilita_kit_product.id }}"{% endif %}>
                    <a href="{{ facilita_kit_url }}" class="facilita-kit__link" aria-label="Conhecer {{ facilita_kit_name }}">
                        <span class="facilita-kit__media">
                            {% if facilita_kit_product and facilita_kit_product.featured_image and facilita_kit_image_id != 0 %}
                                <img class="js-product-slide-img" src="{{ facilita_kit_product.featured_image | product_image_url('large') }}"
                                     srcset="{{ facilita_kit_product.featured_image | product_image_url('large') }}"
                                     alt="{{ facilita_kit_name }}"
                                     loading="lazy">
                            {% elseif facilita_kit_fallback %}
                                <img class="{% if facilita_kit_product %}js-product-slide-img{% endif %}" src="{{ facilita_kit_fallback }}"
                                     {% if facilita_kit_product %}srcset="{{ facilita_kit_fallback }}"{% endif %}
                                     alt="{{ facilita_kit_name }}"
                                     loading="lazy">
                            {% else %}
                                <img src="{{ ('images/facilita/real-products/' ~ facilita_kit.image) | static_url }}"
                                     alt="{{ facilita_kit_name }}"
                                     loading="lazy">
                            {% endif %}
                        </span>
                        <span class="facilita-kit__shade" aria-hidden="true"></span>

                        {% if facilita_kit_pct %}
                            <span class="facilita-kit__discount">−{{ facilita_kit_pct }}%</span>
                        {% endif %}

                        <span class="facilita-kit__copy">
                            <span class="facilita-kit__badge">{{ facilita_kit.badge }}</span>
                            <span class="facilita-kit__name{% if facilita_kit_product %} js-product-name{% endif %}">{{ facilita_kit_name }}</span>
                            {% if facilita_kit.featured and facilita_kit.short %}
                                <span class="facilita-kit__short">{{ facilita_kit.short }}</span>
                            {% endif %}
                            {% if facilita_kit_product %}
                                <span class="facilita-kit__prices">
                                    {% if facilita_kit_old_price %}
                                        <span class="facilita-kit__old-price">{{ facilita_kit_old_price }}</span>
                                    {% endif %}
                                    <span class="facilita-kit__price{% if facilita_kit_product.display_price %} js-price-display{% endif %}"{% if facilita_kit_product.display_price %} data-product-price="{{ facilita_kit_product.price }}"{% endif %}>{{ facilita_kit_price }}</span>
                                </span>
                            {% else %}
                                <span class="facilita-kit__coming-soon">Curadoria real da marca</span>
                            {% endif %}
                        </span>
                    </a>

                    {% if facilita_kit_product and not facilita_kit_product.available %}
                        <span class="facilita-kit__add"
                              aria-disabled="true"
                              style="width: auto; padding: 0 12px; font-size: 8px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap;">
                            Esgotado
                        </span>
                    {% elseif facilita_kit_product and (facilita_kit_product.variations or facilita_kit_product.isSubscribable()) %}
                        <a href="{{ facilita_kit_url }}"
                           class="facilita-kit__add"
                           aria-label="Escolher opções de {{ facilita_kit_name }}"
                           title="Escolher opções"
                           style="width: auto; padding: 0 12px; font-size: 8px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap;">
                            Escolher opções
                        </a>
                    {% elseif facilita_kit_product and facilita_kit_product.available and facilita_kit_product.display_price %}
                        <form class="js-product-form" method="post" action="{{ store.cart_url }}">
                            <input type="hidden" name="add_to_cart" value="{{ facilita_kit_product.id }}">
                            <input type="hidden" class="js-quantity-input" name="quantity" value="1">
                            <input type="submit"
                                   class="js-addtocart js-prod-submit-form facilita-kit__add"
                                   value="+"
                                   aria-label="Adicionar {{ facilita_kit_name }} à sacola"
                                   title="Adicionar à sacola"
                                   data-component="product-list-item.add-to-cart"
                                   data-component-value="{{ facilita_kit_product.id }}">
                            <span class="js-addtocart js-addtocart-placeholder facilita-kit__add facilita-kit__add-placeholder" style="display: none;">
                                <span class="js-addtocart-text">+</span>
                                <span class="js-addtocart-adding">…</span>
                                <span class="js-addtocart-success">✓</span>
                            </span>
                        </form>
                    {% else %}
                        <a href="{{ facilita_kit_url }}" class="facilita-kit__add" aria-label="Ver kits" title="Ver kits">→</a>
                    {% endif %}
                </article>
            {% endfor %}
        </div>

        <div class="facilita-kits__foot">
            <p>Ideias coordenadas para escolher com menos dúvida. Toque em cada combinação para conhecer os kits disponíveis.</p>
            <a href="/kits/" class="facilita-btn-outline">Ver todos os kits</a>
        </div>
    </div>
</section>
