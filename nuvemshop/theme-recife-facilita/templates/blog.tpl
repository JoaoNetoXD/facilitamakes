<section class="facilita-journal">
    <div class="container facilita-journal__header">
        <p class="facilita-journal__eyebrow">Conteúdo Facilita</p>
        {% embed "snipplets/page-header.tpl" with { breadcrumbs: true, container: false } %}
            {% block page_header_text %}Novidades para facilitar sua rotina{% endblock page_header_text %}
        {% endembed %}
        <p class="facilita-journal__lead">Beleza, cuidados e escolhas práticas, direto da nossa curadoria.</p>
    </div>
    <div class="blog-page container facilita-journal__grid">
        {% if blog.posts %}
        <div class="row">
            {% for post in blog.posts %}
                <div class="col-md-4 mb-4 facilita-journal__column">
                    {{ component(
                        'blog/blog-post-item', {
                            image_lazy: true,
                            image_lazy_js: true,
                            post_item_classes: {
                                item: 'item',
                                image_container: '',
                                image: 'img-absolute img-absolute-centered fade-in',
                                information: 'item-description pt-3',
                                title: 'item-name mb-2',
                                summary: 'mb-3 font-small',
                                read_more: 'btn-link btn-link-primary',
                            },
                        })
                    }}
                </div>
            {% endfor %}
        </div>
        {% include 'snipplets/grid/pagination.tpl' with {'pages': blog.pages} %}
        {% else %}
            <div class="facilita-journal__empty">
                <span class="facilita-journal__empty-mark" aria-hidden="true"></span>
                <h2>A curadoria continua na loja.</h2>
                <p>Enquanto preparamos as próximas novidades, encontre maquiagens, skincare, pincéis e acessórios escolhidos pela Facilita.</p>
                <a class="btn btn-primary" href="{{ store.products_url }}">Ver produtos</a>
            </div>
        {% endif %}
    </div>
</section>
