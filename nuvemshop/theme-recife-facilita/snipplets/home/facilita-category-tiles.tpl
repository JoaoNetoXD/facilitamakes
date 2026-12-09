{# "Compre por marca" — editorial shortcuts to the most requested makeup brands. #}
<section id="marcas"
         class="facilita-tiles"
         data-store="facilita-home-brands"
         data-facilita-brand-scroll>
    <svg class="facilita-tiles__watermark" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>

    <div class="facilita-container">
        <div class="facilita-tiles__header">
            <div>
                <p class="facilita-label facilita-label--muted">
                    <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                    Curadoria de marcas
                </p>
                <h2 class="facilita-tiles__title">Sua marca favorita <em>está aqui.</em></h2>
            </div>

            <p id="facilita-tiles-hint" class="facilita-slider-hint">
                <span class="facilita-slider-hint__line" aria-hidden="true"></span>
                Deslize para encontrar a sua
                <span aria-hidden="true">&rarr;</span>
            </p>
        </div>

        <div class="facilita-tiles__track"
             data-facilita-brand-track
             aria-describedby="facilita-tiles-hint">
            {% set facilita_brands = [
                {'name': 'Ruby Rose', 'logo': 'images/facilita/brands/ruby-rose.png', 'query': 'Ruby Rose', 'tone': 'ruby-rose'},
                {'name': 'Vult', 'logo': 'images/facilita/brands/vult.png', 'query': 'Vult', 'tone': 'vult'},
                {'name': 'Bruna Tavares', 'logo': 'images/facilita/brands/bruna-tavares.png', 'query': 'Bruna Tavares', 'tone': 'bruna-tavares'},
                {'name': 'Niina Secrets', 'query': 'Niina Secrets', 'tone': 'niina-secrets'},
                {'name': 'Franciny Ehlke', 'logo': 'images/facilita/brands/fran-by-franciny-ehlke.svg', 'query': 'Franciny Ehlke', 'tone': 'fran'},
                {'name': 'Mari Maria Makeup', 'logo': 'images/facilita/brands/mari-maria-makeup.svg', 'query': 'Mari Maria', 'tone': 'mari-maria'},
                {'name': 'Vizzela', 'logo': 'images/facilita/brands/vizzela.svg', 'query': 'Vizzela', 'tone': 'vizzela'},
                {'name': 'Latika', 'query': 'Latika', 'tone': 'latika'},
                {'name': 'Macrilan', 'query': 'Macrilan', 'tone': 'macrilan'},
                {'name': 'Océane', 'query': 'Océane', 'tone': 'oceane'},
                {'name': 'Creamy', 'query': 'Creamy', 'tone': 'creamy'},
                {'name': 'Payot', 'query': 'Payot', 'tone': 'payot'},
                {'name': 'Mahav', 'query': 'Mahav', 'tone': 'mahav'},
                {'name': 'Ruby Kisses', 'query': 'Ruby Kisses', 'tone': 'ruby-kisses'},
                {'name': 'SP Colors', 'query': 'SP Colors', 'tone': 'sp-colors'},
                {'name': "Sarah's Beauty", 'query': "Sarah's Beauty", 'tone': 'sarahs-beauty'},
                {'name': 'NIVEA', 'query': 'Nivea', 'tone': 'nivea'},
                {'name': 'Miss Lary', 'query': 'Miss Lary', 'tone': 'miss-lary'}
            ] %}

            {% for facilita_brand in facilita_brands %}
                <a class="facilita-brand facilita-brand--{{ facilita_brand.tone }}"
                   href="{{ store.search_url | add_param('q', facilita_brand.query) }}"
                    aria-label="Ver produtos {{ facilita_brand.name }}">
                    <span class="facilita-brand__glow" aria-hidden="true"></span>
                    <span class="facilita-brand__identity">
                        {% if facilita_brand.logo %}
                            <img class="facilita-brand__logo facilita-brand__logo--{{ facilita_brand.tone }}"
                                 src="{{ facilita_brand.logo | static_url }}"
                                 alt=""
                                 width="180"
                                 height="72"
                                 loading="{% if loop.index <= 4 %}eager{% else %}lazy{% endif %}"
                                 decoding="async">
                        {% else %}
                            <span class="facilita-brand__wordmark facilita-brand__wordmark--{{ facilita_brand.tone }}">{{ facilita_brand.name }}</span>
                        {% endif %}
                    </span>
                </a>
            {% endfor %}
        </div>
    </div>
    <div class="facilita-tiles__transition" aria-hidden="true">
        <span></span>
        <svg focusable="false"><use xlink:href="#facilita-mark"/></svg>
        <span></span>
    </div>
</section>
