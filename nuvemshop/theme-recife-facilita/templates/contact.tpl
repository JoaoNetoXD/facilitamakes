{% set is_order_cancellation = order_cancellation %}
{% set form_title = is_order_cancellation ? 'Pediu o cancelamento da sua última compra?' : 'Fale com a Facilita' %}

<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}{{ form_title }}{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">{{ is_order_cancellation ? 'Tem até 10 dias depois de receber' : 'Atendimento humano, sem robô' }}</p>

        {% if is_order_cancellation %}
            <div class="facilita-account__form">
                <p data-component="order-cancellation-disclaimer">Se você se arrependeu, pode pedir o cancelamento enviando este formulário. Você tem até 10 dias corridos a partir do recebimento do produto.</p>
                <a class="btn-link" href="{{ status_page_url_regret }}"><strong>Ver detalhes da compra &rsaquo;</strong></a>

                {% if store.whatsapp or store.phone or store.email %}
                    <hr>
                    <p class="mb-2">Prefere falar com a gente agora?</p>
                    {% include "snipplets/contact-links.tpl" with {with_icons: true, phone_and_mail_only: true} %}
                {% endif %}
            </div>
        {% else %}
            <div class="facilita-account__grid">
                <div class="facilita-account__form">
                    {% if store.contact_intro %}
                        <p class="facilita-account__lead">{{ store.contact_intro }}</p>
                    {% endif %}
                    {% if contact and contact.type == 'contact' %}
                        {% if contact.success %}
                            <div class="alert alert-success mb-3" role="status">
                                <strong>Mensagem enviada com sucesso!</strong> Em breve nossa equipe entra em contato com você.
                            </div>
                        {% else %}
                            <div class="alert alert-danger mb-3" role="alert">
                                Não conseguimos enviar sua mensagem agora. Confira os campos e tente novamente.
                            </div>
                        {% endif %}
                    {% endif %}
                    <form id="contact-form" action="/winnie-pooh" method="post" onsubmit="this.setAttribute('action', '');" data-store="contact-form">
                        <input type="hidden" value="contact" name="type"/>
                        <div class="winnie-pooh" style="display: none;">
                            <label for="winnie-pooh-contact">{{ "No completar este campo" | translate }}</label>
                            <input id="winnie-pooh-contact" type="text" name="winnie-pooh"/>
                        </div>
                        <div class="row">
                            <div class="col-12 mb-3">
                                <label for="contact-name">Seu nome</label>
                                <input id="contact-name" type="text" name="name" class="form-control" required>
                            </div>
                            <div class="col-12 mb-3">
                                <label for="contact-email">E-mail</label>
                                <input id="contact-email" type="email" name="email" class="form-control" required>
                            </div>
                            <div class="col-12 mb-3">
                                <label for="contact-phone">Telefone (opcional)</label>
                                <input id="contact-phone" type="tel" name="phone" class="form-control">
                            </div>
                            <div class="col-12 mb-3">
                                <label for="contact-message">Como podemos ajudar?</label>
                                <textarea id="contact-message" name="message" rows="5" class="form-control" required></textarea>
                            </div>
                        </div>
                        <button type="submit" name="contact" class="btn btn-primary btn-medium">Enviar mensagem</button>
                    </form>
                </div>

                <aside class="facilita-account__perks" aria-label="Canais de atendimento">
                    <p class="facilita-account__perks-title">Outros canais</p>
                    {% include "snipplets/contact-links.tpl" with {with_icons: true, phone_and_mail_only: true} %}

                    <p class="facilita-account__perks-title mt-4">Onde estamos</p>
                    {% if store.address %}
                        <p class="font-small">{{ store.address | format_address }}</p>
                    {% endif %}
                    {% if store.blog %}
                        <a href="{{ store.blog }}" class="btn-link">Acompanhe o blog Facilita</a>
                    {% endif %}
                </aside>
            </div>
        {% endif %}
    </div>
</section>
