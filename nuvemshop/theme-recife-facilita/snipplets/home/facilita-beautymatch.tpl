{# Somente catálogo nativo: produtos iniciais vêm da Home e abas adicionais carregam
   ao vivo direto da URL real da categoria na própria loja (mesma origem, 100% real). #}
{% set facilita_match_candidates = []
    | merge(sections.best_seller.products | default([]))
    | merge(sections.primary.products | default([]))
    | merge(sections.new.products | default([]))
    | merge(sections.sale.products | default([]))
    | merge(sections.promotion.products | default([]))
    | merge(products | default([])) %}
{% set facilita_match_products = [] %}
{% set facilita_match_ids = [] %}
{% for candidate in facilita_match_candidates %}
    {% if candidate.id and candidate.available and candidate.display_price
        and candidate.featured_image.id | default(0) != 0
        and candidate.id not in facilita_match_ids %}
        {% set facilita_match_products = facilita_match_products | merge([candidate]) %}
        {% set facilita_match_ids = facilita_match_ids | merge([candidate.id]) %}
    {% endif %}
{% endfor %}

{% set facilita_grp_pele = [] %}
{% set facilita_grp_labios = [] %}
{% set facilita_grp_olhos = [] %}
{% set facilita_grp_skincare = [] %}

{% for candidate in facilita_match_products %}
    {% set cat_blob = (candidate.category.name | default('')) | lower %}
    {% if candidate.categories is defined and candidate.categories %}
        {% for c in candidate.categories %}
            {% set cat_blob = cat_blob ~ ' ' ~ (c.name | default('') | lower) %}
        {% endfor %}
    {% endif %}
    {% set full_blob = cat_blob ~ ' ' ~ (candidate.name | default('') | lower) %}

    {% if 'skincare' in cat_blob or 'limpeza' in full_blob or 'sabonete' in full_blob or 'hidratante' in full_blob or 'sérum' in full_blob or 'serum' in full_blob or 'protetor solar' in full_blob or 'micelar' in full_blob or 'tônico' in full_blob or 'tonico' in full_blob or 'esfoliante' in full_blob or 'cleansing' in full_blob %}
        {% set facilita_grp_skincare = facilita_grp_skincare | merge([candidate]) %}
    {% elseif 'lábio' in cat_blob or 'labio' in cat_blob or 'gloss' in full_blob or 'batom' in full_blob or 'lip oil' in full_blob or 'lip tint' in full_blob or 'lip balm' in full_blob %}
        {% set facilita_grp_labios = facilita_grp_labios | merge([candidate]) %}
    {% elseif 'olho' in cat_blob or 'máscara' in full_blob or 'mascara' in full_blob or 'cílio' in full_blob or 'cilio' in full_blob or 'delineador' in full_blob or 'sombra' in full_blob or 'paleta' in full_blob or 'sobrancelh' in full_blob %}
        {% set facilita_grp_olhos = facilita_grp_olhos | merge([candidate]) %}
    {% else %}
        {% set facilita_grp_pele = facilita_grp_pele | merge([candidate]) %}
    {% endif %}
{% endfor %}

{% set facilita_match_groups = [
    { 'id': 'pele-bases', 'tab': 'Bases & Pele', 'path': '/base/', 'products': facilita_grp_pele | take(8), 'fetch_live': facilita_grp_pele | length < 6 },
    { 'id': 'corretivos', 'tab': 'Corretivos', 'path': '/corretivos/', 'products': [], 'fetch_live': true },
    { 'id': 'blushes', 'tab': 'Blushes', 'path': '/blushes/', 'products': [], 'fetch_live': true },
    { 'id': 'po-facial', 'tab': 'Pó Facial', 'path': '/po-facial/', 'products': [], 'fetch_live': true },
    { 'id': 'labios-gloss', 'tab': 'Lábios & Gloss', 'path': '/labios/', 'products': facilita_grp_labios | take(8), 'fetch_live': facilita_grp_labios | length < 6 },
    { 'id': 'batons', 'tab': 'Batons', 'path': '/batom/', 'products': [], 'fetch_live': true },
    { 'id': 'olhos-cilios', 'tab': 'Olhos & Cílios', 'path': '/olhos/', 'products': facilita_grp_olhos | take(8), 'fetch_live': facilita_grp_olhos | length < 6 },
    { 'id': 'skincare', 'tab': 'Skincare', 'path': '/skincare/', 'products': facilita_grp_skincare | take(8), 'fetch_live': facilita_grp_skincare | length < 6 },
    { 'id': 'pinceis', 'tab': 'Pincéis', 'path': '/pinceis/', 'products': [], 'fetch_live': true },
    { 'id': 'acessorios', 'tab': 'Acessórios', 'path': '/acessorios/', 'products': [], 'fetch_live': true },
    { 'id': 'protecao-solar', 'tab': 'Proteção Solar', 'path': '/solar/', 'products': [], 'fetch_live': true }
] %}

<section id="subcategorias" class="facilita-match facilita-match--clean"
         aria-labelledby="beauty-match-title"
         data-facilita-match
         data-store="facilita-home-beautymatch">
    <div class="facilita-container facilita-match__container">
        <div class="facilita-match__intro">
            <p class="facilita-label facilita-label--muted facilita-label--centered facilita-match__eyebrow">
                <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                Seleção por categoria
            </p>
            <h2 id="beauty-match-title" class="facilita-match__title">Categorias</h2>
            <p class="facilita-match__subtitle">Encontre o que você procura.</p>
        </div>

        <div class="facilita-match__tabs-shell is-at-start" data-facilita-tabs-shell>
            <button type="button" class="facilita-match__tabs-nav facilita-match__tabs-nav--prev" data-facilita-tabs-prev aria-label="Categorias anteriores" disabled>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div class="facilita-match__tabs" role="tablist" aria-label="Escolha uma categoria de produtos">
                {% for facilita_group in facilita_match_groups %}
                    <button type="button"
                            id="facilita-match-tab-{{ facilita_group.id }}"
                            class="facilita-match__tab{% if loop.first %} is-active{% endif %}"
                            data-facilita-match-tab
                            role="tab"
                            aria-controls="facilita-match-panel-{{ facilita_group.id }}"
                            aria-selected="{{ loop.first ? 'true' : 'false' }}"
                            tabindex="{{ loop.first ? '0' : '-1' }}">
                        <span class="facilita-match__tab-label">{{ facilita_group.tab }}</span>
                    </button>
                {% endfor %}
            </div>
            <button type="button" class="facilita-match__tabs-nav facilita-match__tabs-nav--next" data-facilita-tabs-next aria-label="Mais categorias">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
            </button>
        </div>

        <div class="facilita-match__card">
            {% for facilita_group in facilita_match_groups %}
                <section id="facilita-match-panel-{{ facilita_group.id }}"
                         class="facilita-match__panel-content{% if loop.first %} is-active{% endif %}"
                         data-facilita-match-panel
                         data-facilita-cat-url="{{ facilita_group.path }}"
                         data-facilita-cat-name="{{ facilita_group.tab }}"
                         {% if facilita_group.fetch_live %}data-facilita-fetch-live="true"{% endif %}
                         role="tabpanel"
                         aria-labelledby="facilita-match-tab-{{ facilita_group.id }}"
                         aria-hidden="{{ loop.first ? 'false' : 'true' }}">
                    <div class="facilita-match__products"
                         data-facilita-match-track
                         tabindex="0"
                         aria-label="Produtos de {{ facilita_group.tab }}. Arraste horizontalmente para ver mais.">
                        {% for facilita_item in facilita_group.products %}
                            <div class="facilita-match__product">
                                {% include 'snipplets/facilita-static-card.tpl' with {
                                    card_product: facilita_item,
                                    card_brand: facilita_item.brand,
                                    card_badge: false,
                                    card_index: loop.index < 10 ? ('0' ~ loop.index) : loop.index
                                } %}
                            </div>
                        {% endfor %}
                    </div>

                    <div class="facilita-match__panel-end">
                        <span class="facilita-match__progress" aria-hidden="true"><i data-facilita-match-progress></i></span>
                        <div class="facilita-match__panel-actions">
                            <div class="facilita-match__track-controls" data-facilita-track-controls>
                                <button type="button" class="facilita-match__track-nav" data-facilita-track-prev aria-label="Produtos anteriores de {{ facilita_group.tab }}" disabled>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
                                </button>
                                <button type="button" class="facilita-match__track-nav" data-facilita-track-next aria-label="Mais produtos de {{ facilita_group.tab }}">
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
                                </button>
                            </div>
                            <a href="{{ facilita_group.path }}" class="facilita-match__category-link">
                                Ver todos em {{ facilita_group.tab | lower }} <span aria-hidden="true">→</span>
                            </a>
                        </div>
                    </div>
                </section>
            {% endfor %}
        </div>
    </div>
</section>
