---
layout: default
title: Resume Variants
permalink: /r/
noindex: true
sitemap: false
---

<section class="rv-wrap">
  <style>
    .rv-wrap {
      padding: 48px 0 88px;
      background: #F8FAFC;
      color: #1E293B;
      min-height: 82vh;
    }
    .rv-container {
      max-width: 960px;
      margin: 0 auto;
      padding: 0 24px;
    }
    .rv-toolbar {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 18px 20px;
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: 0 10px 24px -18px rgba(15, 23, 42, 0.14);
    }
    .rv-toolbar-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .rv-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .rv-tab {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      color: #334155;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .rv-tab:hover {
      background: #F1F5F9;
      color: #0F172A;
    }
    .rv-tab.active {
      background: #0F172A;
      border-color: #0F172A;
      color: #FFFFFF;
    }
    .rv-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid #F1F5F9;
    }
    .rv-phone-input {
      padding: 8px 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 0.88rem;
      color: #0F172A;
      width: 210px;
      background: #FFFFFF;
    }
    .rv-phone-input:focus {
      outline: 2px solid rgba(37, 99, 235, 0.25);
      border-color: #2563EB;
    }
    .rv-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 15px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      color: #0F172A;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .rv-btn:hover {
      background: #F1F5F9;
    }
    .rv-btn.primary {
      background: #2563EB;
      border-color: #2563EB;
      color: #FFFFFF;
    }
    .rv-btn.primary:hover {
      background: #1D4ED8;
    }
    .rv-btn.editing {
      background: #059669;
      border-color: #059669;
      color: #FFFFFF;
    }
    .rv-btn.editing:hover {
      background: #047857;
    }
    .rv-btn.danger {
      color: #DC2626;
      border-color: #FECACA;
    }
    .rv-btn.danger:hover {
      background: #FEF2F2;
    }
    .rv-note {
      font-size: 0.78rem;
      color: #64748B;
      margin-left: auto;
    }
    .rv-paper {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 44px 48px;
      box-shadow: 0 18px 40px -28px rgba(15, 23, 42, 0.22);
    }
    .rv-paper.is-editing [contenteditable="true"] {
      outline: 1.5px dashed #93C5FD;
      outline-offset: 2px;
      border-radius: 3px;
      background: #F8FBFF;
    }
    .rv-paper.is-editing [contenteditable="true"]:focus {
      outline: 1.5px solid #2563EB;
      background: #FFFFFF;
    }
    .rv-header {
      text-align: center;
      padding-bottom: 20px;
      margin-bottom: 24px;
      border-bottom: 2px solid #0F172A;
    }
    .rv-name {
      font-size: 2.2rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #0F172A;
      margin: 0 0 6px 0;
    }
    .rv-role-line {
      font-size: 1.04rem;
      font-weight: 600;
      color: #334155;
      margin: 0 0 10px 0;
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .rv-links {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 0.9rem;
    }
    .rv-links a {
      color: #2563EB !important;
      text-decoration: none;
      font-weight: 500;
    }
    .rv-h2 {
      font-size: 1.05rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #0F172A;
      margin: 0 0 12px 0;
      padding-bottom: 6px;
      border-bottom: 1.5px solid #0F172A;
    }
    .rv-section {
      margin-bottom: 24px;
    }
    .rv-section:last-child {
      margin-bottom: 0;
    }
    .rv-summary {
      font-size: 0.97rem;
      line-height: 1.62;
      color: #334155;
      margin: 0;
    }
    .rv-job-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 2px;
    }
    .rv-job-title {
      font-size: 1.06rem;
      font-weight: 700;
      color: #0F172A;
      margin: 0;
    }
    .rv-meta {
      font-size: 0.88rem;
      color: #64748B;
      font-weight: 500;
    }
    .rv-job-sub {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: #475569;
      margin-bottom: 10px;
      gap: 8px;
    }
    .rv-list {
      padding-left: 18px;
      margin: 0;
    }
    .rv-list li {
      position: relative;
      font-size: 0.94rem;
      line-height: 1.56;
      color: #334155;
      margin-bottom: 7px;
      padding-right: 22px;
    }
    .rv-list li strong {
      color: #0F172A;
    }
    .rv-list a {
      color: #2563EB;
      text-decoration: none;
      font-weight: 600;
    }
    .rv-del-btn {
      display: none;
      position: absolute;
      right: 0;
      top: 1px;
      border: 1px solid #FECACA;
      background: #FEF2F2;
      color: #DC2626;
      width: 19px;
      height: 19px;
      border-radius: 4px;
      font-size: 12px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
    }
    .rv-paper.is-editing .rv-del-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .rv-add-btn {
      display: none;
      margin-top: 8px;
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px dashed #93C5FD;
      background: #EFF6FF;
      color: #1D4ED8;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .rv-paper.is-editing .rv-add-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .rv-divider {
      border: 0;
      border-top: 1px solid #E2E8F0;
      margin: 16px 0;
    }
    .rv-skill {
      font-size: 0.93rem;
      line-height: 1.55;
      color: #334155;
      margin-bottom: 6px;
    }
    .rv-skill strong {
      color: #0F172A;
    }
    .rv-edu-item {
      margin-bottom: 10px;
    }
    .rv-edu-item:last-child {
      margin-bottom: 0;
    }
    .rv-modal-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(4px);
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .rv-modal-backdrop.open {
      display: flex;
    }
    .rv-modal {
      background: #FFFFFF;
      border-radius: 12px;
      width: min(920px, 100%);
      height: min(92vh, 960px);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.45);
    }
    .rv-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 18px;
      border-bottom: 1px solid #E2E8F0;
      background: #F8FAFC;
    }
    .rv-modal-title {
      font-size: 0.94rem;
      font-weight: 700;
      color: #0F172A;
      margin: 0;
    }
    .rv-modal-frame {
      flex: 1;
      width: 100%;
      border: 0;
      background: #E2E8F0;
    }
    @media (max-width: 720px) {
      .rv-wrap { padding: 20px 0 60px; }
      .rv-container { padding: 0 12px; }
      .rv-toolbar { padding: 14px; gap: 12px; }
      .rv-tabs {
        width: 100%;
        gap: 6px;
      }
      .rv-tab {
        flex: 1 1 auto;
        text-align: center;
        padding: 9px 10px;
        font-size: 0.82rem;
      }
      .rv-toolbar-top > div:last-child {
        width: 100%;
      }
      .rv-toolbar-top .rv-btn {
        flex: 1 1 auto;
        justify-content: center;
        min-height: 40px;
      }
      .rv-controls .rv-btn {
        flex: 1 1 auto;
        justify-content: center;
        min-height: 38px;
      }
      .rv-paper { padding: 22px 16px; }
      .rv-name { font-size: 1.75rem; }
      .rv-role-line { font-size: 0.94rem; }
      .rv-links { gap: 8px 12px; font-size: 0.85rem; }
      .rv-job-sub { flex-wrap: wrap; }
      .rv-note { margin-left: 0; width: 100%; }
      .rv-phone-input { width: 100%; min-height: 40px; }
      .rv-modal-backdrop { padding: 8px; }
      .rv-modal { height: 94dvh; border-radius: 10px; }
      .rv-modal-head { flex-wrap: wrap; padding: 10px 12px; }
      .rv-modal-head .rv-btn { padding: 7px 12px; font-size: 0.82rem; }
    }
  </style>

  <div class="rv-container">
    <div class="rv-toolbar">
      <div class="rv-toolbar-top">
        <div class="rv-tabs" role="tablist" aria-label="Role variants">
          <button type="button" class="rv-tab" data-role="ai">AI Engineer</button>
          <button type="button" class="rv-tab" data-role="platform">AI Platform Engineer</button>
          <button type="button" class="rv-tab" data-role="backend">Senior Backend Engineer (Python)</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="rv-btn" id="rv-edit-btn">Edit</button>
          <button type="button" class="rv-btn danger" id="rv-reset-btn" style="display:none;">Reset</button>
          <button type="button" class="rv-btn" id="rv-preview-btn">Preview PDF</button>
          <button type="button" class="rv-btn primary" id="rv-download-btn">Download PDF</button>
        </div>
      </div>
      <div class="rv-controls">
        <input type="tel" id="rv-phone-input" class="rv-phone-input" placeholder="Phone (optional, local only)" aria-label="Phone number (stored only in this browser)">
        <button type="button" class="rv-btn" id="rv-toggle-phone">Include Phone</button>
        <button type="button" class="rv-btn" id="rv-copy-link">Copy Role Link</button>
        <span class="rv-note" id="rv-status">Unlisted &bull; noindex &bull; edits stay in this browser</span>
      </div>
    </div>

    <div class="rv-paper" id="rv-paper">
      <div class="rv-header">
        <h1 class="rv-name" id="rv-name"></h1>
        <p class="rv-role-line">
          <span id="rv-headline"></span>
          <span style="color:#94A3B8;">|</span>
          <span id="rv-location"></span>
        </p>
        <div class="rv-links" id="rv-links"></div>
      </div>

      <div class="rv-section">
        <h2 class="rv-h2">Summary</h2>
        <p class="rv-summary" id="rv-summary"></p>
      </div>

      <div class="rv-section">
        <h2 class="rv-h2">Experience</h2>
        <div class="rv-job-head">
          <h3 class="rv-job-title" id="rv-bjs-role"></h3>
          <span class="rv-meta" id="rv-bjs-date"></span>
        </div>
        <div class="rv-job-sub">
          <span id="rv-bjs-company"></span>
          <span id="rv-bjs-loc"></span>
        </div>
        <ul class="rv-list" id="rv-bjs-list"></ul>
        <button type="button" class="rv-add-btn" id="rv-add-bjs">+ Add Bullet</button>

        <hr class="rv-divider">

        <div class="rv-job-head">
          <h3 class="rv-job-title" id="rv-rchilli-role"></h3>
          <span class="rv-meta" id="rv-rchilli-date"></span>
        </div>
        <div class="rv-job-sub">
          <span id="rv-rchilli-company"></span>
          <span id="rv-rchilli-loc"></span>
        </div>
        <ul class="rv-list" id="rv-rchilli-list"></ul>
        <button type="button" class="rv-add-btn" id="rv-add-rchilli">+ Add Bullet</button>
      </div>

      <div class="rv-section">
        <h2 class="rv-h2">Open Source &amp; Published Work</h2>
        <ul class="rv-list" id="rv-pub-list"></ul>
      </div>

      <div class="rv-section">
        <h2 class="rv-h2">Skills</h2>
        <div id="rv-skills-list"></div>
      </div>

      <div class="rv-section">
        <h2 class="rv-h2">Education</h2>
        <div id="rv-edu-list"></div>
      </div>
    </div>
  </div>

  <div class="rv-modal-backdrop" id="rv-preview-modal" role="dialog" aria-modal="true" aria-label="PDF Preview">
    <div class="rv-modal">
      <div class="rv-modal-head">
        <p class="rv-modal-title" id="rv-modal-title">PDF Preview</p>
        <div style="display:flex;gap:8px;">
          <button type="button" class="rv-btn primary" id="rv-modal-download">Download PDF</button>
          <button type="button" class="rv-btn" id="rv-modal-close">Close</button>
        </div>
      </div>
      <iframe class="rv-modal-frame" id="rv-preview-frame" title="Generated Resume PDF Preview"></iframe>
    </div>
  </div>
</section>

<script src="{{ '/assets/js/resume-pdf.js' | relative_url }}"></script>
<script>
  document.addEventListener('DOMContentLoaded', function() {
    var data = window.RESUME_DATA;
    if (!data) return;

    var PHONE_KEY = 'resume_private_phone';
    var CUSTOM_PREFIX = 'resume_custom_v1_';
    var params = new URLSearchParams(window.location.search);
    var currentRole = data.variants[params.get('role')] ? params.get('role') : 'ai';
    if (currentRole === 'default') currentRole = 'ai';
    var includePhone = false;
    var isEditing = false;

    var paper = document.getElementById('rv-paper');
    var phoneInput = document.getElementById('rv-phone-input');
    var togglePhoneBtn = document.getElementById('rv-toggle-phone');
    var editBtn = document.getElementById('rv-edit-btn');
    var resetBtn = document.getElementById('rv-reset-btn');
    var previewBtn = document.getElementById('rv-preview-btn');
    var downloadBtn = document.getElementById('rv-download-btn');
    var previewModal = document.getElementById('rv-preview-modal');
    var previewFrame = document.getElementById('rv-preview-frame');
    var modalTitle = document.getElementById('rv-modal-title');
    var modalDownloadBtn = document.getElementById('rv-modal-download');
    var modalCloseBtn = document.getElementById('rv-modal-close');
    var previewBlobUrl = null;
    var copyLinkBtn = document.getElementById('rv-copy-link');
    var statusEl = document.getElementById('rv-status');
    var tabs = document.querySelectorAll('.rv-tab');

    var savedPhone = localStorage.getItem(PHONE_KEY) || '';
    if (savedPhone) phoneInput.value = savedPhone;

    function getDefaultState(role) {
      var v = data.variants[role];
      return {
        name: 'SURJIT SINGH',
        headline: v.headline,
        location: 'Mohali, India',
        summary: v.summary,
        bjsRole: v.bjsRole,
        bjsDate: 'Jan 2023 - Present',
        bjsCompany: 'BJS Home Delivery',
        bjsLoc: 'Mohali, India (Hybrid)',
        bjsBullets: v.bjsOrder.map(function(k) {
          var b = data.bullets[k];
          return [b[0], b[1].trim()];
        }),
        rchilliRole: 'Software Engineer (ML)',
        rchilliDate: 'Oct 2021 - Nov 2022',
        rchilliCompany: 'Connoisseur Infotech Pvt. Ltd. (RChilli Inc.)',
        rchilliLoc: 'Mohali, India',
        rchilliBullets: v.rchilliOrder.map(function(k) {
          return data.rchilli[k];
        }),
        skills: v.skillOrder.map(function(k) {
          var s = data.skills[k];
          return [s[0], s[1]];
        }),
        education: [
          { school: 'Chandigarh University', loc: 'Punjab, India', degree: 'Master of Computer Applications (MCA), Specialization in Machine Learning', date: '2019 - 2021' },
          { school: 'Chandigarh Group of Colleges', loc: 'Punjab, India', degree: 'Bachelor of Computer Applications (BCA)', date: '2016 - 2019' }
        ]
      };
    }

    function loadState(role) {
      try {
        var raw = localStorage.getItem(CUSTOM_PREFIX + role);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return getDefaultState(role);
    }

    function hasSavedState(role) {
      return !!localStorage.getItem(CUSTOM_PREFIX + role);
    }

    function saveState() {
      localStorage.setItem(CUSTOM_PREFIX + currentRole, JSON.stringify(state));
      resetBtn.style.display = 'inline-flex';
    }

    var state = loadState(currentRole);

    function activePhone() {
      return includePhone ? phoneInput.value.trim() : '';
    }

    function escapeHtml(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function bindTextField(id, key) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = state[key];
      el.contentEditable = isEditing ? 'true' : 'false';
      el.oninput = function() {
        state[key] = el.innerText.replace(/\s+/g, ' ').trim();
        saveState();
      };
    }

    function render() {
      var v = data.variants[currentRole];
      var phone = activePhone();

      paper.classList.toggle('is-editing', isEditing);
      editBtn.textContent = isEditing ? 'Done Editing' : 'Edit';
      editBtn.classList.toggle('editing', isEditing);
      resetBtn.style.display = hasSavedState(currentRole) ? 'inline-flex' : 'none';

      tabs.forEach(function(t) {
        t.classList.toggle('active', t.getAttribute('data-role') === currentRole);
      });

      bindTextField('rv-name', 'name');
      bindTextField('rv-headline', 'headline');
      bindTextField('rv-location', 'location');
      bindTextField('rv-summary', 'summary');
      bindTextField('rv-bjs-role', 'bjsRole');
      bindTextField('rv-bjs-date', 'bjsDate');
      bindTextField('rv-bjs-company', 'bjsCompany');
      bindTextField('rv-bjs-loc', 'bjsLoc');
      bindTextField('rv-rchilli-role', 'rchilliRole');
      bindTextField('rv-rchilli-date', 'rchilliDate');
      bindTextField('rv-rchilli-company', 'rchilliCompany');
      bindTextField('rv-rchilli-loc', 'rchilliLoc');

      var linksHtml = '';
      if (phone) {
        linksHtml += '<a href="tel:' + phone.replace(/[^\d+]/g, '') + '">' + escapeHtml(phone) + '</a>';
      }
      linksHtml += '<a href="mailto:singhsurjit7@outlook.com">singhsurjit7@outlook.com</a>';
      linksHtml += '<a href="https://github.com/surjit7" target="_blank" rel="noopener">github.com/surjit7</a>';
      linksHtml += '<a href="https://www.linkedin.com/in/surjitsingh7" target="_blank" rel="noopener">linkedin.com/in/surjitsingh7</a>';
      linksHtml += '<a href="https://surjit7.github.io" target="_blank" rel="noopener">surjit7.github.io</a>';
      document.getElementById('rv-links').innerHTML = linksHtml;

      // BJS bullets
      var bjsUl = document.getElementById('rv-bjs-list');
      bjsUl.innerHTML = '';
      state.bjsBullets.forEach(function(b, idx) {
        var li = document.createElement('li');
        var strong = document.createElement('strong');
        strong.textContent = b[0];
        strong.contentEditable = isEditing ? 'true' : 'false';
        strong.oninput = function() {
          state.bjsBullets[idx][0] = strong.innerText.replace(/\s+/g, ' ').trim();
          saveState();
        };
        var sp = document.createElement('span');
        sp.textContent = ' ' + b[1];
        sp.contentEditable = isEditing ? 'true' : 'false';
        sp.oninput = function() {
          state.bjsBullets[idx][1] = sp.innerText.replace(/\s+/g, ' ').trim();
          saveState();
        };
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'rv-del-btn';
        del.title = 'Remove bullet';
        del.textContent = '×';
        del.onclick = function() {
          state.bjsBullets.splice(idx, 1);
          saveState();
          render();
        };
        li.appendChild(strong);
        li.appendChild(sp);
        li.appendChild(del);
        bjsUl.appendChild(li);
      });

      // RChilli bullets
      var rUl = document.getElementById('rv-rchilli-list');
      rUl.innerHTML = '';
      state.rchilliBullets.forEach(function(txt, idx) {
        var li = document.createElement('li');
        var sp = document.createElement('span');
        sp.textContent = txt;
        sp.contentEditable = isEditing ? 'true' : 'false';
        sp.oninput = function() {
          state.rchilliBullets[idx] = sp.innerText.replace(/\s+/g, ' ').trim();
          saveState();
        };
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'rv-del-btn';
        del.title = 'Remove bullet';
        del.textContent = '×';
        del.onclick = function() {
          state.rchilliBullets.splice(idx, 1);
          saveState();
          render();
        };
        li.appendChild(sp);
        li.appendChild(del);
        rUl.appendChild(li);
      });

      // Published work (links remain intact)
      document.getElementById('rv-pub-list').innerHTML = v.publishedOrder.map(function(k) {
        var p = data.published[k];
        var linkParts = p.links.map(function(lk) {
          return '<a href="' + lk[1] + '" target="_blank" rel="noopener">' + escapeHtml(lk[0]) + '</a>';
        }).join(' &amp; ');
        return '<li style="padding-right:0;">' + linkParts + escapeHtml(p.tail) + '</li>';
      }).join('');

      // Skills
      var skillsWrap = document.getElementById('rv-skills-list');
      skillsWrap.innerHTML = '';
      state.skills.forEach(function(sRow, idx) {
        var div = document.createElement('div');
        div.className = 'rv-skill';
        var strong = document.createElement('strong');
        strong.textContent = sRow[0];
        strong.contentEditable = isEditing ? 'true' : 'false';
        strong.oninput = function() {
          state.skills[idx][0] = strong.innerText.replace(/\s+/g, ' ').trim();
          saveState();
        };
        var sp = document.createElement('span');
        sp.textContent = ' ' + sRow[1];
        sp.contentEditable = isEditing ? 'true' : 'false';
        sp.oninput = function() {
          state.skills[idx][1] = sp.innerText.replace(/\s+/g, ' ').trim();
          saveState();
        };
        div.appendChild(strong);
        div.appendChild(sp);
        skillsWrap.appendChild(div);
      });

      // Education
      var eduWrap = document.getElementById('rv-edu-list');
      eduWrap.innerHTML = '';
      state.education.forEach(function(ed, idx) {
        var item = document.createElement('div');
        item.className = 'rv-edu-item';

        var top = document.createElement('div');
        top.className = 'rv-job-head';
        var school = document.createElement('h3');
        school.className = 'rv-job-title';
        school.textContent = ed.school;
        school.contentEditable = isEditing ? 'true' : 'false';
        school.oninput = function() { state.education[idx].school = school.innerText.trim(); saveState(); };
        var loc = document.createElement('span');
        loc.className = 'rv-meta';
        loc.textContent = ed.loc;
        loc.contentEditable = isEditing ? 'true' : 'false';
        loc.oninput = function() { state.education[idx].loc = loc.innerText.trim(); saveState(); };
        top.appendChild(school);
        top.appendChild(loc);

        var sub = document.createElement('div');
        sub.className = 'rv-job-sub';
        sub.style.marginBottom = '0';
        var deg = document.createElement('span');
        deg.textContent = ed.degree;
        deg.contentEditable = isEditing ? 'true' : 'false';
        deg.oninput = function() { state.education[idx].degree = deg.innerText.trim(); saveState(); };
        var dt = document.createElement('span');
        dt.textContent = ed.date;
        dt.contentEditable = isEditing ? 'true' : 'false';
        dt.oninput = function() { state.education[idx].date = dt.innerText.trim(); saveState(); };
        sub.appendChild(deg);
        sub.appendChild(dt);

        item.appendChild(top);
        item.appendChild(sub);
        eduWrap.appendChild(item);
      });

      togglePhoneBtn.textContent = includePhone ? 'Hide Phone' : 'Include Phone';
      downloadBtn.textContent = phone ? 'Download PDF (+ Phone)' : 'Download PDF';
    }

    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        currentRole = tab.getAttribute('data-role');
        state = loadState(currentRole);
        var url = new URL(window.location.href);
        url.searchParams.set('role', currentRole);
        window.history.replaceState({}, '', url.toString());
        statusEl.textContent = hasSavedState(currentRole)
          ? 'Loaded your local edits for ' + data.variants[currentRole].label
          : 'Unlisted • noindex • edits stay in this browser';
        render();
      });
    });

    editBtn.addEventListener('click', function() {
      isEditing = !isEditing;
      statusEl.textContent = isEditing
        ? 'Edit mode ON — changes auto-save in this browser'
        : 'Saved locally — click Download PDF to export';
      render();
    });

    resetBtn.addEventListener('click', function() {
      if (!window.confirm('Reset this role resume back to default?')) return;
      localStorage.removeItem(CUSTOM_PREFIX + currentRole);
      state = getDefaultState(currentRole);
      statusEl.textContent = 'Reset to default for ' + data.variants[currentRole].label;
      render();
    });

    document.getElementById('rv-add-bjs').addEventListener('click', function() {
      state.bjsBullets.push(['Highlight:', 'Describe impact and metric here.']);
      saveState();
      render();
    });

    document.getElementById('rv-add-rchilli').addEventListener('click', function() {
      state.rchilliBullets.push('Describe impact and metric here.');
      saveState();
      render();
    });

    phoneInput.addEventListener('input', function() {
      var val = phoneInput.value.trim();
      if (val) {
        localStorage.setItem(PHONE_KEY, val);
      } else {
        localStorage.removeItem(PHONE_KEY);
        includePhone = false;
      }
      render();
    });

    togglePhoneBtn.addEventListener('click', function() {
      if (!includePhone && !phoneInput.value.trim()) {
        phoneInput.focus();
        statusEl.textContent = 'Enter a phone number first (stored locally only)';
        return;
      }
      includePhone = !includePhone;
      statusEl.textContent = includePhone
        ? 'Phone enabled locally — ready to download PDF'
        : 'Phone hidden — public PDF mode';
      render();
    });

    function openPdfPreview() {
      if (typeof window.buildSurjitResumePdfBytes !== 'function') return;
      if (previewBlobUrl) {
        URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = null;
      }
      var v = data.variants[currentRole];
      var bytes = window.buildSurjitResumePdfBytes(activePhone(), currentRole, state);
      var blob = new Blob([bytes], { type: 'application/pdf' });
      previewBlobUrl = URL.createObjectURL(blob);
      modalTitle.textContent = 'Preview: ' + v.filename + (activePhone() ? ' (+ Phone)' : '');
      modalDownloadBtn.textContent = activePhone() ? 'Download PDF (+ Phone)' : 'Download PDF';
      previewFrame.src = previewBlobUrl;
      previewModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closePdfPreview() {
      previewModal.classList.remove('open');
      previewFrame.src = 'about:blank';
      document.body.style.overflow = '';
      if (previewBlobUrl) {
        URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = null;
      }
    }

    previewBtn.addEventListener('click', openPdfPreview);
    modalCloseBtn.addEventListener('click', closePdfPreview);
    modalDownloadBtn.addEventListener('click', function() {
      if (typeof window.downloadSurjitResumePdf === 'function') {
        window.downloadSurjitResumePdf(activePhone(), currentRole, state);
      }
    });
    previewModal.addEventListener('click', function(e) {
      if (e.target === previewModal) closePdfPreview();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && previewModal.classList.contains('open')) closePdfPreview();
    });

    downloadBtn.addEventListener('click', function() {
      if (typeof window.downloadSurjitResumePdf === 'function') {
        window.downloadSurjitResumePdf(activePhone(), currentRole, state);
      }
    });

    copyLinkBtn.addEventListener('click', function() {
      var url = window.location.origin + '/r/?role=' + currentRole;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function() {
          statusEl.textContent = 'Copied: ' + url;
        });
      }
    });

    render();
  });
</script>
