{% if use_menu %}
	<span class="utilities-container d-inline-block">
		<a href="#" class="js-modal-open utilities-item btn btn-utility pl-0" data-toggle="#nav-hamburger" aria-label="Abrir menu" data-component="menu-button">
			<svg class="facilita-utility-svg facilita-utility-svg--menu" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
				<path stroke-linecap="round" d="M4 8h16M4 16h10" />
			</svg>
		</a>
	</span>
{% elseif use_account %}
	<span class="utilities-container {% if header_desktop %}d-none d-md-inline-block mr-4{% endif %}">
		{% if icon_only %}
			<a href="{% if not customer %}{{ store.customer_login_url }}{% else %}{{ store.customer_home_url }}{% endif %}" class="btn btn-utility" aria-label="Minha conta">
				<svg class="facilita-utility-svg" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
					<circle cx="12" cy="8" r="4" />
					<path stroke-linecap="round" d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
				</svg>
			</a>
		{% else %}
			<div class="row no-gutters align-items-center">
				<div class="col-auto pr-0">
					<svg class="icon-inline font-big"><use xlink:href="#user"/></svg>
				</div>
				<div class="col pl-2 text-left font-small">
					{% if not customer %}
						{{ "Iniciar sesión" | translate | a_tag(store.customer_login_url, '', 'mr-1 text-underline') }} 
						{% if 'mandatory' not in store.customer_accounts %}
							{{ 'o' | translate }}{{ "Crear cuenta" | translate | a_tag(store.customer_register_url, '', 'ml-2 text-underline') }}
						{% endif %}
					{% else %}
						{% set customer_short_name = customer.name|split(' ')|slice(0, 1)|join %} 
						{{ "¡Hola, {1}!" | t(customer_short_name) | a_tag(store.customer_home_url, '', 'font-weight-bold mr-1') }}
						{% if not header_desktop %}.{% endif %}
						{{ "Cerrar sesión" | translate | a_tag(store.customer_logout_url, '', 'ml-1 text-underline') }}
					{% endif %}
				</div>
			</div>
		{% endif %}
	</span>
{% elseif use_languages %}
	<span class="utilities-container nav-dropdown d-inline-block position-relative">
		<span class="utilities-text align-items-center btn-utility">
			{% for language in languages if language.active %}
				{{ language.country }}
			{% endfor %}
			<svg class="icon-inline ml-1"><use xlink:href="#chevron-down"/></svg>
		</span>
		<div class="nav-dropdown-content desktop-dropdown-small position-absolute">
			{% include "snipplets/navigation/navigation-lang.tpl" with { header: true } %}
		</div>
	</span>
{% elseif use_search %}
	<span class="utilities-container d-inline-block">
		<a href="#" class="js-search-button js-modal-open js-fullscreen-modal-open btn btn-utility utilities-item" data-modal-url="modal-fullscreen-search" data-toggle="#nav-search" aria-label="Buscar">
			<svg class="facilita-utility-svg" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="11" cy="11" r="7" />
				<path stroke-linecap="round" d="m20 20-3.5-3.5" />
			</svg>
		</a>
	</span>
{% else %}
	<span class="utilities-container d-inline-block">
		<div id="ajax-cart" class="cart-summary" data-component='cart-button'>
			<a 
				{% if settings.ajax_cart and template != 'cart' %}
					href="#"
					data-toggle="#modal-cart" 
					data-modal-url="modal-fullscreen-cart"
				{% else %}
					href="{{ store.cart_url }}" 
				{% endif %}
				class="{% if settings.ajax_cart and template != 'cart' %}js-modal-open js-fullscreen-modal-open{% endif %} btn btn-utility position-relative pr-0"
				aria-label="Sacola"
				>
				<svg class="facilita-utility-svg" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M5 8h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.3H7.8a1.6 1.6 0 0 1-1.6-1.3L5 8z" />
					<path stroke-linecap="round" d="M9 10V6a3 3 0 0 1 6 0v4" />
				</svg>
				<span class="js-cart-widget-amount badge{% if cart.items_count == 0 %} d-none{% endif %}">{{ "{1}" | translate(cart.items_count ) }}</span>
			</a>	
		</div>
	</span>
{% endif %}
