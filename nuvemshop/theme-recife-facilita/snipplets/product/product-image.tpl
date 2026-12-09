{% if home_main_product %}
	{% set has_multiple_slides = product.media_count > 1 %}
{% else %}
	{% set has_multiple_slides = product.media_count > 1 or product.video_url %}
{% endif %}

{# Static fallback is rendered only for known Facilita products without a native image. #}
{% set facilita_fallback_image %}{% include 'snipplets/product/facilita-image-fallback.tpl' %}{% endset %}
{% set facilita_fallback_image = facilita_fallback_image | trim %}
{% set facilita_featured_image_id = product.featured_image.id | default(0) %}
{# Nuvemshop exposes its generic no-photo asset as image id 0. #}
{% set facilita_use_fallback_image = facilita_fallback_image and (not product.featured_image or facilita_featured_image_id == 0) %}

<div class="row" data-store="product-image-{{ product.id }}"> 
	{% if has_multiple_slides %}
		<div class="d-none d-md-block col-md-auto pr-md-0 mt-3 mt-md-0">
			<div class="product-thumbs-container position-relative">
				<div class="text-center d-none d-md-block">
					<div class="js-swiper-product-thumbs-prev swiper-button-prev swiper-product-thumb-control  svg-icon-text">
						<svg class="icon-inline icon-lg icon-flip-vertical"><use xlink:href="#chevron-down"/></svg>
					</div>
				</div>
				<div class="js-swiper-product-thumbs swiper-product-thumb"> 
					<div class="swiper-wrapper">
						{% for media in product.media %}
							<div class="swiper-slide w-auto">
								{% include 'snipplets/product/product-image-thumbs.tpl' %}
							</div>
						{% endfor %}
						{% if not home_main_product %}
							{# Video thumb #}
							<div class="swiper-slide w-auto">
								{% include 'snipplets/product/product-video.tpl' with {thumb: true} %}
							</div>
						{% endif %}
					</div>
				</div>
				<div class="text-center d-none d-md-block">
					<div class="js-swiper-product-thumbs-next swiper-button-next swiper-product-thumb-control  svg-icon-text">
						<svg class="icon-inline icon-lg"><use xlink:href="#chevron-down"/></svg>
					</div>
				</div>
			</div>
		</div>
	{% endif %}
	{% if product.media_count > 0 and not facilita_use_fallback_image %}
		<div class="col-md {% if not has_multiple_slides %}product-with-one-image pr-md-3{% else %}p-0 px-md-3{% endif %}">
			<div class="js-swiper-product swiper-container product-detail-slider" data-product-images-amount="{{ product.media_count }}">

                {{ component('nubesdk-slot', { type: "product_detail_image" }) }}

                {% include 'snipplets/labels.tpl' with {product_detail: true, labels_floating: true} %}
				<div class="swiper-wrapper">
					{% for media in product.media %}
						{% if media.isImage %}
							<div class="js-product-slide w-100 swiper-slide product-slide{% if home_main_product %}-small{% endif %} slider-slide" data-image="{{media.id}}" data-image-position="{{loop.index0}}">
								{% if home_main_product %}
									<div class="js-product-slide-link d-block position-relative" style="padding-bottom: {{ media.dimensions['height'] / media.dimensions['width'] * 100}}%;">
								{% else %}
									<a href="{{ media | product_image_url('original') }}" data-fancybox="product-gallery" class="js-product-slide-link d-block position-relative" style="padding-bottom: {{ media.dimensions['height'] / media.dimensions['width'] * 100}}%;">
								{% endif %}

									{% set apply_lazy_load = home_main_product or not loop.first %}

									{% if apply_lazy_load %}
										{% set product_image_src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' %}
									{% else %}
										{% set product_image_src = media | product_image_url('large') %}
									{% endif %}

									<img 
										{% if not apply_lazy_load %}fetchpriority="high"{% endif %}
										{% if apply_lazy_load %}data-{% endif %}src="{{ product_image_src }}"
										{% if apply_lazy_load %}data-{% endif %}srcset='{{  media | product_image_url('large') }} 480w, {{  media | product_image_url('huge') }} 640w, {{  media | product_image_url('original') }} 1024w' 
										class="js-product-slide-img product-slider-image img-absolute img-absolute-centered {% if apply_lazy_load %}lazyautosizes lazyload{% endif %}" 
										{% if apply_lazy_load %}data-sizes="auto"{% endif %}
										{% if media.dimensions.width and media.dimensions.height %}width="{{ media.dimensions.width }}" height="{{ media.dimensions.height }}"{% endif %}
										alt="{{ media.alt | default(product.name) }}" />
								{% if home_main_product %}
									</div>
								{% else %}
									</a>
								{% endif %}
							</div>
						{% else %}
							{% include 'snipplets/product/product-video.tpl' with {video_id: media.next_video, product_native_video: true, home_main_product: home_main_product} %}
						{% endif %}
					{% endfor %}
					{% if not home_main_product %}
						{% include 'snipplets/product/product-video.tpl' with {video_id: 'yt'} %}
					{% endif %}
				</div>
				{% if has_multiple_slides %}
					<div class="js-swiper-product-pagination swiper-pagination facilita-pdp-dots d-md-none"></div>
				{% endif %}
			</div>
		</div>
	{% elseif facilita_use_fallback_image %}
		<div class="col-md product-with-one-image pr-md-3">
			<div class="product-detail-slider">

                {{ component('nubesdk-slot', { type: "product_detail_image" }) }}

                {% include 'snipplets/labels.tpl' with {product_detail: true, labels_floating: true} %}
				{% if home_main_product %}
					<div class="d-block position-relative" style="padding-bottom: 100%;">
				{% else %}
					<a href="{{ facilita_fallback_image }}" data-fancybox="product-gallery" class="d-block position-relative" style="padding-bottom: 100%;">
				{% endif %}
					<img
						src="{{ facilita_fallback_image }}"
						{% if home_main_product %}loading="lazy"{% else %}fetchpriority="high"{% endif %}
						width="1024"
						height="1024"
						class="facilita-product-fallback-image product-slider-image img-absolute img-absolute-centered"
						alt="{{ product.name }}" />
				{% if home_main_product %}
					</div>
				{% else %}
					</a>
				{% endif %}
			</div>
		</div>
	{% else %}
		{# Keep newly created products presentable until their first catalog photo is uploaded. #}
		<div class="col-md product-with-one-image pr-md-3">
			<div class="product-detail-slider facilita-product-empty-media">

                {{ component('nubesdk-slot', { type: "product_detail_image" }) }}

                {% include 'snipplets/labels.tpl' with {product_detail: true, labels_floating: true} %}
				<div
					class="facilita-product-empty-media__content"
					role="img"
					aria-label="Imagem de {{ product.name }} em breve">
					<img
						src="{{ 'images/facilita/facilita-simbolo.svg' | static_url }}"
						class="facilita-product-empty-media__symbol"
						width="76"
						height="76"
						alt=""
						aria-hidden="true" />
					<span class="facilita-product-empty-media__eyebrow">Facilita Makes</span>
					<strong>Foto em breve</strong>
					<small>Os detalhes do produto já estão disponíveis abaixo.</small>
				</div>
			</div>
		</div>
	{% endif %}
</div>
