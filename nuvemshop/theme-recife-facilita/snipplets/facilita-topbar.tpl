{# Mobile: one trust message at a time. Desktop: the complete trust row. #}
{% set facilita_topbar_items = [
    {
        'label': 'Entrega para todo o Brasil',
        'icon': '<path d="M3.5 6.75h10v9.5h-10zM13.5 9.75h3.25l3.75 3.75v2.75h-7"/><circle cx="7" cy="18" r="1.75"/><circle cx="17.5" cy="18" r="1.75"/>'
    },
    {
        'label': 'Compra protegida',
        'icon': '<path d="M12 3.25 19 6v5.3c0 4.4-2.85 7.65-7 9.45-4.15-1.8-7-5.05-7-9.45V6l7-2.75Z"/><path d="m8.75 11.75 2.05 2.05 4.45-4.45"/>'
    },
    {
        'label': 'Atendimento pelo WhatsApp',
        'icon': '<path d="M20 11.5a7.75 7.75 0 0 1-8.1 7.74 8.8 8.8 0 0 1-3.4-.83L4 19.5l1.22-4.1A7.75 7.75 0 1 1 20 11.5Z"/><path d="M8.5 9.25c.8 2.25 2 3.45 4.25 4.25"/>'
    },
    {
        'label': 'Loja em São Raimundo Nonato',
        'icon': '<path d="M12 21s6-5.35 6-11a6 6 0 1 0-12 0c0 5.65 6 11 6 11Z"/><circle cx="12" cy="10" r="2.1"/>'
    }
] %}

<div class="facilita-topbar"
     role="region"
     aria-label="Entrega para todo o Brasil, compra protegida, atendimento pelo WhatsApp e loja em São Raimundo Nonato">
    <div class="facilita-topbar__mobile" aria-hidden="true">
        {% for item in facilita_topbar_items %}
            <span class="facilita-topbar__message">
                <svg class="facilita-topbar__icon" viewBox="0 0 24 24" focusable="false" aria-hidden="true">{{ item.icon | raw }}</svg>
                <span>{{ item.label }}</span>
            </span>
        {% endfor %}
    </div>

    <div class="facilita-topbar__desktop" aria-hidden="true">
        {% for item in facilita_topbar_items %}
            <span class="facilita-topbar__item">
                <svg class="facilita-topbar__icon" viewBox="0 0 24 24" focusable="false" aria-hidden="true">{{ item.icon | raw }}</svg>
                <span>{{ item.label }}</span>
            </span>
        {% endfor %}
    </div>
</div>
