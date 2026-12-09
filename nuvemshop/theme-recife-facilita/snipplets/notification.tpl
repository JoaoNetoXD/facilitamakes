{# Cookie validation #}

{% if show_cookie_banner and not params.preview and not should_omit_consent_management %}
    <div class="js-notification js-notification-cookie-banner notification notification-fixed-bottom notification-above notification-primary facilita-cookie" style="display: none;" role="region" aria-label="Aviso de privacidade e cookies">
        <div class="facilita-cookie__inner">
            <span class="facilita-cookie__mark" aria-hidden="true"></span>
            <div class="facilita-cookie__copy">
                <strong>Sua experiência, com transparência.</strong>
                <p>Usamos cookies para facilitar sua navegação e tornar sua compra mais segura.</p>
                <a class="facilita-cookie__privacy" href="/politica-de-privacidade/">Política de privacidade</a>
            </div>
            <a href="#" role="button" class="js-notification-close js-acknowledge-cookies btn facilita-cookie__accept" data-amplitude-event-name="cookie_banner_acknowledge_click">Continuar</a>
        </div>
    </div>
{% endif %}

{% if order_notification and status_page_url_notification %}
    <div class="js-notification js-notification-status-page notification notification-primary notification-order notification-fixed" style="display:none;" data-url="{{ status_page_url_notification }}">
        <div class="container px-0">
            <div class="d-flex align-items-center">
                <div class="col px-0">
                    <a class="mr-4 d-block" href="{{ status_page_url_notification }}"><span class="btn-link font-small">{{ "Seguí acá" | translate }}</span> {{ "tu última compra" | translate }}</a>
                    <a class="js-notification-close js-notification-status-page-close notification-close" href="#">
                        <svg class="icon-inline font-body"><use xlink:href="#times"/></svg>
                    </a>
                </div>
            </div>
        </div>
    </div>
{% endif %}
{% if add_to_cart %}
    {% include "snipplets/notification-cart.tpl" %}
{% endif %}
