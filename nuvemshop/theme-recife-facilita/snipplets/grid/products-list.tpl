{% set list_data_store = template == 'category' ? 'category-grid-' ~ category.id : 'search-grid' %}
<div class="col pt-2 pt-md-0" data-store="{{ list_data_store }}">
    {% if products %}
        <div class="js-product-table row row-grid">
            {% include 'snipplets/product_grid.tpl' %}
        </div>
        {% if settings.pagination == 'infinite' %}
            {% set pagination_type_val = true %}
        {% else %}
            {% set pagination_type_val = false %}
        {% endif %}

        {% include "snipplets/grid/pagination.tpl" with {infinite_scroll: pagination_type_val} %}
    {% else %}
        {% if template == 'category' %}
            <div class="h6 py-5 text-center" data-component="filter.message">
                {{(has_filters_enabled ? "No tenemos resultados para tu búsqueda. Por favor, intentá con otros filtros." : "Próximamente") | translate}}
            </div>
        {% elseif template == 'search' %}
            <div class="facilita-search-empty my-4">
                <p class="facilita-search-empty__lead mb-3">Tente buscar por outro termo (ex.: <strong>base</strong>, <strong>corretivo</strong>, <strong>blush</strong>, <strong>gloss</strong>, <strong>máscara</strong>) ou navegue pelas categorias acima.</p>
                <form action="{{ store.search_url }}" method="get" class="facilita-404__search mb-4" role="search">
                    <label for="facilita-search-retry-q" class="d-none">Nova busca na Facilita</label>
                    <input id="facilita-search-retry-q" type="search" name="q" value="{{ query | escape }}" class="form-control" placeholder="Buscar batom, base, corretivo, blush…">
                    <button type="submit" class="btn btn-primary">Buscar</button>
                </form>
                {% set search_recovery_products = sections.primary.products | default([]) | take(4) %}
                {% if search_recovery_products | length > 0 %}
                    <div class="facilita-404__related mt-4 pt-2">
                        <p class="facilita-404__related-title mb-3"><strong>Queridinhos que você pode gostar:</strong></p>
                        <div class="row row-grid">
                            {% for related in search_recovery_products %}
                                {% include 'snipplets/grid/item.tpl' with {product: related} %}
                            {% endfor %}
                        </div>
                    </div>
                {% endif %}
            </div>
        {% endif %}
    {% endif %}
</div>