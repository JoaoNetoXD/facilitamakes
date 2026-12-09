<a href="#" {% if media.isVideo %}data-video_id="{{ media.id }}"{% endif %} class="js-product-thumb {% if loop.last and last_open_modal %}js-product-thumb-modal{% endif %} product-thumb d-block position-relative mr-3 mr-md-0 mb-md-3 {% if loop.first %}selected{% endif %}" style="padding-bottom: {{ media.dimensions['height'] / media.dimensions['width'] * 100}}%;" data-thumb-loop="{{loop.index0}}">
    {% if media.isImage %}
        <img data-sizes="auto" src="{{ 'images/empty-placeholder.png' | static_url }}" data-srcset='{{  media | product_image_url('small') }} 240w, {{  media | product_image_url('medium') }} 320w' class="img-absolute img-absolute-centered lazyautosizes lazyload" alt="{{ media.alt | default(product.name) }}" />
    {% else %}
        <div class="video-player-icon video-player-icon-small">
            <svg class="icon-inline icon-2x svg-icon-text"><use xlink:href="#play"/></svg>
        </div>
        <img alt="{{ 'Video de' | translate }} {% if template != 'product' %}{{ product.name }}{% else %}{{ store.name }}{% endif %}" data-sizes="auto" src="{{ 'images/empty-placeholder.png' | static_url }}" data-src="{{ media.thumbnail }}" class="img-absolute img-absolute-centered lazyautosizes lazyload"/>
    {% endif %}
</a>
