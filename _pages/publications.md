---
layout: archive
title: "Publications"
permalink: /publications/
author_profile: true
---

{% assign publications_by_year = site.publications | reverse | group_by_exp: 'paper', 'paper.issue_date | default: paper.date | date: "%Y"' %}
{% assign publication_number = site.publications | size %}
{% for year in publications_by_year %}
<section class="research-list" aria-label="Publications in {{ year.name }}">
  <h2 class="research-list__year">{{ year.name }}</h2>
  {% for paper in year.items %}
    {% assign citation_parts = paper.citation | replace: '“', '"' | replace: ', "', '"' | split: '"' %}
    <article class="research-entry research-entry--publication">
      <div class="research-entry__main research-entry__main--numbered">
        <span class="research-entry__number">{{ publication_number }}.</span>
        <div>
          <h3 class="research-entry__title"><a href="{{ paper.url | relative_url }}">{{ paper.title | markdownify | remove: '<p>' | remove: '</p>' }}</a></h3>
          {% if citation_parts.size > 1 %}
            <p class="research-entry__authors">{{ citation_parts.first | strip }}</p>
          {% endif %}
          <p class="research-entry__meta">
            {{ paper.list_venue | default: paper.venue | escape }}{% if paper.publication_details %}, {{ paper.publication_details | escape }}{% endif %}
            {% if paper.paperurl %} <span aria-hidden="true">·</span> <a href="{{ paper.paperurl | escape }}">Paper</a>{% endif %}
          </p>
        </div>
      </div>
      {% if paper.toc.image %}
        <figure class="research-entry__figure{% if paper.toc.kind == 'logo' %} research-entry__figure--logo{% endif %}">
          <a href="{{ paper.url | relative_url }}#graphical-abstract" aria-label="View {{ paper.toc.label | default: 'graphical abstract' | downcase | escape }} for {{ paper.title | strip_html | escape }}">
            <img src="{{ paper.toc.image | relative_url }}" alt="{{ paper.toc.alt | escape }}" loading="lazy" decoding="async">
          </a>
        </figure>
      {% endif %}
    </article>
    {% assign publication_number = publication_number | minus: 1 %}
  {% endfor %}
</section>
{% endfor %}
