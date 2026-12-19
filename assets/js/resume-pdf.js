/* Pure client-side PDF generator matching /resume.pdf layout verbatim.
 * Keeps any phone number strictly in the user's browser (never in git).
 */
(function () {
  var PAGE_W = 612.0;
  var PAGE_H = 792.0;
  var MARGIN_X = 34.0;
  var CONTENT_W = PAGE_W - 2 * MARGIN_X;

  // Exact Adobe AFM glyph widths (1/1000 em) for Helvetica / Helvetica-Bold
  var CHAR_W_REGULAR = {
    ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
    '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
    '@': 1015, 'A': 667, 'B': 667, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
    'H': 722, 'I': 278, 'J': 500, 'K': 667, 'L': 556, 'M': 833, 'N': 722, 'O': 778,
    'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
    'X': 667, 'Y': 667, 'Z': 611, '[': 278, '\\': 278, ']': 278, '^': 469, '_': 556,
    '`': 333, 'a': 556, 'b': 556, 'c': 500, 'd': 556, 'e': 556, 'f': 278, 'g': 556,
    'h': 556, 'i': 222, 'j': 222, 'k': 500, 'l': 222, 'm': 833, 'n': 556, 'o': 556,
    'p': 556, 'q': 556, 'r': 333, 's': 500, 't': 278, 'u': 556, 'v': 500, 'w': 722,
    'x': 500, 'y': 500, 'z': 500, '{': 334, '|': 260, '}': 334, '~': 584
  };
  var CHAR_W_BOLD = {
    ' ': 278, '!': 333, '"': 474, '#': 556, '$': 556, '%': 889, '&': 722, "'": 238,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
    '8': 556, '9': 556, ':': 333, ';': 333, '<': 584, '=': 584, '>': 584, '?': 611,
    '@': 975, 'A': 722, 'B': 722, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
    'H': 722, 'I': 278, 'J': 556, 'K': 722, 'L': 611, 'M': 833, 'N': 722, 'O': 778,
    'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
    'X': 667, 'Y': 667, 'Z': 611, '[': 333, '\\': 278, ']': 333, '^': 584, '_': 556,
    '`': 333, 'a': 556, 'b': 611, 'c': 556, 'd': 611, 'e': 556, 'f': 333, 'g': 611,
    'h': 611, 'i': 278, 'j': 278, 'k': 556, 'l': 278, 'm': 889, 'n': 611, 'o': 611,
    'p': 611, 'q': 611, 'r': 389, 's': 556, 't': 333, 'u': 611, 'v': 556, 'w': 778,
    'x': 556, 'y': 556, 'z': 500, '{': 389, '|': 280, '}': 389, '~': 584
  };

  function textWidth(s, size, bold) {
    var tbl = bold ? CHAR_W_BOLD : CHAR_W_REGULAR;
    var total = 0;
    for (var i = 0; i < s.length; i++) {
      var w = tbl[s[i]];
      total += (w === undefined ? 556 : w);
    }
    return (total / 1000.0) * size;
  }

  function pdfEscape(s) {
    return String(s)
      .replace(/\u2013/g, '-')
      .replace(/\u2014/g, '-')
      .replace(/\u2022/g, '|')
      .replace(/\u2212/g, '-')
      .replace(/\u2192/g, '->')
      .replace(/\u2019/g, "'")
      .replace(/\u201c/g, '"')
      .replace(/\u201d/g, '"')
      .replace(/[^\x20-\x7e]/g, '')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function PDFBuilder() {
    this.ops = [];
    this.links = [];
  }
  PDFBuilder.prototype.line = function (x1, y1, x2, y2, width, color) {
    this.ops.push(
      color[0].toFixed(3) + ' ' + color[1].toFixed(3) + ' ' + color[2].toFixed(3) + ' RG\n' +
      width.toFixed(2) + ' w ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' m ' +
      x2.toFixed(2) + ' ' + y2.toFixed(2) + ' l S'
    );
  };
  PDFBuilder.prototype.text = function (x, y, s, size, bold, color) {
    var font = bold ? '/F2' : '/F1';
    this.ops.push(
      'BT ' + font + ' ' + size.toFixed(2) + ' Tf ' +
      color[0].toFixed(3) + ' ' + color[1].toFixed(3) + ' ' + color[2].toFixed(3) + ' rg ' +
      '1 0 0 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Tm (' + pdfEscape(s) + ') Tj ET'
    );
    return textWidth(s, size, bold);
  };
  PDFBuilder.prototype.textCentered = function (y, s, size, bold, color) {
    var w = textWidth(s, size, bold);
    this.text((PAGE_W - w) / 2.0, y, s, size, bold, color);
  };
  PDFBuilder.prototype.textRight = function (xRight, y, s, size, bold, color) {
    var w = textWidth(s, size, bold);
    this.text(xRight - w, y, s, size, bold, color);
  };
  PDFBuilder.prototype.linkText = function (x, y, s, url, size, bold, color) {
    var w = this.text(x, y, s, size, bold, color);
    this.links.push([x, y - 2.0, x + w, y + size * 0.95, url]);
    return w;
  };
  PDFBuilder.prototype.wrapSegments = function (segments, maxW, size) {
    var tokens = [];
    for (var s = 0; s < segments.length; s++) {
      var seg = segments[s];
      var parts = seg[0].split(' ');
      for (var i = 0; i < parts.length; i++) {
        if (parts[i]) tokens.push([parts[i], seg[1], seg[2], seg[3]]);
        if (i < parts.length - 1) tokens.push([' ', seg[1], seg[2], seg[3]]);
      }
    }
    var lines = [];
    var cur = [];
    var curW = 0.0;
    var spaceW = textWidth(' ', size, false);
    for (var t = 0; t < tokens.length; t++) {
      var tok = tokens[t];
      if (tok[0] === ' ') {
        if (cur.length && cur[cur.length - 1][0] !== ' ') {
          cur.push(tok);
          curW += spaceW;
        }
        continue;
      }
      var tw = textWidth(tok[0], size, tok[1]);
      if (cur.length && curW + tw > maxW) {
        while (cur.length && cur[cur.length - 1][0] === ' ') cur.pop();
        lines.push(cur);
        cur = [tok];
        curW = tw;
      } else {
        cur.push(tok);
        curW += tw;
      }
    }
    if (cur.length) {
      while (cur.length && cur[cur.length - 1][0] === ' ') cur.pop();
      lines.push(cur);
    }
    return lines;
  };
  PDFBuilder.prototype.drawWrapped = function (x, y, segments, maxW, size, leading) {
    var lines = this.wrapSegments(segments, maxW, size);
    for (var i = 0; i < lines.length; i++) {
      var cx = x;
      var ly = y - i * leading;
      var lineToks = lines[i];
      for (var j = 0; j < lineToks.length; j++) {
        var tok = lineToks[j];
        if (tok[3]) {
          cx += this.linkText(cx, ly, tok[0], tok[3], size, tok[1], tok[2]);
        } else {
          cx += this.text(cx, ly, tok[0], size, tok[1], tok[2]);
        }
      }
    }
    return y - lines.length * leading;
  };
  PDFBuilder.prototype.buildBytes = function () {
    var streamStr = this.ops.join('\n');
    var objs = [
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      '<< /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + '\nendstream'
    ];
    var annotIds = [];
    var nextId = 4;
    for (var i = 0; i < this.links.length; i++) {
      var lk = this.links[i];
      var escUrl = String(lk[4]).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      objs.push(
        '<< /Type /Annot /Subtype /Link /Rect [' +
        lk[0].toFixed(2) + ' ' + lk[1].toFixed(2) + ' ' + lk[2].toFixed(2) + ' ' + lk[3].toFixed(2) +
        '] /Border [0 0 0] /A << /S /URI /URI (' + escUrl + ') >> >>'
      );
      annotIds.push(nextId++);
    }
    var annotsRef = annotIds.map(function (id) { return id + ' 0 R'; }).join(' ');
    var pageId = nextId;
    var pagesId = nextId + 1;
    var catalogId = nextId + 2;

    objs.push(
      '<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + PAGE_W.toFixed(0) + ' ' + PAGE_H.toFixed(0) + '] ' +
      '/Resources << /Font << /F1 1 0 R /F2 2 0 R >> >> ' +
      '/Contents 3 0 R /Annots [' + annotsRef + '] >>'
    );
    objs.push('<< /Type /Pages /Kids [' + pageId + ' 0 R] /Count 1 >>');
    objs.push('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');

    function pad10(n) {
      var s = String(n);
      while (s.length < 10) s = '0' + s;
      return s;
    }

    var pdf = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
    var offsets = [0];
    for (var k = 0; k < objs.length; k++) {
      offsets.push(pdf.length);
      pdf += (k + 1) + ' 0 obj\n' + objs[k] + '\nendobj\n';
    }
    var xrefPos = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n';
    pdf += '0000000000 65535 f \n';
    for (var m = 1; m < offsets.length; m++) {
      pdf += pad10(offsets[m]) + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + catalogId + ' 0 R >>\n';
    pdf += 'startxref\n' + xrefPos + '\n%%EOF\n';

    var bytes = new Uint8Array(pdf.length);
    for (var idx = 0; idx < pdf.length; idx++) {
      bytes[idx] = pdf.charCodeAt(idx) & 0xff;
    }
    return bytes;
  };

  function buildResumePdfBytes(phone) {
    var pdf = new PDFBuilder();
    var DARK = [0.06, 0.09, 0.16];
    var BODY = [0.18, 0.22, 0.29];
    var MUTED = [0.35, 0.41, 0.49];
    var BLUE = [0.14, 0.39, 0.92];
    var SUB_RULE = [0.78, 0.82, 0.87];

    var y = 755.0;
    pdf.textCentered(y, 'SURJIT SINGH', 21.5, true, DARK);
    y -= 16.0;
    pdf.textCentered(y, 'AI Platform & Senior Backend Engineer  |  Mohali, India', 9.6, false, MUTED);
    y -= 14.0;

    var contactItems = [];
    if (phone && phone.trim()) {
      var p = phone.trim();
      contactItems.push([p, 'tel:' + p.replace(/[^\d+]/g, '')]);
    }
    contactItems.push(['singhsurjit7@outlook.com', 'mailto:singhsurjit7@outlook.com']);
    contactItems.push(['github.com/surjit7', 'https://github.com/surjit7']);
    contactItems.push(['linkedin.com/in/surjitsingh7', 'https://www.linkedin.com/in/surjitsingh7']);
    contactItems.push(['surjit7.github.io', 'https://surjit7.github.io']);

    var sep = contactItems.length > 4 ? '  |  ' : '   |   ';
    var linkSize = contactItems.length > 4 ? 8.6 : 9.0;
    var totalW = 0;
    for (var c = 0; c < contactItems.length; c++) {
      totalW += textWidth(contactItems[c][0], linkSize, false);
    }
    totalW += textWidth(sep, linkSize, false) * (contactItems.length - 1);
    if (totalW > CONTENT_W) {
      linkSize = 8.1;
      sep = ' | ';
      totalW = 0;
      for (var c2 = 0; c2 < contactItems.length; c2++) {
        totalW += textWidth(contactItems[c2][0], linkSize, false);
      }
      totalW += textWidth(sep, linkSize, false) * (contactItems.length - 1);
    }
    var cx = (PAGE_W - totalW) / 2.0;
    for (var ci = 0; ci < contactItems.length; ci++) {
      cx += pdf.linkText(cx, y, contactItems[ci][0], contactItems[ci][1], linkSize, false, BLUE);
      if (ci < contactItems.length - 1) {
        cx += pdf.text(cx, y, sep, linkSize, false, MUTED);
      }
    }

    y -= 18.0;

    function section(title) {
      pdf.text(MARGIN_X, y, title, 10.0, true, DARK);
      y -= 4.0;
      pdf.line(MARGIN_X, y, PAGE_W - MARGIN_X, y, 1.0, DARK);
      y -= 13.5;
    }

    function bullet(segments, size, leading, gap) {
      size = size || 8.85;
      leading = leading || 11.9;
      gap = (gap === undefined) ? 5.2 : gap;
      pdf.text(MARGIN_X + 3.0, y, '-', size, true, MUTED);
      y = pdf.drawWrapped(MARGIN_X + 12.0, y, segments, CONTENT_W - 12.0, size, leading) - gap;
    }

    section('SUMMARY');
    y = pdf.drawWrapped(MARGIN_X, y, [
      ['AI Platform and Senior Python Backend Engineer with 5+ years of experience building self-hosted LLM platforms, Kubernetes infrastructure, and distributed microservices. Cut P99 RAG latency by 56% (8.0s to 3.5s) and AI OpEx by 27% on bare-metal H200 GPUs, built a custom OAuth2/OIDC IdP for 600+ employees, and shipped a zero-touch Kubernetes appliance to Azure Marketplace.', false, BODY, null]
    ], CONTENT_W, 9.0, 12.4);
    y -= 12.0;

    section('EXPERIENCE');

    pdf.text(MARGIN_X, y, 'AI Platform & Senior Backend Engineer', 10.2, true, DARK);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Jan 2023 - Present', 9.0, false, MUTED);
    y -= 12.2;
    pdf.text(MARGIN_X, y, 'BJS Home Delivery', 9.1, false, MUTED);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Mohali, India (Hybrid)', 8.9, false, MUTED);
    y -= 14.2;

    bullet([
      ['Enterprise AI Platform:', true, DARK, null],
      [' Architected a FastAPI and LangChain platform serving 300+ employees with department-level RBAC; powered 200k+ daily LLM requests (agents & batch) on bare-metal H200 GPUs via vLLM and ChromaDB, achieving ~20 ms TTFT via prefix caching, cutting P99 RAG latency from 8.0s to 3.5s (56%), and reducing AI OpEx by 27% vs. external APIs via KEDA.', false, BODY, null]
    ]);
    bullet([
      ['Enterprise Identity Platform (IdP):', true, DARK, null],
      [' Built a custom Python/Django IdP (OAuth2, OIDC, PKCE, JIT TOTP 2FA) for 600+ employees; engineered stateless auth with asymmetric RS256 JWTs via JWKS (15-min TTLs) for zero-hop verification and Redis-backed revocation.', false, BODY, null]
    ]);
    bullet([
      ['AMT Concrete & Scaler:', true, DARK, null],
      [' Shipped a zero-touch Kubernetes appliance on Azure Marketplace; automated bare-metal/VMSS bootstrapping, ArgoCD GitOps delivery, KEDA autoscaling, and HashiCorp Vault auto-unsealing with no managed K8s dependency.', false, BODY, null]
    ]);
    bullet([
      ['Notify:', true, DARK, null],
      [' Built an event-driven FastAPI notification service using Kafka consumers, Protocol Buffers, and idempotent retries for guaranteed delivery of 120k+ daily emails and messages across multi-channel APIs.', false, BODY, null]
    ]);
    bullet([
      ['Enterprise AI Integration:', true, DARK, null],
      [' Embedded lightweight completion API hooks into legacy apps (including delivery price predictions), letting Customer Service and Delivery Hub teams trigger backend actions and query internal knowledge bases directly.', false, BODY, null]
    ]);
    bullet([
      ['Technical Leadership:', true, DARK, null],
      [' Led 4 junior engineers across sprint execution, code reviews, and distributed-systems architecture mentorship.', false, BODY, null]
    ], 8.85, 11.9, 6.8);

    y -= 3.0;
    pdf.line(MARGIN_X, y, PAGE_W - MARGIN_X, y, 0.5, SUB_RULE);
    y -= 13.8;

    pdf.text(MARGIN_X, y, 'Software Engineer (ML)', 10.2, true, DARK);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Oct 2021 - Nov 2022', 9.0, false, MUTED);
    y -= 12.2;
    pdf.text(MARGIN_X, y, 'Connoisseur Infotech Pvt. Ltd. (RChilli Inc.)', 9.1, false, MUTED);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Mohali, India', 8.9, false, MUTED);
    y -= 14.2;

    bullet([['Modernized the core resume-parsing engine, replacing legacy Regex and Bi-LSTM pipelines with Transformer architectures.', false, BODY, null]]);
    bullet([['Coordinated a 14-person cross-functional team to curate a proprietary 5,000+ edge-case Named Entity Recognition (NER) dataset.', false, BODY, null]]);
    bullet([['Fine-tuned custom BERT models on the curated dataset, lifting extraction accuracy on highly variable fields from 71% to 94.6%.', false, BODY, null]]);
    bullet([['Migrated inference from CPU-bound pipelines to NVIDIA T4 GPUs via Flask REST APIs, cutting serving latency by 40%.', false, BODY, null]], 8.85, 11.9, 7.0);

    y -= 6.0;
    section('OPEN SOURCE & PUBLISHED WORK');
    bullet([
      ['AMT Concrete', true, BLUE, 'https://marketplace.microsoft.com/en-us/product/bjsallmyitlimited1759407982389.bjs-ml?tab=overview'],
      [' & ', false, BODY, null],
      ['AMT Scaler', true, BLUE, 'https://marketplace.microsoft.com/en-us/product/bjsallmyitlimited1759407982389.amt-scaler?tab=overview'],
      [' (Azure Marketplace): Zero-touch K8s appliance & VMSS autoscaler with ArgoCD, Vault, and KEDA.', false, BODY, null]
    ], 8.85, 12.0, 4.5);
    bullet([
      ['enterprise-identity-platform', true, BLUE, 'https://github.com/surjit7/enterprise-identity-platform'],
      [' (GitHub): Open-source OAuth 2.0 / OIDC IdP with PKCE, RS256 JWTs, RBAC, and JIT TOTP 2FA.', false, BODY, null]
    ], 8.85, 12.0, 4.5);
    bullet([
      ['k8s-zero-trust-architecture', true, BLUE, 'https://github.com/surjit7/k8s-zero-trust-architecture'],
      [' (GitHub): Cilium eBPF L4 routing, default-deny NetworkPolicies, TLS/PKI Ingress, and ArgoCD GitOps.', false, BODY, null]
    ], 8.85, 12.0, 7.0);

    y -= 6.0;
    section('SKILLS');
    var skills = [
      ['Backend & Distributed Systems:', 'Python, FastAPI, Django, Flask, gRPC, Celery, Kafka, RabbitMQ, Protocol Buffers, Redis'],
      ['AI/ML & NLP:', 'vLLM, PyTorch, Hugging Face, BERT / NER, Ollama, LangChain, Agentic RAG, ChromaDB, Model Fine-tuning'],
      ['Infrastructure & Cloud:', 'Kubernetes, Docker, Helm, ArgoCD, KEDA, Azure VMs/VMSS, Bare-Metal GPUs (H200, T4), Cilium (eBPF), Linux'],
      ['Security & Identity:', 'OAuth 2.0, OIDC, PKCE, RS256 JWT / JWKS, WebAuthn, TOTP 2FA, RBAC, HashiCorp Vault, TLS / PKI'],
      ['Databases & Observability:', 'PostgreSQL, MySQL, MongoDB, Redis, ChromaDB, Prometheus, Git / CI-CD']
    ];
    for (var si = 0; si < skills.length; si++) {
      y = pdf.drawWrapped(MARGIN_X, y, [
        [skills[si][0] + ' ', true, DARK, null],
        [skills[si][1], false, BODY, null]
      ], CONTENT_W, 8.75, 12.0) - 4.2;
    }

    y -= 9.0;
    section('EDUCATION');
    pdf.text(MARGIN_X, y, 'Chandigarh University', 9.6, true, DARK);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Punjab, India', 8.8, false, MUTED);
    y -= 12.0;
    pdf.text(MARGIN_X, y, 'Master of Computer Applications (MCA), Specialization in Machine Learning', 8.9, false, BODY);
    pdf.textRight(PAGE_W - MARGIN_X, y, '2019 - 2021', 8.8, false, MUTED);
    y -= 16.0;

    pdf.text(MARGIN_X, y, 'Chandigarh Group of Colleges', 9.6, true, DARK);
    pdf.textRight(PAGE_W - MARGIN_X, y, 'Punjab, India', 8.8, false, MUTED);
    y -= 12.0;
    pdf.text(MARGIN_X, y, 'Bachelor of Computer Applications (BCA)', 8.9, false, BODY);
    pdf.textRight(PAGE_W - MARGIN_X, y, '2016 - 2019', 8.8, false, MUTED);

    return pdf.buildBytes();
  }

  window.buildSurjitResumePdfBytes = buildResumePdfBytes;
  window.downloadSurjitResumePdf = function (phone) {
    var bytes = buildResumePdfBytes(phone);
    var blob = new Blob([bytes], { type: 'application/pdf' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Surjit_Singh_Resume.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  };
})();
