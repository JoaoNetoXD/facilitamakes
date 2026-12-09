<main class="facilita-institutional-page">
	<header class="facilita-institutional-page__header">
		<div class="facilita-institutional-page__ornament" aria-hidden="true">
			<svg><use xlink:href="#facilita-mark"/></svg>
		</div>
		<p class="facilita-institutional-page__eyebrow">Facilita Makes</p>
		{% embed "snipplets/page-header.tpl" with { container: false, padding: false } %}
			{% block page_header_text %}{{ page.name }}{% endblock page_header_text %}
		{% endembed %}
		<p class="facilita-institutional-page__intro">Informação clara para você comprar com tranquilidade.</p>
	</header>

	<section class="facilita-institutional-page__body user-content">
		<div class="facilita-institutional-page__content">
			{{ page.content }}
		</div>
	</section>
</main>
