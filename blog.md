---
layout: default
title: Engineering Log | Surjit Singh
excerpt: "Field notes on LLM infrastructure, vLLM, distributed systems, networking, and production Python backend engineering."
permalink: /blog/
---

{% assign total_words = 0 %}
{% for post in site.posts %}
  {% assign pw = post.content | number_of_words %}
  {% assign total_words = total_words | plus: pw %}
{% endfor %}
{% assign total_k = total_words | divided_by: 1000.0 | round: 1 %}
{% assign featured_post = site.posts | where: "featured", true | first %}
{% assign all_topics = site.posts | map: "topic" | compact | uniq | sort %}

<section class="elog-ai">
  <style>
    .elog-ai {
      background:
        radial-gradient(circle at 86% 4%, rgba(37, 99, 235, 0.06) 0%, transparent 38%),
        #FFFFFF;
      min-height: 76vh;
      padding: 58px 0 88px;
    }
    .elog-ai-wrap {
      max-width: 980px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* Header */
    .elog-ai-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 18px;
      margin-bottom: 30px;
    }
    .elog-ai-kicker {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #2563EB;
      margin-bottom: 8px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .elog-ai-kicker::before {
      content: "";
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10B981;
    }
    .elog-ai-title {
      font-size: clamp(2rem, 4vw, 2.75rem);
      font-weight: 800;
      letter-spacing: -0.04em;
      color: #09090B;
      margin: 0 0 8px 0;
      line-height: 1.06;
    }
    .elog-ai-sub {
      font-size: 0.99rem;
      color: #52525B;
      margin: 0;
      max-width: 560px;
      line-height: 1.55;
    }
    .elog-ai-stats {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 7px 13px;
      border-radius: 999px;
      background: #FAFAFA;
      border: 1px solid #E4E4E7;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.72rem;
      font-weight: 600;
      color: #3F3F46;
      white-space: nowrap;
    }
    .elog-ai-stats .sep { color: #D4D4D8; }
    .elog-ai-stats a {
      color: #2563EB !important;
      text-decoration: none !important;
    }
    .elog-ai-stats a:hover {
      color: #1D4ED8 !important;
      text-decoration: none !important;
    }

    /* Single Sleek Dark Featured Strip */
    {% if featured_post %}
    .elog-feat {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 24px;
      padding: 24px 28px;
      margin-bottom: 34px;
      border-radius: 14px;
      border: 1px solid #1E293B;
      background:
        radial-gradient(circle at 92% 15%, rgba(37, 99, 235, 0.24) 0%, transparent 46%),
        radial-gradient(circle at 6% 90%, rgba(16, 185, 129, 0.14) 0%, transparent 42%),
        #0B1120;
      color: #F8FAFC !important;
      text-decoration: none !important;
      box-shadow: 0 18px 36px -24px rgba(9, 9, 11, 0.55);
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }
    .elog-feat:hover,
    .elog-feat:hover * {
      text-decoration: none !important;
    }
    .elog-feat:hover {
      transform: translateY(-2px);
      border-color: rgba(96, 165, 250, 0.55);
      box-shadow: 0 22px 44px -24px rgba(37, 99, 235, 0.35);
    }
    .elog-feat-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 9px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.67rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .elog-feat-pill {
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.16);
      border: 1px solid rgba(52, 211, 153, 0.35);
      color: #6EE7B7 !important;
    }
    .elog-feat-topic {
      color: #93C5FD !important;
    }
    .elog-feat-title {
      font-size: clamp(1.18rem, 2.2vw, 1.42rem);
      font-weight: 800;
      letter-spacing: -0.025em;
      line-height: 1.25;
      color: #FFFFFF !important;
      margin: 0 0 6px 0;
    }
    .elog-feat-desc {
      font-size: 0.9rem;
      line-height: 1.5;
      color: #CBD5E1 !important;
      margin: 0;
      max-width: 640px;
    }
    .elog-feat-cta {
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.74rem;
      font-weight: 700;
      color: #93C5FD !important;
      white-space: nowrap;
      padding-left: 16px;
      border-left: 1px solid #1E293B;
    }
    .elog-feat-cta .read-time {
      font-size: 0.68rem;
      font-weight: 500;
      color: #94A3B8 !important;
    }
    {% endif %}

    /* Slim Controls */
    .elog-ai-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 16px;
      border-bottom: 1px solid #E4E4E7;
    }
    .elog-ai-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .elog-ai-tab {
      appearance: none;
      background: #FFFFFF;
      border: 1px solid #E4E4E7;
      border-radius: 999px;
      padding: 5px 12px;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 0.81rem;
      font-weight: 600;
      color: #52525B;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.14s ease;
    }
    .elog-ai-tab:hover {
      border-color: #A1A1AA;
      color: #09090B;
    }
    .elog-ai-tab.active {
      background: #09090B;
      border-color: #09090B;
      color: #FFFFFF;
    }
    .elog-ai-tab .cnt {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.67rem;
      opacity: 0.68;
    }
    .elog-ai-search-wrap {
      position: relative;
      display: flex;
      align-items: center;
      min-width: 210px;
      flex: 0 1 250px;
    }
    .elog-ai-search-wrap svg {
      position: absolute;
      left: 10px;
      color: #94A3B8;
      pointer-events: none;
    }
    .elog-ai-search {
      width: 100%;
      padding: 6px 32px 6px 30px;
      border-radius: 8px;
      border: 1px solid #E4E4E7;
      background: #FAFAFA;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 0.82rem;
      color: #09090B;
      outline: none;
      transition: border-color 0.14s ease, background-color 0.14s ease;
    }
    .elog-ai-search::placeholder { color: #94A3B8; }
    .elog-ai-search:focus {
      background: #FFFFFF;
      border-color: #2563EB;
    }
    .elog-ai-kbd {
      position: absolute;
      right: 8px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.64rem;
      padding: 1px 5px;
      border-radius: 4px;
      border: 1px solid #E4E4E7;
      background: #FFFFFF;
      color: #94A3B8;
      pointer-events: none;
    }

    /* Ledger List with subtle IDE left accent on hover */
    .elog-ai-year {
      margin-top: 22px;
    }
    .elog-ai-year-lbl {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #A1A1AA;
      padding-bottom: 8px;
      border-bottom: 1px solid #F4F4F5;
    }
    .elog-ai-row {
      position: relative;
      display: grid;
      grid-template-columns: 84px minmax(0, 1fr) 78px;
      gap: 20px;
      align-items: start;
      padding: 20px 14px;
      margin: 0 -14px;
      border-bottom: 1px solid #F4F4F5;
      border-left: 2px solid transparent;
      border-radius: 0 10px 10px 0;
      text-decoration: none !important;
      color: inherit;
      transition: background-color 0.14s ease, border-left-color 0.14s ease;
    }
    .elog-ai-row[hidden] { display: none !important; }
    .elog-ai-row:hover,
    .elog-ai-row:hover * {
      text-decoration: none !important;
    }
    .elog-ai-row:hover {
      background: #F8FAFC;
      border-left-color: #2563EB;
    }
    .elog-ai-date {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.74rem;
      font-weight: 600;
      color: #94A3B8;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      padding-top: 3px;
      white-space: nowrap;
    }
    .elog-ai-main { min-width: 0; }
    .elog-ai-row-top {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 5px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.67rem;
      font-weight: 600;
    }
    .elog-ai-topic {
      color: #2563EB;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .elog-ai-series {
      color: #047857;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.22);
      padding: 1px 7px;
      border-radius: 5px;
    }
    .elog-ai-row-title {
      font-size: 1.08rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.32;
      color: #09090B;
      margin: 0 0 6px 0;
      transition: color 0.14s ease;
    }
    .elog-ai-row:hover .elog-ai-row-title {
      color: #2563EB;
    }
    .elog-ai-row-desc {
      font-size: 0.9rem;
      line-height: 1.54;
      color: #52525B;
      margin: 0 0 9px 0;
      max-width: 650px;
    }
    .elog-ai-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .elog-ai-tag {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.67rem;
      color: #71717A;
      background: #F4F4F5;
      padding: 1px 7px;
      border-radius: 4px;
    }
    .elog-ai-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      padding-top: 3px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.72rem;
      color: #94A3B8;
      white-space: nowrap;
    }
    .elog-ai-arrow {
      color: #CBD5E1;
      transition: color 0.14s ease, transform 0.14s ease;
    }
    .elog-ai-row:hover .elog-ai-arrow {
      color: #2563EB;
      transform: translateX(3px);
    }

    .elog-ai-empty {
      padding: 44px 16px;
      text-align: center;
      color: #71717A;
      font-size: 0.92rem;
    }
    .elog-ai-empty[hidden] { display: none; }

    @media (max-width: 720px) {
      .elog-ai { padding: 38px 0 64px; }
      .elog-ai-wrap { padding: 0 16px; }
      .elog-feat {
        grid-template-columns: 1fr;
        padding: 20px;
        gap: 14px;
      }
      .elog-feat-cta {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        border-left: none;
        border-top: 1px solid #1E293B;
        padding-left: 0;
        padding-top: 12px;
      }
      .elog-ai-search-wrap {
        width: 100%;
        flex: 1 1 100%;
      }
      .elog-ai-row {
        grid-template-columns: 1fr;
        gap: 6px;
        padding: 18px 10px;
        margin: 0 -10px;
      }
      .elog-ai-right {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }
    }
  </style>

  <div class="elog-ai-wrap">
    <header class="elog-ai-head">
      <div>
        <div class="elog-ai-kicker">Field Notes &amp; Architecture</div>
        <h1 class="elog-ai-title">Engineering Log</h1>
        <p class="elog-ai-sub">Deep dives on self-hosted LLM serving, distributed backends, and production systems engineering.</p>
      </div>
      <div class="elog-ai-stats" aria-label="Blog stats">
        <span>{{ site.posts.size }} notes</span>
        <span class="sep">&middot;</span>
        <span>~{{ total_k }}k words</span>
        <span class="sep">&middot;</span>
        <a href="{{ '/feed.xml' | relative_url }}">RSS</a>
      </div>
    </header>

    {% if featured_post %}
      {% assign fw = featured_post.content | number_of_words %}
      {% assign fm = fw | divided_by: 200 %}
      {% if fm < 1 %}{% assign fm = 1 %}{% endif %}
      {% assign fm = featured_post.reading_time | default: fm %}
      <a href="{{ featured_post.url | relative_url }}" class="elog-feat">
        <div>
          <div class="elog-feat-meta">
            <span class="elog-feat-pill">Featured</span>
            <span class="elog-feat-topic">{{ featured_post.topic | default: "LLM Infra" }}</span>
          </div>
          <h2 class="elog-feat-title">{{ featured_post.title }}</h2>
          <p class="elog-feat-desc">{{ featured_post.excerpt | strip_html | truncate: 155 }}</p>
        </div>
        <div class="elog-feat-cta">
          <span>Read &rarr;</span>
          <span class="read-time">{{ fm }} min read</span>
        </div>
      </a>
    {% endif %}

    <div class="elog-ai-controls">
      <div class="elog-ai-tabs" role="group" aria-label="Filter by topic">
        <button type="button" class="elog-ai-tab active" data-topic="all">
          All <span class="cnt">{{ site.posts.size }}</span>
        </button>
        {% for topic in all_topics %}
          {% assign t_count = site.posts | where: "topic", topic | size %}
          <button type="button" class="elog-ai-tab" data-topic="{{ topic | downcase | escape }}">
            {{ topic }} <span class="cnt">{{ t_count }}</span>
          </button>
        {% endfor %}
      </div>
      <div class="elog-ai-search-wrap">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" id="elog-search" class="elog-ai-search" placeholder="Search notes or tags..." aria-label="Search engineering log" autocomplete="off">
        <kbd class="elog-ai-kbd" aria-hidden="true">/</kbd>
      </div>
    </div>

    {% assign posts_by_year = site.posts | group_by_exp: "post", "post.date | date: '%Y'" %}
    {% for year_group in posts_by_year %}
      <div class="elog-ai-year" data-year-group>
        <div class="elog-ai-year-lbl">{{ year_group.name }}</div>
        {% for post in year_group.items %}
          {% assign words = post.content | number_of_words %}
          {% assign mins = words | divided_by: 200 %}
          {% if mins < 1 %}{% assign mins = 1 %}{% endif %}
          {% assign mins = post.reading_time | default: mins %}
          {% assign search_blob = post.title | append: " " | append: post.excerpt | append: " " | append: post.topic | append: " " | append: post.series | append: " " | append: post.tags | join: " " | downcase %}
          <a href="{{ post.url | relative_url }}"
             class="elog-ai-row"
             data-topic="{{ post.topic | default: 'general' | downcase | escape }}"
             data-search="{{ search_blob | strip_html | escape }}">
            <time class="elog-ai-date" datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%b %d" }}</time>
            <div class="elog-ai-main">
              <div class="elog-ai-row-top">
                {% if post.topic %}<span class="elog-ai-topic">{{ post.topic }}</span>{% endif %}
                {% if post.series %}<span class="elog-ai-series">{{ post.series }} &middot; Pt {{ post.series_order }}</span>{% endif %}
              </div>
              <h3 class="elog-ai-row-title">{{ post.title }}</h3>
              <p class="elog-ai-row-desc">{{ post.excerpt | strip_html | truncate: 155 }}</p>
              {% if post.tags.size > 0 %}
              <div class="elog-ai-tags">
                {% for tag in post.tags limit:4 %}
                <span class="elog-ai-tag">#{{ tag }}</span>
                {% endfor %}
              </div>
              {% endif %}
            </div>
            <div class="elog-ai-right">
              <span>{{ mins }} min</span>
              <span class="elog-ai-arrow" aria-hidden="true">&rarr;</span>
            </div>
          </a>
        {% endfor %}
      </div>
    {% endfor %}

    <div id="elog-empty" class="elog-ai-empty" hidden>No matching notes found.</div>
  </div>

  <script>
    (function () {
      var tabs = document.querySelectorAll('.elog-ai-tab');
      var search = document.getElementById('elog-search');
      var rows = Array.prototype.slice.call(document.querySelectorAll('.elog-ai-row'));
      var groups = Array.prototype.slice.call(document.querySelectorAll('[data-year-group]'));
      var empty = document.getElementById('elog-empty');
      var activeTopic = 'all';

      function apply() {
        var q = (search ? search.value : '').trim().toLowerCase();
        var shown = 0;

        rows.forEach(function (el) {
          var t = el.getAttribute('data-topic') || '';
          var s = el.getAttribute('data-search') || '';
          var ok = (activeTopic === 'all' || t === activeTopic) && (!q || s.indexOf(q) !== -1);
          el.hidden = !ok;
          if (ok) shown++;
        });

        groups.forEach(function (g) {
          g.style.display = g.querySelectorAll('.elog-ai-row:not([hidden])').length ? '' : 'none';
        });

        if (empty) empty.hidden = shown > 0;
      }

      tabs.forEach(function (btn) {
        btn.addEventListener('click', function () {
          tabs.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeTopic = btn.getAttribute('data-topic') || 'all';
          apply();
        });
      });

      if (search) search.addEventListener('input', apply);

      document.addEventListener('keydown', function (e) {
        if (e.key === '/' && document.activeElement !== search &&
            document.activeElement.tagName !== 'INPUT' &&
            document.activeElement.tagName !== 'TEXTAREA') {
          var modal = document.getElementById('cmdk-modal');
          if (modal && !modal.hidden) return;
          e.preventDefault();
          if (search) search.focus();
        } else if (e.key === 'Escape' && document.activeElement === search) {
          search.value = '';
          search.blur();
          apply();
        }
      });
    })();
  </script>
</section>
