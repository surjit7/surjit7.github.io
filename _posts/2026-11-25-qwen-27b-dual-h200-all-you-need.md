---
layout: post
title: "Running Qwen 27B on Dual H200s: Memory Math, Prefill/Decode Contention, and Workload Isolation"
date: 2026-11-25 14:30:00 +0530
excerpt: "Hardware mechanics, vLLM scheduler tuning, prefix-cache pitfalls, break-even math, and KV-aware admission control behind self-hosting a 27B model on 2x NVIDIA H200s."
topic: "LLM Infra"
format: "Deep Dive"
featured: true
reading_time: 12
tags: [llm, vllm, infrastructure, h200, python, architecture]
---

<div class="h200-hero-card" role="img" aria-label="Dual H200 282 GB HBM3e VRAM budget split for Qwen 27B on vLLM">
  <style>
    .h200-hero-card {
      margin: 0 0 34px 0;
      padding: 24px 26px 22px;
      border-radius: 14px;
      border: 1px solid #1E293B;
      background:
        radial-gradient(circle at 90% 10%, rgba(37, 99, 235, 0.22) 0%, transparent 48%),
        radial-gradient(circle at 10% 90%, rgba(16, 185, 129, 0.14) 0%, transparent 45%),
        #0B1120;
      color: #F8FAFC;
      box-shadow: 0 20px 44px -26px rgba(9, 9, 11, 0.55);
    }
    .h200-hc-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 18px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: #94A3B8;
    }
    .h200-hc-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.35);
      color: #6EE7B7;
      font-size: 0.66rem;
    }
    .h200-hc-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }
    .h200-hc-val {
      font-size: clamp(1.35rem, 2.5vw, 1.75rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #FFFFFF;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .h200-hc-lbl {
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.68rem;
      color: #94A3B8;
      margin-top: 3px;
    }
    .h200-bar-track {
      display: flex;
      height: 14px;
      border-radius: 999px;
      overflow: hidden;
      background: #1E293B;
      gap: 2px;
      padding: 2px;
    }
    .h200-seg-w {
      width: 19%;
      border-radius: 999px 2px 2px 999px;
      background: #60A5FA;
    }
    .h200-seg-kv {
      width: 71%;
      border-radius: 2px;
      background: linear-gradient(90deg, #2563EB, #10B981);
    }
    .h200-seg-res {
      width: 10%;
      border-radius: 2px 999px 999px 2px;
      background: #475569;
    }
    .h200-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 14px 20px;
      margin-top: 12px;
      font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
      font-size: 0.68rem;
      color: #CBD5E1;
    }
    .h200-legend span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .h200-dot {
      width: 8px;
      height: 8px;
      border-radius: 3px;
      display: inline-block;
    }
    @media (max-width: 600px) {
      .h200-hero-card { padding: 20px 18px; }
      .h200-hc-stats { grid-template-columns: 1fr; gap: 12px; }
    }
  </style>

  <div class="h200-hc-top">
    <span>2&times; NVIDIA H200 &middot; NVLink &middot; TP=2 (BF16 Weights)</span>
    <span class="h200-hc-badge">Single-Node Blueprint</span>
  </div>

  <div class="h200-hc-stats">
    <div>
      <div class="h200-hc-val">282 GB</div>
      <div class="h200-hc-lbl">Aggregate HBM3e VRAM</div>
    </div>
    <div>
      <div class="h200-hc-val">4.8 TB/s</div>
      <div class="h200-hc-lbl">Memory bandwidth / GPU</div>
    </div>
    <div>
      <div class="h200-hc-val">~200 GB</div>
      <div class="h200-hc-lbl">PagedAttention KV headroom</div>
    </div>
  </div>

  <div class="h200-bar-track" aria-hidden="true">
    <div class="h200-seg-w" title="Weights ~54 GB"></div>
    <div class="h200-seg-kv" title="KV-cache + activations ~200 GB"></div>
    <div class="h200-seg-res" title="10% utilization headroom ~28 GB"></div>
  </div>
  <div class="h200-legend">
    <span><i class="h200-dot" style="background:#60A5FA;"></i> ~54 GB Model Weights (19%)</span>
    <span><i class="h200-dot" style="background:linear-gradient(90deg,#2563EB,#10B981);"></i> ~200 GB KV-Cache &amp; Activations (71%)</span>
    <span><i class="h200-dot" style="background:#475569;"></i> ~28 GB Runtime Headroom (10%)</span>
  </div>
</div>

Almost every internal AI platform starts behind a frontier API key. You ship fast, avoid managing GPUs, and only pay per token.

The trouble starts when usage moves from one experimental chat tool to twenty background pipelines, document extractors, and internal copilots. Token spend scales linearly with every prompt and retry loop, compliance asks why customer payloads are leaving the VPC, and a single upstream rate limit stalls internal queues.

At the same time, jumping straight to a multi-node GPU cluster is usually overkill—and expensive if you do not understand what actually bottlenecks LLM serving. A single **2× NVIDIA H200** server running **Qwen 27B** on **vLLM** is a surprisingly practical architecture, provided you size the host properly and isolate interactive traffic from batch jobs.

> **The Core Principle:** Self-hosting an LLM is an exercise in memory-bandwidth math and queue isolation. Raw FLOPS rarely hurt you first—KV-cache contention, prefill head-of-line blocking, and under-provisioned host CPUs do.

---

## 1. The Break-Even Reality: When Self-Hosting Actually Loses Money

Before buying or reserving hardware, look honestly at utilization. Hosted frontier APIs charge **zero idle cost**. If your company sends spiky traffic for two hours a day and leaves the GPUs idle the other twenty-two, dedicated H200s will burn more money than API tokens ever did.

| Workload Profile | Best Fit | Why |
| :--- | :--- | :--- |
| **Low / spiky (<2–3 hrs/day)** | Hosted Frontier API | Zero idle burn; add prompt caching first |
| **Steady business-hours chat + overnight batch** | **Dedicated 2× H200** | Batch pipelines absorb paid-for idle capacity |
| **Strict PII / zero-egress compliance** | **Self-Hosted (Required)** | Network boundary beats per-token cost math |

If you are still in row 1, stay on APIs and trim your prompt sizes and retry loops first.

---

## 2. Memory & Bandwidth Math on 2× H200 (Why One Node Matters)

Each NVIDIA H200 provides **141 GB of HBM3e** at **4.8 TB/s** memory bandwidth. Across two GPUs connected over NVLink on a single host, you have **282 GB of fast VRAM** without ever touching cross-node networking.

### Weight Footprint vs. KV-Cache Headroom

With a ~27B parameter dense model running Tensor Parallelism across 2 GPUs (`TP=2`):

| Precision | Total Weight Footprint | Per-GPU Weights (`TP=2`) | Approx. KV-Cache + Activation Headroom per GPU (at 90% util) |
| :--- | :--- | :--- | :--- |
| **BF16** | ~54 GB | ~27 GB | ~95–100 GB |
| **FP8** | ~27 GB | ~13.5 GB | ~108–113 GB |

Those numbers explain why 2× H200s hit a sweet spot. A single 80 GB A100/H100 can fit a 27B model in FP8, or squeeze it into BF16 with very little room left for concurrent long-context requests. On 2× H200s, roughly **200+ GB of aggregate HBM3e** remains available purely for **PagedAttention KV-cache blocks** and activations.

Why does massive KV-cache headroom matter in production? Because long RAG prompts (8k–32k tokens) and multi-turn tool-calling histories chew through KV blocks fast. When KV-cache utilization hits 100%, vLLM has to **preempt** active requests—either swapping KV blocks out or evicting and recomputing them later—which immediately shows up as multi-second tail-latency spikes.

### Why Single-Node NVLink Beats Multi-Node Smaller GPUs

LLM inference splits into two phases with completely different hardware bottlenecks:

1. **Prefill (compute-bound):** Processing input prompt tokens runs in parallel across Tensor Cores. Large prompts saturate FLOPS.
2. **Decode (memory-bandwidth-bound):** Generating each output token is sequential. For *every single token*, the GPU streams model weights and active KV cache from HBM into on-chip SRAM. This is why H200's **4.8 TB/s** bandwidth (vs. H100's 3.35 TB/s) directly lifts decode speed under low-to-medium batch concurrency.

With `TP=2`, each GPU holds half of every layer and runs an `all-reduce` synchronization twice per transformer block (after attention and after the MLP). Over intra-node NVLink, that collective stays hidden. Stretch Tensor Parallelism across nodes over Ethernet/TCP and every generated token pays network RTT overhead. Keeping the 27B model on **one 2× H200 node** eliminates inter-node sync altogether.

---

## 3. The Bottleneck Teams Miss: Host CPU, Tokenization, and FSM Masks

Teams routinely spec two flagship GPUs beside a cheap 16-vCPU host—then wonder why GPU utilization stalls at 35% under concurrency.

In a production vLLM + RAG deployment, the host CPU carries heavy work on every request:

- **Tokenizer / detokenizer overhead:** Converting 16k-token RAG payloads into token IDs and streaming detokenized chunks back over SSE.
- **vLLM V1 IPC & scheduling loops:** The API server process and `EngineCore` communicate over ZeroMQ; batch assembly, prefix block hashing, and continuous-batching scheduler steps run on CPU.
- **Constrained decoding / JSON schemas:** When internal pipelines request strict JSON (`response_format` / tool schemas), guided-decoding engines (`xgrammar` / `outlines`) compile finite-state machines and compute token vocabulary masks on the CPU *at every decode step*. Under 50 concurrent structured-extraction calls, weak CPU cores starve the GPUs.
- **Sidecar retrieval & scrubbing:** Chunking, embedding calls, reranking, and PII redaction before the prompt hits vLLM.

**Practical host spec:** Pair 2× H200s with **48–64+ high-clock CPU cores**, local **NVMe storage** (pulling 54 GB of weights over slow network storage turns a pod restart into a 10-minute outage), and **256 GB+ RAM** so weights stay warm in OS page cache across container restarts.

---

## 4. Fixing Tail Latency: Chunked Prefill and Prefix Caching

Raw hardware alone does not protect interactive latency. Without explicit scheduler tuning, a single 24k-token document-summarization request causes **head-of-line blocking** for every user currently streaming tokens: while the GPU spends hundreds of milliseconds prefilling one huge prompt, every other active stream stalls mid-sentence.

Two vLLM settings eliminate most of that jitter:

1. **Chunked Prefill (`--enable-chunked-prefill` + `--max-num-batched-tokens`):** Splits huge prefills into fixed slices (`2048` favors ultra-smooth decode latency; `4096–8192` favors prefill throughput) and packs them alongside active decode tokens.
2. **Automatic Prefix Caching (`--enable-prefix-caching`):** Hashes fixed-size PagedAttention KV blocks (16 tokens by default). When hundreds of users or agent workers share the same system prompt, tool schemas, or RAG context prefix, vLLM skips recomputing those prefill blocks entirely—slashing **Time To First Token (TTFT)** from seconds to tens of milliseconds.

> **Staff Insight: The Silent Prefix-Cache Killer**
> Putting `Current time: 2026-12-19 00:58:12` or a per-request `trace_id` at the top of your system prompt changes the very first token block on every request—silently dropping your prefix-cache hit rate to **0%**. Always keep prompts strictly ordered: **static system instructions → tool definitions → shared context → dynamic user message + timestamp last.**

A baseline production launch configuration for Qwen 27B on 2× H200s:

```bash
vllm serve /models/qwen-27b \
  --served-model-name qwen-27b \
  --tensor-parallel-size 2 \
  --dtype bfloat16 \
  --kv-cache-dtype fp8 \
  --gpu-memory-utilization 0.90 \
  --max-model-len 32768 \
  --enable-prefix-caching \
  --enable-chunked-prefill \
  --max-num-batched-tokens 4096 \
  --max-num-seqs 128 \
  --scheduling-policy priority \
  --disable-log-requests \
  --port 8000
```

*(Note: verify your exact checkpoint path in `/models/qwen-27b`, and always benchmark `--kv-cache-dtype fp8` against your own needle-in-a-haystack and structured-JSON eval set before turning it on—it roughly doubles effective KV capacity with minimal quality drop on most RAG/extraction workloads.)*

---

## 5. Workload Isolation: Why `"priority": 10` Alone Is Not Enough

Once a shared GPU server goes live, two conflicting traffic classes hit the same endpoint:

- **Interactive traffic (`priority=0`):** User-facing copilots and API hooks where TTFT and TPOT are immediately visible.
- **Background jobs (`priority=10`):** Async document enrichment, nightly classification, and bulk extraction that can tolerate delay.

Setting `--scheduling-policy priority` in vLLM (lower integers run first) solves **queue ordering**, but it does **not** solve **KV-cache saturation**. If batch workers flood the engine with 100 long-context requests first, they fill the KV cache. When live user traffic arrives a second later, vLLM either stalls waiting for blocks or **preempts** running batch jobs—wasting compute you already burned.

You need **two-layer admission control**: priority inside vLLM *plus* KV-aware backpressure at your Python gateway:

<figure class="h200-svg-fig" aria-label="Two-layer KV-aware admission control architecture">
  <style>
    .h200-svg-fig {
      margin: 1.6em 0;
      border: 1px solid #E4E4E7;
      border-radius: 14px;
      background: #FAFAFA;
      overflow: hidden;
    }
    .h200-svg-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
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
    .h200-svg-scroll {
      padding: 14px 12px;
      overflow-x: auto;
    }
    .h200-svg {
      display: block;
      width: 100%;
      min-width: 680px;
      height: auto;
    }
  </style>
  <div class="h200-svg-head">
    <span>Admission Control &middot; Priority + KV-Cache Backpressure</span>
    <span style="color:#059669;">25% KV Reserved for Live Users</span>
  </div>
  <div class="h200-svg-scroll">
    <svg class="h200-svg" viewBox="0 0 840 246" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="h-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <marker id="h-amber" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <marker id="h-slate" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <pattern id="h-dots" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#E2E8F0"/>
        </pattern>
      </defs>

      <rect width="840" height="246" fill="#FAFAFA"/>
      <rect width="840" height="246" fill="url(#h-dots)"/>

      <!-- 1a. Interactive Traffic (P0) -->
      <rect x="22" y="34" width="174" height="62" rx="11" fill="rgba(15,23,42,0.045)"/>
      <rect x="20" y="30" width="174" height="62" rx="11" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.35"/>
      <rect x="33" y="47" width="28" height="28" rx="7" fill="#EFF6FF"/>
      <g transform="translate(39 53)">
        <path d="M8.8 1.5L3.5 8.8H7.8L7.2 14.5L12.5 7.2H8.2L8.8 1.5Z" stroke="#2563EB" stroke-width="1.3" stroke-linejoin="round" fill="rgba(37,99,235,0.18)"/>
      </g>
      <text x="70" y="57" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="#09090B">Interactive (P0)</text>
      <text x="70" y="74" font-family="JetBrains Mono, monospace" font-size="8.7" fill="#2563EB">Copilots &bull; Live SSE</text>

      <!-- 1b. Batch Jobs (P10) -->
      <rect x="22" y="128" width="174" height="62" rx="11" fill="rgba(15,23,42,0.045)"/>
      <rect x="20" y="124" width="174" height="62" rx="11" fill="#FFFFFF" stroke="#D97706" stroke-width="1.35"/>
      <rect x="33" y="141" width="28" height="28" rx="7" fill="#FFFBEB"/>
      <g transform="translate(39 147)">
        <rect x="2" y="2.5" width="12" height="3.2" rx="1" stroke="#D97706" stroke-width="1.2" fill="rgba(245,158,11,0.15)"/>
        <rect x="2" y="7.2" width="12" height="3.2" rx="1" stroke="#D97706" stroke-width="1.2" fill="none"/>
        <rect x="2" y="11.9" width="8" height="2.4" rx="1" stroke="#D97706" stroke-width="1.2" fill="none"/>
      </g>
      <text x="70" y="151" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="#09090B">Batch Jobs (P10)</text>
      <text x="70" y="168" font-family="JetBrains Mono, monospace" font-size="8.7" fill="#B45309">Extraction &bull; Evals</text>

      <!-- 2. KV Batch Gate -->
      <rect x="242" y="124" width="154" height="62" rx="11" fill="#FFFBEB" stroke="#D97706" stroke-width="1.4" stroke-dasharray="5 3"/>
      <rect x="255" y="141" width="28" height="28" rx="7" fill="#FEF3C7"/>
      <g transform="translate(261 147)">
        <path d="M8 1.5L13.5 3.8V7.8C13.5 11.2 11.1 13.7 8 14.7C4.9 13.7 2.5 11.2 2.5 7.8V3.8L8 1.5Z" stroke="#B45309" stroke-width="1.25" stroke-linejoin="round" fill="none"/>
        <path d="M8 5.2V8.5M8 10.6V10.9" stroke="#B45309" stroke-width="1.35" stroke-linecap="round"/>
      </g>
      <text x="291" y="151" font-family="Inter, sans-serif" font-size="11.8" font-weight="700" fill="#92400E">KV Batch Gate</text>
      <text x="291" y="168" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#B45309">Allow if KV &lt; 75%</text>

      <!-- 3. FastAPI Gateway -->
      <rect x="444" y="34" width="166" height="156" rx="13" fill="rgba(37,99,235,0.07)"/>
      <rect x="442" y="30" width="166" height="156" rx="13" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.65"/>
      <path d="M442 43 a13 13 0 0 1 13 -13 h140 a13 13 0 0 1 13 13 v31 h-166 z" fill="#EFF6FF"/>
      <line x1="442" y1="74" x2="608" y2="74" stroke="#BFDBFE" stroke-width="1"/>
      <image href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg" x="456" y="42" width="20" height="20"/>
      <text x="483" y="57" font-family="Inter, sans-serif" font-size="13" font-weight="800" fill="#09090B">FastAPI Gateway</text>
      <text x="458" y="100" font-family="JetBrains Mono, monospace" font-size="8.7" font-weight="600" fill="#334155">&bull; Priority tagging</text>
      <text x="458" y="120" font-family="JetBrains Mono, monospace" font-size="8.7" font-weight="600" fill="#334155">&bull; Batch cap 1024 tok</text>
      <text x="458" y="140" font-family="JetBrains Mono, monospace" font-size="8.7" font-weight="600" fill="#334155">&bull; asyncio.Semaphore</text>
      <text x="458" y="160" font-family="JetBrains Mono, monospace" font-size="8.7" font-weight="600" fill="#64748B">&bull; /metrics (1s TTL)</text>

      <!-- 4. vLLM 2x H200 -->
      <rect x="656" y="34" width="164" height="156" rx="13" fill="rgba(15,23,42,0.14)"/>
      <rect x="654" y="30" width="164" height="156" rx="13" fill="#0B1120" stroke="#1E293B" stroke-width="1.3"/>
      <rect x="668" y="46" width="26" height="26" rx="7" fill="#172554" stroke="#1D4ED8" stroke-width="0.9"/>
      <g transform="translate(673 51)">
        <rect x="3.5" y="3.5" width="9" height="9" rx="1.4" stroke="#60A5FA" stroke-width="1.25" fill="none"/>
        <path d="M6 1v2.5M10 1v2.5M6 12.5V15M10 12.5V15M1 6h2.5M1 10h2.5M12.5 6H15M12.5 10H15" stroke="#60A5FA" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <text x="702" y="64" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#FFFFFF">vLLM</text>
      <circle cx="801" cy="59" r="3.5" fill="#10B981"/>
      <line x1="668" y1="84" x2="804" y2="84" stroke="#1E293B" stroke-width="1"/>
      <text x="670" y="106" font-family="JetBrains Mono, monospace" font-size="8.7" font-weight="700" fill="#60A5FA">2&times; H200 &middot; TP=2</text>
      <text x="670" y="126" font-family="JetBrains Mono, monospace" font-size="8.6" fill="#CBD5E1">Chunked prefill</text>
      <text x="670" y="144" font-family="JetBrains Mono, monospace" font-size="8.6" fill="#CBD5E1">Prefix caching</text>
      <text x="670" y="162" font-family="JetBrains Mono, monospace" font-size="8.6" fill="#6EE7B7">FP8 KV &middot; NVLink</text>

      <!-- Clean orthogonal arrows -->
      <!-- Interactive bypasses gate straight into FastAPI -->
      <path d="M194 61 H439" stroke="#2563EB" stroke-width="2" marker-end="url(#h-blue)"/>
      <rect x="249" y="51" width="138" height="19" rx="999" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="0.9"/>
      <text x="318" y="63.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1D4ED8">bypass gate &middot; priority=0</text>

      <!-- Batch -> KV Gate -> FastAPI -->
      <path d="M194 155 H239" stroke="#D97706" stroke-width="1.9" marker-end="url(#h-amber)"/>
      <path d="M396 155 H439" stroke="#D97706" stroke-width="1.9" marker-end="url(#h-amber)"/>

      <!-- FastAPI -> vLLM -->
      <path d="M608 108 H651" stroke="#2563EB" stroke-width="2.1" marker-end="url(#h-blue)"/>

      <!-- Feedback loop: vLLM /metrics -> bottom of KV Gate -->
      <path d="M736 186 V218 H319 V189" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4 3" stroke-linejoin="round" fill="none" marker-end="url(#h-slate)"/>
      <rect x="440" y="209" width="176" height="18" rx="999" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>
      <text x="528" y="221" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#475569">vllm:kv_cache_usage_perc</text>
    </svg>
  </div>
</figure>

Notice the subtle production hardening in this Python guard compared to naive `/metrics` polling: an **`asyncio.Lock`** prevents a thundering herd of 12 batch coroutines from hitting `/metrics` simultaneously on TTL expiry, **fail-closed error handling** backs off gently if `/metrics` hiccups, and a **jittered sleep + max wait** prevents stalled queues:

```python
import asyncio
import random
import time
import httpx

VLLM_BASE = "http://127.0.0.1:8000"
MODEL_NAME = "qwen-27b"
BATCH_SEMAPHORE = asyncio.Semaphore(12)


class KVBackpressureGuard:
    """Pauses background batch dispatch when KV-cache pressure rises."""

    def __init__(self, max_kv_ratio: float = 0.75, cache_ttl: float = 1.0):
        self.max_kv_ratio = max_kv_ratio
        self.cache_ttl = cache_ttl
        self._last_checked = 0.0
        self._kv_ratio = 0.0
        self._lock = asyncio.Lock()

    async def current_kv_ratio(self, client: httpx.AsyncClient) -> float:
        now = time.monotonic()
        if now - self._last_checked < self.cache_ttl:
            return self._kv_ratio

        async with self._lock:
            now = time.monotonic()
            if now - self._last_checked < self.cache_ttl:
                return self._kv_ratio
            try:
                resp = await client.get(f"{VLLM_BASE}/metrics", timeout=2.0)
                resp.raise_for_status()
                for line in resp.text.splitlines():
                    if line.startswith("vllm:kv_cache_usage_perc"):
                        self._kv_ratio = float(line.rsplit(" ", 1)[-1])
                        break
            except (httpx.HTTPError, ValueError):
                # Fail closed on metrics hiccup: pause batch briefly rather than flood GPU
                self._kv_ratio = 1.0
            self._last_checked = now
            return self._kv_ratio

    async def wait_for_headroom(
        self, client: httpx.AsyncClient, max_wait_s: float = 60.0
    ) -> None:
        deadline = time.monotonic() + max_wait_s
        while await self.current_kv_ratio(client) >= self.max_kv_ratio:
            if time.monotonic() >= deadline:
                raise TimeoutError("KV-cache headroom unavailable for batch job")
            await asyncio.sleep(0.4 + random.uniform(0.0, 0.25))


kv_guard = KVBackpressureGuard(max_kv_ratio=0.75)


async def chat_completion(
    client: httpx.AsyncClient,
    messages: list[dict],
    *,
    is_background: bool = False,
    max_tokens: int = 1024,
) -> dict:
    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "temperature": 0.2,
        "max_tokens": min(max_tokens, 1024) if is_background else max_tokens,
        "priority": 10 if is_background else 0,
    }

    if not is_background:
        resp = await client.post(
            f"{VLLM_BASE}/v1/chat/completions", json=payload, timeout=30.0
        )
        resp.raise_for_status()
        return resp.json()

    async with BATCH_SEMAPHORE:
        await kv_guard.wait_for_headroom(client)
        resp = await client.post(
            f"{VLLM_BASE}/v1/chat/completions", json=payload, timeout=120.0
        )
        resp.raise_for_status()
        return resp.json()
```

---

## 6. Hard Data Boundaries & Deterministic Escalation

A 27B open-weight model handles structured JSON extraction, classification, summarization, tool routing, and grounded RAG Q&A reliably—*once validated against a golden eval set*. Where it still struggles is deep, ambiguous, multi-hop synthesis across messy unindexed context.

If you keep an external frontier model as a fallback path, **enforce the data boundary in infrastructure—not prompt instructions or wiki docs**:

<figure class="h200-svg-fig" aria-label="Network-enforced fail-closed data boundary routing">
  <div class="h200-svg-head">
    <span>Data Boundary &middot; Fail-Closed Routing Policy</span>
    <span style="color:#1D4ED8;">Enforced by NetworkPolicy</span>
  </div>
  <div class="h200-svg-scroll">
    <svg class="h200-svg" viewBox="0 0 840 212" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="db-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <marker id="db-amber" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <marker id="db-slate" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L6.5 4L1 6.5" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </marker>
        <pattern id="db-dots" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#E2E8F0"/>
        </pattern>
      </defs>

      <rect width="840" height="212" fill="#FAFAFA"/>
      <rect width="840" height="212" fill="url(#db-dots)"/>

      <!-- 1. Incoming Request -->
      <rect x="20" y="75" width="144" height="62" rx="11" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="36" y="102" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="#09090B">Service Request</text>
      <text x="36" y="120" font-family="JetBrains Mono, monospace" font-size="8.6" fill="#64748B">Namespace + tags</text>

      <!-- 2. Restricted Namespace Check -->
      <rect x="206" y="68" width="186" height="76" rx="11" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.45"/>
      <rect x="206" y="68" width="4" height="76" rx="2" fill="#2563EB"/>
      <text x="224" y="96" font-family="Inter, sans-serif" font-size="12.2" font-weight="700" fill="#09090B">Restricted Namespace?</text>
      <text x="224" y="114" font-family="JetBrains Mono, monospace" font-size="8.4" fill="#64748B">NetworkPolicy blocks</text>
      <text x="224" y="128" font-family="JetBrains Mono, monospace" font-size="8.4" fill="#64748B">all external egress</text>

      <!-- 3. PII Check -->
      <rect x="436" y="122" width="160" height="64" rx="11" fill="#FFFBEB" stroke="#D97706" stroke-width="1.35"/>
      <text x="452" y="149" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#92400E">PII Scrub Passed?</text>
      <text x="452" y="167" font-family="JetBrains Mono, monospace" font-size="8.3" fill="#B45309">allow_escalation=True</text>

      <!-- 4a. In-House Qwen 27B -->
      <rect x="642" y="24" width="178" height="66" rx="11" fill="#0B1120" stroke="#1E293B" stroke-width="1.3"/>
      <circle cx="660" cy="48" r="3.5" fill="#10B981"/>
      <text x="672" y="52" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="#FFFFFF">In-House Qwen 27B</text>
      <text x="658" y="72" font-family="JetBrains Mono, monospace" font-size="8.6" fill="#6EE7B7">Zero data egress &middot; VPC</text>

      <!-- 4b. Frontier API Fallback -->
      <rect x="642" y="122" width="178" height="64" rx="11" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.3"/>
      <text x="658" y="149" font-family="Inter, sans-serif" font-size="12.3" font-weight="700" fill="#09090B">Frontier API Fallback</text>
      <text x="658" y="167" font-family="JetBrains Mono, monospace" font-size="8.4" fill="#64748B">Logged for eval dataset</text>

      <!-- Arrows -->
      <path d="M164 106 H203" stroke="#2563EB" stroke-width="1.9" marker-end="url(#db-blue)"/>
      <path d="M299 68 V57 H639" stroke="#2563EB" stroke-width="1.9" stroke-linejoin="round" fill="none" marker-end="url(#db-blue)"/>
      <rect x="424" y="47" width="102" height="18" rx="999" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="0.9"/>
      <text x="475" y="59" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1D4ED8">Yes (fail closed)</text>

      <path d="M392 126 H414 V154 H433" stroke="#64748B" stroke-width="1.65" stroke-linejoin="round" fill="none" marker-end="url(#db-slate)"/>
      <text x="398" y="119" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="600" fill="#64748B">No</text>

      <path d="M516 122 V74 H639" stroke="#D97706" stroke-width="1.6" stroke-dasharray="4 3" stroke-linejoin="round" fill="none" marker-end="url(#db-amber)"/>
      <rect x="530" y="64" width="60" height="16" rx="999" fill="#FFFBEB"/>
      <text x="560" y="75" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.9" font-weight="700" fill="#B45309">flagged</text>

      <path d="M596 154 H639" stroke="#64748B" stroke-width="1.7" marker-end="url(#db-slate)"/>
      <text x="617" y="146" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.1" font-weight="600" fill="#475569">clean</text>
    </svg>
  </div>
</figure>

1. **Network-level egress isolation:** Services handling PII, payroll, contracts, or customer records run in Kubernetes namespaces whose `NetworkPolicy` physically blocks external LLM endpoints. Even a bad config flag fails closed.
2. **Explicit task allowlisting:** Only non-sensitive workflows marked `allow_escalation=True` *after* PII/secret redaction can route externally.
3. **Close the loop with evals:** Every escalation becomes a golden eval sample showing where better RAG chunking, prompt tuning, or LoRA fine-tuning pays off next.

---

## 7. What Actually Breaks in Operations (PromQL & Checklist)

Average GPU utilization is mostly a vanity metric. Watch these four signals instead:

```promql
# 1. Interactive P99 Time To First Token (queue wait / prefill starvation)
histogram_quantile(0.99, sum(rate(vllm:time_to_first_token_seconds_bucket[5m])) by (le))

# 2. P99 Time Per Output Token (HBM3e contention / CPU FSM mask stalls)
histogram_quantile(0.99, sum(rate(vllm:time_per_output_token_seconds_bucket[5m])) by (le))

# 3. Sustained preemptions > 0 means KV-cache is undersized for concurrency
increase(vllm:num_preemptions_total[15m])

# 4. Prefix-cache hit rate (if near 0%, check dynamic timestamps in system prompt!)
sum(rate(vllm:prefix_cache_hits_total[5m]))
  / clamp_min(sum(rate(vllm:prefix_cache_queries_total[5m])), 1)
```

- **Kubernetes `startupProbe` timeouts:** Loading ~54 GB of weights plus capturing CUDA graphs easily takes 60–120 seconds. Give `startupProbe` generous `failureThreshold` headroom so kubelet does not kill a healthy pod mid-warmup.
- **Benchmark before launch:** Run `vllm bench serve` with your **actual** RAG prompt-length distribution (not synthetic 128-token prompts!) so you discover true concurrency limits before users do.

---

## 8. When You Outgrow One Node: KServe, `llm-d`, and Disaggregated Serving

A single dual-H200 node with a thin FastAPI guard is deliberately boring. You do **not** need a distributed inference control plane until you run **multiple GPU replicas** across Kubernetes—at which point plain round-robin load balancing silently destroys your prefix-cache hit rate.

Here is where the modern Kubernetes LLM serving stack actually earns its place:

| Layer / Tool | What Problem It Solves | When to Adopt |
| :--- | :--- | :--- |
| **Plain `vLLM` + FastAPI Gate** | Single-node throughput, priority queues, KV backpressure | **Day 1** (1 node / 1–2 replicas) |
| **KServe** | Standardized K8s model lifecycle (`InferenceService`), canary rollouts, autoscaling, traffic splitting, multi-model ops | **Multi-model / multi-team** Kubernetes platform |
| **`llm-d`** *(+ Gateway API Inference Ext.)* | **KV-cache-aware routing** (sends requests to the pod already holding your prefix!), prefix-sharing pools, and **P/D disaggregation** | **Multi-replica fleet** where round-robin misses destroy TTFT |
| **NVIDIA Dynamo / SGLang** | High-throughput **prefill/decode disaggregation** or RadixAttention tree-prefix engines for heavy agentic workloads | **Large multi-node GPU clusters** pushing unit-cost limits |

> **The Core Principle:** Add **KServe** when *model lifecycle and rollout safety* become the bottleneck. Add **`llm-d`** when *cross-replica KV-cache locality and prefill/decode contention* become the bottleneck—not on day one for a single node.

---

Self-hosting LLMs fails when teams treat a vLLM container like a stateless web app. Size the host CPU alongside the H200s, protect prefix-cache hit rates, enforce KV-aware backpressure against batch workers, and lock data boundaries at the network layer—and a single dual-H200 node will carry far more production load than most teams expect.
