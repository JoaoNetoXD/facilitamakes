{#
  Temporary catalog image bridge.

  The value rendered by this snippet is captured and trimmed by its callers.
  It intentionally returns nothing for products outside the Facilita catalog,
  allowing Recife's native placeholder/image component to keep full control.
#}
{% set facilita_product_name = product.name | default('') | lower %}
{% set facilita_product_url = product.url | default('') | lower %}
{% set facilita_product_handle = product.handle | default('') | lower %}
{% set facilita_product_locator = facilita_product_url ~ ' ' ~ facilita_product_handle %}
{% set facilita_product_sku = product.sku | default('') | lower %}
{% set facilita_fallback_path = false %}

{# A imagem editorial funciona como ponte até a foto nativa ser cadastrada.
   O SKU é a chave estável para catálogos grandes. #}
{% if facilita_product_sku == 'fran-liphoney' or 'gloss-liphoney-fran' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/fran-liphoney.webp' %}
{% elseif facilita_product_sku == 'mari-coverup' or 'base-cover-up-mari-maria' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/mari-maria-cover-up.webp' %}
{% elseif facilita_product_sku == 'vult-z48500' or 'mascara-cilios-vult-extreme-iconic-10g' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/vult-extreme-iconic.webp' %}
{% elseif facilita_product_sku == 'vizzela-nopanda' or 'mascara-big-no-panda-vizzela' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/vizzela-no-panda.webp' %}
{% elseif facilita_product_sku == 'ruby-hb901' or 'base-fluida-ruby-rose-feels-mood-25ml' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/ruby-rose-feels-mood.webp' %}
{% elseif facilita_product_sku == 'dailus-blush-segurada' or 'blush-dailus-da-uma-segurada' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/dailus-blush-segurada.webp' %}
{% elseif facilita_product_sku == 'bt-btskin' or 'base-bruna-tavares-bt-skin' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/bruna-tavares-bt-skin.webp' %}
{% elseif facilita_product_sku == 'boca-stick-pele' or 'stick-pele-multifuncional-boca-rosa' in facilita_product_locator %}
    {% set facilita_fallback_path = 'images/facilita/real-products/boca-rosa-stick-pele.webp' %}
{% endif %}

{% set facilita_fallback_filename = false %}

{% if not facilita_fallback_path and (facilita_product_sku == 'fac-001' or facilita_product_name == 'batom matte vermelho poder' or 'batom-matte-vermelho-poder' in facilita_product_locator) %}
    {% set facilita_fallback_filename = 'batom-matte-vermelho-poder.jpg' %}
{% elseif facilita_product_sku == 'fac-002' or facilita_product_name == 'gloss lábios de mel' or 'gloss-labios-de-mel' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'gloss-labios-de-mel.jpg' %}
{% elseif facilita_product_sku == 'fac-003' or facilita_product_name == 'base pele de veludo' or 'base-pele-de-veludo' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'base-pele-de-veludo.jpg' %}
{% elseif facilita_product_sku == 'fac-004' or facilita_product_name == 'corretivo alta cobertura' or 'corretivo-alta-cobertura' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'corretivo-alta-cobertura.jpg' %}
{% elseif facilita_product_sku == 'fac-005' or facilita_product_name == 'paleta de sombras golden hour' or 'paleta-sombras-golden-hour' in facilita_product_locator or 'paleta-de-sombras-golden-hour' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'paleta-sombras-golden-hour.jpg' %}
{% elseif facilita_product_sku == 'fac-006' or facilita_product_name == 'máscara de cílios volume extremo' or 'mascara-cilios-volume-extremo' in facilita_product_locator or 'mascara-de-cilios-volume-extremo' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'mascara-cilios-volume-extremo.jpg' %}
{% elseif facilita_product_sku == 'fac-007' or facilita_product_name == 'delineador gatinho perfeito' or 'delineador-gatinho-perfeito' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'delineador-gatinho-perfeito.jpg' %}
{% elseif facilita_product_sku == 'fac-008' or facilita_product_name == 'blush rosé natural' or 'blush-rose-natural' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'blush-rose-natural.jpg' %}
{% elseif facilita_product_sku == 'fac-009' or facilita_product_name == 'iluminador glow dourado' or 'iluminador-glow-dourado' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'iluminador-glow-dourado.jpg' %}
{% elseif facilita_product_sku == 'fac-010' or facilita_product_name == 'pó translúcido zero brilho' or 'po-translucido-zero-brilho' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'po-translucido-zero-brilho.jpg' %}
{% elseif facilita_product_sku == 'fac-011' or facilita_product_name == 'kit 12 pincéis profissionais' or 'kit-12-pinceis-profissionais' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-12-pinceis-profissionais.jpg' %}
{% elseif facilita_product_sku == 'fac-012' or facilita_product_name == 'esponja blend perfeito' or 'esponja-blend-perfeito' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'esponja-blend-perfeito.jpg' %}
{% elseif facilita_product_sku == 'fac-013' or facilita_product_name == 'bolsa trama caramelo' or 'bolsa-trama-caramelo' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'bolsa-trama-caramelo.jpg' %}
{% elseif facilita_product_sku == 'fac-014' or facilita_product_name == 'bolsa mini noite' or 'bolsa-mini-noite' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'bolsa-mini-noite.jpg' %}
{% elseif facilita_product_sku == 'fac-015' or facilita_product_name == 'bolsa crossbody urban' or 'bolsa-crossbody-urban' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'bolsa-crossbody-urban.jpg' %}
{% elseif facilita_product_sku in ['fac-016', 'fac-101'] or facilita_product_name == 'kit iniciante' or 'kit-iniciante' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-iniciante.jpg' %}
{% elseif facilita_product_sku in ['fac-017', 'fac-102'] or facilita_product_name == 'kit mulher poderosa' or 'kit-mulher-poderosa' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-mulher-poderosa.jpg' %}
{% elseif facilita_product_sku in ['fac-018', 'fac-103'] or facilita_product_name == 'kit make festa' or 'kit-make-festa' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-make-festa.jpg' %}
{% elseif facilita_product_sku in ['fac-019', 'fac-104'] or facilita_product_name == 'kit básico diário' or 'kit-basico-diario' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-basico-diario.jpg' %}
{% elseif facilita_product_sku in ['fac-020', 'fac-105'] or facilita_product_name == 'kit presente' or 'kit-presente' in facilita_product_locator %}
    {% set facilita_fallback_filename = 'kit-presente.jpg' %}
{% endif %}

{% if not facilita_fallback_path and facilita_fallback_filename %}
    {% set facilita_fallback_path = 'images/facilita/products/' ~ facilita_fallback_filename %}
{% endif %}
{% if facilita_fallback_path %}{{ facilita_fallback_path | static_url }}{% endif %}
