{% if store.allows_checkout_styling %}

{#/*============================================================================
checkout.scss.tpl

    -This file contains all the theme styles related to the checkout based on settings defined by user from config/settings.txt
    -Rest of styling can be found in:
        -static/css/style-async.css --> For non critical styles witch will be loaded asynchronously
        -static/css/style-critical.css --> For critical CSS rendered inline before the rest of the site

==============================================================================*/#}

{#/*============================================================================
  Global
==============================================================================*/#}

:root {

  {#/*============================================================================
    # Checkout tokens
  ==============================================================================*/#}

  {#### Colors settings #}

  {# Main colors #}

  {% set main_background = settings.background_color %}
  {% set main_foreground = settings.text_color %}
  {% set accent_color = settings.accent_color %}

  {% set button_background = settings.button_background_color %}
  {% set button_foreground = settings.button_foreground_color %}
  
  {% set label_background = settings.label_background_color %}
  {% set label_foreground = settings.label_foreground_color %}

  {#
    O cabeçalho da vitrine usa uma composição própria, mas o checkout precisa
    manter a mesma superfície clara da identidade Facilita. Não herdamos aqui
    o fundo escuro configurado para componentes antigos do cabeçalho.
  #}
  {% set header_background = main_background %}
  {% set header_foreground = main_foreground %}

  {#### Color tokens #}

  {# Auxiliar opacity hex levels #}
  {% set opacity_05 = '0D' %}
  {% set opacity_10 = '1A' %}
  {% set opacity_15 = '26' %}
  {% set opacity_20 = '33' %}
  {% set opacity_30 = '4D' %}
  {% set opacity_50 = '80' %}
  {% set opacity_60 = '99' %}
  {% set opacity_80 = 'CC' %}

  {# Accent color #}
  --accent-color: {{ accent_color }};
  --accent-color-opacity-05: {{ accent_color }}{{ opacity_05 }};
  --accent-color-opacity-10: {{ accent_color }}{{ opacity_10 }};
  --accent-color-opacity-15: {{ accent_color }}{{ opacity_15 }};
  --accent-color-opacity-20: {{ accent_color }}{{ opacity_20 }};
  --accent-color-opacity-30: {{ accent_color }}{{ opacity_30 }};
  --accent-color-opacity-50: {{ accent_color }}{{ opacity_50 }};
  --accent-color-opacity-60: {{ accent_color }}{{ opacity_60 }};
  --accent-color-opacity-80: {{ accent_color }}{{ opacity_80 }};

  {# Foreground color #}
  --main-foreground: {{ main_foreground }};
  --main-foreground-opacity-05: {{ main_foreground }}{{ opacity_05 }};
  --main-foreground-opacity-10: {{ main_foreground }}{{ opacity_10 }};
  --main-foreground-opacity-15: {{ main_foreground }}{{ opacity_15 }};
  --main-foreground-opacity-20: {{ main_foreground }}{{ opacity_20 }};
  --main-foreground-opacity-30: {{ main_foreground }}{{ opacity_30 }};
  --main-foreground-opacity-50: {{ main_foreground }}{{ opacity_50 }};
  --main-foreground-opacity-60: {{ main_foreground }}{{ opacity_60 }};
  --main-foreground-opacity-80: {{ main_foreground }}{{ opacity_80 }};

  {# Background color #}
  --main-background: {{ main_background }};
  --main-background-opacity-05: {{ main_background }}{{ opacity_05 }};
  --main-background-opacity-10: {{ main_background }}{{ opacity_10 }};
  --main-background-opacity-15: {{ main_background }}{{ opacity_15 }};
  --main-background-opacity-20: {{ main_background }}{{ opacity_20 }};
  --main-background-opacity-30: {{ main_background }}{{ opacity_30 }};
  --main-background-opacity-50: {{ main_background }}{{ opacity_50 }};
  --main-background-opacity-60: {{ main_background }}{{ opacity_60 }};
  --main-background-opacity-80: {{ main_background }}{{ opacity_80 }};

  {#### Component tokens #}

  {# General #}
  --border-radius: 14px;
  --box-border-radius: var(--border-radius);
  --border-color: var(--main-foreground-opacity-50);

  {# Buttons #}
  --button-foreground: {{ button_foreground }};
  --button-background: {{ button_background }};
  --button-border-color: var(--button-background);
  --button-border-radius: 999px;

  {# Labels #}
  --label-foreground: {{ label_foreground }};
  --label-background: {{ label_background }};

  {# Header #}
  --header-foreground: {{ header_foreground }};
  --header-background: {{ header_background }};
  --header-logo-max-width: 100%;
  --header-logo-max-height: 58px;

  {# Footer #}
  --footer-foreground: {{ settings.footer_colors ? settings.footer_foreground_color : main_foreground }};
  --footer-background: {{ settings.footer_colors ? settings.footer_background_color : main_background }};

  {#### Typography #}

  {# Headings #}
  --heading-font: {{ settings.font_headings | default('Lexend') | raw }};
  --heading-font-weight: 400;
  --heading-text-transform: none;
  --heading-letter-spacing: normal;

  {# Header #}
  --header-logo-font: var(--heading-font);
  --header-logo-font-size: 20px;
  --header-logo-font-weight: 700;
  --header-logo-text-transform: none;
  --header-logo-letter-spacing: normal;

  {# Body #}
  --body-font: {{ settings.font_rest | default('Lexend') | raw }};

  {# Danger #}
  --danger: #c13a3a;
}

{# /* // Mixins */ #}

@mixin prefix($property, $value, $prefixes: ()) {
	@each $prefix in $prefixes {
    	#{'-' + $prefix + '-' + $property}: $value;
	}
   	#{$property}: $value;
}

{#/*============================================================================
  React
==============================================================================*/#}

$xs: 0;
$sm: 576px;
$md: 768px;
$lg: 992px;
$xl: 1200px;

body {
  font-family: var(--body-font);
  color: var(--main-foreground);
  background-color: var(--main-background);
  font-size: 14px;
  line-height: 1.55;
}
a {
  color: var(--main-foreground);
  text-decoration: none;
  &:hover, &:focus {
    color: var(--main-foreground-opacity-60);
    
    svg {
      fill: var(--main-foreground);
    }
  }

  svg {
    fill: var(--accent-color);
  }
}

{# /* // Text */ #}

.title {
  color: var(--main-foreground);
}

.heading-small {
  font-family: var(--heading-font);
  font-size: 21px;
  font-weight: normal;
}

.text-small {
  font-size: 12px;
}

{# /* // Header */ #}

.header { 
  background-color: var(--main-background);
  border-color: var(--accent-color);
}

.security-seal {
  color: var(--header-foreground);
}

{# /* // Headbar */ #}

.headbar { 
  padding: 8px 0;
  background: var(--header-background);
  border-bottom: 1px solid var(--accent-color-opacity-20);
  box-shadow: 0 8px 30px var(--main-foreground-opacity-05);

  .container {
    max-width: 100%;
    width: 100%;
    padding: 0 15px;
    border: 0;

    .row {
      -ms-flex-align: center;
      align-items: center;

      {% if settings.logo_position_desktop == 'center' %}
        -ms-flex-pack: center!important;
        justify-content: center!important;

        > .text-left {
          text-align: center !important;
          -ms-flex: 0 0 50%;
          flex: 0 0 50%;
          max-width: 50%;
          margin-left: 25%;
        }
      {% endif %}
    }
  }
}

.headbar-logo-img {
  max-width: 100%;
  max-height: 58px;
}

.headbar-logo-text {
  float: none;
  display: inline-block;
  width: 150px;
  height: 74px;
  overflow: hidden;
  color: transparent;
  font-size: 0;
  line-height: 0;
  text-indent: -9999px;
  /* Checkout v3 does not resolve theme filters inside this fallback reliably. */
  background: transparent url("https://d2az8otjr0j19j.cloudfront.net/templates/007/956/887/twig/static/images/facilita/facilita-logo.svg") center / contain no-repeat;

  &:hover {
    color: transparent;
    opacity: .8;
  }

  &:focus {
    color: transparent;
    outline: 2px solid var(--accent-color);
    outline-offset: 3px;
  }
}

/* Keep the branded fallback above the native checkout text rules. */
.headbar .headbar-logo-text {
  display: inline-block !important;
  width: 150px !important;
  height: 58px !important;
  margin: 3px 0 !important;
  overflow: hidden !important;
  color: transparent !important;
  font-size: 0 !important;
  line-height: 0 !important;
  text-indent: -9999px !important;
  background-color: transparent !important;
  background-image: url("https://d2az8otjr0j19j.cloudfront.net/templates/007/956/887/twig/static/images/facilita/facilita-logo.svg") !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  background-size: contain !important;
}

.headbar-continue {
  margin: 0 !important;
  font-weight: 400;
  color: var(--header-foreground);
  &:hover,
  &:focus {
    color: var(--header-foreground);
    opacity: .8;

    .headbar-continue-icon {
      fill: var(--header-foreground);
    }
  }
  &-icon {
    margin-left: 5px;
    fill: var(--header-foreground);
  }
}

{# /* // Form */ #}

.form-group {
  margin-bottom: 15px;
}
.form-control {
  min-height: 48px;
  background: #fffaf6;
  border-color: var(--main-foreground-opacity-20);
  color: var(--main-foreground);
  font-family: var(--body-font);
  border-radius: var(--border-radius);

  &:focus {
    border-color: var(--accent-color);
    box-shadow: 0 0 0 3px var(--accent-color-opacity-10);
    outline: none;    
  }
}
.form-group.form-group-error .form-control {
  border-radius: var(--border-radius);
}
.form-options-content {
  font-size: 12px;
  line-height: 16px;
  color: var(--main-foreground-opacity-60);
  border: 0;
}
.form-group input[type="radio"] + .form-options-content .unchecked {
  fill: var(--main-foreground-opacity-10);
}
.form-group input[type="radio"] + .form-options-content .checked {
  fill: var(--accent-color);
}
.form-group input[type="radio"]:checked + .form-options-content {
  border: 1px solid var(--accent-color);
  border-color: var(--main-foreground-opacity-10);
  
  + .form-options-accordion {
    border-color: var(--main-foreground-opacity-10);
  }
  
  .checked {
    fill: var(--accent-color);
  }
}
.form-group input[type="checkbox"]:checked + .form-options-content .checked {
  fill: var(--main-foreground);
}
.form-group input[disabled] + .form-options-content {
  border-color: var(--main-foreground-opacity-10) !important;
  
  .form-options-label {
    color: var(--main-foreground) !important;
  }
  .checked {
    fill: var(--main-foreground) !important;
  }
}
.form-group input[type="checkbox"] + .form-options-content .form-group-icon {
  border-radius: 2px;
  overflow: hidden;
}
.form-group input[type="checkbox"] + .form-options-content svg {
  width: 13px;
  height: 13px;
}
.form-group input[type="checkbox"] + .form-options-content .unchecked {
  width: 13px;
  fill: var(--main-foreground);
}

{# /* // Input */ #}

.has-float-label>span,
.has-float-label label {
  padding: 1px 0 0 7px;
  font-weight: 400;
}

.has-float-label .form-control-help {
  z-index: 1;
}

.input-label {
  color: var(--main-foreground);
}

.select-icon {
  fill: var(--main-foreground);
  svg {
    width: 10px;
  }
}

{# /* // Buttons */ #}

.btn {
  border-radius: var(--border-radius);
}
.btn-primary {
  padding: 15px;
  color: var(--button-foreground);
  background: var(--button-background);
  border-radius: var(--button-border-radius);
  font-size: 12px;
  line-height: 18px;
  font-weight: 700;
  letter-spacing: 1.6px;
  text-transform: uppercase !important;

  &:hover,
  &:focus,
  &:active {
    color: var(--button-foreground);
    background: var(--button-background);
    opacity: 0.9;
  }
}
.btn-secondary {
  min-width: auto;
  padding: 0;
  color: var(--button-background);
  font-size: 12px;
  line-height: 10px;
  border: 0;
  border-radius: var(--border-radius);
  background: var(--main-background);
  text-decoration: underline;

  &:hover,
  &:focus,
  &:active,
  &:active:focus {
    background: var(--main-background);
    color: var(--button-background);
    border-color: var(--button-background);
    opacity: .8;

    .btn-icon-right {
      fill: var(--button-background);
    }
  }
  .btn-icon-right {
    fill: var(--accent-color);
  }
}
.btn-transparent {
  color: var(--main-foreground);

  &:hover {
    color: var(--main-foreground);
    opacity: .6;
    
    .btn-icon-right {
      fill: var(--main-foreground);
    }
  }

  .btn-icon-right {
    width: 10px;
    fill: var(--main-foreground);
  }
}

.btn-link {
  color: var(--main-foreground);
  font-size: 12px;
  font-weight: normal;
  text-transform: initial;
  &:hover {
    color: var(--main-foreground-opacity-60);

    svg {
      fill: var(--main-foreground-opacity-60);
    }
  }
}

.btn:active {
  box-shadow: none;
}

.btn-picker {
  border-color: var(--border-color);
  border-radius: var(--border-radius);
}

.login-info {
  margin: 10px 0 0;
  font-size: 12px;
  text-align: left;
}

{# /* // Breadcrumb */ #}

.breadcrumb {
  max-width: 100%;
  margin: 0;
  li .breadcrumb-step {
    margin: 0;
    font-size: 10px;
    color: var(--main-foreground-opacity-60);
    background: none;
    text-transform: none;

    &.active {
      color: var(--main-foreground);
      background: none;

      &:before,
      &:after {
        position: relative;
        margin: 0 5px;
        border: 0;
        content: ".";
        opacity: .6;
      }
    }

    &.visited {
      color: var(--main-foreground-opacity-60);
      background: none;
    }
  }
  li:first-child .breadcrumb-step,
  li:last-child .breadcrumb-step {
    padding: 0;
  }
}

{# /* // Accordion */ #}

.accordion {
  color: var(--main-foreground);
  background-color: var(--main-background);
  border-radius: var(--border-radius);
  box-shadow: 0 10px 32px var(--main-foreground-opacity-05);
  border-color: var(--main-foreground-opacity-15); 
}

.accordion-section-header-icon {
  fill: var(--main-foreground);
}

.accordion-rotate-icon {
  fill: var(--main-foreground);
}

{# /* // Summary */ #}

.summary {
  top: 0;
}
.summary-img {
  &-wrap {
    padding: 0 !important;
  }
  &-thumb {
    left: 0;
    border-radius: 12px;
    background: #fffaf6;
  }
  img {
    max-height: fit-content;
  }
}

.mobile-discount-coupon_btn {
  border-radius: var(--border-radius);
  border-color: var(--main-foreground-opacity-10);
  color: var(--main-foreground-opacity-80);
  
  .icon {
    color: var(--main-foreground-opacity-80);
  }
}

.panel.summary-details {
  background: var(--main-background);
  overflow: hidden;
}
.summary-container {
  padding: 14px 16px;
  background: #fffaf6;
  border: 1px solid var(--main-foreground-opacity-10);
  border-radius: var(--border-radius);
  box-shadow: 0 12px 36px var(--main-foreground-opacity-05);
}
.summary-total {
  font-size: 16px;
  font-weight: 700;
  color: var(--main-foreground);
  background: none;
}

.summary-arrow-rounded {
  width: auto;
  background: none;
  .summary-arrow-icon {
    fill: var(--main-foreground);
  }
}

.summary-title {
  color: var(--main-foreground);
  font-size: 12px;
  text-decoration: underline;
}

.summary-coupon {
  padding: 0;
  &+.breadcrumb {
    margin: 0;
  }
}

{# /* // Radio */ #}

.radio-group {

  &.radio-group-accordion {
    border: none;
    overflow: hidden;

    .radio {
      padding: 10px 0;
      border: 0;
      &.active {
        .description {
          color: var(--main-background);
        }
        .payment-item-discount {
          color: var(--main-background);
        }
      }
      .description {
        width: calc(100% - 35px);
        margin-left: 35px;
        font-weight: 400;
      }
    }
  }
}

.radio input:checked + .selector:before {
  background-image: radial-gradient(circle, var(--main-foreground) 0%, var(--main-foreground) 25%, transparent 25%, transparent 100%);
  border-color: var(--border-color);
}
.radio input:disabled:checked + .selector:before {
  background-image: radial-gradient(circle, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.5) 50%, transparent 50%, transparent 100%);
}
.radio .selector {
  position: relative;

  &:before {
    width: 16px;
    height: 16px;
    margin: 1px 15px 0 0;
    background-color: var(--main-background);
    border-color: var(--main-foreground-opacity-50);
  }
}

.radio-content {
  margin-bottom: 20px;
  padding: 10px 0 0;
  background: var(--main-background);
  border: 0;
  box-shadow: none;

  .text-center {
    text-align: left !important;
  }
  .p-all {
    padding-top: 0 !important;
  }
}

.shipping-option {
  position: relative;
  padding: 15px;
  background: #fffaf6;
  border-radius: var(--border-radius);
  border: 1px solid var(--main-foreground-opacity-10);

  &.active {
    border: none;
  }

  .selector {
    position: absolute;
    top: 5px;
    left: 15px;
    width: 15px;
    margin: 0;
    text-align: center;
    &:before {
      margin: 10px 0 0 0;
    }
  }
}

{# /* // Panel */ #}

.panel {
  padding: 0;
  color: var(--main-foreground);
  background-color: var(--main-background);
  box-shadow: none;
  border: 0;
  border-radius: var(--border-radius);
  &.panel-with-header {
    padding-top: 5px;
    p {
      margin-top: 0;
    }
  }
  &.text-center {
    text-align: left !important;
  }
  .shipping-address-container .panel-subheader:before {
    display: none;
  }
}
.panel-header {
  margin: 0 !important;
  font-size: 14px;
  color: var(--main-foreground);
  text-align: left;
  border: 0;
  text-shadow: none;
  text-transform: uppercase;
}
.panel-header-tooltip {
  padding: 0 5px;
}
.panel-header-sticky {
  background-color: var(--main-background);
}
.panel-header-button {
  position: absolute;
  top: 13px;
  right: 0;
  z-index: 2;
  width: auto;
}
.panel-subheader {
  margin: 5px 0 10px 0;
  font-size: 12px;
  font-weight: normal;
}
.panel-footer {
  background: var(--main-foreground-opacity-05);
  &-wa {
    border-color: var(--main-foreground-opacity-05);
  }
}
.panel-footer-form {
  input {
    border-color: var(--main-foreground);
  }
  .input-group-addon {
    background: var(--main-background);
    border-color: var(--main-foreground);
  }
  .disabled {
    background: var(--main-foreground-opacity-10) !important;
  }
}

{# /* // Table */ #}

.table.table-scrollable {
  border-bottom: 1px solid var(--main-foreground-opacity-20);
  td {
    padding: 10px 15px;
  }
}

.table-footer {
  font-size: 18px;
  color: var(--main-foreground);
  border: 0;
}

.table-subtotal {
  margin: 0;
  padding: 10px 0;
  border: 0;
  border-bottom: 1px solid var(--main-foreground-opacity-20);
  td {
    padding: 5px 15px;
  }
  .text-semi-bold {
    font-weight: 400;
  }
}

.table .table-discount-coupon,
.table .table-discount-promotion {
  color: var(--accent-color);
  border: 0;
}

{# /* // Shipping Options */ #}

.shipping-options {
  color: var(--main-foreground-opacity-80);

  .radio-group {
    border-radius: var(--border-radius);
    box-shadow: 0 1px 3px -1px var(--main-foreground-opacity-10);
    overflow: hidden;
  }

  .btn {
    margin: 0;
    background: var(--main-background);
  }

}

.new-shipping-flow .shipping-options .radio-group {
  box-shadow: none;
  overflow: inherit;
}

.new-shipping-flow .shipping-options .btn {
  padding-top: 15px;
  border: 0;
}

.shipping-method-item {
  margin-left: 25px;
  > span {
    width: 100%;
  }
}

.shipping-method-item-desc,
.shipping-method-item-name {
  max-width: 70%;
  color: var(--main-foreground);
  font-size: 12px;
  font-weight: normal;
}

.shipping-method-item-desc {
  opacity: .6 !important;
}

.shipping-method-item-price {
  float: right;
  font-weight: normal;
  color: var(--main-foreground);
  text-align: right;
}

.price-striked {
  display: block;
  margin: 5px 0 0 !important;
  font-size: 10px;
  color: var(--main-foreground-opacity-60);
}

{# /* // Discount Coupon */ #}

.box-discount-coupon {
  margin-top: -1px;
  button {
    color: var(--main-foreground);
    background: none;

    &:hover {
      opacity: .6;
      background: none;
    }
    svg {
      fill: var(--main-foreground);
    }
  }
}
.box-discount-coupon-applied {
  padding: 10px 15px;
  color: var(--main-foreground);
  background: none;
  border-radius: 0;
  font-size: 8px;
  line-height: 20px;
  letter-spacing: 1px;
  text-transform: uppercase;

  .btn-link {
    padding-top: 3px;
    color: var(--main-foreground);
    &:hover {
      color: var(--main-foreground-opacity-60);
    }
  }
  .coupon-icon {
    display: none;
  }
}


{# /* // Support */ #}

.support {
  margin: 0;
  padding: 20px 15px;
  svg {
    width: 14px;
    vertical-align: middle;
    fill: var(--main-foreground);
  }
  .btn-secondary {
    margin: 0 0 15px 0 !important;
  }
}

{# /* // User Detail */ #}

.user-detail {
  margin: 0 !important;
  padding: 15px 15px 15px 0;
  background: var(--main-background);
  border-radius: var(--border-radius);
  &-icon {
    width: 40px;
    svg {
      left: initial;
      width: 15px;
      height: 16px;
      fill: var(--main-foreground);
    }
  }
  &-content {
    width: calc(100% - 50px);
    .text-semi-bold {
      font-size: 10px;
      font-weight: 400;
      letter-spacing: 1px;
    }
  }
}
  

{# /* // History */ #}

.history-item-done .history-item-title {
  color: var(--accent-color);
}
.history-item-failure .history-item-title {
  color: var(--danger);
}
.history-item-progress-icon svg {
  width: 20px;
  fill: var(--main-foreground-opacity-30);
}
.history-item-progress-icon:after {
  top: 20px;
  margin-left: -11px;
  fill: var(--main-foreground-opacity-30);
  border-left: 2px solid var(--main-foreground-opacity-30);
}
.history-item-progress-icon-failure svg {
  fill: var(--danger);
}
.history-item-progress-icon-success svg {
  fill: var(--accent-color);
}
.history-item-progress-icon-success:after {
  border-color: var(--main-foreground);
}

{# /* // History Canceled */ #}

.history-canceled {
  border-top-right-radius: var(--border-radius);
  border-top-left-radius: var(--border-radius);
}
.history-canceled-header {
  border-color: var(--border-color);
  border-top-left-radius: var(--border-radius);
  border-top-right-radius: var(--border-radius);
}
.history-canceled-icon svg {
  fill: var(--main-foreground-opacity-50);
}

{# /* // Offline Payment */ #}

.ticket-coupon {
  background: var(--main-foreground-opacity-05);
  border-color: var(--border-color);
}

{# /* // Buy fast */ #}
.panel-buy-fast {
  color: var(--main-foreground);
  fill: var(--main-foreground);
  background: var(--main-background);
  border: 1px solid var(--main-foreground-opacity-15);
  border-radius: var(--border-radius);
  box-shadow: none;
}

{# /* // Status, Destination & Sign Up */ #}

.success-order-id {
  padding-top: 52px;
  font-size: 12px;
  text-transform: uppercase;
  .opacity-50 {
    opacity: 1 !important;
  }
}

.status,
.destination,
.signup {
  padding: 15px !important;
  &-icon {
    width: 10px;
    margin: 0;
    svg {
      left: initial;
      width: 15px;
      fill: var(--main-foreground);
    }
  }
  &-content {
    width: calc(100% - 80px);
    margin: 4px 0 0 20px;
  }
}

.status,
.orderstatus {
  margin: 0;
  background: var(--main-background);
  border-bottom: 1px solid var(--main-foreground-opacity-20);
}

.destination {
  align-items: initial;
}

.destination-content .heading-small {
  margin-top: 2px!important;
}

.orderstatus {
  padding: 15px !important;
  .destination {
    padding: 10px 0 0;
    border: 0;
  }
}

.signup .icon-inside-input.align-right-password {
  right: 15px;
}

{# /* // Tracking */ #}

.history-item-progress {
  width: 70px;
  margin: -2px 0 0 0;
}

.history-item-content {
  width: calc(100% - 80px);
  max-width: 100%;
}

.history-item-message {
  max-width: 100%;
  font-size: 10px;
}

.tracking-item-time {
  color: var(--main-foreground);
}

{# /* // WhatsApp Opt-in */ #}

.whatsapp-form input, 
.whatsapp-form .input-group-addon {
  border-color: var(--accent-color);
}

{# /* // Helpers */ #}

.border-top {
  border-color: var(--border-color);
}

{# /* // Errors */ #}

.alert-danger-bagged {
  margin-top: 5px;
  border-radius: var(--border-radius);
  float: left;
  background: none;
  color: #cc4845;
}

.general-error {
  background: var(--danger);
  border-color: var(--danger);
}

{# /* // Badge */ #}

.badge {
  border: 0;
}

{# /* // Payment */ #}

.payment-category-label {
  font-size: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;

  &.text-semi-bold {
    font-weight: normal;
  }
}

.payment-item-discount {
  display: inline-block;
  float: left;
  clear: initial;
  margin: -1px 0 0 10px;
  padding: 4px 6px;
  color: var(--label-foreground);
  background: var(--label-background);
  border-radius: 6px;
  font-size: 10px;
  text-transform: uppercase;
}

.payment-option {
  border-radius: var(--border-radius);
  color: var(--main-foreground);
  background-color: #fffaf6;
  border: 1px solid var(--main-foreground-opacity-10);
}

.radio-content.payment-option-content {
  background: var(--main-background);
  border: 1px solid var(--main-foreground-opacity-10);
  border-top: 0;
  border-radius: var(--border-radius);
}


{# /* // Overlay */ #}

.overlay {
  background: var(--main-foreground-opacity-15);
}
.overlay-title {
  color: var(--main-foreground-opacity-60);
}

{# /* // List Picker */ #}

.list-picker .unchecked {
  fill: var(--main-foreground);
}
.list-picker li {
  border-color: var(--border-color);
  background: var(--main-background);

  &:hover {
    color: var(--accent-color);
  }

  &.active {
    background: var(--main-background);
    color: var(--accent-color);

    .checked {
      fill: var(--accent-color);
    }
  }
}

.list-picker-content {
  background: var(--main-background);
  border-color: var(--border-color);
}

{# /* // Loading */ #}

.loading {
  background: var(--main-background-opacity-50);
  color: var(--accent-color);
}
.loading-spinner {
  color: var(--accent-color);
}
.loading-skeleton-radio {
  margin: 0 0 10px 0;
  padding: 15px;
  border-color: var(--main-foreground-opacity-15);
  border-radius: var(--border-radius);
}

{# /* // Spinner */ #}

.round-spinner {
  border-color: var(--accent-color);
  border-left-color: var(--accent-color-opacity-50);
  
  &:after {
    border-color: var(--accent-color);
    border-left-color: var(--accent-color-opacity-50);
  }
}

.spinner > .spinner-elem {
  width: 6px;
  height: 6px;
}

.spinner-inverted > .spinner-elem {
  background: var(--button-foreground);
}

{# /* // Modal */ #}

.modal-dialog,
.modal .modal-dialog {
  background: var(--main-background);
  fill: var(--main-foreground);
}

.modal .modal-header .modal-close {
  color: var(--main-foreground);
  text-shadow: none;
}

{# /* // List */ #}

.list-group-item {
  border-color: var(--main-foreground-opacity-15);
}

{# /* // Announcement */ #}

.announcement {
  color: var(--accent-color);

  &-bg {
    background: var(--accent-color);
    box-shadow: 0px 3px 5px -1px var(--accent-color-opacity-10);
    border-radius: var(--border-radius);
  }

  &-close {
    color: var(--accent-color);
  }
}

{# /* // Alert */ #}

.alert {
  border-radius: var(--border-radius);
  &-info {
    background-color: var(--accent-color-opacity-15);
    border-color: var(--accent-color-opacity-20);
    color: var(--accent-color);
    .alert-icon {
      fill: var(--accent-color);
    }
  }
  .alert-icon {
    width: 12px;
    min-width: auto;
  }
}

{# /* // Chip */ #}

.chip {
  background-color: var(--accent-color-opacity-15);
  color: var(--accent-color);
  border-radius: 5px;
}

{# /* // Review Block Detailed  */ #}
.price--display__free {
  color: var(--accent-color);
}

.review-block-detailed {
  margin: 0 !important;
  background: var(--main-background);
  border: none;
  border-radius: var(--border-radius);
  &-item {
    width: 100%;
    padding: 0 15px;
    background: transparent;
    border-radius: 0;
    border-bottom: 1px solid var(--main-foreground-opacity-20);
  }
}

.review-block-detailed-item .icon-area {
  flex-basis: 30px;
}

{# /* // Tooltip */ #}

.tooltip-icon {
  fill: var(--main-foreground);
}

{# /* // Tabs */ #}

.tabs-wrapper {
  border-top-right-radius: var(--border-radius);
  border-top-left-radius: var(--border-radius);
  background: var(--main-foreground-opacity-05);
  border-bottom-color: var(--main-foreground-opacity-10);
}

.tab-item.active {
  color: var(--accent-color);
  font-weight: bold;
}

.tab-indicator {
  background-color: var(--accent-color);
}

{#/*============================================================================
  #Media queries
==============================================================================*/ #}

{# /* // Max width 576px */ #}

@media (max-width: $sm) {

  .headbar .container .row .col {
    flex-basis: auto;
    &.text-left {
      flex: 0 0 100%;
      max-width: 100%;
      order: 2;
      margin: 0;
      padding: 10px 15px;
      {% if settings.logo_position_mobile == 'center' %}
        text-align: center !important;
      {% else %}
        text-align: left !important;
      {% endif %}
    }
    &.text-right {
      background: var(--button-background);
      text-align: center !important;
    }
  }

  .headbar-logo-text {
    display: inline-block;
    margin: 8px 0;
  }

  .security-seal {
    color: var(--button-foreground);

    .d-inline-block:first-child {
      position: absolute;
      top: 1px;
      left: 50%;
      margin-left: -13px;
    }
    p {
      display: inline-block;
      &.text-semi-bold {
        margin-right: 50px !important;
      }
    }
    &-badge {
      margin: 0;
    }
  }

  .box-discount-coupon-applied {
    border: 1px solid var(--main-foreground-opacity-20) !important;
  }
  .box-discount-coupon .form-control {
    border: 1px solid var(--main-foreground-opacity-20);
    border-radius: var(--border-radius);
  }
  .summary .panel {
    border: 0;
  }
  .summary-container .container {
    padding: 0;
  }
  .summary-coupon {
    padding-top: 65px;
  }

  .btn-primary {
    margin: 0 !important;
  }

  .panel.summary-details {
    border: 0;
  }

  .payment-list-item .accordion-section-header-label {
    flex-direction: column;
  }

  .accordion-section-header-label {
    align-items: start;
    align-content: start;
  }

  .payment-item-discount {
    margin: 8px 0 0;
  }

  .user-detail-icon {
    width: 70px;
  }

  .user-detail-content {
    width: calc(100% - 80px);
  }

  .orderstatus-footer {
    background: var(--main-background);
  }

}

{# /* // Min width 768px */ #}

@media (min-width: $md) {

  .container {
    max-width: 1000px;
  }

  .headbar {
    padding: 8px 0;
  }

  .success-order-id {
    padding-top: 0;
  }

  .table.table-scrollable {
    padding: 0;
  }

}

{# /* // Max width 0px */ #}

@media (max-width: $xs) {

  .modal-xs {
    background: var(--main-background);
  }

}

{% endif %}
