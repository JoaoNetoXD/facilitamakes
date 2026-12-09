{% if section_select == 'slider' %}

	{#  **** Facilita campaign hero ****  #}
	<section class="js-main-slider-section facilita-home-hero-section" data-store="home-slider">
		{% include 'snipplets/home/facilita-hero.tpl' %}
	</section>

{% elseif section_select == 'main_categories' %}

	{#  **** Facilita quick categories ****  #}
	{% include 'snipplets/home/facilita-category-circles.tpl' %}

{% elseif section_select == 'welcome' %}

	{#  **** Welcome message ****  #}
	{% if show_help or (show_component_help and not has_welcome_message) %}
		{% include 'snipplets/defaults/home/institutional_message_help.tpl' with { title: 'Mensaje de bienvenida'| translate, welcome_message: true, data_store: 'home-welcome-message' }  %}
	{% else %}
		{% include 'snipplets/home/home-welcome-message.tpl' %}
	{% endif %}

{% elseif section_select == 'institutional' %}

	{#  **** Facilita physical store ****  #}
	{% include 'snipplets/home/facilita-store.tpl' %}

{% elseif section_select == 'products' %}

	{#  **** Featured products ****  #}
	{% if show_help or (show_component_help and not has_products) %}
		{% include 'snipplets/defaults/home/featured_products_help.tpl' with { products_title: 'Destacados' | translate, section_id: 'featured' }  %}
	{% else %}
		{% include 'snipplets/home/home-featured-products.tpl' with {'has_featured': true} %}
	{% endif %}

{% elseif section_select == 'new' %}

	{#  **** New products ****  #}
	{% if show_help or (show_component_help and not has_products) %}
		{% include 'snipplets/defaults/home/featured_products_help.tpl' with { products_title: 'Novedades' | translate, section_id: 'new' }  %}
	{% else %}
		{% include 'snipplets/home/home-featured-products.tpl' with {'has_new': true} %}
	{% endif %}

{% elseif section_select == 'sale' %}

	{#  **** Sale products ****  #}
	{% if show_help or (show_component_help and not has_products) %}
		{% include 'snipplets/defaults/home/featured_products_help.tpl' with { products_title: 'Ofertas' | translate, section_id: 'sale' }  %}
	{% else %}
		{% include 'snipplets/home/home-featured-products.tpl' with {'has_sale': true} %}
	{% endif %}

{% elseif section_select == 'tonefinder' %}

	{#  **** Facilita tone finder ****  #}
	{% include 'snipplets/home/facilita-tone-finder.tpl' %}

{% elseif section_select == 'beautymatch' %}

	{#  **** Facilita beauty match ****  #}
	{% include 'snipplets/home/facilita-beautymatch.tpl' %}

{% elseif section_select == 'promotion' %}

	{# Facilita kits temporarily hidden. The full section remains preserved in
	   snipplets/home/facilita-kits.tpl so it can be restored later. #}
	{% if false %}
		{% include 'snipplets/home/facilita-kits.tpl' %}
	{% endif %}

{% elseif section_select == 'best_seller' %}

	{#  **** Facilita customer favorites ****  #}
	{% include 'snipplets/home/facilita-queridinhos.tpl' %}

{% elseif section_select == 'informatives' %}

	{#  **** Facilita service benefits ****  #}
	{% include 'snipplets/home/facilita-benefits.tpl' %}

{% elseif section_select == 'categories' %}

	{#  **** Facilita category showcase ****  #}
	{% include 'snipplets/home/facilita-category-tiles.tpl' %}

{% elseif section_select == 'editorial_break' %}

	{#  **** Facilita photo-led editorial pause ****  #}
	{% include 'snipplets/home/facilita-editorial-break.tpl' %}

{% elseif section_select == 'routine' %}

	{#  **** Facilita 4-step guided routine ****  #}
	{% include 'snipplets/home/facilita-routine.tpl' %}

{% elseif section_select == 'main_product' %}

	{#  **** Main product ****  #}
	{% if show_help or (show_component_help and not has_products) %}
		{% snipplet 'defaults/home/main_product_help.tpl' %}
	{% else %}
		{% include 'snipplets/home/home-main-product.tpl' %}
	{% endif %}

{% elseif section_select == 'video' %}

	{#  **** Video embed ****  #}
	{% if show_help or (show_component_help and not has_video) %}
		{% snipplet 'defaults/home/video_help.tpl' %}
	{% else %}
		{% include 'snipplets/home/home-video.tpl' %}
	{% endif %}

{% elseif section_select == 'newsletter' %}

	{#  **** Newsletter ****  #}
	{% include 'snipplets/home/home-newsletter.tpl' %}

{% elseif section_select == 'instafeed' %}

	{#  **** Facilita Instagram community ****  #}
	{% include 'snipplets/home/facilita-instagram.tpl' %}

{% elseif section_select == 'promotional' %}

	{#  **** Promotional banners ****  #}

	{% set section_without_margins = settings.banner_promotional_without_margins ? 'section-home-color p-0' %}

	<section class="js-section-banner-home section-home section-banners-home position-relative overflow-none {{ section_without_margins }}" data-store="home-banner-promotional" data-transition="fade-in-up">
		{% if show_help or (show_component_help and not has_promotional_banners) %}
			{% include 'snipplets/defaults/home/banners_help.tpl' with { banner_name: 'promotional', banner_title: 'Promoción' | translate, help_text: 'Podés mostrar tus promociones desde' | translate, section_name: 'Banners promocionales' | translate }  %}
		{% else %}
			{% include 'snipplets/home/home-banners.tpl' with {'has_banner_promotional': true} %}
		{% endif %}
	</section>


{% elseif section_select == 'news_banners' %}

	{#  **** News banners ****  #}

	{% set section_without_margins = settings.banner_news_without_margins ? 'section-home-color p-0' %}

	<section class="js-section-banner-home section-home section-banners-home position-relative overflow-none {{ section_without_margins }}" data-store="home-banner-news" data-transition="fade-in-up">
		{% if show_help or (show_component_help and not has_news_banners) %}
			{% include 'snipplets/defaults/home/banners_help.tpl' with { banner_name: 'news', banner_title: 'Nuevo' | translate, help_text: 'Podés mostrar tus últimas novedades desde' | translate, section_name: 'Banners de novedades' | translate }  %}
		{% else %}
			{% include 'snipplets/home/home-banners.tpl' with {'has_banner_news': true} %}
		{% endif %}
	</section>

{% elseif section_select == 'modules' %}

	{#  **** Modules ****  #}
	<section class="section-home position-relative" data-store="home-image-text-module">
		{% if show_help or (show_component_help and not has_image_and_text_module) %}
			{% include 'snipplets/defaults/home/image_text_modules_help.tpl' %}
		{% else %}
			{% include 'snipplets/home/home-banners.tpl' with {'has_module': true} %}
		{% endif %}
	</section>

{% elseif section_select == 'brands' %}

	{#  **** Brands slider ****  #}
	{% if show_help or (show_component_help and not has_brands) %}
		{% snipplet 'defaults/home/brands_help.tpl' %}
	{% else %}
		{% include 'snipplets/home/home-brands.tpl' %}
	{% endif %}

{% elseif section_select == 'testimonials' %}

	{#  **** Facilita social proof ****  #}
	{% include 'snipplets/home/facilita-social-proof.tpl' %}

{% endif %}
