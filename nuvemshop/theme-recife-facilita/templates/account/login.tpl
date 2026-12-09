<section class="facilita-account facilita-account--login">
    <div class="container">
        {% embed "snipplets/page-header.tpl" with {container: false, padding: false} %}
            {% block page_header_text %}Entrar na <em>Facilita.</em>{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-account__eyebrow">Seus pedidos, favoritos e endereços em um só lugar.</p>

        <div class="facilita-account__grid">
            <div class="facilita-account__form">
                {{ component('forms/account/login' , {
                    validation_classes: {
                        link: 'btn-link font-small ml-1',
                        text_align: 'text-center',
                        text_size: 'font-small',
                    },
                    spacing_classes: {
                        top_2x: 'mt-2',
                        bottom_2x: 'mb-2',
                        bottom_3x: 'mb-3',
                        bottom_4x: 'mb-4',
                    },
                    form_classes: {
                        facebook_login: 'btn btn-secondary d-block mb-4',
                        password_toggle: 'btn',
                        input_help_align: 'text-right',
                        input_help_link: 'btn-link btn-link font-small mb-2 mr-1',
                        help_align: 'text-center',
                        help_text_size: 'font-small',
                        help_link: 'btn-link btn-link font-small mb-2 ml-1',
                        submit: 'btn btn-primary btn-big btn-block',
                        submit_spinner: 'icon-inline icon-spin svg-icon-mask ml-2'
                    }})
                }}
            </div>
            <aside class="facilita-account__perks" aria-label="Vantagens da sua conta Facilita">
                <p class="facilita-account__perks-title">Por que ter uma conta?</p>
                <ul>
                    <li><span>01</span><strong>Pedidos em um clique</strong><p>Seus dados e endereços salvos pra finalizar mais rápido.</p></li>
                    <li><span>02</span><strong>Histórico e rastreio</strong><p>Acompanhe cada compra até chegar na sua porta.</p></li>
                    <li><span>03</span><strong>Clube Facilita</strong><p>Acesso antecipado a lançamentos e ofertas exclusivas.</p></li>
                    <li><span>04</span><strong>Sua lista de queridinhos</strong><p>Salve produtos pra voltar sempre que quiser.</p></li>
                </ul>
                <p class="facilita-account__new">Ainda não tem conta? <a href="{{ store.customer_register_url }}" class="btn-link">Crie em menos de 1 minuto</a>.</p>
            </aside>
        </div>
    </div>
</section>
