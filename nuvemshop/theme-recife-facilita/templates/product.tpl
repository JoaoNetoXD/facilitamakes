<div id="single-product" class="facilita-product-view js-has-new-shipping js-product-detail js-product-container js-shipping-calculator-container pb-4 pt-md-4 pb-md-3" data-variants="{{product.variants_object | json_encode }}" data-store="product-detail">
    <div class="container facilita-product-view__container pt-md-1">
        <div class="row facilita-product-view__grid">
            <div class="col-md-7 pb-4 facilita-product-view__gallery">
                {% include 'snipplets/product/product-image.tpl' %}
            </div>
            <div class="col facilita-product-view__info" data-store="product-info-{{ product.id }}">
                <div class="facilita-product-view__panel">
                    {% include 'snipplets/product/product-form.tpl' %}
                </div>
            </div>
        </div>

        <div class="facilita-product-view__description-row">
            {% include 'snipplets/product/product-description.tpl' %}
        </div>
    </div>

</div>

{# Real customer reviews placed directly after the product details and before suggested products. #}
{% include 'snipplets/product/product-reviews.tpl' %}

{# Honest upsell placed outside #single-product so variant changes never overwrite its prices or stock states. #}
{% include 'snipplets/product/product-upsell.tpl' %}

{# Related products #}
{% include 'snipplets/product/product-related.tpl' %}
