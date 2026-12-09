{% set facilita_campaigns = [
    {
        'slug': 'marcas',
        'visual': 'categories',
        'eyebrow': 'Facilita Makes & Acessórios',
        'title': 'Beleza, cuidado',
        'emphasis': 'e aquele toque a mais.',
        'description': 'Maquiagens, cosméticos e acessórios para acompanhar a sua rotina.',
        'cta': 'Explorar categorias',
        'url': '#categorias',
        'copy': 'top-left',
        'theme': 'dark',
        'photo': 'images/facilita/campanha-infinita-v1-desktop-1.webp',
        'photo_mobile': 'images/facilita/campanha-infinita-v1-mobile-1.webp',
        'photo_width': 2400,
        'photo_height': 1000,
        'photo_mobile_width': 1000,
        'photo_mobile_height': 1250,
        'photo_alt': 'Mulher aplicando gloss em uma campanha de beleza da Facilita'
    },
    {
        'slug': 'labios',
        'visual': 'services',
        'eyebrow': 'Loja física + online',
        'title': 'Perto de você,',
        'emphasis': 'onde estiver.',
        'description': 'Compre online, receba em todo o Brasil ou retire na Facilita em São Raimundo Nonato.',
        'cta': 'Entrega e retirada',
        'url': '/entregas-e-retirada/',
        'copy': 'top-right',
        'theme': 'light',
        'photo': 'images/facilita/campanha-infinita-v1-desktop-2.webp',
        'photo_mobile': 'images/facilita/campanha-infinita-v1-mobile-2.webp',
        'photo_width': 2400,
        'photo_height': 1000,
        'photo_mobile_width': 1000,
        'photo_mobile_height': 1250,
        'photo_alt': 'Atendente preparando uma compra de beleza da Facilita'
    },
    {
        'slug': 'olhar',
        'visual': 'products',
        'eyebrow': 'Seleção Facilita Makes',
        'title': 'Escolhas para',
        'emphasis': 'a sua rotina.',
        'description': 'Explore nossa seleção de maquiagens e cosméticos.',
        'cta': 'Ver destaques',
        'url': '#queridinhos',
        'copy': 'top-left',
        'theme': 'dark',
        'photo': 'images/facilita/campanha-infinita-v1-desktop-3.webp',
        'photo_mobile': 'images/facilita/campanha-infinita-v1-mobile-3.webp',
        'photo_width': 2400,
        'photo_height': 1000,
        'photo_mobile_width': 1000,
        'photo_mobile_height': 1250,
        'photo_alt': 'Mulher sorrindo enquanto apresenta um batom da Facilita',
        'product_label': 'Destaque',
        'native_products': sections.best_seller.products | default([]),
        'products': [
            { 'brand': 'Vult', 'name': 'Extreme Iconic', 'image': 'vult-extreme-iconic.jpg' },
            { 'brand': 'Vizzela', 'name': 'No Panda', 'image': 'vizzela-no-panda.jpg' },
            { 'brand': 'Ruby Rose', 'name': 'Feels Mood', 'image': 'ruby-rose-feels-mood.jpg' }
        ]
    }
] %}

<section
    class="facilita-hero facilita-hero--story facilita-hero--infinite js-facilita-hero"
    data-facilita-hero
    data-active-slide="1"
    data-autoplay="6200"
    aria-label="Campanhas Facilita"
    aria-roledescription="carrossel"
>
    <div class="facilita-hero__stage">
        <div class="facilita-hero__viewport">
            <div class="facilita-hero__slides" data-facilita-hero-slides aria-live="off">
                {% for facilita_campaign in facilita_campaigns %}
                    <article
                        id="facilita-hero-slide-{{ loop.index }}"
                        class="facilita-hero__slide facilita-hero__slide--{{ facilita_campaign.slug }}{% if loop.first %} is-active{% endif %}"
                        data-facilita-hero-slide
                        aria-label="{{ loop.index }} de {{ facilita_campaigns | length }}"
                        aria-hidden="{% if loop.first %}false{% else %}true{% endif %}"
                        {% if not loop.first %}inert{% endif %}
                    >
                        <div class="facilita-hero__backdrop" aria-hidden="true"></div>
                        <svg class="facilita-hero__watermark" aria-hidden="true" focusable="false"><use xlink:href="#facilita-mark"/></svg>

                        <picture class="facilita-hero__campaign-photo facilita-hero__campaign-photo--{{ facilita_campaign.slug }}">
                            <source
                                media="(max-width: 767px)"
                                srcset="{{ facilita_campaign.photo_mobile | static_url }}"
                                width="{{ facilita_campaign.photo_mobile_width }}"
                                height="{{ facilita_campaign.photo_mobile_height }}"
                            >
                            <img
                                src="{{ facilita_campaign.photo | static_url }}"
                                alt="{{ facilita_campaign.photo_alt }}"
                                width="{{ facilita_campaign.photo_width }}"
                                height="{{ facilita_campaign.photo_height }}"
                                loading="{% if loop.first %}eager{% else %}lazy{% endif %}"
                                fetchpriority="{% if loop.first %}high{% else %}low{% endif %}"
                                decoding="async"
                            >
                        </picture>

                        {% if facilita_campaign.visual == 'categories' %}
                            <nav class="facilita-hero__visual-stage facilita-hero__category-world" aria-label="Categorias da Facilita">
                                <span class="facilita-hero__category-orbit" aria-hidden="true"></span>
                                <span class="facilita-hero__category-center" aria-hidden="true">
                                    <img src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}" alt="" width="74" height="56">
                                </span>
                                <a href="/maquiagem/" class="facilita-hero__category-link facilita-hero__category-link--1">Maquiagem</a>
                                <a href="{{ store.search_url | add_param('q', 'Cosméticos') }}" class="facilita-hero__category-link facilita-hero__category-link--2">Cosméticos</a>
                                <a href="/skincare/" class="facilita-hero__category-link facilita-hero__category-link--3">Skincare</a>
                                <a href="/acessorios/" class="facilita-hero__category-link facilita-hero__category-link--4">Acessórios</a>
                            </nav>
                        {% elseif facilita_campaign.visual == 'services' %}
                            <div class="facilita-hero__visual-stage facilita-hero__service-panel" aria-label="Formas de comprar na Facilita">
                                <div class="facilita-hero__service-item">
                                    <span class="facilita-hero__service-icon" aria-hidden="true">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h11v10H3zM14 10h3l4 4v2h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/></svg>
                                    </span>
                                    <span><strong>Entrega nacional</strong><small>Todo o Brasil</small></span>
                                </div>
                                <div class="facilita-hero__service-item">
                                    <span class="facilita-hero__service-icon" aria-hidden="true">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 9h16l-1-4H5zM5 9v10h14V9M9 19v-5h6v5"/><path stroke-linecap="round" d="M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0"/></svg>
                                    </span>
                                    <span><strong>Retire na loja</strong><small>São Raimundo Nonato</small></span>
                                </div>
                                <div class="facilita-hero__service-item">
                                    <span class="facilita-hero__service-icon" aria-hidden="true">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path stroke-linecap="round" d="M9 10h6M9 14h4"/></svg>
                                    </span>
                                    <span><strong>Atendimento próximo</strong><small>Fale com a Facilita</small></span>
                                </div>
                            </div>
                        {% elseif facilita_campaign.visual == 'products' %}
                            <div class="facilita-hero__product-stage" aria-label="Produtos mais vendidos">
                                {% for facilita_product in facilita_campaign.products %}
                                {% set facilita_native_product = facilita_campaign.native_products | length >= 3 ? (facilita_campaign.native_products[loop.index0] | default(false)) : false %}
                                {% set facilita_product_url = facilita_native_product ? facilita_native_product.url : (store.search_url | add_param('q', facilita_product.brand)) %}
                                {% set facilita_product_name = facilita_native_product ? facilita_native_product.name : facilita_product.name %}
                                {% set facilita_product_label = facilita_native_product ? facilita_campaign.product_label : facilita_product.brand %}
                                {% set facilita_product_image_id = facilita_native_product ? (facilita_native_product.featured_image.id | default(0)) : 0 %}
                                {% set facilita_product_image_fallback %}
                                    {% if facilita_native_product %}
                                        {% include 'snipplets/product/facilita-image-fallback.tpl' with { product: facilita_native_product } %}
                                    {% endif %}
                                {% endset %}
                                {% set facilita_product_image_fallback = facilita_product_image_fallback | trim %}

                                <a href="{{ facilita_product_url }}"
                                   class="facilita-hero__product facilita-hero__product--{{ loop.index }}"
                                   aria-label="Ver {{ facilita_product_name }}">
                                    <span class="facilita-hero__product-image-wrap">
                                        {% if facilita_native_product and facilita_native_product.featured_image and facilita_product_image_id != 0 %}
                                            <img class="facilita-hero__product-image"
                                                 src="{{ facilita_native_product.featured_image | product_image_url('medium') }}"
                                                 srcset="{{ facilita_native_product.featured_image | product_image_url('medium') }} 480w, {{ facilita_native_product.featured_image | product_image_url('large') }} 1024w"
                                                 sizes="(max-width: 767px) 33vw, 300px"
                                                 alt="{{ facilita_product_name }}"
                                                 width="800"
                                                 height="800"
                                                 loading="lazy"
                                                 fetchpriority="low"
                                                 decoding="async">
                                        {% elseif facilita_product_image_fallback %}
                                            <img class="facilita-hero__product-image"
                                                 src="{{ facilita_product_image_fallback }}"
                                                 alt="{{ facilita_product_name }}"
                                                 width="800"
                                                 height="800"
                                                 loading="lazy"
                                                 fetchpriority="low"
                                                 decoding="async">
                                        {% else %}
                                            <img class="facilita-hero__product-image"
                                                 src="{{ ('images/facilita/real-products/' ~ facilita_product.image) | static_url }}"
                                                 alt="{{ facilita_product_name }} da {{ facilita_product.brand }}"
                                                 width="800"
                                                 height="800"
                                                 loading="lazy"
                                                 fetchpriority="low"
                                                 decoding="async">
                                        {% endif %}
                                    </span>
                                    <figcaption>
                                        <strong>{{ facilita_product_label }}</strong>
                                        <span>{{ facilita_product_name }}</span>
                                    </figcaption>
                                </a>
                                {% endfor %}
                            </div>
                        {% endif %}

                        {% if facilita_campaign.slug == 'olhar' %}
                            <div class="facilita-hero__seal" aria-label="Seleção da Facilita Makes">
                                <svg class="facilita-hero__seal-copy" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                                    <defs>
                                        <path id="facilita-hero-seal-path" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/>
                                    </defs>
                                    <text>
                                        <textPath href="#facilita-hero-seal-path" startOffset="1%" textLength="232" lengthAdjust="spacing">SELEÇÃO DE BELEZA · FACILITA MAKES ·</textPath>
                                    </text>
                                </svg>
                                <img
                                    class="facilita-hero__seal-symbol"
                                    src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}"
                                    alt=""
                                    width="42"
                                    height="32"
                                    aria-hidden="true"
                                >
                            </div>
                        {% endif %}

                        <div class="facilita-hero__shade facilita-hero__shade--{{ facilita_campaign.theme }}" aria-hidden="true"></div>

                        <div class="facilita-hero__content facilita-hero__content--{{ facilita_campaign.copy }} facilita-hero__content--{{ facilita_campaign.theme }}">
                            <div class="facilita-hero__content-inner">
                                <p class="facilita-hero__eyebrow">{{ facilita_campaign.eyebrow }}</p>

                                {% if loop.first %}
                                    <h1 class="facilita-hero__title">
                                        <span>{{ facilita_campaign.title }}</span>
                                        <em>{{ facilita_campaign.emphasis }}</em>
                                    </h1>
                                {% else %}
                                    <h2 class="facilita-hero__title">
                                        <span>{{ facilita_campaign.title }}</span>
                                        <em>{{ facilita_campaign.emphasis }}</em>
                                    </h2>
                                {% endif %}

                                <p class="facilita-hero__description">{{ facilita_campaign.description }}</p>
                                <a class="facilita-hero__cta" href="{{ facilita_campaign.url }}">{{ facilita_campaign.cta }}</a>
                            </div>
                        </div>
                    </article>
                {% endfor %}
            </div>

            <div class="facilita-hero__controls" role="group" aria-label="Escolher campanha">
                <div class="facilita-hero__dots">
                    {% for facilita_campaign in facilita_campaigns %}
                        <button
                            class="facilita-hero__dot{% if loop.first %} is-active{% endif %}"
                            type="button"
                            data-facilita-hero-dot
                            aria-label="Mostrar campanha {{ loop.index }} de {{ facilita_campaigns | length }}"
                            aria-controls="facilita-hero-slide-{{ loop.index }}"
                            aria-current="{% if loop.first %}true{% else %}false{% endif %}"
                        ></button>
                    {% endfor %}
                </div>
            </div>

        </div>
    </div>

    {% set facilita_ticker_shipping_label = cart.free_shipping.min_price_free_shipping.min_price ? ('Frete grátis acima de ' ~ cart.free_shipping.min_price_free_shipping.min_price) : 'Entrega para todo o Brasil' %}
    <div class="facilita-ticker" aria-label="Informações da Facilita">
        <div class="facilita-ticker__track">
            {% for ticker_copy in [1, 2] %}
                <div class="facilita-ticker__group"{% if ticker_copy == 2 %} aria-hidden="true"{% endif %}>
                    <span class="facilita-ticker__item">{{ facilita_ticker_shipping_label }}</span>
                    <img class="facilita-ticker__symbol" src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}" alt="" width="22" height="16" aria-hidden="true">
                    <span class="facilita-ticker__item">10% off no Pix</span>
                    <img class="facilita-ticker__symbol" src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}" alt="" width="22" height="16" aria-hidden="true">
                    <span class="facilita-ticker__item">Retire na loja</span>
                    <img class="facilita-ticker__symbol" src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}" alt="" width="22" height="16" aria-hidden="true">
                    <span class="facilita-ticker__item">Parcele no cartão</span>
                    <img class="facilita-ticker__symbol" src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}" alt="" width="22" height="16" aria-hidden="true">
                </div>
            {% endfor %}
        </div>
    </div>
</section>
