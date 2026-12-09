<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}Seus dados{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">Mantenha seu cadastro atualizado</p>

        <div class="facilita-account__grid">
            <div class="facilita-account__form">
                {% embed "snipplets/forms/form.tpl" with{form_id: 'info-form', submit_custom_class: 'btn-block', submit_text: 'Salvar alterações' } %}
                    {% block form_body %}

                        {% embed "snipplets/forms/form-input.tpl" with{type_text: true, input_for: 'name', input_value: result.name | default(customer.name), input_name: 'name', input_id: 'name', input_label_text: 'Nome completo' } %}
                            {% block input_form_alert %}
                                {% if result.errors.name %}
                                    <div class="notification-danger notification-left">Precisamos do seu nome pra finalizar a compra.</div>
                                {% endif %}
                            {% endblock input_form_alert %}
                        {% endembed %}

                        {% embed "snipplets/forms/form-input.tpl" with{type_email: true, input_for: 'email', input_value: result.email | default(customer.email), input_name: 'email', input_id: 'email', input_label_text: 'E-mail' } %}
                            {% block input_form_alert %}
                                {% if result.errors.email == 'exists' %}
                                    <div class="notification-danger notification-left">Já existe uma conta com este e-mail. Tente outro.</div>
                                {% elseif result.errors.email %}
                                    <div class="notification-danger notification-left">Precisamos do seu e-mail pra continuar.</div>
                                {% endif %}
                            {% endblock input_form_alert %}
                        {% endembed %}

                        {% embed "snipplets/forms/form-input.tpl" with{type_tel: true, input_for: 'phone', input_value: result.phone | default(customer.phone), input_name: 'phone', input_id: 'phone', input_label_text: 'Telefone (opcional)' } %}
                        {% endembed %}
                    {% endblock %}
                {% endembed %}
                <p class="mt-3 text-center"><a href="{{ store.customer_reset_password_url }}" class="btn-link font-small">Quero trocar minha senha</a></p>
            </div>
            <aside class="facilita-account__perks" aria-label="Por que manter o cadastro atualizado">
                <p class="facilita-account__perks-title">Por que vale a pena</p>
                <ul>
                    <li><span>01</span><strong>Entrega sem erro</strong><p>Telefone e nome corretos evitam problemas com a transportadora.</p></li>
                    <li><span>02</span><strong>Comunicação direta</strong><p>Receba status do pedido e avisos do Clube Facilita.</p></li>
                    <li><span>03</span><strong>Recuperação de conta</strong><p>E-mail atualizado permite recuperar o acesso se precisar.</p></li>
                </ul>
            </aside>
        </div>
    </div>
</section>