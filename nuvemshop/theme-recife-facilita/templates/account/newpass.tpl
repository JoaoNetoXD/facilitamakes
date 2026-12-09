{% set is_account_activation = action == 'account_activation' %}
<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}{{ is_account_activation ? 'Ativar sua conta' : 'Trocar sua senha' }}{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">{{ is_account_activation ? 'Bem-vinda à Facilita — falta pouco' : 'Garanta a segurança da sua conta' }}</p>

        <div class="facilita-account__form">
            {% if link_expired %}
                {% set contact_links = store.whatsapp or store.phone or store.email %}
                <div class="mb-4">
                    {% if is_account_activation %}
                        <div class="font-big mb-1 font-weight-bold">O link de ativação expirou.</div>
                        <div>Fale com a gente pra que a gente envie um novo.</div>
                    {% else %}
                        <div class="font-big mb-1 font-weight-bold">O link de troca de senha expirou.</div>
                        <div class="mb-3">Coloque seu e-mail pra receber um novo link.</div>
                        <a href="{{ store.customer_reset_password_url }}" class="btn-link">Pedir novo link</a>
                    {% endif %}
                </div>
                {% if contact_links and is_account_activation %}
                    {% include "snipplets/contact-links.tpl" with {with_icons: true, phone_and_mail_only: true} %}
                {% endif %}
            {% else %}
                {% if failure %}
                    <div class="alert alert-danger">As senhas não conferem. Confira e tente de novo.</div>
                {% endif %}

                {% embed "snipplets/forms/form.tpl" with{form_id: 'newpass-form', submit_custom_class: 'btn-block', submit_text: (customer.password ? 'Trocar senha' : 'Ativar conta') } %}
                    {% block form_body %}
                        {% embed "snipplets/forms/form-input.tpl" with{type_password: true, input_for: 'password', input_name: 'password', input_id: 'password', input_label_text: 'Senha' } %}
                        {% endembed %}
                        {% embed "snipplets/forms/form-input.tpl" with{type_password: true, input_for: 'password_confirm', input_name: 'password_confirm', input_id: 'password_confirm', input_label_text: 'Confirmar senha' } %}
                        {% endembed %}
                    {% endblock %}
                {% endembed %}
            {% endif %}
        </div>
    </div>
</section>