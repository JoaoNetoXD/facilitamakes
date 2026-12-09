<section class="facilita-account">
    <div class="container">
        {% embed "snipplets/page-header.tpl" %}
            {% block page_header_text %}Minha conta{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">Seus dados, endereços e pedidos em um só lugar</p>

        <div class="facilita-account__dashboard">
            <aside class="facilita-account__dashboard-side">
                <h4 class="facilita-account__side-title">Dados pessoais</h4>
                <p class="facilita-account__side-info">
                    <strong class="d-block mb-1">{{ customer.name }}</strong>
                    <span class="d-block mb-1">{{ customer.email }}</span>
                    {% if customer.phone %}<span class="d-block mb-1"><strong>Telefone:</strong> {{ customer.phone }}</span>{% endif %}
                    {% if customer.cpf_cnpj %}<span class="d-block mb-1"><strong>CPF/CNPJ:</strong> {{ customer.cpf_cnpj | format_id_number(customer.billing_country) }}</span>{% endif %}
                </p>
                <a href="{{ store.customer_info_url }}" class="btn-link d-inline-block mb-3">Editar dados</a>

                {% if customer.default_address %}
                    <h4 class="facilita-account__side-title">Endereço principal</h4>
                    <p class="facilita-account__side-info">{{ customer.default_address | format_address_short }}</p>
                    <a href="{{ store.customer_address_url(customer.default_address) }}" class="btn-link d-inline-block mb-1">Editar endereço</a>
                    <a href="{{ store.customer_addresses_url }}" class="btn-link d-inline-block">Ver outros endereços</a>
                {% endif %}

                <a href="{{ store.customer_logout_url }}" class="btn btn-default py-2 px-4 d-inline-block mt-3">Sair da conta</a>
            </aside>

            <div class="facilita-account__dashboard-main">
                <h4 class="facilita-account__side-title">Meus pedidos</h4>
                <div class="row" data-store="account-orders">
                    {% if customer.orders %}
                        {% if customer.ordersCount > 50 %}
                            <div class="col-12 h4 mb-3">Últimas 50 compras</div>
                        {% endif %}
                        {% for order in customer.orders %}
                            {% set add_checkout_link = order.pending %}
                            <div class="col-md-6 mb-3" data-store="account-order-item-{{ order.id }}">
                                {% embed "snipplets/card.tpl" with{card_footer: true, card_custom_class: 'card-collapse mb-0', card_collapse: true} %}
                                    {% block card_head %}
                                        <div class="row">
                                            <div class="col">
                                                <a class="btn-link" href="{{ store.customer_order_url(order) }}"><strong>Pedido #{{ order.number }}</strong></a>
                                            </div>
                                            <div class="js-card-collapse-toggle col text-right">
                                                <p class="m-0"><small>{{ order.date | i18n_date('%d/%m/%Y') }}</small></p>
                                            </div>
                                        </div>
                                    {% endblock %}
                                    {% block card_body %}
                                    <div class="row">
                                        <div class="col-7">
                                            <p class="mb-2"><strong>Pagamento:</strong> <span class="{{ order.payment_status }}">{{ (order.payment_status == 'pending' ? 'Pendente' : (order.payment_status == 'authorized' ? 'Autorizado' : (order.payment_status == 'paid' ? 'Pago' : (order.payment_status == 'voided' ? 'Cancelado' : (order.payment_status == 'refunded' ? 'Reembolsado' : 'Abandonado'))))) }}</strong></span></p>
                                            <p class="mb-3"><strong>Envio:</strong> <strong>{{ (order.shipping_status == 'fulfilled' ? 'Enviado' : 'Não enviado') }}</strong></p>
                                            <div class="mb-2">
                                                <h4 class="font-large mb-2"><strong>Total</strong> {{ order.total | money }}</h4>
                                                <a class="btn-link d-block" href="{{ store.customer_order_url(order) }}">Ver detalhes &rsaquo;</a>
                                            </div>
                                        </div>
                                        <div class="col-5">
                                            <div class="card-img-square-container">
                                                {% for item in order.items %}
                                                    {% if loop.first %}
                                                        {% if loop.length > 1 %}
                                                            <span class="card-img-pill">{{ loop.length }} produtos</span>
                                                        {% endif %}
                                                        {{ item.featured_image | product_image_url("") | img_tag(item.featured_image.alt, {class: 'card-img-square'}) }}
                                                    {% endif %}
                                                {% endfor %}
                                            </div>
                                        </div>
                                    </div>
                                    {% endblock %}
                                    {% block card_foot %}
                                        {% if add_checkout_link %}
                                            <a class="btn btn-primary btn-medium d-block" href="{{ order.checkout_url | add_param('ref', 'orders_list') }}" target="_blank">Pagar agora</a>
                                        {% elseif order.order_status_url != null %}
                                            <a class="btn btn-primary btn-medium d-block" href="{{ order.order_status_url | add_param('ref', 'orders_list') }}" target="_blank">{% if 'Correios' in order.shipping_name %}Rastrear entrega{% else %}Acompanhar pedido{% endif %}</a>
                                        {% endif %}
                                    {% endblock %}
                                {% endembed %}
                            </div>
                        {% endfor %}
                    {% else %}
                    <div class="col text-center facilita-account__empty">
                        <p class="my-2">Você ainda não fez nenhuma compra.</p>
                        <a href="{{ store.url }}" class="btn btn-primary btn-block mt-2">Ir para a loja</a>
                    </div>
                    {% endif %}
                </div>
            </div>
        </div>
    </div>
</section>