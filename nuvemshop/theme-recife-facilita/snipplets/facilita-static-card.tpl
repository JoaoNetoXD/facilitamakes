{# Facilita product card. It accepts either a native Nuvemshop `card_product`
   or the static campaign fields used while the catalog is being imported. #}
{% set facilita_card_product = card_product | default(false) %}
{% set facilita_card_query = card_sku ? card_sku : (card_name ? card_name : (facilita_card_product ? facilita_card_product.sku : '')) %}
{% set facilita_card_url = facilita_card_product ? facilita_card_product.url : (card_category_url ? card_category_url : '#categorias') %}

{# Resolve a static campaign card to a native product whenever it is exposed by a home section. #}
{% if not facilita_card_product %}
    {% set facilita_catalog_products = []
        | merge(sections.primary.products | default([]))
        | merge(sections.new.products | default([]))
        | merge(sections.sale.products | default([]))
        | merge(sections.promotion.products | default([]))
        | merge(sections.best_seller.products | default([])) %}
    {% for facilita_candidate in facilita_catalog_products %}
        {% if (card_sku and facilita_candidate.sku | lower == card_sku | lower) or (card_name and facilita_candidate.name | lower == card_name | lower) %}
            {% set facilita_card_product = facilita_candidate %}
            {% set facilita_card_url = facilita_candidate.url %}
        {% endif %}
    {% endfor %}
{% else %}
    {% set facilita_card_url = facilita_card_product.url %}
{% endif %}

{% set facilita_card_name = facilita_card_product ? facilita_card_product.name : card_name %}
{% if facilita_card_product %}
    {% set facilita_card_price = facilita_card_product.display_price ? (facilita_card_product.price | money) : 'Consulte o preço' %}
    {% set facilita_card_old_price = facilita_card_product.display_price and facilita_card_product.compare_at_price and facilita_card_product.price < facilita_card_product.compare_at_price ? (facilita_card_product.compare_at_price | money) : false %}
    {% set facilita_card_installment = facilita_card_product.display_price ? ((facilita_card_product.price / 3) | money) : false %}
    {% if facilita_card_old_price %}
        {% set facilita_card_pct = (((facilita_card_product.compare_at_price - facilita_card_product.price) * 100 / facilita_card_product.compare_at_price) | round) %}
    {% else %}
        {% set facilita_card_pct = false %}
    {% endif %}
{% else %}
    {% set facilita_card_price = false %}
    {% set facilita_card_old_price = false %}
    {% set facilita_card_installment = false %}
    {% set facilita_card_pct = false %}
{% endif %}

{% set facilita_card_can_show_installments = facilita_card_product
    and facilita_card_product.show_installments
    and facilita_card_product.display_price
    and facilita_card_product.get_max_installments.installment > 1
    and settings.product_installments %}

{% set facilita_card_fallback %}
    {% if facilita_card_product %}
        {% include 'snipplets/product/facilita-image-fallback.tpl' with { product: facilita_card_product } %}
    {% endif %}
{% endset %}
{% set facilita_card_fallback = facilita_card_fallback | trim %}
{% set facilita_card_image_id = 0 %}
{% if facilita_card_product %}
    {% set facilita_card_image_id = facilita_card_product.featured_image.id | default(0) %}
{% endif %}
{% set facilita_card_image_url = '' %}
{% if facilita_card_product and facilita_card_product.featured_image and facilita_card_image_id != 0 %}
    {% set facilita_card_image_url = facilita_card_product.featured_image | product_image_url('large') %}
{% elseif facilita_card_fallback %}
    {% set facilita_card_image_url = facilita_card_fallback %}
{% elseif card_image_path %}
    {% set facilita_card_image_url = card_image_path | static_url %}
{% elseif card_image %}
    {% set facilita_card_image_url = ('images/facilita/products/' ~ card_image) | static_url %}
{% endif %}

<div class="facilita-card{% if facilita_card_product %} js-product-container{% endif %}"{% if facilita_card_product %} data-product-id="{{ facilita_card_product.id }}" data-store="product-item-{{ facilita_card_product.id }}"{% endif %}>
    <div class="facilita-card__media"{% if facilita_card_product %} data-store="product-item-image-{{ facilita_card_product.id }}"{% endif %}>
        <a href="{{ facilita_card_url }}" class="facilita-card__media-link" aria-label="{{ facilita_card_name }}">
            <span class="facilita-card__frame">
                {% if facilita_card_product and facilita_card_product.featured_image and facilita_card_image_id != 0 %}
                    <img class="facilita-card__image js-product-slide-img"
                         src="{{ facilita_card_product.featured_image | product_image_url('medium') }}"
                         srcset="{{ facilita_card_product.featured_image | product_image_url('medium') }} 480w, {{ facilita_card_product.featured_image | product_image_url('large') }} 1024w"
                         sizes="(max-width: 639px) 46vw, (max-width: 1023px) 38vw, 286px"
                         alt="{{ facilita_card_name }}"
                         width="800"
                         height="800"
                         decoding="async"
                         loading="lazy">
                {% elseif facilita_card_fallback %}
                    <img class="facilita-card__image{% if facilita_card_product %} js-product-slide-img{% endif %}"
                         src="{{ facilita_card_fallback }}"
                         {% if facilita_card_product %}srcset="{{ facilita_card_fallback }}"{% endif %}
                         alt="{{ facilita_card_name }}"
                         width="800"
                         height="800"
                         decoding="async"
                         loading="lazy">
                {% elseif card_image_path %}
                    <img class="facilita-card__image facilita-card__image--curated"
                         src="{{ card_image_path | static_url }}"
                         alt="{{ facilita_card_name }}"
                         width="800"
                         height="800"
                         decoding="async"
                         loading="lazy">
                {% elseif card_image %}
                    <img class="facilita-card__image"
                         src="{{ ('images/facilita/products/' ~ card_image) | static_url }}"
                         alt="{{ facilita_card_name }}"
                         width="800"
                         height="800"
                         decoding="async"
                         loading="lazy">
                {% else %}
                    <img class="facilita-card__image"
                         src="{{ 'images/empty-placeholder.png' | static_url }}"
                         alt="{{ facilita_card_name }}"
                         width="800"
                         height="800"
                         decoding="async"
                         loading="lazy">
                {% endif %}
            </span>
        </a>

        <div class="facilita-card__badges">
            {% if facilita_card_product and card_badge %}
                <span class="facilita-card__badge facilita-card__badge--ink">{{ card_badge }}</span>
            {% elseif not facilita_card_product and card_badge %}
                <span class="facilita-card__badge facilita-card__badge--ink">{{ card_badge }}</span>
            {% endif %}
            {% if facilita_card_pct %}
                <span class="facilita-card__badge facilita-card__badge--red">−{{ facilita_card_pct }}%</span>
            {% endif %}
        </div>

        {% if card_index %}
            <span class="facilita-card__number" aria-hidden="true">{{ card_index }}</span>
        {% endif %}

        <button type="button"
                class="facilita-card__wish facilita-favorite-button"
                data-facilita-favorite
                data-favorite-id="{{ facilita_card_product ? facilita_card_product.id : facilita_card_url | escape }}"
                data-favorite-url="{{ facilita_card_url | escape }}"
                data-favorite-name="{{ facilita_card_name | escape }}"
                data-favorite-image="{{ facilita_card_image_url | escape }}"
                data-favorite-price="{{ facilita_card_price | default('') | escape }}"
                data-favorite-brand="{{ card_brand | default('') | escape }}"
                aria-label="Salvar {{ facilita_card_name | escape }} nos favoritos"
                aria-pressed="false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z"/>
            </svg>
        </button>

        {% if facilita_card_product and not facilita_card_product.available %}
            <span class="facilita-card__cta-hover" aria-disabled="true">Esgotado</span>
        {% elseif facilita_card_product and (facilita_card_product.variations or facilita_card_product.isSubscribable()) %}
            <a href="{{ facilita_card_url }}" class="facilita-card__cta-hover">Escolher opções</a>
        {% elseif facilita_card_product and facilita_card_product.available and facilita_card_product.display_price %}
            <a href="{{ facilita_card_url }}" class="facilita-card__cta-hover">Ver produto</a>
        {% else %}
            <a href="{{ facilita_card_url }}" class="facilita-card__cta-hover">Ver opções</a>
        {% endif %}
    </div>

    <div class="facilita-card__info">
        {% if not facilita_card_product and card_brand %}
            <p class="facilita-card__brand">{{ card_brand }}</p>
        {% endif %}
        <a href="{{ facilita_card_url }}" class="facilita-card__name-link">
            <h3 class="facilita-card__name{% if facilita_card_product %} js-product-name{% endif %}">{{ facilita_card_name }}</h3>
        </a>

        {% if facilita_card_product %}
            {% set facilita_prev_product = product | default(false) %}
            {% set product = facilita_card_product %}
            <div class="facilita-card__prices">
                {% if facilita_card_old_price %}
                    <span class="facilita-card__old-price">{{ facilita_card_old_price }}</span>
                {% endif %}
                <span class="facilita-card__price{% if facilita_card_product.display_price %} js-price-display{% endif %}"{% if facilita_card_product.display_price %} data-product-price="{{ facilita_card_product.price }}"{% endif %}>{{ facilita_card_price }}</span>
            </div>
            {% if facilita_card_product.display_price %}
                {{ component('payment-discount-price', {
                    visibility_condition: settings.payment_discount_price,
                    location: 'product',
                    container_classes: 'facilita-card__pix mt-1 font-weight-bold font-smallest',
                    text_classes: {
                        price: 'font-small',
                    },
                }) }}
            {% endif %}
            {% if facilita_card_can_show_installments %}
                <div class="facilita-card__installments-native">
                    {{ component('installments', {'location': 'product_item', 'short_wording': true}) }}
                </div>
            {% elseif facilita_card_product.display_price %}
                <p class="facilita-card__payment-note">Condições de pagamento no produto</p>
            {% endif %}
            {% if facilita_prev_product %}
                {% set product = facilita_prev_product %}
            {% endif %}
        {% else %}
            <p class="facilita-card__payment-note">Confira as opções disponíveis</p>
        {% endif %}

        <div class="facilita-card__buy">
            {% if facilita_card_product and not facilita_card_product.available %}
                <span class="facilita-card__buy-btn" aria-disabled="true">Esgotado</span>
            {% elseif facilita_card_product and (facilita_card_product.variations or facilita_card_product.isSubscribable()) %}
                <a href="{{ facilita_card_url }}" class="facilita-card__buy-btn">Escolher opções</a>
            {% elseif facilita_card_product and facilita_card_product.available and facilita_card_product.display_price %}
                <form class="js-product-form" method="post" action="{{ store.cart_url }}">
                    <input type="hidden" name="add_to_cart" value="{{ facilita_card_product.id }}">
                    <input type="hidden" class="js-quantity-input" name="quantity" value="1">
                    <input type="submit"
                           class="js-addtocart js-prod-submit-form facilita-card__buy-btn"
                           value="Comprar"
                           data-component="product-list-item.add-to-cart"
                           data-component-value="{{ facilita_card_product.id }}">
                    <span class="js-addtocart js-addtocart-placeholder facilita-card__buy-btn facilita-card__buy-placeholder" style="display: none;">
                        <span class="js-addtocart-text">Comprar</span>
                        <span class="js-addtocart-adding">Adicionando...</span>
                        <span class="js-addtocart-success">Adicionado</span>
                    </span>
                </form>
            {% else %}
                <a href="{{ facilita_card_url }}" class="facilita-card__buy-btn">Ver opções</a>
            {% endif %}
        </div>
    </div>
</div>
