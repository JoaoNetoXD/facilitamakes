{# Truthful service advantages. No fabricated reviews or numbers. #}
{% set facilita_has_real_reviews = false %}
{% for facilita_review_key in ['testimonial_01', 'testimonial_02', 'testimonial_03', 'testimonial_04'] %}
    {% set facilita_review_image = (facilita_review_key ~ '.jpg') | has_custom_image %}
    {% set facilita_review_name = attribute(settings, facilita_review_key ~ '_name') %}
    {% set facilita_review_text = attribute(settings, facilita_review_key ~ '_description') %}
    {% if facilita_review_image or facilita_review_name or facilita_review_text %}
        {% set facilita_has_real_reviews = true %}
    {% endif %}
{% endfor %}

{% if facilita_has_real_reviews %}
<section class="facilita-reviews" data-store="home-testimonials" aria-labelledby="facilita-reviews-title">
    <div class="facilita-container">
        <header class="facilita-reviews__header">
            <p class="facilita-label facilita-label--muted facilita-label--centered">Experiências reais</p>
            <h2 id="facilita-reviews-title" class="facilita-reviews__title">Quem compra, <em>conta.</em></h2>
        </header>

        <div class="facilita-reviews__track" role="list">
            {% for facilita_review_key in ['testimonial_01', 'testimonial_02', 'testimonial_03', 'testimonial_04'] %}
                {% set facilita_review_image = (facilita_review_key ~ '.jpg') | has_custom_image %}
                {% set facilita_review_name = attribute(settings, facilita_review_key ~ '_name') %}
                {% set facilita_review_text = attribute(settings, facilita_review_key ~ '_description') %}
                {% if facilita_review_image or facilita_review_name or facilita_review_text %}
                    <article class="facilita-review" role="listitem">
                        {% if facilita_review_image %}
                            <img class="facilita-review__avatar lazyload"
                                 src="{{ 'images/empty-placeholder.png' | static_url }}"
                                 data-src="{{ (facilita_review_key ~ '.jpg') | static_url | settings_image_url('medium') }}"
                                 alt="{% if facilita_review_name %}{{ facilita_review_name }}{% else %}Cliente Facilita{% endif %}"
                                 width="350" height="350" loading="lazy" decoding="async">
                        {% endif %}
                        <span class="facilita-review__mark" aria-hidden="true">“</span>
                        {% if facilita_review_text %}<blockquote>{{ facilita_review_text }}</blockquote>{% endif %}
                        {% if facilita_review_name %}<cite>{{ facilita_review_name }}</cite>{% endif %}
                    </article>
                {% endif %}
            {% endfor %}
        </div>
    </div>
</section>
{% else %}
<section class="facilita-proof" data-store="facilita-home-social-proof" aria-labelledby="facilita-proof-title">
    <div class="facilita-container">
        <div class="facilita-proof__heading">
            <p class="facilita-label facilita-label--muted facilita-label--centered">
                <svg class="facilita-label__mark facilita-gold-strong" aria-hidden="true"><use xlink:href="#facilita-mark"/></svg>
                Do seu jeito
            </p>
            <h2 id="facilita-proof-title" class="facilita-proof__title">
                Comprar ficou mais simples <em>com a Facilita.</em>
            </h2>
        </div>

        <div class="facilita-proof__grid">
            <a class="facilita-proof__card"
               href="https://wa.me/5589981079259?text=Oi!%20Quero%20ajuda%20para%20escolher"
               target="_blank" rel="noopener noreferrer">
                <span class="facilita-proof__quote-mark" aria-hidden="true">01</span>
                <span class="facilita-proof__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 10h8M8 14h5"/><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/></svg>
                </span>
                <span class="facilita-proof__card-copy">
                    <strong class="facilita-proof__service-title">Ajuda para escolher</strong>
                    <span class="facilita-proof__text">Converse com a nossa equipe.</span>
                </span>
                <span class="facilita-proof__service-link">WhatsApp <b aria-hidden="true">→</b></span>
            </a>

            <a class="facilita-proof__card" href="/#contato">
                <span class="facilita-proof__quote-mark" aria-hidden="true">02</span>
                <span class="facilita-proof__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 9h16v11H4zM3 9l2-5h14l2 5"/><path d="M8 13h3v7"/></svg>
                </span>
                <span class="facilita-proof__card-copy">
                    <strong class="facilita-proof__service-title">Retire na loja</strong>
                    <span class="facilita-proof__text">Em São Raimundo Nonato.</span>
                </span>
                <span class="facilita-proof__service-link">Ver endereço <b aria-hidden="true">→</b></span>
            </a>

            <a class="facilita-proof__card" href="/entregas-e-retirada/">
                <span class="facilita-proof__quote-mark" aria-hidden="true">03</span>
                <span class="facilita-proof__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>
                </span>
                <span class="facilita-proof__card-copy">
                    <strong class="facilita-proof__service-title">Entrega nacional</strong>
                    <span class="facilita-proof__text">Receba em todo o Brasil.</span>
                </span>
                <span class="facilita-proof__service-link">Como funciona <b aria-hidden="true">→</b></span>
            </a>
        </div>
    </div>
</section>
{% endif %}
