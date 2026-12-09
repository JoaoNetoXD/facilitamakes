{# Comunidade Facilita com o feed oficial da API do Instagram da Nuvemshop.
   Nenhuma imagem ou texto substituto fica gravado: os posts entram direto por data-ig-feed. #}
{% set facilita_instagram_ready = settings.show_instafeed and store.instagram and store.hasInstagramToken() %}
{% set facilita_instagram_url = store.instagram ? store.instagram : 'https://www.instagram.com/facilitamakeseacessorios/' %}
{% set facilita_instagram_user = store.instagram ? store.instagram|split('/')|last : 'facilitamakeseacessorios' %}

<section id="instagram"
         class="facilita-instagram{% if not facilita_instagram_ready %} facilita-instagram--compact{% endif %}"
         data-store="home-instagram-feed"
         aria-labelledby="facilita-instagram-title">
    <div class="facilita-container">
        <div class="facilita-instagram__header">
            <div>
                <p class="facilita-label facilita-label--muted">Instagram</p>
                <h2 id="facilita-instagram-title" class="facilita-instagram__title">
                    Nos acompanhe <em>de perto</em>
                </h2>
            </div>
            <a href="{{ facilita_instagram_url }}"
               target="_blank"
               rel="noopener noreferrer"
               class="facilita-btn-ghost">
                @{{ facilita_instagram_user }}
            </a>
        </div>

        {% if facilita_instagram_ready %}
            <div class="facilita-instagram__native js-ig-success" aria-live="polite">
                <div class="facilita-instagram__native-slider js-swiper-instafeed swiper-container">
                    <div class="swiper-wrapper"
                         data-ig-feed
                         data-ig-items-count="6"
                         data-ig-item-class="swiper-slide"
                         data-ig-link-class="instafeed-link facilita-instagram__post m-0"
                         data-ig-image-class="instafeed-img w-100 fade-in"
                         data-ig-aria-label="{{ 'Publicación de Instagram de' | translate }} {{ store.name }}"
                         style="display: none;">
                    </div>
                </div>
            </div>
        {% endif %}
    </div>
</section>
