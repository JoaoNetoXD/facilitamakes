{% set description_content = product.description is not empty or settings.show_product_fb_comment_box %}
<div class="facilita-product-description-flow{% if not description_content %} mt-2 mt-md-0{% endif %} pb-md-4" data-store="product-description-{{ product.id }}">

    {# Product description #}

    {% if product.description is not empty %}
        <h6 class="font-body mb-4">{{ "Descripción" | translate }}</h6>
        <div class="user-content font-small mb-4">
            {{ product.description }}
        </div>
    {% endif %}
    {{ component('nubesdk-slot', { type: "after_product_description" }) }}

    {% if settings.show_product_fb_comment_box %}
        <div class="fb-comments section-fb-comments mb-3" data-href="{{ product.social_url }}" data-num-posts="5" data-width="100%"></div>
    {% endif %}
    {% include 'snipplets/social/social-share.tpl' %}

</div>
