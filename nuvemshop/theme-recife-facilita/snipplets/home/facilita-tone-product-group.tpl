<div class="facilita-tone__cards"
     data-tone-product-group="{{ facilita_group_id }}"
     aria-hidden="true"
     hidden>
    {% set facilita_tone_cards_rendered = 0 %}

    {# 1. Produtos reais disponíveis do catálogo nativo (pele/lábios) com preço, Pix e link direto #}
    {% for facilita_tone_product in facilita_tone_native_products | take(2) %}
        {% set facilita_tone_cards_rendered = facilita_tone_cards_rendered + 1 %}
        {% set facilita_prev_product = product | default(false) %}
        {% set product = facilita_tone_product %}
        {% set facilita_tone_can_show_installments = facilita_tone_product.show_installments
            and facilita_tone_product.display_price
            and facilita_tone_product.get_max_installments.installment > 1
            and settings.product_installments %}
        <article class="facilita-tone__product facilita-tone__product--native js-product-container">
            <a href="{{ facilita_tone_product.url }}" class="facilita-tone__product-media" aria-label="Ver {{ facilita_tone_product.name }}">
                <img src="{{ facilita_tone_product.featured_image | product_image_url('medium') }}"
                     alt="{{ facilita_tone_product.name }}"
                     class="js-product-slide-img"
                     width="800" height="800" decoding="async"
                     loading="lazy">
            </a>

            <div class="facilita-tone__product-copy">
                <h4 class="js-product-name">{{ facilita_tone_product.name }}</h4>
                <div class="facilita-tone__product-foot">
                    <div class="facilita-tone__product-commerce">
                        <span class="js-price-display" data-product-price="{{ facilita_tone_product.price }}">{{ facilita_tone_product.price | money }}</span>
                        {{ component('payment-discount-price', {
                            visibility_condition: settings.payment_discount_price,
                            location: 'product',
                            container_classes: 'facilita-tone__pix',
                            text_classes: {
                                price: 'font-weight-bold',
                            },
                        }) }}
                    </div>
                    <a href="{{ facilita_tone_product.url }}">
                        {{ facilita_tone_product.variations ? 'Ver tons' : 'Ver' }} <span aria-hidden="true">→</span>
                    </a>
                </div>
            </div>
        </article>
        {% if facilita_prev_product %}
            {% set product = facilita_prev_product %}
        {% endif %}
    {% endfor %}

    {# 2. Atalhos editoriais para categorias reais da loja (completam até 4 cards sem inventar match de tom) #}
    {% set facilita_tone_guides_needed = 4 - facilita_tone_cards_rendered %}
    {% for facilita_guide in facilita_tone_category_guides | take(facilita_tone_guides_needed) %}
        <article class="facilita-tone__product facilita-tone__product--guide">
            <a href="{{ facilita_guide.url }}" class="facilita-tone__product-media" aria-label="{{ facilita_guide.cta }} — {{ facilita_guide.name }}">
                <img src="{{ ('images/facilita/real-products/' ~ facilita_guide.image) | static_url }}"
                     alt="{{ facilita_guide.name }}"
                     width="800" height="800" decoding="async"
                     loading="lazy">
                <span class="facilita-tone__product-colors" aria-hidden="true" style="background: {{ facilita_guide.colors }};"></span>
            </a>

            <div class="facilita-tone__product-copy">
                <h4>{{ facilita_guide.name }}</h4>
                <div class="facilita-tone__product-foot">
                    <div class="facilita-tone__product-commerce">
                        <small>Ver tons disponíveis</small>
                    </div>
                    <a href="{{ facilita_guide.url }}">
                        Explorar <span aria-hidden="true">→</span>
                    </a>
                </div>
            </div>
        </article>
    {% endfor %}
</div>
