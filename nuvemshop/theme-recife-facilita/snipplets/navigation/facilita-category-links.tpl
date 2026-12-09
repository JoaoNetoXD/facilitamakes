{#
  The four commercial roots are guaranteed, but never duplicated.
  In the mobile drawer, an existing native item is reused so its dynamic
  subcategories and JS hooks remain intact. On desktop, only missing roots
  receive a fallback because the native navigation is rendered afterwards.
#}
{% set facilita_nav_links = [
    {'name': 'Maquiagem', 'url': '/maquiagem/', 'key': 'maquiagem'},
    {'name': 'Bolsas', 'url': '/bolsas/', 'key': 'bolsas'},
    {'name': 'Acessórios', 'url': '/acessorios/', 'key': 'acessorios'},
    {'name': 'Kits', 'url': '/kits/', 'key': 'kits'},
    {'name': 'Mais vendidos', 'url': '/#queridinhos', 'key': 'mais-vendidos'}
] %}

{% for facilita_nav_link in facilita_nav_links %}
    {% set facilita_link_found = false %}

    {% for facilita_native_item in navigation %}
        {% set facilita_native_name = facilita_native_item.name | lower %}
        {% set facilita_native_path = facilita_native_item.url | default('') | split('?') | first | trim('/') | split('/') | last | lower %}
        {% set facilita_name_match = facilita_native_name == facilita_nav_link.name | lower %}
        {% set facilita_path_match = facilita_native_path == facilita_nav_link.key %}

        {% if facilita_name_match or facilita_path_match %}
            {% set facilita_link_found = true %}
            {% if facilita_ordered %}
                {% include 'snipplets/navigation/navigation-nav-list.tpl' with {'navigation': [facilita_native_item], 'hamburger': true} %}
            {% endif %}
        {% endif %}
    {% endfor %}

    {% if not facilita_link_found %}
        <li class="{% if desktop %}js-desktop-nav-item js-nav-main-item nav-main-item nav-item-desktop {% endif %}nav-item facilita-nav-core-item" data-component="menu.item">
            <a class="nav-list-link" href="{{ facilita_nav_link.url }}">
                <span class="facilita-nav-core-item__label">{{ facilita_nav_link.name }}</span>
                {% if facilita_ordered %}<span class="facilita-nav-core-item__arrow" aria-hidden="true">→</span>{% endif %}
            </a>
        </li>
    {% endif %}
{% endfor %}
