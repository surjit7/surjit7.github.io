---
layout: post
title: "Request Flow: From Browser to Python Pod"
date: 2026-07-24 10:00:00 +0530
excerpt: "The exact path a network packet takes from DNS resolution and TLS termination at the edge into a Gunicorn or Uvicorn Python pod inside Kubernetes."
topic: "Networking"
format: "Field Guide"
series: "Edge & Request Flow"
series_order: 1
reading_time: 7
tags: [kubernetes, python, networking, ingress, gunicorn, uvicorn]
---

When a user clicks a button in their browser, the request crosses multiple network boundaries and abstraction layers before your Python code ever sees it. Here is the exact architectural flow.

<style>
  .aor-diagram-card {
    margin: 26px 0 30px;
    border-radius: 14px;
    border: 1px solid #E2E8F0;
    background: #FFFFFF;
    box-shadow: 0 14px 30px -24px rgba(15, 23, 42, 0.25);
    overflow: hidden;
  }
  .aor-diagram-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px 16px;
    background: #0B1120;
    border-bottom: 1px solid #1E293B;
    font-family: var(--log-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #CBD5E1;
  }
  .aor-diagram-legend {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    font-size: 0.65rem;
    font-weight: 600;
    color: #94A3B8;
  }
  .aor-diagram-legend span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .aor-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    display: inline-block;
  }
  .aor-svg-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    background: #F8FAFC;
  }
  .aor-svg-scroll svg {
    display: block;
    width: 100%;
    min-width: 680px;
    height: auto;
  }
  .aor-diagram-cap {
    padding: 9px 16px;
    border-top: 1px solid #E2E8F0;
    background: #FFFFFF;
    font-size: 0.8rem;
    color: #64748B;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .aor-diagram-cap code {
    font-size: 0.76rem;
  }
</style>

### The Request Flow Diagram

<div class="aor-diagram-card">
  <div class="aor-diagram-bar">
    <span>Request Flow &middot; Browser &rarr; Python Pod</span>
    <span class="aor-diagram-legend">
      <span><i class="aor-dot" style="background:#3B82F6;"></i>Public Edge</span>
      <span><i class="aor-dot" style="background:#64748B;"></i>Kubernetes</span>
      <span><i class="aor-dot" style="background:#10B981;"></i>Python Pod</span>
    </span>
  </div>
  <div class="aor-svg-scroll">
    <svg viewBox="0 0 840 468" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="End-to-end request flow from user browser through Cloud Load Balancer, Kubernetes Ingress Controller, Service, and Pod running Gunicorn or Uvicorn and FastAPI, Django, or Flask">
      <defs>
        <pattern id="aor-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#CBD5E1" opacity="0.55"/>
        </pattern>
        <filter id="aor-shadow" x="-6%" y="-10%" width="112%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.06"/>
        </filter>
        <marker id="aor-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/>
        </marker>
        <marker id="aor-arrow-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#475569"/>
        </marker>
        <marker id="aor-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#059669"/>
        </marker>
      </defs>

      <!-- Canvas Background -->
      <rect width="840" height="468" fill="#F8FAFC"/>
      <rect width="840" height="468" fill="url(#aor-dots)"/>

      <!-- Public Internet Boundary label -->
      <text x="60" y="34" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="#64748B">PUBLIC INTERNET</text>
      <rect x="614" y="20" width="166" height="20" rx="10" fill="#FEF3C7" stroke="#FCD34D" stroke-width="1"/>
      <text x="697" y="33.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="700" letter-spacing="0.05em" fill="#92400E">EDGE TLS BOUNDARY</text>

      <!-- Box 1: User's Browser -->
      <g filter="url(#aor-shadow)">
        <rect x="60" y="50" width="300" height="78" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
        <rect x="60" y="50" width="300" height="5" rx="2.5" fill="#2563EB"/>
      </g>
      <g transform="translate(78,73)">
        <rect width="34" height="34" rx="9" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
        <circle cx="17" cy="17" r="9" fill="none" stroke="#2563EB" stroke-width="1.6"/>
        <ellipse cx="17" cy="17" rx="4.2" ry="9" fill="none" stroke="#2563EB" stroke-width="1.4"/>
        <line x1="8" y1="17" x2="26" y2="17" stroke="#2563EB" stroke-width="1.4"/>
      </g>
      <text x="124" y="81" font-family="Inter, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#0F172A">User's Browser</text>
      <text x="124" y="100" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="#475569">GET /api/users &middot; HTTPS :443</text>
      <text x="124" y="116" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#94A3B8">HTTP/2 &amp; HTTP/3 keep-alive</text>

      <!-- Arrow 1: Browser -> Cloud LB -->
      <line x1="360" y1="89" x2="474" y2="89" stroke="#2563EB" stroke-width="2" marker-end="url(#aor-arrow-blue)"/>
      <circle cx="420" cy="68" r="10" fill="#0B1120"/>
      <text x="420" y="71.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#FFFFFF">1</text>
      <text x="420" y="108" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#1D4ED8">DNS &middot; TCP &middot; TLS 1.3</text>

      <!-- Box 2: Cloud Load Balancer -->
      <g filter="url(#aor-shadow)">
        <rect x="480" y="50" width="300" height="78" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
        <rect x="480" y="50" width="300" height="5" rx="2.5" fill="#0B1120"/>
      </g>
      <g transform="translate(498,73)">
        <rect width="34" height="34" rx="9" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>
        <path d="M17 7 L26 11 V18 C26 23 22 26.5 17 28 C12 26.5 8 23 8 18 V11 Z" fill="none" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M13.5 17.5 L16 20 L21 14.5" fill="none" stroke="#10B981" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text x="544" y="81" font-family="Inter, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Cloud Load Balancer</text>
      <text x="544" y="100" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="#475569">AWS ALB / GCP / Cloudflare</text>
      <text x="544" y="116" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#94A3B8">Terminates TLS &middot; DDoS shield</text>

      <!-- Orthogonal Connector 2: Cloud LB -> Ingress -->
      <path d="M630 128 V158 H210 V218" fill="none" stroke="#2563EB" stroke-width="2" marker-end="url(#aor-arrow-blue)"/>
      <rect x="268" y="146" width="304" height="22" rx="11" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.2"/>
      <circle cx="283" cy="157" r="8.5" fill="#0B1120"/>
      <text x="283" y="160.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">2</text>
      <text x="429" y="160.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#1E3A8A">HTTP + X-Forwarded-* (or internal TLS)</text>

      <!-- Kubernetes Cluster Frame -->
      <rect x="34" y="186" width="772" height="260" rx="14" fill="#F1F5F9" fill-opacity="0.65" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="6 4"/>
      <g transform="translate(52,196)">
        <circle cx="7" cy="7" r="6" fill="none" stroke="#2563EB" stroke-width="1.6"/>
        <circle cx="7" cy="7" r="2" fill="#2563EB"/>
        <text x="19" y="10.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="#334155">KUBERNETES CLUSTER</text>
      </g>
      <rect x="650" y="195" width="138" height="19" rx="9.5" fill="#E2E8F0"/>
      <text x="719" y="207.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.8" font-weight="700" letter-spacing="0.05em" fill="#475569">CLUSTER BOUNDARY</text>

      <!-- Box 3: Ingress Controller -->
      <g filter="url(#aor-shadow)">
        <rect x="60" y="224" width="300" height="76" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
      </g>
      <g transform="translate(78,245)">
        <rect width="34" height="34" rx="9" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
        <path d="M9 17 H25 M19 12 L25 17 L19 22" fill="none" stroke="#2563EB" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="12" y1="10" x2="12" y2="24" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <text x="124" y="253" font-family="Inter, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Ingress Controller</text>
      <text x="124" y="272" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" fill="#475569">Nginx / Traefik &middot; Gateway API</text>
      <text x="124" y="288" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#94A3B8">Matches SNI, Host header &amp; URI</text>

      <!-- Arrow 3: Ingress -> Service -->
      <line x1="360" y1="262" x2="474" y2="262" stroke="#475569" stroke-width="2" marker-end="url(#aor-arrow-slate)"/>
      <circle cx="420" cy="242" r="10" fill="#0B1120"/>
      <text x="420" y="245.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#FFFFFF">3</text>
      <text x="420" y="280" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#475569">Host + URI rule</text>

      <!-- Box 4: Kubernetes Service -->
      <g filter="url(#aor-shadow)">
        <rect x="480" y="224" width="300" height="76" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
      </g>
      <g transform="translate(498,245)">
        <rect width="34" height="34" rx="9" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>
        <circle cx="17" cy="11" r="3" fill="none" stroke="#334155" stroke-width="1.5"/>
        <circle cx="10" cy="23" r="3" fill="none" stroke="#334155" stroke-width="1.5"/>
        <circle cx="24" cy="23" r="3" fill="none" stroke="#334155" stroke-width="1.5"/>
        <path d="M17 14 V18 M17 18 L12 21 M17 18 L22 21" fill="none" stroke="#334155" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <text x="544" y="253" font-family="Inter, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Kubernetes Service</text>
      <text x="544" y="272" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" fill="#475569">ClusterIP &middot; EndpointSlices</text>
      <text x="544" y="288" font-family="Inter, -apple-system, sans-serif" font-size="10.5" fill="#94A3B8">kube-proxy (iptables/IPVS) or eBPF</text>

      <!-- Orthogonal Connector 4: Service -> Pod (veth0) -->
      <path d="M630 300 V320 H219 V338" fill="none" stroke="#059669" stroke-width="2" marker-end="url(#aor-arrow-green)"/>
      <rect x="294" y="309" width="252" height="22" rx="11" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1.2"/>
      <circle cx="309" cy="320" r="8.5" fill="#0B1120"/>
      <text x="309" y="323.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">4</text>
      <text x="429" y="323.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#065F46">Active Pod IP &middot; veth0 interface</text>

      <!-- Pod Boundary -->
      <rect x="60" y="344" width="720" height="88" rx="12" fill="#ECFDF5" fill-opacity="0.72" stroke="#10B981" stroke-width="1.4"/>
      <text x="76" y="361" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#047857">POD &middot; CONTAINER</text>
      <text x="764" y="361" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.2" font-weight="600" fill="#059669">lo / veth0 &rarr; TCP socket</text>

      <!-- Box 5: Gunicorn / Uvicorn -->
      <g filter="url(#aor-shadow)">
        <rect x="78" y="368" width="282" height="54" rx="10" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.2"/>
      </g>
      <circle cx="98" cy="395" r="10" fill="#0B1120"/>
      <text x="98" y="398.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#FFFFFF">5</text>
      <text x="118" y="391" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Gunicorn / Uvicorn</text>
      <text x="118" y="408" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.8" fill="#475569">HTTP bytes &rarr; WSGI / ASGI scope</text>

      <!-- Arrow between 5 & 6 -->
      <line x1="360" y1="395" x2="474" y2="395" stroke="#059669" stroke-width="2" marker-end="url(#aor-arrow-green)"/>
      <text x="420" y="387" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.2" font-weight="600" fill="#047857">Python dict / scope</text>

      <!-- Box 6: Python Framework -->
      <g filter="url(#aor-shadow)">
        <rect x="480" y="368" width="282" height="54" rx="10" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.2"/>
      </g>
      <circle cx="500" cy="395" r="10" fill="#059669"/>
      <text x="500" y="398.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="700" fill="#FFFFFF">6</text>
      <text x="520" y="391" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">FastAPI / Django / Flask</text>
      <text x="520" y="408" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.8" fill="#475569">Your route &amp; business logic</text>
    </svg>
  </div>
  <div class="aor-diagram-cap">
    <span><strong>Return path:</strong> <code>HTTP 200 OK</code> travels back up the exact same chain in reverse.</span>
    <span>6 hops &middot; 3 network boundaries</span>
  </div>
</div>

### The Step-by-Step Breakdown

**Phase 1: The Public Web**
1. **DNS & Handshake:** The browser resolves your domain's IP (checking browser/OS/TTL caches first) and performs the TCP and TLS handshakes to establish a secure connection.
2. **Cloud Load Balancer:** The request hits your cloud provider's edge. This layer absorbs traffic spikes, terminates the public-facing SSL certificate, attaches `X-Forwarded-For` / `X-Forwarded-Proto` headers, and forwards the traffic into your private network.

**Phase 2: Inside Kubernetes**
3. **Ingress Controller:** This is the "front door" of your cluster (in newer clusters, you may use the Kubernetes **Gateway API** in the same role). It reads the HTTP request—e.g., `/api/users`—and determines which internal application should handle it.
4. **The Service & kube-proxy:** The Ingress routes to a Kubernetes Service. Because Pods are constantly created and destroyed, their IP addresses change. The Service acts as a static anchor (`ClusterIP`), backed by **EndpointSlices** and routed via `kube-proxy` (`iptables`/`IPVS`) or eBPF (Cilium). *(Production note: controllers like Nginx Ingress often watch EndpointSlices directly and connect straight to Pod IPs, skipping `kube-proxy` on the hot path.)*

**Phase 3: Inside the Pod (Python Handoff)**
5. **The Web Server (Gunicorn / Uvicorn):** Python doesn't speak raw HTTP text over TCP sockets natively. A **WSGI** server (Gunicorn for sync Django/Flask) or an **ASGI** server (Uvicorn for async FastAPI—often run standalone behind K8s replicas or as `UvicornWorker` under Gunicorn) intercepts the raw HTTP request and translates it into a Python dictionary/scope your code can understand.
6. **The Framework:** The server hands that object to FastAPI, Django, or Flask. Your framework routes it to your view function, executes your business logic, and returns a response. Gunicorn/Uvicorn packages that back into an HTTP `200 OK` response, and it travels all the way back up the chain to the user.

---

### FAQ: Does every request require a new TCP and TLS handshake?

If a web browser had to perform a full DNS lookup, TCP handshake, and TLS handshake for every single image, CSS file, and API call on a webpage, the internet would be painfully slow.

Instead, modern browsers and servers use three major optimizations to skip this overhead after the very first request:

**1. TCP Keep-Alive (Keeping the Pipe Open)**
In the old days (HTTP/1.0), the server would literally hang up the phone (close the TCP socket) after sending a single file. Today, both the browser and the Load Balancer keep connections open (HTTP/1.1 defaults to persistent connections with `Connection: keep-alive`). Once the TCP/TLS pipe is built, they leave it open for a set amount of idle time (typically 60 to 120 seconds). If you request the HTML, the pipe opens. When you then request the logo image a millisecond later, the browser shoots it right down the already-open pipe. Zero handshake tax.

**2. HTTP/2 & HTTP/3 Multiplexing (Carpooling)**
Even with Keep-Alive, HTTP/1.1 had a problem: it forced requests to line up one by one (Head-of-Line Blocking). If a large image was downloading, the tiny API data had to wait behind it in the open pipe. Modern edge proxies and browsers now use **HTTP/2** (and **HTTP/3** over QUIC/UDP to avoid TCP-level head-of-line blocking too). This allows *multiplexing*: the browser sends dozens of requests down the *exact same connection* simultaneously, and responses return in whatever order they finish. One handshake, dozens of simultaneous requests.

**3. TLS Session Resumption (The VIP Pass)**
Eventually, the idle timer expires and the server closes the TCP socket to save memory. When the user clicks another link 5 minutes later, a new TCP connection *must* be made. However, we don't want to repeat the heavy cryptographic math of a full TLS handshake. During the first TLS handshake, the server hands the browser a **Session Ticket** (PSK in TLS 1.3). When the browser returns, it presents that ticket to resume the encrypted session cleanly—turning a full TLS 1.3 handshake (`1-RTT`) into a faster resumption (and optionally `0-RTT` where replay risk is acceptable).

> **Key Takeaway:** You pay the "Handshake Tax" on the very first visit to a domain. After that, the connection is reused, multiplexed, or rapidly resumed.

### How does the Ingress Controller know which Service to route to (and which SSL cert to serve)?

When a single Ingress Controller (like Nginx) manages traffic for `api.company.com`, `blog.company.com`, and `shop.company.com`, it faces a "Chicken and the Egg" problem. It needs to read the HTTP request to know where to route it, but it can't read the HTTP request until it decrypts the traffic—and it doesn't know which SSL certificate to use to decrypt it!

This is solved in two distinct phases using two different fields:

* **Phase 1: The SNI Problem (TLS / Layer 6):** Before the encrypted tunnel is even built, the browser sends a `ClientHello` packet to start the TLS handshake. Inside this packet, the browser includes a cleartext extension called **SNI (Server Name Indication)** containing the hostname (`api.company.com`). The Ingress Controller reads SNI, pulls the matching SSL certificate, and completes the handshake.
* **Phase 2: The HTTP Host Header (Layer 7):** Now that the tunnel is secure, the Ingress Controller decrypts the payload and reads the actual HTTP request. It checks the HTTP `Host` header (`Host: api.company.com`) and the URI path (`/users`), matches them against your Ingress routing rules, and forwards the request to the right internal Kubernetes Service. *(If a reused HTTP/2 cert doesn't match a different `Host` header, strict servers return `421 Misdirected Request`.)*

### Does Layer 7 just see normal, unencrypted HTTP headers? (TLS Termination)

Yes, exactly. This process is called **TLS Termination**. By the time your routing logic or application code looks at the request, the encryption has already been stripped away. Here is the exact lifecycle of that data:

1. **The Client (Browser):** Generates standard, plain-text HTTP headers (Layer 7), then wraps them inside an encrypted TLS record (Layer 6) using the symmetric keys negotiated during the handshake.
2. **The Wire:** As the packet travels across the public internet, the HTTP headers and payload are complete gibberish (ciphertext).
3. **The Edge Proxy (Nginx / ALB):** Holds the server's TLS certificate and session keys, decrypts the payload, and extracts the plain-text HTTP request.
4. **Layer 7 Routing:** The Nginx HTTP module (Layer 7) reads the `Host`, URI, and cookies, and decides which internal Kubernetes Service receives the request.

> **Staff Insight: The Internal Network Vulnerability**  
> Because the edge proxy "terminates" TLS, traffic flowing *behind* the load balancer (inside your Kubernetes cluster or VPC) is often sent as plain, unencrypted HTTP. If an attacker breaches your internal network, they can read that traffic. That is why regulated environments (like banking) either **re-encrypt** traffic between proxy and Pod using **internal mTLS** (e.g., Istio, Linkerd, or Cilium) or use **TLS passthrough** so only the destination terminates the connection.

## The Packet Lifecycle: Data Encapsulation

When your browser sends a simple `GET /api/users` request, it doesn't just send those characters. As the data travels *down* the OSI layers on the client side, each layer wraps the payload in its own header (**Encapsulation**). As it travels *up* the layers on the server side, each header is stripped away (**Decapsulation**).

### What the Request Looks Like at Each Layer

<div class="aor-diagram-card">
  <div class="aor-diagram-bar">
    <span>OSI Encapsulation &amp; Decapsulation</span>
    <span class="aor-diagram-legend">
      <span>GET /api/users</span>
    </span>
  </div>
  <div class="aor-svg-scroll">
    <svg viewBox="0 0 840 388" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="OSI layer encapsulation on the client side and decapsulation on the server side for GET /api/users">
      <rect width="840" height="388" fill="#F8FAFC"/>
      <line x1="436" y1="22" x2="436" y2="306" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="4 4"/>

      <!-- Column Headings -->
      <text x="218" y="32" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="#1E293B">CLIENT &middot; GOING DOWN (ENCAPSULATE &darr;)</text>
      <text x="640" y="32" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="#1E293B">SERVER &middot; GOING UP (DECAPSULATE &uarr;)</text>

      <!-- L7 Application -->
      <text x="26" y="75" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#2563EB">L7</text>
      <rect x="130" y="54" width="176" height="34" rx="7" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.3"/>
      <text x="218" y="75" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="600" fill="#1E3A8A">HTTP: GET /api/users</text>
      <text x="218" y="101" text-anchor="middle" font-size="11" fill="#94A3B8">&darr;</text>
      <rect x="462" y="54" width="350" height="34" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <rect x="462" y="54" width="4" height="34" rx="2" fill="#3B82F6"/>
      <text x="480" y="70" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Application</text>
      <text x="572" y="70" font-family="Inter, -apple-system, sans-serif" font-size="11" fill="#475569">Nginx reads Host &amp; URI, routes request</text>
      <text x="480" y="82.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#94A3B8">Layer 7 &middot; Plaintext HTTP</text>
      <text x="640" y="101" text-anchor="middle" font-size="11" fill="#94A3B8">&uarr;</text>

      <!-- L6 Presentation -->
      <text x="26" y="129" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#7C3AED">L6</text>
      <rect x="108" y="108" width="220" height="34" rx="7" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="1.3"/>
      <rect x="114" y="113" width="44" height="24" rx="4" fill="#7C3AED"/>
      <text x="136" y="128.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">TLS</text>
      <text x="242" y="129" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" fill="#5B21B6">Encrypted HTTP Data</text>
      <text x="218" y="155" text-anchor="middle" font-size="11" fill="#94A3B8">&darr;</text>
      <rect x="462" y="108" width="350" height="34" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <rect x="462" y="108" width="4" height="34" rx="2" fill="#8B5CF6"/>
      <text x="480" y="124" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Presentation</text>
      <text x="572" y="124" font-family="Inter, -apple-system, sans-serif" font-size="11" fill="#475569">Terminates TLS &amp; decrypts payload</text>
      <text x="480" y="136.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#94A3B8">Layer 6 &middot; TLS Record Layer</text>
      <text x="640" y="155" text-anchor="middle" font-size="11" fill="#94A3B8">&uarr;</text>

      <!-- L4 Transport -->
      <text x="26" y="183" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#0284C7">L4</text>
      <rect x="86" y="162" width="264" height="34" rx="7" fill="#E0F2FE" stroke="#0EA5E9" stroke-width="1.3"/>
      <rect x="92" y="167" width="60" height="24" rx="4" fill="#0284C7"/>
      <text x="122" y="182.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">TCP :443</text>
      <text x="250" y="183" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" fill="#0C4A6E">TLS &middot; Encrypted HTTP</text>
      <text x="218" y="209" text-anchor="middle" font-size="11" fill="#94A3B8">&darr;</text>
      <rect x="462" y="162" width="350" height="34" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <rect x="462" y="162" width="4" height="34" rx="2" fill="#0EA5E9"/>
      <text x="480" y="178" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Transport</text>
      <text x="572" y="178" font-family="Inter, -apple-system, sans-serif" font-size="11" fill="#475569">Kernel reads port 443 &rarr; Nginx socket</text>
      <text x="480" y="190.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#94A3B8">Layer 4 &middot; Ports &amp; TCP Segment</text>
      <text x="640" y="209" text-anchor="middle" font-size="11" fill="#94A3B8">&uarr;</text>

      <!-- L3 Network -->
      <text x="26" y="237" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#0F766E">L3</text>
      <rect x="64" y="216" width="308" height="34" rx="7" fill="#CCFBF1" stroke="#14B8A6" stroke-width="1.3"/>
      <rect x="70" y="221" width="40" height="24" rx="4" fill="#0F766E"/>
      <text x="90" y="236.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">IP</text>
      <text x="240" y="237" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" fill="#134E4A">TCP &middot; TLS &middot; Encrypted HTTP</text>
      <text x="218" y="263" text-anchor="middle" font-size="11" fill="#94A3B8">&darr;</text>
      <rect x="462" y="216" width="350" height="34" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <rect x="462" y="216" width="4" height="34" rx="2" fill="#14B8A6"/>
      <text x="480" y="232" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Network</text>
      <text x="572" y="232" font-family="Inter, -apple-system, sans-serif" font-size="11" fill="#475569">Kernel verifies destination IP address</text>
      <text x="480" y="244.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#94A3B8">Layer 3 &middot; IP Packet</text>
      <text x="640" y="263" text-anchor="middle" font-size="11" fill="#94A3B8">&uarr;</text>

      <!-- L2 Data Link -->
      <text x="26" y="291" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#B45309">L2</text>
      <rect x="48" y="270" width="340" height="34" rx="7" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.3"/>
      <rect x="54" y="275" width="42" height="24" rx="4" fill="#B45309"/>
      <text x="75" y="290.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="#FFFFFF">MAC</text>
      <text x="220" y="291" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" fill="#78350F">IP &middot; TCP &middot; TLS &middot; Data</text>
      <rect x="342" y="275" width="40" height="24" rx="4" fill="#D97706"/>
      <text x="362" y="290.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="700" fill="#FFFFFF">FCS</text>
      <rect x="462" y="270" width="350" height="34" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <rect x="462" y="270" width="4" height="34" rx="2" fill="#F59E0B"/>
      <text x="480" y="286" font-family="Inter, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Data Link</text>
      <text x="572" y="286" font-family="Inter, -apple-system, sans-serif" font-size="11" fill="#475569">Switch / NIC strips MAC header &amp; FCS</text>
      <text x="480" y="298.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#94A3B8">Layer 2 &middot; Ethernet Frame</text>

      <!-- L1 Physical Wire Bridge -->
      <rect x="26" y="324" width="786" height="44" rx="10" fill="#0B1120"/>
      <text x="46" y="350" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#6EE7B7">L1 &middot; PHYSICAL</text>
      <text x="424" y="350" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="#94A3B8">01001011 00110101 &nbsp;&bull;&bull;&bull; fiber / copper pulses &bull;&bull;&bull;&rarr; &nbsp;01001011 00110101</text>
      <text x="794" y="350" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#93C5FD">NIC reassembles &uarr;</text>
    </svg>
  </div>
</div>

---

## Quick Debugging Map: Where Requests Actually Break

When you know the exact 6 hops, most production errors point straight to a single boundary:

| Symptom | Most Likely Hop | First Thing to Check |
| :--- | :--- | :--- |
| `ERR_CERT_COMMON_NAME_INVALID` or `421` | **Hop 1–3 (SNI / TLS)** | Does the cert SAN match the `Host` header and SNI? |
| Redirect loop (`http` ↔ `https`) | **Hop 2 (Cloud LB)** | Check `X-Forwarded-Proto` forwarding and proxy trust settings |
| `502 Bad Gateway` | **Hop 3–5 (Ingress → Pod)** | `kubectl get endpointslices` + verify Pod readiness & listening port |
| `504 Gateway Timeout` | **Hop 2–6 (Edge / Gunicorn)** | Worker saturation, blocked event loop, or LB idle timeout < upstream |

---

*Next in the series:* **[Guide to Load Balancer, Nginx & Production Edge Architecture →](/blog/load_balancer/)** — diving deeper into TCP/TLS 1.3 handshakes, L4 vs L7 routing, consistent hashing, and zero-downtime Nginx reloads.
