{# Site Overlay #}
<div class="js-overlay site-overlay" style="display: none;"></div>

{# Facilita brand symbol available to every <use xlink:href="#facilita-mark"> on the page #}
{% include "snipplets/facilita-symbol-def.tpl" %}

{# Announcement ticker (scrolls away, header below stays sticky) #}
{% include "snipplets/facilita-topbar.tpl" %}

{# Header #}

{# Header logo dynamic classes #}

{% set header_logo_mobile_classes = settings.logo_position_mobile == 'center' ? 'head-logo-center' : 'head-logo-left' %}
{% set header_logo_mobile_search_icon_classes = settings.logo_position_mobile == 'center' and not settings.search_big_mobile  ? 'head-logo-center-search-small' : '' %}
{% set header_logo_desktop_classes = settings.logo_position_desktop == 'center' ? 'head-logo-md-center' : 'head-logo-md-left' %}
{% set header_logo_left_nav_below_desktop_classes = settings.logo_position_desktop == 'left' and settings.search_big_desktop ? 'head-logo-md-left-nav-below' : '' %}

{# Header colors dynamic classes #}

{% set header_colors_classes = settings.header_colors ? 'head-colors' : '' %}

{# Logo mobile dynamic classes #}

{% set logo_mobile_classes = settings.logo_position_mobile == 'center' ? 'text-center' : 'ml-2 ml-md-0 text-left' %}

{# Logo desktop dynamic classes + utilities desktop order #}

{% set logo_desktop_classes = settings.logo_position_desktop == 'center' ? 'col-md-6 order-md-1 text-md-center' : 'col-md-auto order-md-first text-md-left pr-md-4' %}

{# Conditions for transparent head on page load #}

{# Slider and video presence #}

{% if template == 'home' %}
    {% set has_main_slider = settings.slider and settings.slider is not empty %}
    {% set has_mobile_slider = settings.toggle_slider_mobile and settings.slider_mobile and settings.slider_mobile is not empty %}
    {% set has_slider = has_main_slider or has_mobile_slider %}
    {% set has_slider_above_the_fold = settings.home_order_position_1 == 'slider' and has_slider %}
    {% set has_video_above_the_fold = settings.home_order_position_1 == 'video' and settings.video_embed %}
    {% set is_video_or_slider_above_the_fold = has_slider_above_the_fold or has_video_above_the_fold %}
{% endif %}

{# Transparent head conditions #}

{% set head_transparent_type_on_section = template == 'home' and settings.head_transparent and settings.head_transparent_type == 'slider_and_video' and (has_slider or settings.video_embed) %}
{% set head_transparent_type_always = settings.head_transparent and settings.head_transparent_type == 'all' %}
{% set head_transparent = (head_transparent_type_on_section or head_transparent_type_always) %}
{% set head_transparent_with_media = head_transparent and is_video_or_slider_above_the_fold %}

{% set header_transparent_classes = head_transparent_type_always ? 'js-head-mutator head-transparent' : head_transparent_type_on_section ? 'js-head-mutator head-transparent-on-section' %}
{% set head_transparent_color_class = head_transparent and settings.head_transparent_contrast_options ? 'head-transparent-contrast' %}
{% set head_transparent_logo_class = head_transparent and settings.head_transparent_contrast_options and "logo-transparent.jpg" | has_custom_image ? 'head-transparent-logo' %}

{# Adbar classes #}

{# The Facilita ticker replaces Recife's native advertising bar. #}
{% set head_adbar_classes = '' %}

{# Header position type #}

{% set head_position_mobile = head_transparent_with_media ? 'position-fixed' : 'position-sticky' %}
{% set head_position_desktop = settings.head_fix_desktop 
    ? (head_transparent_with_media ? 'position-fixed-md' : 'position-sticky-md')
    : (head_transparent_with_media ? 'position-absolute-md' : 'position-relative-md') %}

{# Header visibility classes #}

{% set show_inline_desktop_hide_mobile_class = 'd-none d-md-inline-block' %}
{% set show_inline_mobile_hide_desktop_class = 'd-inline-block d-md-none' %}
{% set show_block_desktop_hide_mobile_class = 'd-none d-md-block' %}
{% set show_block_mobile_hide_desktop_class = 'd-block d-md-none' %}

{# Search classes #}

{% set search_icon_visibility_classes = '' %}
{% if settings.search_big_mobile and not settings.search_big_desktop %}
    {% set search_icon_visibility_classes = show_block_desktop_hide_mobile_class %}
{% elseif not settings.search_big_mobile and settings.search_big_desktop %}
    {% set search_icon_visibility_classes = show_block_mobile_hide_desktop_class %}
{% endif %}

{% set search_col_md_classes = settings.logo_position_desktop == 'center' ? 'col-md-3' : settings.search_big_desktop  ? 'col-md' : 'col-md-auto' %}

{# Utilities conditions #}

{% set hamburger_icon_spacing_classes = settings.logo_position_mobile == 'left' ? 'ml-1 ml-md-0' : '' %}
{% set account_icon_col_classes = settings.logo_position_desktop == 'center' ? 'col-md order-md-1' : 'col-md-auto' %}

{# Header desktop nav dynamic classes #}

{% set head_nav_inline_desktop_classes =  settings.logo_position_desktop == 'left' and not settings.search_big_desktop ? 'head-nav-md-inline' : '' %}

{% set head_desktop_nav_color_classes =  settings.desktop_nav_colors and not head_nav_inline_desktop_classes ? 'head-nav-desktop-colors' %}

{% set has_languages = languages | length > 1 and settings.languages_header %}

{% set head_languages_class = has_languages and settings.logo_position_mobile == 'center' and not settings.search_big_mobile and settings.logo_size == 'big' ? 'head-logo-center-language-small' %}

<header class="js-head-main head-main {{ header_colors_classes }} {{ header_transparent_classes }} {{ head_transparent_color_class }} {{ head_transparent_logo_class }} {{ head_position_mobile }} {{ head_position_desktop }} {{ header_logo_mobile_classes }} {{ header_logo_mobile_search_icon_classes }} {{ header_logo_desktop_classes }} {{ header_logo_left_nav_below_desktop_classes }} {{ head_nav_inline_desktop_classes }} {{ head_desktop_nav_color_classes }} {{ head_languages_class }} {{ head_adbar_classes }} transition-soft" data-store="head">

    {# Secondary nav and account links #}

    {% snipplet "header/header-top.tpl" %}

    <div class="head-logo-row facilita-head position-relative">
        <div class="facilita-head__inner {% if not settings.head_fix_desktop %}js-nav-logo-bar{% endif %}">

            {# Mobile/tablet: hamburger — logo — icons. Desktop: nav left — logo — nav right + icons #}

            <div class="facilita-head__start">
                <span class="facilita-head__burger">
                    {% include "snipplets/header/header-utilities.tpl" with {use_menu: true} %}
                </span>

                <nav class="facilita-head__nav facilita-head__nav--left" aria-label="Categorias principais">
                    <div class="facilita-nav-dropdown">
                        <a class="facilita-nav-link facilita-nav-link--has-menu" href="/maquiagem/" aria-haspopup="true">
                            Maquiagens
                            <svg class="facilita-nav-caret" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </a>
                        <div class="facilita-nav-mega" role="menu" aria-label="Subcategorias de Maquiagens">
                            <div class="facilita-nav-mega__col">
                                <span class="facilita-nav-mega__title">Pele</span>
                                <a href="/base/">Bases</a>
                                <a href="/corretivos/">Corretivos</a>
                                <a href="/blushes/">Blushes</a>
                                <a href="/po-facial/">Pó Facial</a>
                                <a href="/iluminadores/">Iluminadores</a>
                                <a href="/fixadores/">Fixadores</a>
                            </div>
                            <div class="facilita-nav-mega__col">
                                <span class="facilita-nav-mega__title">Lábios &amp; Olhos</span>
                                <a href="/gloss/">Gloss</a>
                                <a href="/batom/">Batons</a>
                                <a href="/labios/">Lábios</a>
                                <a href="/olhos/">Olhos</a>
                                <a href="/mascaras-de-cilios/">Máscaras de Cílios</a>
                                <a href="/paletas/">Paletas</a>
                            </div>
                            <div class="facilita-nav-mega__foot">
                                <a href="/maquiagem/">Ver todas as maquiagens →</a>
                            </div>
                        </div>
                    </div>

                    <div class="facilita-nav-dropdown">
                        <a class="facilita-nav-link facilita-nav-link--has-menu" href="/skincare/" aria-haspopup="true">
                            Skincare
                            <svg class="facilita-nav-caret" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </a>
                        <div class="facilita-nav-mega facilita-nav-mega--compact" role="menu" aria-label="Subcategorias de Skincare">
                            <div class="facilita-nav-mega__col">
                                <a href="/skincare/">Todo Skincare</a>
                                <a href="/solar/">Proteção Solar</a>
                                <a href="/pele/">Cuidados com a Pele</a>
                            </div>
                        </div>
                    </div>

                    <a class="facilita-nav-link" href="/pinceis/">Pincéis</a>
                    <a class="facilita-nav-link" href="/acessorios/">Acessórios</a>
                </nav>
            </div>

            <div class="js-logo-container facilita-head__logo">
                <a href="{{ store.url }}" class="facilita-header-logo" aria-label="Facilita Makes &amp; Acessórios — Início">
                    <img src="{{ 'images/facilita/facilita-logo.svg' | static_url }}" width="150" height="96" alt="{{ store.name }}" class="facilita-header-logo-image" />
                </a>
            </div>

            <div class="facilita-head__end">
                <nav class="facilita-head__nav facilita-head__nav--right" aria-label="Destaques">
                    <a class="facilita-nav-link" href="{{ store.products_url }}">Produtos</a>
                    <a class="facilita-nav-link" href="/#queridinhos">Destaques</a>
                    <a class="facilita-nav-link" href="/como-comprar/">Ajuda</a>
                </nav>

                <div class="facilita-head__icons">
                    <span class="js-utility-col js-search-utility facilita-head__icon">
                        {% include "snipplets/header/header-utilities.tpl" with {use_search: true} %}
                    </span>

                    {% if has_languages %}
                        <span class="js-utility-col facilita-head__icon">
                            {% include "snipplets/header/header-utilities.tpl" with {use_languages: true} %}
                        </span>
                    {% endif %}

                    <span class="js-utility-col facilita-head__icon facilita-head__account">
                        {% include "snipplets/header/header-utilities.tpl" with {use_account: true, icon_only: true} %}
                    </span>

                    <span class="js-utility-col facilita-head__icon facilita-head__favorites d-none d-md-inline-flex">
                        <button type="button"
                                class="btn btn-utility position-relative facilita-head__favorites-btn"
                                data-facilita-favorites-open
                                aria-label="Abrir meus produtos favoritos">
                            <svg class="facilita-utility-svg" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z" />
                            </svg>
                            <span class="badge facilita-head__favorites-badge d-none" data-facilita-favorites-count>0</span>
                        </button>
                    </span>

                    <span class="js-utility-col facilita-head__icon">
                        {% include "snipplets/header/header-utilities.tpl" %}
                    </span>
                </div>
            </div>

            {# Add to cart notification #}

            {% if settings.ajax_cart %}
                {% if not settings.head_fix_desktop %}
                    <div class="{{ show_block_mobile_hide_desktop_class }}">
                {% endif %}
                        {% include "snipplets/notification.tpl" with {add_to_cart: true} %}
                {% if not settings.head_fix_desktop %}
                    </div>
                {% endif %}
            {% endif %}

        </div>
    </div>

    {% if template not in ['account.login', 'account.register', 'account.info', 'account.orders', 'account.order', 'account.addresses', 'account.new_address', 'account.edit_address', 'account.reset', 'cart'] %}
        {% set facilita_subbar_items = [
            { 'label': 'Bases & Pele', 'url': '/base/' },
            { 'label': 'Corretivos', 'url': '/corretivos/' },
            { 'label': 'Blushes', 'url': '/blushes/' },
            { 'label': 'Pó Facial', 'url': '/po-facial/' },
            { 'label': 'Lábios & Gloss', 'url': '/labios/' },
            { 'label': 'Batons', 'url': '/batom/' },
            { 'label': 'Olhos & Cílios', 'url': '/olhos/' },
            { 'label': 'Skincare', 'url': '/skincare/' },
            { 'label': 'Pincéis', 'url': '/pinceis/' },
            { 'label': 'Acessórios', 'url': '/acessorios/' },
            { 'label': 'Proteção Solar', 'url': '/solar/' }
        ] %}
        <nav class="facilita-subbar" data-facilita-subbar aria-label="Atalhos rápidos de categorias">
            <div class="facilita-subbar__inner">
                <div class="facilita-subbar__track" data-facilita-subbar-track>
                    {% for sub_item in facilita_subbar_items %}
                        <a class="facilita-subbar__link" href="{{ sub_item.url }}" data-subbar-path="{{ sub_item.url }}">{{ sub_item.label }}</a>
                    {% endfor %}
                </div>
            </div>
        </nav>
    {% endif %}

</header>

{{ component('nubesdk-slot', { type: "after_header" }) }}

{# Follow order notification #}

{% include "snipplets/notification.tpl" with {order_notification: true} %}

{# Show cookie validation message #}

{% include "snipplets/notification.tpl" with {show_cookie_banner: true} %}

{# Add to cart notification for non fixed header #}

{% if settings.ajax_cart and not settings.head_fix_desktop %}
    <div class="{{ show_block_desktop_hide_mobile_class }}">
        {% include "snipplets/notification.tpl" with {add_to_cart: true, add_to_cart_fixed: true} %}
    </div>
{% endif %}

{# Cross selling promotion notification on add to cart #}

{% embed "snipplets/modal.tpl" with {
    modal_id: 'js-cross-selling-modal',
    modal_class: 'bottom modal-bottom-sheet h-auto overflow-none modal-body-scrollable-auto',
    modal_header: true,
    modal_header_class: 'p-2 m-2 w-100',
    modal_position: 'bottom',
    modal_transition: 'slide',
    modal_footer: true,
    modal_width: 'centered-md m-0 p-0 modal-full-width modal-md-width-400px',
    modal_close_class: 'mr-3'
} %}
    {% block modal_head %}
        {{ '¡Descuento exclusivo!' | translate }}
    {% endblock %}

    {% block modal_body %}
        {# Promotion info and actions #}

        <div class="js-cross-selling-modal-body" style="display: none"></div>
    {% endblock %}
{% endembed %}

{% include "snipplets/header/header-modals.tpl" %}
