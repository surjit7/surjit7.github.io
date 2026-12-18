---
layout: post
title: "Guide to Load Balancer, Nginx & Production Edge Architecture"
date: 2026-07-24 12:00:00 +0530
excerpt: "From TCP 3-way and TLS 1.3 handshakes to mTLS, L4 vs L7 routing, consistent hashing, and zero-downtime Nginx reloads with a production master config."
topic: "Networking"
format: "Field Guide"
series: "Edge & Request Flow"
series_order: 2
reading_time: 10
tags: [nginx, load-balancer, l4, l7, tls, mtls, tcp]
---

> **Engineering Philosophy:** Never trust magic. Understand the exact mathematical link and packet flow between your edge and your backend application. From the OSI model to cryptographic handshakes, true infrastructure engineering requires knowing exactly how data travels across every layer.

*New to this series? Start with Part 1:* **[Request Flow: From Browser to Python Pod &rarr;](/blog/anatomyofrequest/)**

<style>
  .lb-card {
    margin: 22px 0 26px;
    border-radius: 14px;
    border: 1px solid #E2E8F0;
    background: #FFFFFF;
    box-shadow: 0 14px 30px -24px rgba(15, 23, 42, 0.25);
    overflow: hidden;
  }
  .lb-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding: 9px 15px;
    background: #0B1120;
    border-bottom: 1px solid #1E293B;
    font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
    font-size: 0.69rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #CBD5E1;
  }
  .lb-bar .sub {
    font-size: 0.64rem;
    font-weight: 600;
    color: #94A3B8;
  }
  .lb-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    background: #F8FAFC;
  }
  .lb-scroll svg {
    display: block;
    width: 100%;
    min-width: 640px;
    height: auto;
  }
  .lb-cap {
    padding: 8px 15px;
    border-top: 1px solid #E2E8F0;
    background: #FFFFFF;
    font-size: 0.79rem;
    color: #64748B;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
  }
  .lb-pill-l7 {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 999px;
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    color: #1D4ED8;
    font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
    font-size: 0.66rem;
    font-weight: 700;
    white-space: nowrap;
  }
  .lb-pill-l4 {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 999px;
    background: #ECFDF5;
    border: 1px solid #A7F3D0;
    color: #047857;
    font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
    font-size: 0.66rem;
    font-weight: 700;
    white-space: nowrap;
  }
  .lb-hybrid-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px 10px;
    margin: 14px 0 6px;
    padding: 12px 16px;
    border-radius: 10px;
    background: #0B1120;
    border: 1px solid #1E293B;
    font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
    font-size: 0.74rem;
    color: #E2E8F0;
  }
  .lb-hybrid-strip .arr { color: #64748B; }
  .lb-hybrid-strip .chip {
    padding: 4px 10px;
    border-radius: 7px;
    background: #1E293B;
    border: 1px solid #334155;
    color: #F8FAFC;
    font-weight: 600;
  }
  .lb-hybrid-strip .chip-l4 { border-color: rgba(52, 211, 153, 0.45); color: #6EE7B7; }
  .lb-hybrid-strip .chip-l7 { border-color: rgba(96, 165, 250, 0.45); color: #93C5FD; }
</style>

---

## 1. OSI vs. TCP/IP Model Understanding (Engineer View)

The OSI model isn't academic trivia—it is the ultimate mental framework for distributed systems debugging. While TCP/IP is the practical architecture of how the internet actually runs, we still use the OSI layers for vocabulary and debugging precision. When a microservice breaks, you isolate the failure by traversing the layers.

| OSI Model (Theory) | TCP/IP Model (Reality) | Protocols &amp; Proxies | Routing |
| :--- | :--- | :--- | :--- |
| **7. Application** | 4. Application | HTTP, WebSocket, HTTPS (Nginx `http` block) | <span class="lb-pill-l7">Smart (L7)</span> |
| **6. Presentation** | 4. Application | TLS/SSL Encryption &amp; Termination | <span class="lb-pill-l7">Crypto</span> |
| **5. Session** | 4. Application | Connection Coordination | — |
| **4. Transport** | 3. Transport | TCP, UDP (Nginx `stream` block) | <span class="lb-pill-l4">Fast / Blind (L4)</span> |
| **3. Network** | 2. Internet | IP Addressing (Routers) | — |
| **2. Data Link** | 1. Network Access | MAC Addressing (Switches) | — |
| **1. Physical** | 1. Network Access | Cables, Fiber, RF | — |

### The Debugging Matrix

* **L3 Check:** Can the app server reach the database IP? (`ping`, route tables)
* **L4 Check:** Is TCP port 5432 open? (`nc -zv <ip> 5432`, Security Groups)
* **L6 Check:** Are TLS certificates valid and unexpired? (`openssl s_client -connect`)
* **L7 Check:** Are application credentials and HTTP headers valid? (App logs)

---

## 2. Layer 4 Mechanics: The TCP 3-Way Handshake

Before a single byte of your application data (like a JSON response) can move, the client and server must first agree to open a connection. This happens strictly at **Layer 4**—a digital handshake agreeing on sequence numbers and window sizes so packets arrive in order and don't get lost.

<div class="lb-card">
  <div class="lb-bar">
    <span>TCP 3-Way Handshake &middot; Wire-Level Reality</span>
    <span class="sub">Layer 4 &middot; 1 RTT</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 800 282" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TCP three-way handshake showing SYN, SYN-ACK, and ACK sequence numbers and state transitions between Client and Server">
      <defs>
        <marker id="lb-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/>
        </marker>
        <marker id="lb-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="800" height="282" fill="#F8FAFC"/>

      <!-- Endpoints -->
      <rect x="74" y="20" width="176" height="44" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="162" y="39" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">CLIENT</text>
      <text x="162" y="55" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#64748B">CLOSED &rarr; SYN_SENT</text>

      <rect x="520" y="20" width="184" height="44" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="612" y="39" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">SERVER</text>
      <text x="612" y="55" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#64748B">LISTEN &rarr; SYN_RCVD</text>

      <!-- Lifelines -->
      <line x1="162" y1="64" x2="162" y2="232" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 4"/>
      <line x1="612" y1="64" x2="612" y2="232" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 4"/>

      <!-- 1. SYN -->
      <line x1="166" y1="98" x2="604" y2="112" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-ab)"/>
      <rect x="242" y="76" width="290" height="24" rx="6" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
      <text x="387" y="92" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1D4ED8">1. SYN  [Seq=x, Win=65535, MSS=1460]</text>
      <text x="387" y="118" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10" fill="#64748B">"Can we talk?"</text>

      <!-- 2. SYN-ACK -->
      <line x1="608" y1="146" x2="170" y2="160" stroke="#059669" stroke-width="2" marker-end="url(#lb-ag)"/>
      <rect x="242" y="128" width="290" height="24" rx="6" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1"/>
      <text x="387" y="144" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#047857">2. SYN-ACK  [Seq=y, Ack=x+1, Win=65535]</text>
      <text x="387" y="170" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10" fill="#64748B">"Yes, I hear you. Ready?"</text>

      <!-- 3. ACK -->
      <line x1="166" y1="196" x2="604" y2="210" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-ab)"/>
      <rect x="262" y="178" width="250" height="24" rx="6" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
      <text x="387" y="194" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1D4ED8">3. ACK  [Seq=x+1, Ack=y+1]</text>
      <text x="387" y="218" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10" fill="#64748B">"Great, let's start."</text>

      <!-- 1-RTT Bracket -->
      <path d="M722 98 H736 V160 H722" fill="none" stroke="#475569" stroke-width="1.4"/>
      <text x="744" y="133" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#0F172A">1 RTT</text>

      <!-- Established bar -->
      <rect x="74" y="232" width="630" height="32" rx="8" fill="#0B1120"/>
      <text x="162" y="252" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#6EE7B7">ESTABLISHED</text>
      <text x="387" y="252" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#CBD5E1">Ready for L6 TLS &amp; L7 HTTP payload</text>
      <text x="612" y="252" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#6EE7B7">ESTABLISHED</text>
    </svg>
  </div>
</div>

### Engineering Realities

* **1-RTT Latency Tax:** Establishing TCP costs 1 Round Trip Time before any HTTP data transfers.
* **SYN Flood Defense:** Attackers spam `SYN` without returning `ACK`. Mitigated via **SYN Cookies** (`net.ipv4.tcp_syncookies = 1`).
* **Connection Reuse:** Layer 7 proxies use `keepalive` pools to maintain open Layer 4 sockets, bypassing the 3-way handshake on repeat requests.

---

## 3. Layer 6 Mechanics: The TLS 1.3 Handshake

Occurs at **Layer 6 (Presentation)** immediately after Layer 4 TCP is `ESTABLISHED`, and before Layer 7 HTTP bytes transmit. Modern **TLS 1.3** cuts the legacy 2-RTT handshake down to **1-RTT**.

<div class="lb-card">
  <div class="lb-bar">
    <span>TLS 1.3 Handshake &middot; Cryptographic Setup</span>
    <span class="sub">Layer 6 &middot; 1 RTT (0-RTT Resumption)</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 800 264" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TLS 1.3 1-RTT handshake flow with ClientHello, ServerHello, Certificate, and Encrypted HTTP payload">
      <defs>
        <marker id="lb-tb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#7C3AED"/>
        </marker>
        <marker id="lb-tg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="800" height="264" fill="#F8FAFC"/>

      <!-- Encrypted tunnel zone -->
      <rect x="130" y="136" width="540" height="108" rx="10" fill="#ECFDF5" fill-opacity="0.7" stroke="#6EE7B7" stroke-width="1.2" stroke-dasharray="5 3"/>
      <text x="400" y="236" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#047857">ENCRYPTED TUNNEL &middot; ECDHE PERFECT FORWARD SECRECY</text>

      <!-- Headers -->
      <rect x="92" y="18" width="136" height="36" rx="9" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="160" y="41" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">CLIENT</text>
      <rect x="572" y="18" width="136" height="36" rx="9" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="640" y="41" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">SERVER</text>
      <line x1="160" y1="54" x2="160" y2="246" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 4"/>
      <line x1="640" y1="54" x2="640" y2="246" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 4"/>

      <!-- 1. ClientHello -->
      <line x1="164" y1="88" x2="632" y2="96" stroke="#7C3AED" stroke-width="2" marker-end="url(#lb-tb)"/>
      <rect x="218" y="68" width="364" height="23" rx="6" fill="#F5F3FF" stroke="#DDD6FE" stroke-width="1"/>
      <text x="400" y="83" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#5B21B6">1. ClientHello (Cipher Suites, Key Share, SNI)</text>

      <!-- 2-5. Server flight -->
      <line x1="636" y1="146" x2="168" y2="156" stroke="#059669" stroke-width="2" marker-end="url(#lb-tg)"/>
      <rect x="202" y="114" width="396" height="44" rx="7" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.2"/>
      <text x="400" y="132" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.8" font-weight="700" fill="#047857">2. ServerHello + Key Share</text>
      <text x="400" y="148" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.4" fill="#334155">3. EncryptedExtensions &middot; 4. Certificate + CertVerify &middot; 5. Finished</text>

      <!-- 6. Client Finished + HTTP -->
      <line x1="164" y1="198" x2="632" y2="206" stroke="#059669" stroke-width="2" marker-end="url(#lb-tg)"/>
      <rect x="214" y="176" width="372" height="24" rx="6" fill="#0B1120"/>
      <text x="400" y="192" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#6EE7B7">6. Finished + [Encrypted GET /api/v1]</text>

      <!-- 1-RTT -->
      <path d="M726 88 H740 V156 H726" fill="none" stroke="#475569" stroke-width="1.4"/>
      <text x="748" y="126" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#0F172A">1 RTT</text>
    </svg>
  </div>
</div>

### Engineering Realities

* **Cumulative Latency:** TCP (1 RTT) + TLS 1.3 (1 RTT) = **2 RTTs** total for cold connections.
* **Perfect Forward Secrecy (PFS):** Uses Ephemeral Diffie-Hellman (ECDHE). Session keys are generated dynamically; compromising the server's private key later cannot decrypt past recorded traffic.
* **SNI (Server Name Indication):** Client passes the target hostname (`api.example.com`) in cleartext `ClientHello` so multi-tenant proxies know which certificate to present.

---

## 4. Identity &amp; Security: Standard TLS (1-Way) vs. Mutual TLS (mTLS)

> **Staff Engineer Perspective:** The difference between Standard TLS and mTLS boils down to the **direction of trust**. Standard TLS protects the client from the server (preventing man-in-the-middle attacks). mTLS protects the server from the client (blocking unauthorized access at the network boundary).

<div class="lb-card">
  <div class="lb-bar">
    <span>One-Way TLS vs. Mutual TLS (mTLS)</span>
    <span class="sub">Direction of Trust</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 820 278" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Side-by-side comparison of Standard One-Way TLS and Mutual TLS handshake flows">
      <defs>
        <marker id="lb-ms" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#475569"/>
        </marker>
        <marker id="lb-me" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="820" height="278" fill="#F8FAFC"/>

      <!-- Left Card: Standard TLS -->
      <rect x="20" y="18" width="380" height="242" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
      <rect x="20" y="18" width="380" height="32" rx="12" fill="#F1F5F9"/>
      <rect x="20" y="38" width="380" height="12" fill="#F1F5F9"/>
      <text x="210" y="38" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#334155">STANDARD TLS &middot; 1-WAY TRUST</text>
      <text x="86" y="72" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#475569">Anon Client</text>
      <text x="334" y="72" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Server</text>
      <line x1="86" y1="80" x2="86" y2="242" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="3 3"/>
      <line x1="334" y1="80" x2="334" y2="242" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="3 3"/>

      <line x1="90" y1="100" x2="328" y2="100" stroke="#475569" stroke-width="1.6" marker-end="url(#lb-ms)"/>
      <text x="210" y="95" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#334155">1. ClientHello</text>

      <line x1="330" y1="130" x2="92" y2="130" stroke="#475569" stroke-width="1.6" marker-end="url(#lb-ms)"/>
      <text x="210" y="125" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#334155">2. ServerHello + Server Cert</text>
      <rect x="34" y="140" width="120" height="20" rx="5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="0.9"/>
      <text x="94" y="153.5" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.2" font-weight="600" fill="#334155">Verifies Server CA</text>

      <rect x="44" y="172" width="332" height="20" rx="5" fill="#FEF3C7" stroke="#FCD34D" stroke-width="0.9"/>
      <text x="210" y="185.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="700" fill="#92400E">ENCRYPTED &middot; CLIENT IS ANONYMOUS AT L6</text>

      <line x1="90" y1="216" x2="328" y2="216" stroke="#475569" stroke-width="1.6" marker-end="url(#lb-ms)"/>
      <text x="210" y="211" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.3" fill="#334155">3. HTTP POST + API Key / JWT</text>
      <text x="334" y="236" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.2" fill="#64748B">App verifies token (L7)</text>

      <!-- Right Card: Mutual TLS -->
      <rect x="420" y="18" width="380" height="242" rx="12" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.4"/>
      <rect x="420" y="18" width="380" height="32" rx="12" fill="#ECFDF5"/>
      <rect x="420" y="38" width="380" height="12" fill="#ECFDF5"/>
      <text x="610" y="38" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#047857">MUTUAL TLS (mTLS) &middot; 2-WAY TRUST</text>
      <text x="486" y="72" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#047857">Auth'd Client</text>
      <text x="734" y="72" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Server</text>
      <line x1="486" y1="80" x2="486" y2="242" stroke="#A7F3D0" stroke-width="1.4" stroke-dasharray="3 3"/>
      <line x1="734" y1="80" x2="734" y2="242" stroke="#A7F3D0" stroke-width="1.4" stroke-dasharray="3 3"/>

      <line x1="490" y1="100" x2="728" y2="100" stroke="#059669" stroke-width="1.6" marker-end="url(#lb-me)"/>
      <text x="610" y="95" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#065F46">1. ClientHello</text>

      <line x1="730" y1="128" x2="492" y2="128" stroke="#059669" stroke-width="1.6" marker-end="url(#lb-me)"/>
      <text x="610" y="123" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.2" font-weight="700" fill="#047857">2. Server Cert + CertificateRequest*</text>

      <line x1="490" y1="158" x2="728" y2="158" stroke="#059669" stroke-width="1.8" marker-end="url(#lb-me)"/>
      <text x="610" y="153" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.2" font-weight="700" fill="#047857">3. Client Cert + CertVerify (signed)</text>
      <rect x="656" y="166" width="128" height="20" rx="5" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="0.9"/>
      <text x="720" y="179.5" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.2" font-weight="600" fill="#047857">Verifies Client CA</text>

      <rect x="444" y="194" width="332" height="20" rx="5" fill="#0B1120"/>
      <text x="610" y="207.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="700" fill="#6EE7B7">ZERO-TRUST &middot; IDENTITY PROVEN AT L6</text>

      <line x1="490" y1="234" x2="728" y2="234" stroke="#059669" stroke-width="1.6" marker-end="url(#lb-me)"/>
      <text x="610" y="229" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.3" fill="#065F46">4. HTTP POST /api/data (pre-verified)</text>
    </svg>
  </div>
  <div class="lb-cap">
    <span>*In TLS 1.3, <code>CertificateRequest</code> and both certificates travel encrypted after <code>ServerHello</code>.</span>
    <span>Invalid client cert &rarr; dropped at L6</span>
  </div>
</div>

* **Standard TLS Vulnerability Surface:** Your browser verifies GitHub's certificate, but GitHub has *no idea* who you are at Layer 6. If an attacker steals a valid JWT or API key, they can open a standard TLS session from anywhere and replay it—the network edge blindly lets them through.
* **mTLS Zero-Trust Boundary:** The client must possess both a valid certificate and the matching `.key` file to sign `CertificateVerify`. If the check fails, the connection is dropped at Layer 6—it never reaches Nginx's HTTP parser or your Python code.

### Why Not Use mTLS Everywhere? (The PKI Nightmare)

Managing Public Key Infrastructure (PKI) is operationally brutal. With standard TLS, you renew one cert for `api.yourcompany.com` once a year. With mTLS across 5,000 mobile users or 500 microservices, you must issue, distribute, store, and rotate 5,000 unique client certificates.

* **Use Standard TLS:** Public APIs, websites, mobile backends—anywhere the client is outside your control.
* **Use mTLS:** Internal service-to-service traffic (Worker A &rarr; Worker B), Zero-Trust VPNs, B2B financial APIs, and database connections (e.g., PostgreSQL).

### Quick Comparison Matrix

| Feature | Standard TLS (1-Way) | Mutual TLS (2-Way) |
| :--- | :--- | :--- |
| **Trust Direction** | Client trusts Server | Both trust each other |
| **Edge Security** | Anonymous traffic reaches L7 | Drops unauthorized traffic at L6 |
| **Authentication Logic** | App code / L7 (HTTP headers, JWT) | Edge / Proxy / L6 (TLS handshake) |
| **Credential Type** | Passwords, API Keys, Tokens | X.509 Client Certificates |
| **Operational Effort** | Low (server-side cert) | High (client-side cert rotation &amp; PKI) |
| **Primary Use Case** | Public Web Browsers | Service-to-Service, Zero-Trust |

---

## 5. Load Balancing Fundamentals: Layer 4 vs. Layer 7

<div class="lb-card">
  <div class="lb-bar">
    <span>L4 (Transport) vs. L7 (Application) Load Balancing</span>
    <span class="sub">Packet Forwarding vs. Request Parsing</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 820 256" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of Layer 4 TCP forwarding load balancer and Layer 7 HTTP terminating load balancer">
      <defs>
        <marker id="lb-l4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
        <marker id="lb-l7" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/>
        </marker>
      </defs>
      <rect width="820" height="256" fill="#F8FAFC"/>

      <!-- Left: L4 -->
      <rect x="20" y="18" width="380" height="220" rx="12" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1.3"/>
      <text x="40" y="42" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#047857">L4 &middot; TRANSPORT (NO TLS DECRYPT)</text>
      <rect x="148" y="56" width="124" height="30" rx="7" fill="#F1F5F9" stroke="#CBD5E1"/>
      <text x="210" y="75" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Client (:443)</text>
      <line x1="210" y1="86" x2="210" y2="108" stroke="#059669" stroke-width="1.8" marker-end="url(#lb-l4)"/>
      <rect x="52" y="110" width="316" height="58" rx="9" fill="#ECFDF5" stroke="#10B981" stroke-width="1.3"/>
      <text x="210" y="130" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#065F46">AWS NLB / HAProxy TCP / IPVS</text>
      <text x="210" y="147" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#047857">Reads Src/Dst IP:Port &middot; Raw stream forward</text>
      <text x="210" y="160" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.2" fill="#64748B">Swaps destination IP &mdash; zero HTTP awareness</text>
      <path d="M210 168 V182 H96 V196 M210 182 V196 M210 182 H324 V196" fill="none" stroke="#059669" stroke-width="1.6" marker-end="url(#lb-l4)"/>
      <rect x="52" y="198" width="88" height="26" rx="6" fill="#FFFFFF" stroke="#6EE7B7"/>
      <text x="96" y="215" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#065F46">Node 1</text>
      <rect x="166" y="198" width="88" height="26" rx="6" fill="#FFFFFF" stroke="#6EE7B7"/>
      <text x="210" y="215" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#065F46">Node 2</text>
      <rect x="280" y="198" width="88" height="26" rx="6" fill="#FFFFFF" stroke="#6EE7B7"/>
      <text x="324" y="215" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#065F46">Node 3</text>

      <!-- Right: L7 -->
      <rect x="420" y="18" width="380" height="220" rx="12" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.3"/>
      <text x="440" y="42" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#1D4ED8">L7 &middot; APPLICATION (TLS TERMINATED)</text>
      <rect x="536" y="56" width="148" height="30" rx="7" fill="#F1F5F9" stroke="#CBD5E1"/>
      <text x="610" y="75" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Client (GET /api/v1)</text>
      <line x1="610" y1="86" x2="610" y2="108" stroke="#2563EB" stroke-width="1.8" marker-end="url(#lb-l7)"/>
      <rect x="452" y="110" width="316" height="58" rx="9" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.3"/>
      <text x="610" y="130" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#1E3A8A">Nginx / Envoy / AWS ALB</text>
      <text x="610" y="147" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#1D4ED8">1. Decrypt TLS &middot; 2. Parse URI &amp; headers</text>
      <text x="610" y="160" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.2" fill="#64748B">3. Apply routing: /api/* &rarr; API cluster</text>
      <line x1="610" y1="168" x2="610" y2="196" stroke="#2563EB" stroke-width="1.8" marker-end="url(#lb-l7)"/>
      <rect x="498" y="198" width="224" height="26" rx="6" fill="#0B1120"/>
      <text x="610" y="215" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#93C5FD">New upstream HTTP/TCP pool &rarr; API</text>
    </svg>
  </div>
</div>

### Enterprise Hybrid Pattern

<div class="lb-hybrid-strip">
  <span class="chip">Internet</span>
  <span class="arr">&rarr;</span>
  <span class="chip chip-l4">L4 NLB (TCP Scale)</span>
  <span class="arr">&rarr;</span>
  <span class="chip chip-l7">L7 Nginx Pool (TLS, URIs, Security)</span>
  <span class="arr">&rarr;</span>
  <span class="chip">App Fleet</span>
</div>

---

## 6. Load Balancing Algorithms Taxonomy

1. **Round Robin (Static):** Cycles sequentially. Best for uniform workloads on identical servers.
2. **Least Connections (Dynamic):** Routes to the node with fewest active sockets. Ideal for WebSockets and DB pools.
3. **Source IP Hash (Static):** `Hash(Client_IP) % N`. Flawed behind corporate NATs (hotspots a single server).
4. **Power of Two Random Choices / P2C (Distributed):** Samples 2 random nodes and picks the least loaded. Eliminates tail latency.

### 5. Ketama Consistent Hashing (Ring-Based)

Maps nodes and keys onto a mathematical ring. Adding or removing a node only shifts roughly `1/N` keys, preserving edge caches.

<div class="lb-card">
  <div class="lb-bar">
    <span>Ketama Consistent Hashing Ring</span>
    <span class="sub">Clockwise Lookup &middot; ~1/N Remap</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 800 246" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Consistent hashing ring with Node A at 1000, Node B at 2000, Node C at 3500, showing Key X at 750 mapping clockwise to Node A and Key Y at 2500 mapping clockwise to Node C">
      <rect width="800" height="246" fill="#F8FAFC"/>

      <!-- Ring -->
      <circle cx="240" cy="123" r="82" fill="none" stroke="#CBD5E1" stroke-width="5"/>
      <path d="M240 41 A82 82 0 0 1 307 75" fill="none" stroke="#2563EB" stroke-width="3" stroke-dasharray="4 3"/>
      <text x="240" y="120" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#64748B">HASH RING</text>
      <text x="240" y="135" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.5" fill="#94A3B8">clockwise &rarr;</text>

      <!-- Nodes -->
      <circle cx="298" cy="65" r="10" fill="#0B1120"/>
      <text x="315" y="61" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#0F172A">Node A</text>
      <text x="315" y="74" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#64748B">hash: 1000</text>

      <circle cx="240" cy="205" r="10" fill="#0B1120"/>
      <text x="240" y="230" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#0F172A">Node B (2000)</text>

      <circle cx="163" cy="96" r="10" fill="#0B1120"/>
      <text x="148" y="93" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#0F172A">Node C</text>
      <text x="148" y="106" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#64748B">hash: 3500</text>

      <!-- Keys -->
      <circle cx="240" cy="41" r="7" fill="#2563EB"/>
      <text x="234" y="28" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1D4ED8">Key X (750)</text>

      <circle cx="182" cy="181" r="7" fill="#059669"/>
      <text x="167" y="191" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#047857">Key Y (2500)</text>

      <!-- Legend / Explanation Box -->
      <rect x="448" y="54" width="320" height="138" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <text x="470" y="82" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" letter-spacing="0.06em" fill="#64748B">CLOCKWISE ASSIGNMENT</text>
      <circle cx="476" cy="108" r="5" fill="#2563EB"/>
      <text x="490" y="112" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="#0F172A">Key X (750)  &rarr;  Node A (1000)</text>
      <circle cx="476" cy="136" r="5" fill="#059669"/>
      <text x="490" y="140" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="#0F172A">Key Y (2500) &rarr;  Node C (3500)</text>
      <line x1="470" y1="156" x2="746" y2="156" stroke="#E2E8F0"/>
      <text x="470" y="175" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#475569">Adding/removing a node remaps only ~1/N keys.</text>
    </svg>
  </div>
</div>

---

## 7. Nginx Architecture: Edge Proxy, Traffic Shaping &amp; Rate Limiting

<div class="lb-card">
  <div class="lb-bar">
    <span>The Leaky Bucket Rate Limiter</span>
    <span class="sub">Nginx limit_req_zone</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Leaky bucket diagram showing bursty incoming requests entering a fixed-size memory zone, overflowing excess as 503 or 429, and draining at a steady rate">
      <defs>
        <marker id="lb-lb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/>
        </marker>
        <marker id="lb-lr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#DC2626"/>
        </marker>
        <marker id="lb-lg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="800" height="220" fill="#F8FAFC"/>

      <!-- Bursty incoming -->
      <text x="290" y="26" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1D4ED8">BURSTY INCOMING REQUESTS</text>
      <line x1="230" y1="36" x2="230" y2="66" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-lb)"/>
      <line x1="258" y1="36" x2="258" y2="70" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-lb)"/>
      <line x1="286" y1="36" x2="286" y2="64" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-lb)"/>
      <line x1="316" y1="36" x2="316" y2="72" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-lb)"/>
      <line x1="348" y1="36" x2="348" y2="66" stroke="#2563EB" stroke-width="2" marker-end="url(#lb-lb)"/>

      <!-- Bucket Funnel -->
      <path d="M196 76 L236 146 H344 L384 76" fill="#EFF6FF" stroke="#2563EB" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="214,108 366,108 344,146 236,146" fill="#BFDBFE" opacity="0.75"/>
      <text x="290" y="131" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#1E3A8A">burst = 10 slots</text>

      <!-- Overflow -->
      <path d="M388 86 H468" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#lb-lr)"/>
      <rect x="476" y="68" width="270" height="36" rx="8" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1.2"/>
      <text x="611" y="84" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#991B1B">OVERFLOW &rarr; 503 (or 429)</text>
      <text x="611" y="98" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.8" fill="#B91C1C">Instantly dropped when bucket is full</text>

      <!-- Steady drain -->
      <line x1="290" y1="146" x2="290" y2="178" stroke="#059669" stroke-width="2.4" marker-end="url(#lb-lg)"/>
      <rect x="148" y="182" width="284" height="28" rx="7" fill="#0B1120"/>
      <text x="290" y="200" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#6EE7B7">Steady Drain: 5 req / sec</text>

      <!-- Annotation -->
      <rect x="476" y="122" width="270" height="58" rx="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <text x="492" y="142" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#334155">nodelay TIP</text>
      <text x="492" y="158" font-family="Inter, -apple-system, sans-serif" font-size="10" fill="#475569">Serves burst requests immediately instead of</text>
      <text x="492" y="171" font-family="Inter, -apple-system, sans-serif" font-size="10" fill="#475569">queuing; set limit_req_status 429 for APIs.</text>
    </svg>
  </div>
</div>

### Implementation

```nginx
http {
    limit_req_zone $binary_remote_addr zone=mylimit:10m rate=5r/s;
    server {
        location /api/ {
            limit_req zone=mylimit burst=10 nodelay;
            limit_req_status 429; # Optional: prefer 429 over default 503 for REST APIs
            proxy_pass http://flask_cluster;
        }
    }
}
```

---

## 8. High Availability, Edge Caching &amp; Consistent Hashing

<div class="lb-card">
  <div class="lb-bar">
    <span>Active / Backup HA &amp; Edge Cache Flow</span>
    <span class="sub">Upstream Health + Disk Cache</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 820 218" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dual panel showing Active/Backup upstream workers on the left and Nginx edge cache HIT versus MISS flow on the right">
      <defs>
        <marker id="lb-ha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/>
        </marker>
        <marker id="lb-hg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="820" height="218" fill="#F8FAFC"/>

      <!-- Left: HA -->
      <rect x="20" y="18" width="380" height="182" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <text x="38" y="40" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#334155">ACTIVE / BACKUP UPSTREAM</text>
      <rect x="38" y="88" width="110" height="44" rx="9" fill="#0B1120"/>
      <text x="93" y="107" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#FFFFFF">Nginx LB</text>
      <text x="93" y="122" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#93C5FD">least_conn</text>

      <path d="M148 110 H178 V68 H206" fill="none" stroke="#059669" stroke-width="1.8" marker-end="url(#lb-hg)"/>
      <path d="M148 110 H206" fill="none" stroke="#059669" stroke-width="1.8" marker-end="url(#lb-hg)"/>
      <path d="M148 110 H178 V154 H206" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 3"/>

      <rect x="210" y="50" width="170" height="36" rx="8" fill="#ECFDF5" stroke="#6EE7B7"/>
      <text x="295" y="72" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#047857">Active &middot; :5001</text>

      <rect x="210" y="92" width="170" height="36" rx="8" fill="#ECFDF5" stroke="#6EE7B7"/>
      <text x="295" y="114" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#047857">Active &middot; :5002</text>

      <rect x="210" y="136" width="170" height="36" rx="8" fill="#F1F5F9" stroke="#CBD5E1" stroke-dasharray="4 3"/>
      <text x="295" y="153" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#475569">Backup &middot; :5003</text>
      <text x="295" y="165" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="8.7" fill="#64748B">Idle unless 5001 &amp; 5002 fail</text>

      <!-- Right: Cache -->
      <rect x="420" y="18" width="380" height="182" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <text x="438" y="40" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#334155">EDGE CACHE: HIT VS. MISS</text>

      <rect x="520" y="54" width="180" height="36" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
      <text x="610" y="76" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1E3A8A">In /var/cache/nginx?</text>

      <path d="M565 90 V116 H510 V126" fill="none" stroke="#059669" stroke-width="1.8" marker-end="url(#lb-hg)"/>
      <path d="M655 90 V116 H708 V126" fill="none" stroke="#2563EB" stroke-width="1.8" marker-end="url(#lb-ha)"/>

      <rect x="440" y="128" width="144" height="54" rx="8" fill="#ECFDF5" stroke="#6EE7B7"/>
      <text x="512" y="148" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#047857">YES &middot; X-Cache: HIT</text>
      <text x="512" y="165" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.8" fill="#065F46">Serve directly from disk</text>
      <text x="512" y="177" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="8.8" fill="#64748B">Python never touched</text>

      <rect x="616" y="128" width="166" height="54" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
      <text x="699" y="148" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#1D4ED8">NO &middot; X-Cache: MISS</text>
      <text x="699" y="165" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.8" fill="#1E3A8A">Proxy to Python &amp; save</text>
      <text x="699" y="177" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="8.8" fill="#64748B">Next hit served locally</text>
    </svg>
  </div>
</div>

```nginx
upstream flask_cluster {
    least_conn;
    server 127.0.0.1:5001 max_fails=3 fail_timeout=10s;
    server 127.0.0.1:5002 max_fails=3 fail_timeout=10s;
    server 127.0.0.1:5003 backup;
    keepalive 32;
}
```

---

## 9. Zero-Downtime Deployments &amp; Signal Mechanics

<div class="lb-card">
  <div class="lb-bar">
    <span>Graceful Reload &middot; SIGHUP Handoff</span>
    <span class="sub">Zero Dropped Requests</span>
  </div>
  <div class="lb-scroll">
    <svg viewBox="0 0 800 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Zero-downtime Gunicorn SIGHUP graceful reload showing old v1.0 workers draining active requests while new v2.0 workers accept new traffic">
      <defs>
        <marker id="lb-za" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#475569"/>
        </marker>
        <marker id="lb-zg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>
      <rect width="800" height="206" fill="#F8FAFC"/>

      <rect x="38" y="34" width="164" height="44" rx="9" fill="#FFFFFF" stroke="#CBD5E1"/>
      <text x="120" y="54" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Systemd / OS</text>
      <text x="120" y="69" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#2563EB">kill -HUP (SIGHUP)</text>

      <line x1="202" y1="56" x2="296" y2="56" stroke="#475569" stroke-width="1.8" marker-end="url(#lb-za)"/>

      <rect x="300" y="30" width="212" height="52" rx="10" fill="#0B1120"/>
      <text x="406" y="53" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="12.5" font-weight="700" fill="#FFFFFF">Gunicorn Master</text>
      <text x="406" y="70" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="#93C5FD">Holds listening socket</text>

      <path d="M406 82 V102 H200 V116" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#lb-za)"/>
      <path d="M406 82 V102 H600 V116" fill="none" stroke="#059669" stroke-width="2" marker-end="url(#lb-zg)"/>

      <!-- Old Workers -->
      <rect x="64" y="120" width="272" height="66" rx="10" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/>
      <text x="200" y="141" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#475569">OLD WORKERS (v1.0) &middot; DRAINING</text>
      <text x="200" y="159" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.2" fill="#475569">Stop accepting new connections</text>
      <text x="200" y="174" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.2" fill="#64748B">Finish in-flight requests, then exit</text>

      <!-- New Workers -->
      <rect x="464" y="120" width="272" height="66" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="1.4"/>
      <text x="600" y="141" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#047857">NEW WORKERS (v2.0) &middot; LIVE</text>
      <text x="600" y="159" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.2" fill="#065F46">Spawned with new app code</text>
      <text x="600" y="174" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.2" fill="#047857">Accept all incoming traffic immediately</text>
    </svg>
  </div>
</div>

### Rolling Port Strategy

1. Upstream configured with `5001`, `5002`.
2. Launch updated app code on temporary port `5004`.
3. Update `nginx.conf`: include `5004`, remove `5001`.
4. Execute reload: `sudo nginx -t && sudo systemctl reload nginx`.
5. Nginx seamlessly routes all new requests to `5004`. Wait for `5001` to drain, then shut it down.

---

## 10. Full Production Master Nginx Configuration

```nginx
user www-data;
worker_processes auto; # 1 worker per CPU core
pid /run/nginx.pid;

events {
    worker_connections 2048; # Max connections per worker
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Performance
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    # Caching Zone
    proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=edge_cache:10m max_size=1g inactive=60m use_temp_path=off;

    # Rate Limiting Zone
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

    # Cookie Mapping for Sticky Sessions
    map $cookie_backend_session $sticky_route {
        default $cookie_backend_session;
        ""      $remote_addr;
    }

    # Backend Cluster Definition
    upstream flask_cluster {
        hash $sticky_route consistent;
        server 127.0.0.1:5001 max_fails=2 fail_timeout=5s;
        server 127.0.0.1:5002 max_fails=2 fail_timeout=5s;
        server 127.0.0.1:5003 max_fails=2 fail_timeout=5s;
        keepalive 64; # Upstream HTTP keep-alive socket pool
    }

    # Redirect plain HTTP -> HTTPS
    server {
        listen 80;
        server_name api.company.com;
        return 301 https://$host$request_uri;
    }

    # HTTPS Server Block (Layer 6 & Layer 7)
    server {
        listen 443 ssl http2; # Note: Nginx >= 1.25.1 uses `listen 443 ssl;` + `http2 on;`
        server_name api.company.com;

        # TLS Certificates (Layer 6)
        ssl_certificate /etc/ssl/certs/server.crt;
        ssl_certificate_key /etc/ssl/certs/server.key;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # Optional mTLS Configuration
        # ssl_verify_client on;
        # ssl_client_certificate /etc/ssl/certs/ca.crt;

        # Security Headers (NOTE: any `add_header` inside a location block overrides these!)
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
        add_header X-Frame-Options "DENY" always;
        add_header X-Content-Type-Options "nosniff" always;

        # Route: API (Rate Limited + Load Balanced)
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            limit_req_status 429;

            proxy_pass http://flask_cluster;
            proxy_http_version 1.1;
            proxy_set_header Connection "";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Route: Static Assets (Cached at Edge)
        location /static/ {
            proxy_cache edge_cache;
            proxy_cache_valid 200 302 120m;
            proxy_http_version 1.1;
            proxy_set_header Connection "";
            # Repeat server-level security headers here when using add_header in this block
            add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
            add_header X-Content-Type-Options "nosniff" always;
            add_header X-Proxy-Cache $upstream_cache_status;
            proxy_pass http://flask_cluster;
        }
    }
}
```
