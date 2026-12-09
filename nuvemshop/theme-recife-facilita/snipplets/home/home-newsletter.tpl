{# "Clube Facilita" — compacto, direto e integrado ao formulário nativo para captação de WhatsApp. #}
<section id="clube-facilita" class="facilita-club section-home section-newsletter" data-store="home-newsletter">

    {{ component('nubesdk-slot', { type: 'before_section_newsletter' }) }}

    <svg class="facilita-club__watermark" aria-hidden="true" focusable="false"><use xlink:href="#facilita-mark"/></svg>

    <div class="facilita-container facilita-club__grid">
        <div class="facilita-club__copy">
            <p class="facilita-club__label">
                <span class="facilita-label__line" aria-hidden="true"></span>
                Clube Facilita
            </p>
            <h2 class="facilita-club__title js-home-newsletter-title">
                Novidades no seu <em>WhatsApp.</em>
            </h2>
            <p class="facilita-club__text js-home-newsletter-text">
                Lançamentos e seleções da loja direto no seu celular, sem excesso.
            </p>
        </div>

        <div class="facilita-club__form-col">
            {% if contact and contact.type == 'contact' and contact.success %}
                <div class="facilita-club__success" role="status">
                    <p class="facilita-club__success-title">Bem-vinda ao Clube Facilita.</p>
                    <p class="facilita-club__success-text">Pronto! Recebemos seu WhatsApp.</p>
                </div>
            {% else %}
            <form class="facilita-club__form"
                  method="post"
                  action="/winnie-pooh"
                  onsubmit="this.setAttribute('action', '');"
                  data-store="home-newsletter-form"
                  data-facilita-whatsapp-form>
                <div class="facilita-club__fields-row">
                    <div class="facilita-club__field">
                        <label class="facilita-club__field-label" for="facilita-club-name">Nome</label>
                        <input class="facilita-club__input"
                               type="text"
                               id="facilita-club-name"
                               name="name"
                               required
                               placeholder="Seu nome">
                    </div>

                    <div class="facilita-club__field">
                        <label class="facilita-club__field-label" for="facilita-club-phone">WhatsApp</label>
                        <input class="facilita-club__input"
                               type="tel"
                               id="facilita-club-phone"
                               name="phone"
                               required
                               inputmode="tel"
                               autocomplete="tel-national"
                               maxlength="16"
                               placeholder="(89) 9 9999-9999"
                               aria-describedby="facilita-club-consent"
                               data-facilita-whatsapp-input>
                    </div>
                </div>

                <div class="winnie-pooh" style="display: none;">
                    <label for="winnie-pooh-newsletter">{{ "No completar este campo" | translate }}</label>
                    <input id="winnie-pooh-newsletter" type="text" name="winnie-pooh"/>
                </div>
                {# O contato nativo exige e-mail; o e-mail da loja é usado apenas como rota técnica. #}
                <input type="hidden" name="email" value="{{ store.email }}" />
                <input type="hidden" name="message" value="Inscrição no Clube Facilita por WhatsApp." data-facilita-whatsapp-message />
                <input type="hidden" name="type" value="contact" />

                <div class="facilita-club__actions-row">
                    <button type="submit" name="contact" class="facilita-club__submit">Entrar para o clube</button>
                    <p id="facilita-club-consent" class="facilita-club__consent">
                        Pode sair quando quiser.
                    </p>
                </div>

                {% if contact and contact.type == 'contact' %}
                    <div class="facilita-club__success" role="alert">
                        <p class="facilita-club__success-text">Confira seu WhatsApp e tente novamente.</p>
                    </div>
                {% endif %}
            </form>
            {% endif %}
        </div>
    </div>

    {{ component('nubesdk-slot', { type: 'after_section_newsletter' }) }}

</section>
