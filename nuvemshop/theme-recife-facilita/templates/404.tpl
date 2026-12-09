{% set show_help = not has_products %}

{% if show_help %}
    <div id="product-example">{% snipplet 'defaults/show_help_product.tpl' %}</div>
{% else %}
<section class="facilita-404">
    <div class="container">
        <div class="facilita-404__head">
            <span class="facilita-404__eyebrow">Erro 404 — página não encontrada</span>
            <h1 class="facilita-404__title">Não encontramos esta página.</h1>
            <p class="facilita-404__lead">Use a busca ou explore as categorias para encontrar o produto que procura.</p>
        </div>

        <form action="{{ store.search_url }}" method="get" class="facilita-404__search" role="search">
            <label for="facilita-404-q" class="visually-hidden">Buscar na Facilita</label>
            <input id="facilita-404-q" type="search" name="q" placeholder="Buscar batom, base, pincel…">
            <button type="submit" class="btn btn-primary">Buscar</button>
        </form>

        <div class="facilita-404__shortcuts">
            <a class="btn btn-secondary" href="{{ store.products_url }}">Todos os produtos</a>
            <a class="btn btn-secondary" href="/maquiagem/">Maquiagem</a>
            <a class="btn btn-secondary" href="/acessorios/">Acessórios</a>
            <a class="btn btn-secondary" href="/skincare/">Skincare</a>
            <a class="btn btn-secondary" href="{{ store.contact_url }}">Falar com a gente</a>
        </div>

        {% set related_products = sections.primary.products | take(4) | shuffle %}
        {% if related_products | length > 1 %}
        <div class="facilita-404__related">
            <p class="facilita-404__related-title">Talvez um destes seja o seu próximo queridinho:</p>
            <div class="row row-grid">
                {% for related in related_products %}
                    {% include 'snipplets/grid/item.tpl' with {product : related} %}
                {% endfor %}
            </div>
        </div>
        {% endif %}
    </div>
</section>
{% endif %}
