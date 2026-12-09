{% if options %}
    
    {% if store.show_shipping_emergency_message %}
        <div class="alert alert-warning mb-4">{{ store.shipping_emergency_message }}</div> 
    {% endif %}

    <div class="{% if cart.items_count > 0 and not cart.free_shipping.cart_has_free_shipping %}js-product-shipping-label{% endif %} font-small mb-2" style="display: none;">
        {{ 'Opciones para tu compra <strong>si sumás este producto</strong>.' | translate }}
    </div>

    {# Collect all real delivery options and prioritize: Motoboy (if available) + Correios Mini (or cheapest) + SEDEX (max 2 carrier options + Motoboy) #}
    {% set facilita_all_delivery = [] %}
    {% set facilita_seen_codes = [] %}

    {% for option in options_to_show if option.shipping_type == 'ship' or option.shipping_type == 'delivery' or (option.method == 'table' and option.shipping_type == 'custom') %}
        {% set facilita_all_delivery = facilita_all_delivery | merge([option]) %}
        {% set facilita_seen_codes = facilita_seen_codes | merge([option.code]) %}
    {% endfor %}

    {% for option in options_to_hide if option.shipping_type == 'ship' or option.shipping_type == 'delivery' or (option.method == 'table' and option.shipping_type == 'custom') %}
        {% if option.code not in facilita_seen_codes %}
            {% set facilita_all_delivery = facilita_all_delivery | merge([option]) %}
            {% set facilita_seen_codes = facilita_seen_codes | merge([option.code]) %}
        {% endif %}
    {% endfor %}

    {% set facilita_motoboy_options = [] %}
    {% set facilita_mini_options = [] %}
    {% set facilita_sedex_options = [] %}
    {% set facilita_other_carrier_options = [] %}

    {% for option in facilita_all_delivery %}
        {% set opt_label = ((option.short_name | default('')) ~ ' ' ~ (option.name | default(''))) | lower %}
        {% if 'motoboy' in opt_label or 'moto' in opt_label or 'entrega local' in opt_label %}
            {% set facilita_motoboy_options = facilita_motoboy_options | merge([option]) %}
        {% elseif 'mini' in opt_label %}
            {% set facilita_mini_options = facilita_mini_options | merge([option]) %}
        {% elseif 'sedex' in opt_label %}
            {% set facilita_sedex_options = facilita_sedex_options | merge([option]) %}
        {% else %}
            {% set facilita_other_carrier_options = facilita_other_carrier_options | merge([option]) %}
        {% endif %}
    {% endfor %}

    {% set facilita_primary_delivery = [] %}
    {% set facilita_primary_codes = [] %}

    {# 1. Always show Motoboy when available for the region #}
    {% for option in facilita_motoboy_options %}
        {% if option.code not in facilita_primary_codes %}
            {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
            {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
        {% endif %}
    {% endfor %}

    {% set facilita_carrier_slots = 0 %}

    {# 2. Prefer Correios Mini when available; otherwise pick cheapest other option first #}
    {% if facilita_mini_options | length > 0 %}
        {% for option in facilita_mini_options %}
            {% if facilita_carrier_slots < 1 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
        {# Pair Mini with cheapest alternative if cheaper, or SEDEX for speed #}
        {% for option in facilita_sedex_options %}
            {% if facilita_carrier_slots < 2 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
        {% for option in facilita_other_carrier_options %}
            {% if facilita_carrier_slots < 2 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
    {% else %}
        {# No Correios Mini: show cheapest available option + SEDEX (max 2 carriers) #}
        {% for option in facilita_other_carrier_options %}
            {% if facilita_carrier_slots < 1 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
        {% for option in facilita_sedex_options %}
            {% if facilita_carrier_slots < 2 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
        {% for option in facilita_other_carrier_options %}
            {% if facilita_carrier_slots < 2 and option.code not in facilita_primary_codes %}
                {% set facilita_primary_delivery = facilita_primary_delivery | merge([option]) %}
                {% set facilita_primary_codes = facilita_primary_codes | merge([option.code]) %}
                {% set facilita_carrier_slots = facilita_carrier_slots + 1 %}
            {% endif %}
        {% endfor %}
    {% endif %}

    {% set facilita_secondary_delivery = [] %}
    {% for option in facilita_all_delivery %}
        {% if option.code not in facilita_primary_codes %}
            {% set facilita_secondary_delivery = facilita_secondary_delivery | merge([option]) %}
        {% endif %}
    {% endfor %}

    {% set has_featured_shipping = facilita_primary_delivery | length > 0 %}
    {% set has_non_featured_shipping = facilita_secondary_delivery | length > 0 %}

    {# Pickup featured options #}

    {% set has_non_featured_pickup = false %}
    {% set has_featured_pickup = false %}

    {# Check for only pickup featured options #}

    {% for option in options_to_show if option.shipping_type == 'pickup' and option.method != 'branch' %}
        {% if option |length >= 1 %}
            {% set has_featured_pickup = true %}
        {% endif %}
    {% endfor %}

    {# Check for only non featured pickup options #}

    {% for option in options_to_hide if option.shipping_type == 'pickup' and option.method != 'branch' %}
        {% if option |length >= 1 %}
            {% set has_non_featured_pickup = true %}
        {% endif %}
    {% endfor %}

    {# Shipping options #}

    {% if has_featured_shipping %}

        <div class="facilita-shipping-group-title font-small font-weight-bold mb-2">
            {{ "Envío a domicilio" | translate }}
        </div>

        <ul class="radio-button-container list-unstyled {% if has_featured_pickup %}mb-2{% else %}mb-2{% endif %}">

            {# List curated primary delivery options (max 2 carriers + Motoboy when available) #}

            {% for option in facilita_primary_delivery %}
                {% include "snipplets/shipping/shipping-calculator-item.tpl" with {'featured_option': true} %}
            {% endfor %}

            {% if has_non_featured_shipping %}

                <div class="js-other-shipping-options float-left w-100" style="display: none;">

                    {# List remaining delivery options #}

                    {% for option in facilita_secondary_delivery %}
                        {% include "snipplets/shipping/shipping-calculator-item.tpl" %}
                    {% endfor %}
                </div>

                <div class="js-toggle-more-shipping-options js-show-more-shipping-options d-inline-block w-100 my-1 text-center">
                    <a href="#" class="btn-link font-small">
                        <span class="js-shipping-see-more">
                            {{ 'Ver más opciones de envío' | translate }} ({{ facilita_secondary_delivery | length }})
                        </span>
                        <span class="js-shipping-see-less" style="display: none;">
                            {{ 'Ver menos opciones de envío' | translate }}
                        </span>
                    </a>
                </div>

            {% endif %}

        </ul>

    {% endif %}

    {# Pickup options #}

    {% if has_featured_pickup %}

        <div class="facilita-shipping-group-title font-small font-weight-bold mb-2">
            {{ "Retirar por" | translate }}
        </div>

        <ul class="radio-button-container list-unstyled mb-2">

            {# List only pickup featured options #}

            {% for option in options_to_show if option.shipping_type == 'pickup' and option.method != 'branch' %}
                {% include "snipplets/shipping/shipping-calculator-item.tpl" with {'featured_option': true, 'pickup' : true} %}
            {% endfor %}

            {% if has_non_featured_pickup %}

                <div class="js-other-pickup-options list-unstyled p-0 w-100" style="display: none;">

                    {# List only pickup non featured options #}

                    {% for option in options_to_hide if option.shipping_type == 'pickup' and option.method != 'branch' %}
                        {% include "snipplets/shipping/shipping-calculator-item.tpl" with {'pickup' : true}  %}
                    {% endfor %}
                </div>

                <div class="js-toggle-more-shipping-options js-show-other-pickup-options d-inline-block w-100 my-1 text-center">
                    <a href="#" class="btn-link font-small">
                        <span class="js-shipping-see-more">
                            {{ 'Ver más opciones de retiro' | translate }}
                        </span>
                        <span class="js-shipping-see-less" style="display: none;">
                            {{ 'Ver menos opciones de retiro' | translate }}
                        </span>
                    </a>
                </div>

            {% endif %}
        </ul>

    {% endif %}

    {% if store.has_smart_dates and show_time %}
        <div class="facilita-shipping-holiday-note font-small mb-1">{{"El tiempo de entrega <strong>no considera feriados</strong>." | translate}}</div>
    {% endif %}
{% else %}
<span>{{"No hay costos de envío para el código postal dado." | translate}}</span>
{% endif %}

{# Don't remove this #}
<input type="hidden" name="after_calculation" value="1"/>
<input type="hidden" name="zipcode" value="{{zipcode}}"/>
