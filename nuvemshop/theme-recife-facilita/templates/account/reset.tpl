<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}Trocar sua senha{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">Vamos te enviar um e-mail pra redefinir</p>

        <div class="facilita-account__form">
            <h2 class="h6 mb-4">Coloque seu e-mail e a gente envia um link pra você criar uma nova senha.</h2>

            {% if success %}
                <div class="alert alert-success">Pronto! Enviamos um e-mail pra {{ email }}.</div>
            {% endif %}

            {% embed "snipplets/forms/form.tpl" with{form_id: 'resetpass-form', submit_custom_class: 'btn-block', submit_text: 'Enviar e-mail' } %}
                {% block form_body %}
                    {% embed "snipplets/forms/form-input.tpl" with{type_email: true, input_for: 'email', input_value: email, input_name: 'email', input_id: 'email', input_label_text: 'E-mail', input_placeholder: 'seuemail@email.com' } %}
                        {% block input_label_text %}E-mail{% endblock input_label_text %}
                        {% block input_form_alert %}
                            {% if failure %}
                                <div class="alert alert-danger">Não achamos uma conta com esse e-mail. Confira a digitação e tente de novo.</div>
                            {% endif %}
                        {% endblock input_form_alert %}
                    {% endembed %}
                {% endblock %}
            {% endembed %}
        </div>
    </div>
</section>