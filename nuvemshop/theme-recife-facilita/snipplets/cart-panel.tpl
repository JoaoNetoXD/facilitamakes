{{ component('nubesdk-slot', { type: "before_line_items" }) }}

<div class="js-ajax-cart-list">
    {# Cart panel items #}
    {% if cart.items %}
      {% for item in cart.items %}
        {% include "snipplets/cart-item-ajax.tpl" %}
      {% endfor %}
    {% endif %}
</div>

{{ component('nubesdk-slot', { type: "after_line_items" }) }}

<div class="js-empty-ajax-cart" {% if cart.items_count > 0 %}style="display:none;"{% endif %}>
	{# Cart panel empty #}
		<div class="facilita-cart-empty text-center" data-component="cart.empty-message">
			<span class="facilita-cart-empty__mark" aria-hidden="true">
				<svg viewBox="0 0 48 48" role="presentation">
					<path d="M13.5 20.5h21l-1.8 18h-17.4l-1.8-18Z"/>
					<path d="M18.5 21v-3.5a5.5 5.5 0 0 1 11 0V21"/>
					<path d="M18 30c2.6 2.7 9.4 2.7 12 0"/>
				</svg>
			</span>
			<strong class="facilita-cart-empty__title">Seu próximo queridinho pode estar aqui.</strong>
			<span class="facilita-cart-empty__text">Maquiagens, cuidados e acessórios escolhidos para deixar sua rotina ainda mais bonita.</span>
			<a href="{{ store.products_url }}" class="js-modal-close js-fullscreen-modal-close facilita-cart-empty__cta">Explorar produtos</a>
		</div>
</div>
<div id="error-ajax-stock" style="display: none;">
	<div class="alert alert-warning m-3">
     	{{ "¡Uy! No tenemos más stock de este producto para agregarlo al carrito. Si querés podés" | translate }}<a href="{{ store.products_url }}" class="btn-link font-small ml-1">{{ "ver otros acá" | translate }}</a>
    </div>
</div>

<div class="cart-row">
	<div class="js-visible-on-cart-filled facilita-cart-assurance" {% if cart.items_count == 0 %}style="display:none;"{% endif %}>
		<span>10% off no Pix</span>
		<i aria-hidden="true"></i>
		<span>Compra protegida</span>
	</div>
    {% include "snipplets/cart-totals.tpl" %}
</div>
