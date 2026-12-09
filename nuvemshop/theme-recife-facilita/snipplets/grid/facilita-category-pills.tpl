{# Contextual quick-navigation subcategory pills using verified real store categories. #}
{% set facilita_cat_handle = (category.handle | default('')) | lower %}
{% set facilita_cat_url = (category.url | default('')) | lower %}

{% set facilita_makeup_handles = ['maquiagem', 'base', 'corretivos', 'pele', 'po-facial', 'blushes', 'iluminadores', 'labios', 'batom', 'gloss', 'olhos', 'mascaras-de-cilios', 'delineadores', 'sobrancelhas', 'paletas', 'fixadores', 'maquiagem-pele', 'maquiagem-olhos', 'contorno', 'primers', 'sombras', 'lapis-labial', 'lip-tint'] %}
{% set facilita_skincare_handles = ['skincare', 'solar', 'corpo-e-banho', 'limpeza-facial', 'demaquilantes', 'hidratantes', 'seruns', 'tonicos', 'esfoliantes', 'cuidados-labiais', 'mascaras-faciais', 'secativos', 'sabonetes-corporais', 'depilacao'] %}
{% set facilita_accessories_handles = ['acessorios', 'pinceis', 'esponjas', 'cilios-posticos', 'unhas', 'pinceis-e-aplicadores', 'acessorios-pinceis', 'apontadores'] %}
{% set facilita_hair_handles = ['cabelos', 'leave-in-e-finalizadores', 'fixadores-capilares', 'coloracao-capilar'] %}

{% if facilita_cat_handle in facilita_makeup_handles %}
    {% set facilita_quick_pills = [
        {'label': 'Toda Maquiagem', 'url': '/maquiagem/', 'handle': 'maquiagem'},
        {'label': 'Bases', 'url': '/base/', 'handle': 'base'},
        {'label': 'Corretivos', 'url': '/corretivos/', 'handle': 'corretivos'},
        {'label': 'Contorno', 'url': '/contorno/', 'handle': 'contorno'},
        {'label': 'Pele', 'url': '/pele/', 'handle': 'pele'},
        {'label': 'Pó Facial', 'url': '/po-facial/', 'handle': 'po-facial'},
        {'label': 'Blushes', 'url': '/blushes/', 'handle': 'blushes'},
        {'label': 'Iluminadores', 'url': '/iluminadores/', 'handle': 'iluminadores'},
        {'label': 'Lábios', 'url': '/labios/', 'handle': 'labios'},
        {'label': 'Batom', 'url': '/batom/', 'handle': 'batom'},
        {'label': 'Gloss', 'url': '/gloss/', 'handle': 'gloss'},
        {'label': 'Lápis Labial', 'url': '/lapis-labial/', 'handle': 'lapis-labial'},
        {'label': 'Lip Tint', 'url': '/lip-tint/', 'handle': 'lip-tint'},
        {'label': 'Olhos', 'url': '/olhos/', 'handle': 'olhos'},
        {'label': 'Sombras', 'url': '/sombras/', 'handle': 'sombras'},
        {'label': 'Máscaras', 'url': '/mascaras-de-cilios/', 'handle': 'mascaras-de-cilios'},
        {'label': 'Delineadores', 'url': '/delineadores/', 'handle': 'delineadores'},
        {'label': 'Sobrancelhas', 'url': '/sobrancelhas/', 'handle': 'sobrancelhas'},
        {'label': 'Paletas', 'url': '/paletas/', 'handle': 'paletas'},
        {'label': 'Fixadores', 'url': '/fixadores/', 'handle': 'fixadores'},
        {'label': 'Primers', 'url': '/primers/', 'handle': 'primers'}
    ] %}
{% elseif facilita_cat_handle in facilita_skincare_handles %}
    {% set facilita_quick_pills = [
        {'label': 'Skincare', 'url': '/skincare/', 'handle': 'skincare'},
        {'label': 'Limpeza Facial', 'url': '/limpeza-facial/', 'handle': 'limpeza-facial'},
        {'label': 'Demaquilantes', 'url': '/demaquilantes/', 'handle': 'demaquilantes'},
        {'label': 'Tônicos', 'url': '/tonicos/', 'handle': 'tonicos'},
        {'label': 'Séruns', 'url': '/seruns/', 'handle': 'seruns'},
        {'label': 'Hidratantes', 'url': '/hidratantes/', 'handle': 'hidratantes'},
        {'label': 'Máscaras Faciais', 'url': '/mascaras-faciais/', 'handle': 'mascaras-faciais'},
        {'label': 'Esfoliantes', 'url': '/esfoliantes/', 'handle': 'esfoliantes'},
        {'label': 'Secativos', 'url': '/secativos/', 'handle': 'secativos'},
        {'label': 'Cuidados Labiais', 'url': '/cuidados-labiais/', 'handle': 'cuidados-labiais'},
        {'label': 'Proteção Solar', 'url': '/solar/', 'handle': 'solar'},
        {'label': 'Corpo e Banho', 'url': '/corpo-e-banho/', 'handle': 'corpo-e-banho'},
        {'label': 'Sabonetes Corporais', 'url': '/sabonetes-corporais/', 'handle': 'sabonetes-corporais'},
        {'label': 'Depilação', 'url': '/depilacao/', 'handle': 'depilacao'},
        {'label': 'Pele', 'url': '/pele/', 'handle': 'pele'},
        {'label': 'Maquiagem', 'url': '/maquiagem/', 'handle': 'maquiagem'}
    ] %}
{% elseif facilita_cat_handle in facilita_accessories_handles %}
    {% set facilita_quick_pills = [
        {'label': 'Acessórios', 'url': '/acessorios/', 'handle': 'acessorios'},
        {'label': 'Pincéis', 'url': '/pinceis/', 'handle': 'pinceis'},
        {'label': 'Esponjas', 'url': '/esponjas/', 'handle': 'esponjas'},
        {'label': 'Apontadores', 'url': '/apontadores/', 'handle': 'apontadores'},
        {'label': 'Cílios Postiços', 'url': '/cilios-posticos/', 'handle': 'cilios-posticos'},
        {'label': 'Unhas', 'url': '/unhas/', 'handle': 'unhas'}
    ] %}
{% elseif facilita_cat_handle in facilita_hair_handles %}
    {% set facilita_quick_pills = [
        {'label': 'Cabelos', 'url': '/cabelos/', 'handle': 'cabelos'},
        {'label': 'Leave-in e Finalizadores', 'url': '/leave-in-e-finalizadores/', 'handle': 'leave-in-e-finalizadores'},
        {'label': 'Fixadores Capilares', 'url': '/fixadores-capilares/', 'handle': 'fixadores-capilares'},
        {'label': 'Coloração Capilar', 'url': '/coloracao-capilar/', 'handle': 'coloracao-capilar'},
        {'label': 'Skincare', 'url': '/skincare/', 'handle': 'skincare'},
        {'label': 'Maquiagem', 'url': '/maquiagem/', 'handle': 'maquiagem'}
    ] %}
{% else %}
    {% set facilita_quick_pills = [
        {'label': 'Maquiagem', 'url': '/maquiagem/', 'handle': 'maquiagem'},
        {'label': 'Skincare', 'url': '/skincare/', 'handle': 'skincare'},
        {'label': 'Bases', 'url': '/base/', 'handle': 'base'},
        {'label': 'Corretivos', 'url': '/corretivos/', 'handle': 'corretivos'},
        {'label': 'Gloss', 'url': '/gloss/', 'handle': 'gloss'},
        {'label': 'Batom', 'url': '/batom/', 'handle': 'batom'},
        {'label': 'Sombras', 'url': '/sombras/', 'handle': 'sombras'},
        {'label': 'Blushes', 'url': '/blushes/', 'handle': 'blushes'},
        {'label': 'Pincéis', 'url': '/pinceis/', 'handle': 'pinceis'},
        {'label': 'Esponjas', 'url': '/esponjas/', 'handle': 'esponjas'},
        {'label': 'Proteção Solar', 'url': '/solar/', 'handle': 'solar'},
        {'label': 'Limpeza Facial', 'url': '/limpeza-facial/', 'handle': 'limpeza-facial'}
    ] %}
{% endif %}

<nav class="facilita-cat-pills" aria-label="Atalhos de subcategorias">
    <div class="facilita-cat-pills__track">
        {% for pill in facilita_quick_pills %}
            {% set is_pill_active = facilita_cat_handle == pill.handle %}
            <a href="{{ pill.url }}"
               class="facilita-cat-pills__item{% if is_pill_active %} is-active{% endif %}"
               {% if is_pill_active %}aria-current="page"{% endif %}>
                {{ pill.label }}
            </a>
        {% endfor %}
    </div>
</nav>
