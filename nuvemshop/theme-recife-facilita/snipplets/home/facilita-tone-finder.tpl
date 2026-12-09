{# Consultoria de tom Facilita — experiência editorial ligada ao catálogo real da Nuvemshop. #}
{% set facilita_tone_raw_catalog = []
    | merge(sections.primary.products | default([]))
    | merge(sections.new.products | default([]))
    | merge(sections.sale.products | default([]))
    | merge(sections.promotion.products | default([]))
    | merge(sections.best_seller.products | default([]))
    | merge(products | default([])) %}

{# Filtramos apenas produtos disponíveis, com preço e foto nativa, ligados a pele/face/lábios (nunca máscara de cílios). #}
{% set facilita_tone_native_products = [] %}
{% set facilita_tone_seen_ids = [] %}
{% for candidate in facilita_tone_raw_catalog %}
    {% set candidate_name_lc = candidate.name | default('') | lower %}
    {% set candidate_cat_lc = candidate.category.name | default('') | lower %}
    {% set is_tone_relevant = ('base' in candidate_name_lc or 'corretivo' in candidate_name_lc or 'blush' in candidate_name_lc or 'pó' in candidate_name_lc or 'po compacto' in candidate_name_lc or 'bb cream' in candidate_name_lc or 'tint' in candidate_name_lc or 'gloss' in candidate_name_lc or 'batom' in candidate_name_lc or 'base' in candidate_cat_lc or 'pele' in candidate_cat_lc or 'corretiv' in candidate_cat_lc or 'lábios' in candidate_cat_lc or 'labios' in candidate_cat_lc or 'gloss' in candidate_cat_lc or 'batom' in candidate_cat_lc) and not ('máscara' in candidate_name_lc or 'mascara' in candidate_name_lc or 'cílios' in candidate_name_lc or 'cilios' in candidate_name_lc) %}
    {% if candidate.id and candidate.available and candidate.display_price
        and candidate.featured_image.id | default(0) != 0
        and candidate.id not in facilita_tone_seen_ids
        and is_tone_relevant
        and facilita_tone_native_products | length < 4 %}
        {% set facilita_tone_native_products = facilita_tone_native_products | merge([candidate]) %}
        {% set facilita_tone_seen_ids = facilita_tone_seen_ids | merge([candidate.id]) %}
    {% endif %}
{% endfor %}

{% set facilita_tone_depths = [
    { 'id': 'muito-clara', 'label': 'Muito clara', 'short': 'Muito clara', 'color': '#EBCBB8', 'stain': '#D6A98F' },
    { 'id': 'clara', 'label': 'Clara', 'short': 'Clara', 'color': '#D9A47C', 'stain': '#BF805B' },
    { 'id': 'media', 'label': 'Média', 'short': 'Média', 'color': '#B97850', 'stain': '#965738' },
    { 'id': 'morena', 'label': 'Morena', 'short': 'Morena', 'color': '#824D31', 'stain': '#65351F' },
    { 'id': 'profunda', 'label': 'Profunda', 'short': 'Profunda', 'color': '#4B291F', 'stain': '#321A15' }
] %}

{% set facilita_tone_undertones = [
    {
        'id': 'frio',
        'label': 'Rosado',
        'technical': 'Subtom frio',
        'description': 'A pele costuma harmonizar com bases de fundo rosado/frio e acabamentos em rosé, malva e vinho.',
        'color': '#C8898E'
    },
    {
        'id': 'neutro',
        'label': 'Neutro',
        'technical': 'Subtom neutro',
        'description': 'Sua pele transita bem entre beges equilibrados, rosados suaves e dourados discretos.',
        'color': '#C3A087'
    },
    {
        'id': 'quente',
        'label': 'Dourado',
        'technical': 'Subtom quente',
        'description': 'A pele costuma ganhar vida com bases de fundo amarelado/dourado e tons pêssego, mel e terracota.',
        'color': '#C28A4B'
    }
] %}

{# Atalhos editoriais para categorias reais da loja — usados para completar até 4 cards sem inventar match de tom. #}
{% set facilita_tone_category_guides = [
    {
        'eyebrow': 'Categoria · Pele',
        'name': 'Bases com variedade de tons',
        'url': '/base/',
        'image': 'bruna-tavares-bt-skin.webp',
        'cta': 'Explorar bases',
        'badge': 'Ponto de partida',
        'colors': 'linear-gradient(90deg, #EAD9CD, #B08D64, #65351F)'
    },
    {
        'eyebrow': 'Categoria · Correção',
        'name': 'Corretivos para iluminar e uniformizar',
        'url': '/corretivos/',
        'image': 'mari-maria-cover-up.webp',
        'cta': 'Ver corretivos',
        'badge': 'Etapa da pele',
        'colors': 'linear-gradient(90deg, #F5E6D3, #C9A987, #824D31)'
    },
    {
        'eyebrow': 'Categoria · Cor',
        'name': 'Blushes, pós e acabamento facial',
        'url': '/pele/',
        'image': 'dailus-blush-segurada.webp',
        'cta': 'Explorar pele',
        'badge': 'Harmonia de cor',
        'colors': 'linear-gradient(90deg, #E8B4B8, #C97A81, #9E4B57)'
    },
    {
        'eyebrow': 'Categoria · Lábios',
        'name': 'Gloss e acabamento labial',
        'url': '/gloss/',
        'image': 'fran-liphoney.webp',
        'cta': 'Explorar gloss',
        'badge': 'Finalização',
        'colors': 'linear-gradient(90deg, #E8B4B8, #B86B52, #7D0925)'
    }
] %}

<section id="seu-tom"
         class="facilita-tone"
         aria-labelledby="facilita-tone-title"
         data-facilita-tone
         data-store="facilita-home-tone-finder">
    <div class="facilita-tone__main">
        <div class="facilita-container facilita-tone__layout">
            <header class="facilita-tone__intro">
                <p class="facilita-label facilita-label--muted facilita-label--centered facilita-tone__eyebrow">
                    <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                    Atendimento consultivo
                </p>
                <h2 id="facilita-tone-title" class="facilita-tone__title">
                    <span>Consultoria</span>
                    <em>Facilita.</em>
                </h2>
                <p class="facilita-tone__subtitle">Descubra o seu perfil de tom e subtom em segundos.</p>
            </header>

            <div class="facilita-tone__chooser">
                <span class="facilita-tone__chooser-line" aria-hidden="true"></span>

                <div class="facilita-tone__step-one">
                    <div class="facilita-tone__step-heading">
                        <div>
                            <p class="facilita-tone__step-label">Passo 1 de 2</p>
                            <h3>Escolha seu tom</h3>
                        </div>
                        <span class="facilita-tone__camera-note">Sem câmera</span>
                    </div>

                    <div class="facilita-tone__depths" role="radiogroup" aria-label="Escolha a profundidade do seu tom de pele">
                        {% for facilita_depth in facilita_tone_depths %}
                            <button type="button"
                                    class="facilita-tone__depth"
                                    role="radio"
                                    aria-checked="false"
                                    aria-label="Selecionar pele {{ facilita_depth.label | lower }}"
                                    data-tone-depth="{{ facilita_depth.id }}"
                                    data-tone-label="{{ facilita_depth.label }}"
                                    data-tone-color="{{ facilita_depth.color }}"
                                    style="--tone-color: {{ facilita_depth.color }}; --tone-stain: {{ facilita_depth.stain }};">
                                <span class="facilita-tone__depth-number">{{ loop.index < 10 ? '0' ~ loop.index : loop.index }}</span>
                                <span class="facilita-tone__depth-swatch" aria-hidden="true"></span>
                                <span class="facilita-tone__depth-label">{{ facilita_depth.short }}</span>
                                <span class="facilita-tone__depth-check" aria-hidden="true">
                                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1">
                                        <path d="m3.5 8.2 2.7 2.7 6.3-6.2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </span>
                            </button>
                        {% endfor %}
                    </div>

                    <p class="facilita-tone__compare">Compare com o rosto e o colo na luz natural</p>
                </div>

                <div class="facilita-tone__selection" aria-live="polite">
                    <span class="facilita-tone__selection-swatch" data-tone-selection-swatch aria-hidden="true"></span>
                    <div>
                        <p>Tom escolhido</p>
                        <strong>Pele <span data-tone-selection-label></span></strong>
                    </div>
                    <button type="button" data-tone-clear>Alterar</button>
                </div>

                <div class="facilita-tone__step-two-shell" aria-hidden="true" data-tone-step-two>
                    <div class="facilita-tone__step-two-clip">
                        <div class="facilita-tone__step-two">
                            <div class="facilita-tone__step-heading facilita-tone__step-heading--second">
                                <div>
                                    <p class="facilita-tone__step-label">Passo 2 de 2</p>
                                    <h3>Agora, o subtom</h3>
                                </div>
                            </div>

                            <div class="facilita-tone__undertones" role="radiogroup" aria-label="Escolha o subtom da sua pele">
                                {% for facilita_undertone in facilita_tone_undertones %}
                                    <button type="button"
                                            class="facilita-tone__undertone"
                                            role="radio"
                                            aria-checked="false"
                                            data-tone-undertone="{{ facilita_undertone.id }}"
                                            data-tone-label="{{ facilita_undertone.label }}"
                                            data-tone-description="{{ facilita_undertone.description | escape }}">
                                        <span class="facilita-tone__undertone-dot" aria-hidden="true" style="background-color: {{ facilita_undertone.color }};"></span>
                                        <span class="facilita-tone__undertone-label">{{ facilita_undertone.label }}</span>
                                        <span class="facilita-tone__undertone-tech">{{ facilita_undertone.technical }}</span>
                                    </button>
                                {% endfor %}
                            </div>

                            <details class="facilita-tone__help">
                                <summary>Não sei meu subtom <span aria-hidden="true">+</span></summary>
                                <div>
                                    <p><strong>Rosado:</strong> veias parecem azuladas ou arroxeadas.</p>
                                    <p><strong>Neutro:</strong> você percebe uma mistura entre azul e verde.</p>
                                    <p><strong>Dourado:</strong> veias parecem mais verdes e o ouro ilumina.</p>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="facilita-tone__results" data-tone-results aria-hidden="true">
        <div class="facilita-tone__results-inner" aria-live="polite">
            <span class="facilita-tone__result-line facilita-tone__result-line--wine" aria-hidden="true"></span>
            <span class="facilita-tone__result-line facilita-tone__result-line--gold" aria-hidden="true"></span>
            <svg class="facilita-tone__result-mark" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>

            <div class="facilita-tone__result-panel"
                 data-tone-panel="dynamic"
                 aria-hidden="true"
                 hidden>
                <div class="facilita-container">
                    <header class="facilita-tone__result-header">
                        <div class="facilita-tone__result-intro">
                            <h3>Pele <span data-tone-result-depth></span> · <em data-tone-result-undertone></em></h3>
                            <p class="facilita-tone__result-note" data-tone-result-note></p>
                        </div>
                        <div class="facilita-tone__result-actions">
                            <a href="https://wa.me/5589981079259?text=Oi!%20Fiz%20a%20Consultoria%20Facilita%20no%20site%20e%20quero%20ajuda%20para%20confirmar%20meu%20tom."
                               target="_blank"
                               rel="noopener noreferrer"
                               class="facilita-tone__result-whatsapp"
                               data-tone-whatsapp>
                                Ajuda no WhatsApp <span aria-hidden="true">→</span>
                            </a>
                            <button type="button" class="facilita-tone__result-reset" data-tone-clear>Alterar tom</button>
                        </div>
                    </header>

                    {% include 'snipplets/home/facilita-tone-product-group.tpl' with {
                        facilita_group_id: 'default'
                    } %}
                </div>
            </div>
        </div>
    </div>
</section>
