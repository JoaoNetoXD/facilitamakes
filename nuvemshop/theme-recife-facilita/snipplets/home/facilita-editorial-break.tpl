{# Somente catálogo nativo: preço, imagem, disponibilidade e URL vêm da Nuvemshop.
   Os destaques são configurados em Produtos > Organizar > Destacar.
   A seleção é filtrada antes do limite e complementada apenas com categorias reais existentes na loja. #}
{% set facilita_editorial_candidates = []
    | merge(sections.best_seller.products | default([]))
    | merge(sections.primary.products | default([]))
    | merge(sections.new.products | default([]))
    | merge(sections.sale.products | default([]))
    | merge(sections.promotion.products | default([]))
    | merge(products | default([])) %}
{% set facilita_editorial_products = [] %}
{% set facilita_editorial_ids = [] %}
{% for candidate in facilita_editorial_candidates %}
    {% if candidate.id and candidate.available and candidate.display_price
        and candidate.featured_image.id | default(0) != 0
        and candidate.id not in facilita_editorial_ids %}
        {% set facilita_editorial_products = facilita_editorial_products | merge([candidate]) %}
        {% set facilita_editorial_ids = facilita_editorial_ids | merge([candidate.id]) %}
    {% endif %}
{% endfor %}

{% set facilita_editorial_groups = [] %}
{% set facilita_editorial_category_ids = [] %}
{% set facilita_editorial_urls = [] %}
{% set facilita_editorial_styles = ['wine', 'blush', 'gold', 'cream'] %}
{% for candidate in facilita_editorial_products %}
    {% if candidate.category.id and candidate.category.url
        and candidate.category.id not in facilita_editorial_category_ids
        and facilita_editorial_category_ids | length < 4 %}
        {% set category_products = [] %}
        {% for category_candidate in facilita_editorial_products %}
            {% if category_candidate.category.id == candidate.category.id %}
                {% set category_products = category_products | merge([category_candidate]) %}
            {% endif %}
        {% endfor %}
        {% set facilita_editorial_category_ids = facilita_editorial_category_ids | merge([candidate.category.id]) %}
        {% set facilita_editorial_urls = facilita_editorial_urls | merge([candidate.category.url | lower]) %}
        {% set facilita_editorial_label = (candidate.category.name | lower) == 'maquiagem' ? 'Maquiagens' : candidate.category.name %}
        {% set facilita_editorial_groups = facilita_editorial_groups | merge([{
            'name': facilita_editorial_label,
            'url': candidate.category.url,
            'products': category_products | take(2),
            'static_images': []
        }]) %}
    {% endif %}
{% endfor %}

{% set facilita_fallback_universes = [
    {
        'name': 'Lábios & Gloss',
        'url': '/labios/',
        'products': [],
        'static_images': ['images/facilita/real-products/fran-liphoney.webp', 'images/facilita/real-products/ruby-rose-feels-mood.webp']
    },
    {
        'name': 'Pincéis & Acessórios',
        'url': '/pinceis/',
        'products': [],
        'static_images': ['images/facilita/products/kit-12-pinceis-profissionais.jpg', 'images/facilita/real-products/dailus-blush-segurada.webp']
    },
    {
        'name': 'Bases & Pele',
        'url': '/base/',
        'products': [],
        'static_images': ['images/facilita/real-products/bruna-tavares-bt-skin.webp', 'images/facilita/real-products/mari-maria-cover-up.webp']
    },
    {
        'name': 'Olhos & Máscaras',
        'url': '/olhos/',
        'products': [],
        'static_images': ['images/facilita/real-products/vult-extreme-iconic.webp', 'images/facilita/real-products/vizzela-no-panda.webp']
    }
] %}

{% for fallback_group in facilita_fallback_universes %}
    {% if facilita_editorial_groups | length < 4 and fallback_group.url not in facilita_editorial_urls %}
        {% set facilita_editorial_groups = facilita_editorial_groups | merge([fallback_group]) %}
        {% set facilita_editorial_urls = facilita_editorial_urls | merge([fallback_group.url]) %}
    {% endif %}
{% endfor %}

{% if facilita_editorial_groups %}
<section id="presentes"
         class="facilita-gifts"
         aria-labelledby="facilita-gifts-title"
         data-store="facilita-home-gifts">
    <div class="facilita-container">
        <header class="facilita-gifts__header">
            <div>
                <p class="facilita-label facilita-label--muted">
                    <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                    Universos Facilita
                </p>
                <h2 id="facilita-gifts-title" class="facilita-gifts__title">
                    Por onde <em>começar.</em>
                </h2>
            </div>
        </header>

        <div class="facilita-gifts__track facilita-gifts__track--count-{{ facilita_editorial_groups | length }}" data-groups-count="{{ facilita_editorial_groups | length }}">
            {% for group in facilita_editorial_groups %}
                <a class="facilita-gift facilita-gift--{{ facilita_editorial_styles[loop.index0] }}"
                   href="{{ group.url }}">
                    <span class="facilita-gift__number">0{{ loop.index }}</span>
                    <span class="facilita-gift__media" aria-hidden="true">
                        {% if group.products | length > 0 %}
                            {% for product in group.products %}
                                <img src="{{ product.featured_image | product_image_url('medium') }}"
                                     alt="" loading="lazy" decoding="async" width="400" height="400">
                            {% endfor %}
                        {% else %}
                            {% for static_img in group.static_images %}
                                <img src="{{ static_img | static_url }}"
                                     alt="" loading="lazy" decoding="async" width="400" height="400">
                            {% endfor %}
                        {% endif %}
                    </span>
                    <span class="facilita-gift__copy">
                        <small>Explore a categoria</small>
                        <strong>{{ group.name }}</strong>
                        <span>Ver produtos <b aria-hidden="true">→</b></span>
                    </span>
                </a>
            {% endfor %}
        </div>
    </div>
</section>
{% endif %}
