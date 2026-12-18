---
layout: post
title: "2027 AI Application: React, FastAPI, PostgreSQL & vLLM"
date: 2026-12-19 00:20:00 +0530
excerpt: "I love distributed systems and GPU clusters—yet when it’s time to ship a real AI product with a small team, I come back to four calm pieces: React, FastAPI, PostgreSQL (doing triple duty), and one vLLM GPU behind a clean adapter."
topic: "LLM Infra"
format: "Architecture"
reading_time: 7
tags: [llm, vllm, react, fastapi, postgresql, pgvector, architecture, python]
---

<div class="stack-hero-banner" role="img" aria-label="My 2027 AI Application Stack: React + FastAPI + PostgreSQL + vLLM">
  <style>
    .stack-hero-banner {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 22px;
      padding: 46px 24px;
      margin: 0 0 36px 0;
      border-radius: 14px;
      border: 1px solid #E4E4E7;
      background:
        radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.06) 0%, transparent 60%),
        radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1px),
        #FAFAFA;
      background-size: 100% 100%, 22px 22px, 100% 100%;
      text-align: center;
    }
    .stack-hero-icons {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 14px;
    }
    .stack-icon-tile {
      width: 78px;
      height: 78px;
      border-radius: 18px;
      background: #FFFFFF;
      border: 1px solid #E4E4E7;
      box-shadow: 0 10px 24px -14px rgba(15, 23, 42, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .stack-icon-tile:hover {
      transform: translateY(-2px);
      border-color: #CBD5E1;
    }
    .stack-hero-banner .stack-icon-tile img {
      width: 42px;
      height: 42px;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      border-radius: 0 !important;
      display: block;
    }
    .stack-icon-vllm {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      color: #09090B;
    }
    .stack-icon-vllm span {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      color: #2563EB;
    }
    .stack-plus {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 1.25rem;
      font-weight: 500;
      color: #94A3B8;
      user-select: none;
    }
    .stack-hero-copy {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .stack-hero-tag {
      font-size: clamp(1.25rem, 2.5vw, 1.55rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #09090B;
      line-height: 1.2;
    }
    .stack-hero-sub {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: #71717A;
    }
    @media (max-width: 560px) {
      .stack-hero-banner { padding: 34px 14px; }
      .stack-hero-icons { gap: 8px; }
      .stack-icon-tile { width: 58px; height: 58px; border-radius: 13px; }
      .stack-hero-banner .stack-icon-tile img { width: 31px; height: 31px; }
      .stack-icon-vllm svg { width: 22px; height: 22px; }
      .stack-icon-vllm span { font-size: 0.54rem; }
      .stack-plus { font-size: 0.95rem; }
    }
  </style>

  <div class="stack-hero-icons">
    <div class="stack-icon-tile" title="React">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="42" height="42" alt="React" />
    </div>
    <span class="stack-plus" aria-hidden="true">+</span>
    <div class="stack-icon-tile" title="FastAPI">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg" width="42" height="42" alt="FastAPI" />
    </div>
    <span class="stack-plus" aria-hidden="true">+</span>
    <div class="stack-icon-tile" title="PostgreSQL">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg" width="42" height="42" alt="PostgreSQL" />
    </div>
    <span class="stack-plus" aria-hidden="true">+</span>
    <div class="stack-icon-tile" title="vLLM GPU">
      <div class="stack-icon-vllm">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2"/>
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>
          <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="rgba(37,99,235,0.18)"/>
        </svg>
        <span>vLLM</span>
      </div>
    </div>
  </div>

  <div class="stack-hero-copy">
    <div class="stack-hero-tag">2027 AI Application</div>
    <div class="stack-hero-sub">React + FastAPI + PostgreSQL + vLLM</div>
  </div>
</div>

I spend most of my day around Kubernetes, Kafka, self-hosted GPUs, and distributed systems. I genuinely enjoy that work.

And still—if a friend called me tomorrow and said, *"We’re quitting our jobs in January to build an AI product. What stack should we pick?"*—I wouldn’t say Kafka. I wouldn’t say Kubernetes. I wouldn’t tell them to stitch together six managed SaaS vendors before their first customer logs in.

I’d give the simplest answer that actually holds up in production:

**React. FastAPI. PostgreSQL. One vLLM GPU.**

Not because I don’t know the shinier tools. Because I *do*—and I remember how many quiet evenings disappear gluing them together before anyone even uses the product.

---

## The Friday Night Test

Every architecture looks smart in a launch-day diagram. The real test is simpler:

*It’s Friday at 8 PM. A customer hits a weird bug—wrong answer, stalled stream, or a job that never ran. How many tabs do you have to open before you actually understand what happened?*

When you’re a team of two or five, every extra moving part quietly taxes your attention. A separate queue broker. A separate vector database. Two languages for backend and AI. Manually copied TypeScript interfaces that drifted out of sync three sprints ago.

> **The Core Principle:** Your early architecture has one job: keep the distance between *"good idea"* and *"in front of a real user"* as short as possible—without leaving landmines for your future self.

---

## The Request Flow (In One Glance)

Two paths cover almost every feature your app will ever need: the **live path** (blue) for user requests and token streaming, and the **background path** (green, dashed) for ingestion, webhooks, and evals.

<figure class="stack-flow-fig" aria-label="End-to-end request flow across React, FastAPI, PostgreSQL, and vLLM">
  <style>
    .stack-flow-fig {
      margin: 1.6em 0 1.2em;
      border: 1px solid #E4E4E7;
      border-radius: 14px;
      background: #FAFAFA;
      overflow: hidden;
    }
    .stack-flow-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 16px;
      background: #FFFFFF;
      border-bottom: 1px solid #E4E4E7;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #64748B;
    }
    .stack-flow-legend {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      text-transform: none;
      letter-spacing: 0;
      font-weight: 600;
    }
    .stack-flow-legend span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .stack-flow-scroll {
      padding: 20px 16px 14px;
      overflow-x: auto;
    }
    .stack-flow-svg {
      display: block;
      width: 100%;
      min-width: 640px;
      height: auto;
    }
    .stack-tree-details {
      margin: 0 0 1.5em;
      border: 1px solid #E4E4E7;
      border-radius: 10px;
      background: #FFFFFF;
      overflow: hidden;
    }
    .stack-tree-details summary {
      cursor: pointer;
      padding: 10px 14px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.74rem;
      font-weight: 600;
      color: #3F3F46;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .stack-tree-details summary::-webkit-details-marker { display: none; }
    .stack-tree-details summary:hover { background: #F8FAFC; color: #09090B; }
    .stack-tree-body {
      background: #0B1120;
      color: #CBD5E1;
      padding: 16px 18px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.76rem;
      line-height: 1.72;
      white-space: pre;
      overflow-x: auto;
      border-top: 1px solid #1E293B;
    }
    .stack-tree-body .t-dir { color: #7DD3FC; font-weight: 600; }
    .stack-tree-body .t-note { color: #64748B; }
    .stack-tree-body .t-hi { color: #6EE7B7; }
  </style>

  <div class="stack-flow-head">
    <span>App Flow &middot; React &rarr; FastAPI + MCP &rarr; vLLM &amp; PostgreSQL</span>
    <span class="stack-flow-legend">
      <span><svg width="14" height="4"><line x1="0" y1="2" x2="14" y2="2" stroke="#2563EB" stroke-width="2"/></svg> Inference</span>
      <span><svg width="14" height="4"><line x1="0" y1="2" x2="14" y2="2" stroke="#336791" stroke-width="2"/></svg> PostgreSQL (4 lanes)</span>
    </span>
  </div>

  <div class="stack-flow-scroll">
    <svg class="stack-flow-svg" viewBox="0 0 840 398" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arr-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <marker id="arr-pg" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#336791" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <pattern id="bp-dots" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#E2E8F0"/>
        </pattern>
      </defs>

      <!-- Clean dotted UI canvas -->
      <rect x="0" y="0" width="840" height="398" fill="#FAFAFA"/>
      <rect x="0" y="0" width="840" height="398" fill="url(#bp-dots)"/>

      <!-- Cylindrical Database Vault container: One PostgreSQL instance -->
      <ellipse cx="649" cy="368" rx="168" ry="15" fill="rgba(15,23,42,0.08)"/>
      <path d="M478 114 A171 19 0 0 0 820 114 L820 362 A171 19 0 0 1 478 362 Z" fill="#EEF2F6" stroke="#336791" stroke-width="1.6" stroke-opacity="0.72"/>
      <ellipse cx="649" cy="114" rx="171" ry="19" fill="#DBEAFE" stroke="#336791" stroke-width="2"/>
      <path d="M478 362 A171 19 0 0 0 820 362" fill="none" stroke="#336791" stroke-width="1.6" stroke-opacity="0.8"/>
      <image href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg" x="502" y="104" width="18" height="18"/>
      <text x="526" y="117" font-family="JetBrains Mono, monospace" font-size="9" font-weight="800" letter-spacing="0.05em" fill="#1E3A5F">ONE POSTGRESQL INSTANCE &middot; ACID &middot; RLS</text>

      <!-- 1. React SPA -->
      <rect x="22" y="147" width="144" height="106" rx="12" fill="rgba(15,23,42,0.05)"/>
      <rect x="20" y="142" width="144" height="106" rx="12" fill="#FFFFFF" stroke="#087EA4" stroke-width="1.35" stroke-opacity="0.55"/>
      <path d="M20 154 a12 12 0 0 1 12 -12 h120 a12 12 0 0 1 12 12 v26 h-144 z" fill="#ECFEFF"/>
      <line x1="20" y1="180" x2="164" y2="180" stroke="#CFFAFE" stroke-width="1"/>
      <image href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" x="33" y="152" width="19" height="19"/>
      <text x="58" y="166" font-family="Inter, sans-serif" font-size="13.5" font-weight="700" fill="#09090B">React SPA</text>
      <text x="36" y="195" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="#0E7490">Vite + TypeScript</text>
      <text x="36" y="210" font-family="JetBrains Mono, monospace" font-size="8.9" fill="#475569">&bull; OpenAPI client</text>
      <text x="36" y="225" font-family="JetBrains Mono, monospace" font-size="8.9" fill="#475569">&bull; Token streaming</text>
      <text x="36" y="240" font-family="JetBrains Mono, monospace" font-size="8.9" fill="#475569">&bull; Tool approval UI</text>

      <!-- 2. FastAPI + Embedded MCP (Core Control Plane) -->
      <rect x="223" y="101" width="194" height="198" rx="14" fill="rgba(37,99,235,0.08)"/>
      <rect x="220" y="96" width="194" height="198" rx="14" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.75"/>
      <path d="M220 110 a14 14 0 0 1 14 -14 h166 a14 14 0 0 1 14 14 v40 h-194 z" fill="#EFF6FF"/>
      <line x1="220" y1="150" x2="414" y2="150" stroke="#BFDBFE" stroke-width="1"/>
      <image href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg" x="235" y="112" width="22" height="22"/>
      <text x="265" y="124" font-family="Inter, sans-serif" font-size="14" font-weight="800" fill="#09090B">FastAPI</text>
      <text x="265" y="139" font-family="JetBrains Mono, monospace" font-size="8.6" font-weight="700" fill="#1D4ED8">CONTROL PLANE</text>
      <rect x="357" y="114" width="44" height="17" rx="999" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="0.9"/>
      <text x="379" y="125.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" fill="#047857">ASYNC</text>
      <text x="236" y="170" font-family="JetBrains Mono, monospace" font-size="8.9" font-weight="600" fill="#334155">&bull; Auth &middot; RBAC &middot; Quotas</text>
      <text x="236" y="186" font-family="JetBrains Mono, monospace" font-size="8.9" font-weight="600" fill="#334155">&bull; X-Request-ID &middot; SSE</text>
      <text x="236" y="202" font-family="JetBrains Mono, monospace" font-size="8.9" font-weight="600" fill="#334155">&bull; Cache &amp; RAG builder</text>

      <!-- Mounted MCP Module INSIDE FastAPI -->
      <rect x="234" y="216" width="166" height="62" rx="10" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="1.25"/>
      <g transform="translate(247 227)">
        <path d="M5.5 2v3M9.5 2v3M3.5 5h8v2.5a4 4 0 0 1-8 0V5ZM7.5 11.5V14" stroke="#6D28D9" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>
      <text x="266" y="238" font-family="Inter, sans-serif" font-size="11.2" font-weight="700" fill="#5B21B6">MCP &amp; Tools</text>
      <rect x="342" y="226" width="46" height="16" rx="4" fill="#EDE9FE"/>
      <text x="365" y="237" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#6D28D9">/mcp</text>
      <text x="249" y="255" font-family="JetBrains Mono, monospace" font-size="8.4" fill="#6D28D9">Scoped RBAC &bull; Schema</text>
      <text x="249" y="268" font-family="JetBrains Mono, monospace" font-size="8.4" fill="#6D28D9">Timeout &bull; Audit receipt</text>

      <!-- Target 1: vLLM Private GPU -->
      <rect x="494" y="20" width="310" height="64" rx="12" fill="#0B1120" stroke="#1E293B" stroke-width="1.2"/>
      <rect x="510" y="34" width="30" height="30" rx="8" fill="#172554" stroke="#1D4ED8" stroke-width="0.9"/>
      <g transform="translate(517 41)">
        <rect x="3.5" y="3.5" width="9" height="9" rx="1.4" stroke="#60A5FA" stroke-width="1.3" fill="none"/>
        <path d="M6 1v2.5M10 1v2.5M6 12.5V15M10 12.5V15M1 6h2.5M1 10h2.5M12.5 6H15M12.5 10H15" stroke="#60A5FA" stroke-width="1.1" stroke-linecap="round"/>
        <rect x="6.2" y="6.2" width="3.6" height="3.6" rx="0.6" fill="#60A5FA"/>
      </g>
      <text x="551" y="48" font-family="Inter, sans-serif" font-size="13.2" font-weight="700" fill="#F8FAFC">vLLM &middot; Private GPU</text>
      <circle cx="786" cy="43" r="3.5" fill="#10B981"/>
      <text x="551" y="66" font-family="JetBrains Mono, monospace" font-size="9.1" fill="#93C5FD">Chunked prefill &bull; Prefix cache &bull; SSE</text>

      <!-- PG Lane 1: Core + Jobs -->
      <rect x="494" y="140" width="310" height="48" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <rect x="494" y="134" width="4" height="48" rx="2" fill="#336791"/>
      <rect x="509" y="150" width="28" height="28" rx="7" fill="#EFF6FF"/>
      <g transform="translate(515 156)">
        <ellipse cx="8" cy="3.5" rx="5.5" ry="2.2" stroke="#336791" stroke-width="1.2" fill="none"/>
        <path d="M2.5 3.5v4.5c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2V3.5M2.5 8v4.5c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2V8" stroke="#336791" stroke-width="1.2" fill="none"/>
      </g>
      <text x="546" y="161" font-family="Inter, sans-serif" font-size="12.2" font-weight="700" fill="#09090B">Core Tables + Jobs</text>
      <text x="546" y="177" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#64748B">Tenants &bull; RLS policies &bull; SKIP LOCKED</text>

      <!-- PG Lane 2: pgvector (RLS_embeddings) -->
      <rect x="494" y="190" width="310" height="48" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <rect x="494" y="190" width="4" height="48" rx="2" fill="#0284C7"/>
      <rect x="509" y="200" width="28" height="28" rx="7" fill="#E0F2FE"/>
      <g transform="translate(515 206)">
        <circle cx="3.5" cy="11.5" r="1.8" fill="#0284C7"/>
        <circle cx="12.5" cy="4.2" r="1.8" fill="#0284C7"/>
        <circle cx="11.5" cy="12" r="1.8" fill="#0284C7"/>
        <circle cx="5.2" cy="4" r="1.6" fill="#38BDF8"/>
        <path d="M3.5 11.5L12.5 4.2M5.2 4L11.5 12M3.5 11.5L11.5 12" stroke="#0284C7" stroke-width="1" opacity="0.65"/>
      </g>
      <text x="546" y="211" font-family="Inter, sans-serif" font-size="12.2" font-weight="700" fill="#09090B">pgvector (RLS_embeddings)</text>
      <text x="546" y="227" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#64748B">HNSW index &bull; tenant-scoped &bull; atomic delete</text>

      <!-- PG Lane 3: PostgreSQL Cache -->
      <rect x="494" y="246" width="310" height="48" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <rect x="494" y="246" width="4" height="48" rx="2" fill="#059669"/>
      <rect x="509" y="256" width="28" height="28" rx="7" fill="#ECFDF5"/>
      <g transform="translate(515 262)">
        <path d="M9 1.5L3.5 9H8L7 14.5L12.5 7H8L9 1.5Z" stroke="#059669" stroke-width="1.25" stroke-linejoin="round" fill="rgba(16,185,129,0.2)"/>
      </g>
      <text x="546" y="267" font-family="Inter, sans-serif" font-size="12.2" font-weight="700" fill="#09090B">PostgreSQL Cache (UNLOGGED + TTL)</text>
      <text x="546" y="283" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#64748B">Hot reads &bull; prompt cache &bull; skip Redis day 1</text>

      <!-- PG Lane 4: Conversations JSONB -->
      <rect x="494" y="302" width="310" height="48" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <rect x="494" y="302" width="4" height="48" rx="2" fill="#D97706"/>
      <rect x="509" y="312" width="28" height="28" rx="7" fill="#FFFBEB"/>
      <g transform="translate(515 318)">
        <path d="M2.5 3.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H6.5L3.2 13.5V11H4a1.5 1.5 0 0 1-1.5-1.5v-6Z" stroke="#D97706" stroke-width="1.2" stroke-linejoin="round" fill="rgba(245,158,11,0.16)"/>
        <path d="M5.5 5.5h5M5.5 8h3" stroke="#D97706" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <text x="546" y="323" font-family="Inter, sans-serif" font-size="12.2" font-weight="700" fill="#09090B">Conversations (JSONB Append-Only)</text>
      <text x="546" y="339" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#64748B">1 row/msg &bull; tool receipts &bull; eval traces</text>

      <!-- React <-> FastAPI -->
      <path d="M164 182 H217" stroke="#2563EB" stroke-width="1.8" marker-end="url(#arr-blue)"/>
      <text x="171" y="175" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#2563EB">HTTP</text>
      <path d="M220 208 H167" stroke="#2563EB" stroke-width="1.4" stroke-dasharray="3 2.5" marker-end="url(#arr-blue)"/>
      <text x="174" y="223" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#64748B">SSE</text>

      <!-- Clean orthogonal bus: FastAPI -> vLLM -->
      <path d="M414 148 H446 V52 H491" stroke="#2563EB" stroke-width="1.8" stroke-linejoin="round" fill="none" marker-end="url(#arr-blue)"/>
      <rect x="424" y="42" width="48" height="16" rx="4" fill="#EFF6FF"/>
      <text x="448" y="53" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1D4ED8">stream</text>

      <!-- Clean orthogonal bus: FastAPI -> 4 PostgreSQL lanes -->
      <path d="M414 196 H448" stroke="#336791" stroke-width="2"/>
      <path d="M448 164 V326" stroke="#336791" stroke-width="2"/>
      <path d="M448 164 H491" stroke="#336791" stroke-width="1.9" marker-end="url(#arr-pg)"/>
      <path d="M448 214 H491" stroke="#336791" stroke-width="1.9" marker-end="url(#arr-pg)"/>
      <path d="M448 270 H491" stroke="#336791" stroke-width="1.9" marker-end="url(#arr-pg)"/>
      <path d="M448 326 H491" stroke="#336791" stroke-width="1.9" marker-end="url(#arr-pg)"/>
      <circle cx="448" cy="196" r="3" fill="#336791"/>
    </svg>
  </div>
</figure>

React handles the UI, FastAPI handles auth, `/mcp` tools, and streaming in one process, and PostgreSQL carries all four data lanes under tenant RLS—so you only add another service when real metrics demand it.

---

## 1. React: So You Never Get Stuck Waiting on a UI

Is React perfect? No. People complain about it every week—and yet, when you need to ship a real product fast, nothing else gives you the same leverage.

Need a solid data table? A command palette? Clean token streaming for an AI chat? Someone already built it, battle-tested it, and answered the edge case you’re about to hit.

My simple rule for 2027:
- **Start with Vite + React + TypeScript.** Put your marketing site on static HTML, and keep the product a fast, cacheable SPA.
- **Let TanStack Query handle server state.** Half the "state bugs" in startups are just hand-rolled `useEffect` fetch logic fighting with stale data.
- **Never hand-write API types.** Generate your TypeScript client straight from FastAPI’s `/openapi.json`. The moment a backend engineer renames a field, the frontend build catches it before a customer ever sees it.

---

## 2. FastAPI: One Language for Product and AI

If your API is in one language and your AI code is in Python, you eventually run two services just to share a prompt helper. With **FastAPI**, your HTTP endpoints, Pydantic models, eval scripts, background workers, and RAG pipelines all live side by side.

Token streaming comes out of the box with SSE and WebSockets—no separate Node proxy needed.

### The One Mistake I See Everyone Make (Myself Included)

Don’t slap `async def` on every route blindly:

```python
# Looks fast, actually freezes your event loop if the DB call is synchronous.
@router.get("/orders/{order_id}")
async def get_order(order_id: int):
    return sync_db.get_order(order_id)

# Boring and safe: FastAPI automatically runs plain `def` routes in a threadpool.
# (Or use a truly async driver like asyncpg / httpx inside `async def`.)
@router.get("/orders/{order_id}")
def get_order(order_id: int):
    return sync_db.get_order(order_id)
```

> **Staff Insight:** Organize FastAPI by domain (`auth/`, `documents/`, `ai/`) inside one repo instead of six microservices. Clean modules take a weekend to split later—most of the time, you never need to.

---

## 3. Why I Chose PostgreSQL (JSONB, SKIP LOCKED, pgvector)

If I had to bet on one piece of software still running happily in 2037, it’s **PostgreSQL**. The real superpower isn’t just reliability—it’s avoiding **dual-write bugs**:

- **`JSONB` + GIN indexes** *(skip MongoDB)* while your product schemas and prompt payloads are still changing every week.
- **`SKIP LOCKED` job queue** *(skip Redis / RabbitMQ)* for emails, webhooks, and document ingestion retries.
- **`pgvector`** *(skip a separate vector DB early)* — if you delete a document in Postgres and the matching delete to Pinecone fails over the network, ghost tenant data leaks into future answers. Inside Postgres, both vanish in the **same ACID transaction**.
- **Built-in eval & feedback logs:** Store prompt versions, retrieved chunk IDs, thumbs-up/down, and latency right beside your app rows so your eval dataset grows from day one.

```sql
-- A rock-solid background job queue in 10 lines of SQL (skip Redis on day 1).
UPDATE jobs
SET status = 'processing', locked_at = NOW(), attempts = attempts + 1
WHERE id = (
    SELECT id FROM jobs
    WHERE status = 'pending' AND run_at <= NOW()
    ORDER BY priority DESC, run_at ASC
    FOR UPDATE SKIP LOCKED
    LIMIT 1
)
RETURNING id, job_type, payload;
```

```sql
-- Tenant permissions AND semantic search in one consistent query (pgvector).
SELECT id, title, content, 1 - (embedding <=> $1::vector) AS score
FROM document_chunks
WHERE tenant_id = $2
ORDER BY embedding <=> $1::vector
LIMIT 8;
```

There’s something deeply peaceful about knowing your entire backup strategy is one database, not four.

---

## 4. One vLLM GPU: Own Your Inference Without Over-Building

This is the one piece that turns a boring web stack into a serious **2027 AI application**.

Most teams either stay glued to frontier APIs forever (watching token bills scale linearly and sending customer data outside the VPC) or panic-buy a multi-node GPU cluster before they know their traffic pattern.

The calm middle ground: put **one thin OpenAI-compatible client** inside `api/ai/`. Start with whatever gets you shipped, and the day compliance or unit economics matter, point `LLM_BASE_URL` at your own **vLLM** GPU server—with **chunked prefill** and **prefix caching** turned on.

```python
from openai import AsyncOpenAI
import os

# Same client code for frontier APIs on day 1 and self-hosted vLLM on day 30.
llm = AsyncOpenAI(
    base_url=os.environ["LLM_BASE_URL"],  # e.g. http://vllm.internal:8000/v1
    api_key=os.environ["LLM_API_KEY"],
)

async def stream_answer(messages: list[dict]):
    stream = await llm.chat.completions.create(
        model=os.environ["LLM_MODEL"],
        messages=messages,
        stream=True,
    )
    async for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta
```

Zero vendor lock-in. Zero rewrite. When your single vLLM GPU genuinely saturates, you already know how to scale it out—because you built the boundary cleanly from day one. *(I wrote a deeper breakdown on sizing memory, KV-cache contention, and workload isolation in [Running Qwen 27B on Dual H200s](/blog/qwen-27b-dual-h200-all-you-need/).)*

---

## 5. MCP & Tools: Let Models Act Without Owning Your Database

In 2027, most AI apps don’t stop at answering questions—they **look up orders, open tickets, trigger workflows, and query internal APIs**. On day one, **mount MCP straight inside FastAPI** (e.g. via `FastMCP` at `/mcp`) so tools share the exact same auth, Pydantic models, and database pool—split it out later only when you need independent scaling or untrusted sandboxing.

At Principal/Staff scale, four non-negotiable guardrails keep tool calling safe in production:

1. **Pass the caller’s identity—never a god token.** Every MCP tool executes with the **user’s scoped RBAC context**, so a prompt injection cannot read another tenant’s invoice even if the model gets tricked.
2. **Strict input schemas + read/write split.** Validate every tool argument with Pydantic before execution. Auto-run read-only tools (`get_order`, `search_docs`), and pause for explicit confirmation in the React UI before any destructive or money-moving action.
3. **Hard timeouts & idempotency keys.** A hung external API must never stall an entire inference request or double-charge a customer on retry.
4. **Log every tool receipt into the JSONB conversation row.** Store tool name, validated args, latency, and result hash right alongside the assistant message—your audit log and eval dataset stay permanently in sync.

> **The Core Principle:** Treat an LLM calling an MCP tool exactly like an untrusted frontend calling a public API. **FastAPI enforces authorization and policy**—the model only proposes an intent.

---

## When I *Do* Add More Moving Parts

Boring isn’t a religion—it’s just a starting line. Here’s when your actual graphs give you permission to add complexity:

| What Actually Hurts | What I Reach For |
| --- | --- |
| Hot reads or rate limits chewing up Postgres CPU | **Redis** |
| Hundreds of jobs/sec or multi-team event fan-out | **Kafka / RabbitMQ / Temporal** |
| Tens of millions of vectors competing with OLTP writes | **Dedicated Vector DB** (Qdrant / Milvus) |
| Lots of short-lived pods exhausting DB connections | **PgBouncer** |
| Single vLLM GPU saturating KV-cache under concurrent traffic | **Dedicated GPU Pool + Queue Isolation** |

---

## Three Small Habits From Day One

1. **Alembic migrations from commit #1.** Never poke production tables by hand.
2. **One `X-Request-ID` flowing everywhere.** Pass it from React → FastAPI → Postgres logs → vLLM so debugging takes 30 seconds instead of 30 minutes.
3. **Test a database restore once.** A backup you’ve never restored is just wishful thinking.

---

## What Would You Pick?

Great engineering isn’t about using the most complex tools you know. It’s about picking the simplest stack that won’t betray you when real customers depend on what you built.

For me, heading into 2027, that’s **React + FastAPI + PostgreSQL + vLLM**. Easy to hire for, easy to debug on a Friday night, and built to grow from one developer to real production scale.

What’s the one piece you’d swap out? Tell me on [LinkedIn](https://www.linkedin.com/in/surjitsingh7) or [email](mailto:singhsurjit7@outlook.com)—I’d genuinely love to hear your take.
