<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}Seus endereços{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">Salve endereços para um checkout mais rápido</p>

        <div class="facilita-account__addresses">
            {% for address in customer.addresses %}
                {% if loop.first %}
                    <div class="facilita-account__address-main">
                        <h4 class="facilita-account__address-title">Principal</h4>
                {% elseif loop.index == 2 %}
                    <div class="facilita-account__address-others">
                        <h4 class="facilita-account__address-title">Outros endereços</h4>
                        <div class="row">
                {% endif %}

                        {% if not loop.first %}
                            <div class="col-md-6 mb-3">
                                <div class="facilita-account__address-card">
                        {% endif %}
                                    <div class="facilita-account__address-head">
                                        <strong>{{ address.name }}</strong>
                                        <a href="{{ store.customer_address_url(address) }}" class="btn-link font-small">Editar</a>
                                    </div>
                                    <p class="font-small mb-0">{{ address | format_address }}</p>
                        {% if not loop.first %}
                                </div>
                            </div>
                        {% endif %}
                {% if not loop.first and loop.last %}
                        </div>
                {% endif %}
                {% if loop.first %}
                        <a class="btn-link d-inline-block mt-2" href="{{ store.customer_new_address_url }}">Adicionar um novo endereço</a>
                    </div>
                {% elseif loop.last %}
                    </div>
                {% endif %}
            {% else %}
                <div class="facilita-account__empty">
                    <p>Você ainda não tem endereços salvos.</p>
                    <a class="btn btn-primary" href="{{ store.customer_new_address_url }}">Adicionar endereço</a>
                </div>
            {% endfor %}
        </div>
    </div>
</section>