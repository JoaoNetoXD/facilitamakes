{% set input_class = search_modal ? 'background-secondary' : '' %}
{% set submit_class = search_modal ? 'mr-2' : '' %}
{% set suggestions_container_class = search_modal ? '' : 'card mt-2' %}

{% if search_modal %}
    <div class="facilita-search-modal__intro">
        <div>
            <span>Busca Facilita</span>
            <p>O que você procura hoje?</p>
        </div>
        <a href="#" class="js-modal-close js-fullscreen-modal-close facilita-search-modal__close" aria-label="Fechar busca">Fechar</a>
    </div>
{% endif %}

{{ component('search/search-form', {
    placeholder_text: 'Digite um produto, marca ou categoria',
    form_classes: { 
        input_group: 'm-0', 
        input: input_class, 
        submit: 'svg-icon-mask ' ~ submit_class, 
        delete_content: 'svg-icon-mask',  
        search_suggestions_container: suggestions_container_class}
    }) 
}}

{% if search_modal %}
    <div class="facilita-search-modal__popular">
        <span>Buscas populares</span>
        <div>
            <a href="/maquiagem/">Maquiagem</a>
            <a href="/skincare/">Skincare</a>
            <a href="/base/">Bases</a>
            <a href="/corretivos/">Corretivos</a>
            <a href="/blushes/">Blushes</a>
            <a href="/gloss/">Gloss</a>
            <a href="/batom/">Batons</a>
            <a href="/olhos/">Olhos</a>
            <a href="/mascaras-de-cilios/">Máscaras</a>
            <a href="/pinceis/">Pincéis</a>
            <a href="/esponjas/">Esponjas</a>
            <a href="/solar/">Proteção Solar</a>
        </div>
    </div>
{% endif %}
