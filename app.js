/* Portal do Aluno — aplicação (roteamento por hash, telas, boletim e recorreção). */
(function () {
  "use strict";

  var D = window.PORTAL_DATA;
  var view = document.getElementById("view");
  var topbar = document.getElementById("topbar");
  var topTitle = document.getElementById("topbar-title");
  var loadingEl = document.getElementById("loading");
  var modalEl = document.getElementById("modal");
  var modalTitle = document.getElementById("modal-title");
  var modalBody = document.getElementById("modal-body");

  var KEY_REQ = "portalAluno.recorrecao.pedidos";
  var KEY_SEQ = "portalAluno.recorrecao.sequencia";
  var KEY_FAV = "portalAluno.favoritos";
  var KEY_SEEN = "portalAluno.conteudoVisto";
  var KEY_PREF = "portalAluno.preferencias";
  var KEY_NOTICE = "portalAluno.avisosExibidos";

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* armazenamento indisponível */ }
  }
  function sload(key, def) {
    try { var v = JSON.parse(sessionStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
  }
  function ssave(key, val) {
    try { sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* sem sessão */ }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) { return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function fmtDateTime(d) { return fmtDate(d) + " às " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function addBusinessDays(d, n) {
    var r = new Date(d.getTime());
    while (n > 0) { r.setDate(r.getDate() + 1); var w = r.getDay(); if (w !== 0 && w !== 6) n--; }
    return r;
  }
  function course(id) { for (var i = 0; i < D.cursos.length; i++) if (D.cursos[i].id === id) return D.cursos[i]; return null; }
  function aval(c, id) { for (var i = 0; i < c.avaliacoes.length; i++) if (c.avaliacoes[i].id === id) return c.avaliacoes[i]; return null; }
  /* Preenche elementos [data-fill] com texto puro (textContent) — usado para tudo que o aluno digitou. */
  function fill(root, map) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-fill]"), function (el) {
      var k = el.getAttribute("data-fill");
      if (Object.prototype.hasOwnProperty.call(map, k)) el.textContent = map[k];
    });
  }

  /* ---------- notas ---------- */
  // Calcula em inteiros para não haver erro de ponto flutuante: nota (décimos) × peso (%) = milésimos.
  function mediaCentesimos(c) {
    var soma = 0;
    c.avaliacoes.forEach(function (a) { soma += Math.round(a.nota * 10) * a.peso; });
    return soma / 10; // centésimos (ex.: 648 = 6,48)
  }
  function media(c) { return mediaCentesimos(c) / 100; }
  function fmt2(v) { return v.toFixed(2).replace(".", ","); }
  function fmt1(v) { return v.toFixed(1).replace(".", ","); }
  function situacao(c) {
    return media(c) >= D.criterioAprovacao.mediaMinima && c.frequencia >= D.criterioAprovacao.frequenciaMinima ? "Aprovado" : "Reprovado";
  }
  function mediaSemestre() {
    var soma = 0;
    D.cursos.forEach(function (c) { soma += mediaCentesimos(c); });
    return soma / D.cursos.length / 100;
  }
  function pillNota(n) {
    return '<span class="pill ' + (n >= 5 ? "pill-green" : "pill-red") + '">' + fmt1(n) + " / 10</span>";
  }

  /* ---------- pedidos ---------- */
  function pedidos() { return load(KEY_REQ, []); }
  function salvarPedidos(list) { save(KEY_REQ, list); }
  function emAnalise() { return pedidos().filter(function (p) { return p.status === "Em análise"; }); }
  function prazoAberto() { return new Date() <= new Date(D.prazoRecorrecao); }

  /* ---------- ícones ---------- */
  var I = {
    home: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" fill="currentColor"/></svg>',
    lockOpen: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 9.6-2M5 11h14v10H5z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    chevronR: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="6" r="2" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="12" r="2" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="18" r="2" fill="#fff" stroke="currentColor" stroke-width="2"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>',
    starFull: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" fill="currentColor"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    dots: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 10v4h3l7 4V6L6 10zM16 9a4 4 0 0 1 0 6M6 14l1.5 5h2.5l-1.3-4.3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" fill="#eef0f6" stroke="#5b6170" stroke-width="1.5" stroke-linejoin="round"/><path d="M14.5 3v4.5H19M9 12h7M9 15h7M9 18h4" stroke="#5b6170" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="9" r="4" fill="currentColor"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" fill="currentColor"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    form: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    logout: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="9" cy="8" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3 20c.6-3.5 3-5 6-5s5.4 1.5 6 5M16 5a3 3 0 0 1 0 6M18 15c1.8.6 2.8 2.2 3 5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    medal: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="15" r="5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8 3l2.5 7M16 3l-2.5 7M12 13v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    grade: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    folder: '<svg viewBox="0 0 34 34" class="ftype" aria-hidden="true"><path d="M3 9h11l3 3h14v16H3z" fill="#f4c14b"/><path d="M3 13h28v15H3z" fill="#f8d272"/></svg>'
  };
  function fileIcon(tipo) {
    if (tipo === "pasta") return I.folder;
    var cor = { pdf: "#d93025", pptx: "#d24726", xlsx: "#1e7b45", docx: "#2b579a" }[tipo] || "#5b6170";
    return '<svg viewBox="0 0 30 34" class="ftype" aria-hidden="true"><path d="M3 1h17l7 7v25H3z" fill="#fff" stroke="#c9c9cf"/><path d="M20 1v7h7" fill="#eee" stroke="#c9c9cf"/><rect x="1" y="18" width="22" height="10" rx="2" fill="' + cor + '"/><text x="12" y="25.5" font-size="7" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">' + esc(tipo.toUpperCase()) + "</text></svg>";
  }

  /* ---------- imagens de paisagem (SVG) ---------- */
  function landscape(kind) {
    var p = "lg-" + kind;
    var head = '<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    var stars = "";
    function starfield(n, seed, maxY) {
      var s = "", x = seed;
      for (var i = 0; i < n; i++) {
        x = (x * 9301 + 49297) % 233280;
        var cx = (x / 233280) * 400;
        x = (x * 9301 + 49297) % 233280;
        var cy = (x / 233280) * maxY;
        s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (i % 3 === 0 ? 1.2 : 0.7) + '" fill="#fff" opacity="' + (0.5 + (i % 4) * 0.12) + '"/>';
      }
      return s;
    }
    if (kind === "montanhas") {
      return head + '<defs><linearGradient id="' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2e5"/><stop offset="1" stop-color="#f6c89a"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#' + p + ')"/><circle cx="310" cy="40" r="14" fill="#fff4d6"/>' +
        '<path d="M0 90 60 40 110 80 170 25 240 85 300 45 360 80 400 60V120H0z" fill="#8a9bb8"/>' +
        '<path d="M150 42 170 25 188 42 178 38 170 44 160 38z" fill="#fff"/>' +
        '<path d="M0 105 70 65 130 100 200 60 270 100 340 70 400 95V120H0z" fill="#4f6383"/>' +
        '<path d="M0 120V110l80-20 90 25 100-22 130 17v10z" fill="#2f3e57"/></svg>';
    }
    if (kind === "aurora") {
      stars = starfield(40, 7, 70);
      return head + '<defs><linearGradient id="' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05122b"/><stop offset="1" stop-color="#123a4f"/></linearGradient>' +
        '<linearGradient id="' + p + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46f0b0" stop-opacity="0"/><stop offset=".6" stop-color="#46f0b0" stop-opacity=".75"/><stop offset="1" stop-color="#1fb58f" stop-opacity="0"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#' + p + ')"/>' + stars +
        '<path d="M0 60C60 20 120 70 190 35S320 10 400 45V80C330 50 270 85 190 65S60 90 0 95z" fill="url(#' + p + 'b)"/>' +
        '<path d="M40 70C110 40 170 80 240 50S350 40 400 60V75C340 60 290 90 230 75S100 85 40 90z" fill="#7cf5c9" opacity=".35"/>' +
        '<path d="M0 120V100l40-12 30 10 50-20 40 18 60-14 50 16 40-10 50 12 40-6v26z" fill="#03070f"/></svg>';
    }
    if (kind === "lago") {
      return head + '<defs><linearGradient id="' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f2"/><stop offset="1" stop-color="#eaf6f8"/></linearGradient>' +
        '<linearGradient id="' + p + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d8fb0"/><stop offset="1" stop-color="#1d5a77"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#' + p + ')"/>' +
        '<path d="M0 62 50 40 100 58 160 34 230 60 300 38 360 56 400 44V70H0z" fill="#6f9a7c"/>' +
        '<path d="M0 70 70 52 140 66 220 50 300 66 400 54V72H0z" fill="#3f6e55"/>' +
        '<rect y="70" width="400" height="50" fill="url(#' + p + 'w)"/>' +
        '<path d="M40 80h60M180 86h80M300 78h50M90 96h70" stroke="#a6d5e6" stroke-width="1.5" opacity=".7"/>' +
        '<ellipse cx="60" cy="116" rx="70" ry="18" fill="#6b6f74"/><ellipse cx="30" cy="108" rx="34" ry="14" fill="#878b90"/>' +
        '<ellipse cx="350" cy="118" rx="80" ry="16" fill="#5d6166"/><ellipse cx="372" cy="108" rx="30" ry="12" fill="#7d8186"/></svg>';
    }
    if (kind === "noite") {
      stars = starfield(70, 31, 110);
      return head + '<defs><linearGradient id="' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f2e"/><stop offset="1" stop-color="#2d2a6b"/></linearGradient>' +
        '<radialGradient id="' + p + 'm"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="400" height="120" fill="url(#' + p + ')"/>' + stars +
        '<path d="M-20 70C80 40 200 30 420 75" stroke="#c9c3ff" stroke-width="18" fill="none" opacity=".12"/>' +
        '<circle cx="80" cy="32" r="22" fill="url(#' + p + 'm)"/><circle cx="80" cy="32" r="9" fill="#fdf7e3"/>' +
        '<path d="M0 120V104l20-8 10 4 15-22 15 22 20-6 25 10 30-14 20 14 40-8 30 12 30-20 30 20 40-6 30 10 25-8 20 4v16z" fill="#06081a"/></svg>';
    }
    // cidade
    var bld = "", x = 0, i = 0, seed = 17;
    while (x < 400) {
      seed = (seed * 9301 + 49297) % 233280;
      var w = 22 + (seed % 26);
      var h = 35 + (seed % 60);
      bld += '<rect x="' + x + '" y="' + (100 - h) + '" width="' + (w - 2) + '" height="' + h + '" fill="' + (i % 2 ? "#1b1f3a" : "#22274a") + '"/>';
      for (var wy = 100 - h + 6; wy < 96; wy += 8) {
        for (var wx = x + 4; wx < x + w - 6; wx += 7) {
          seed = (seed * 9301 + 49297) % 233280;
          if (seed % 3 === 0) bld += '<rect x="' + wx + '" y="' + wy + '" width="3" height="4" fill="#ffd77a" opacity=".85"/>';
        }
      }
      x += w; i++;
    }
    return head + '<defs><linearGradient id="' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1045"/><stop offset=".7" stop-color="#6b2f6e"/><stop offset="1" stop-color="#e0796a"/></linearGradient></defs>' +
      '<rect width="400" height="120" fill="url(#' + p + ')"/>' + starfield(20, 3, 40) + bld +
      '<rect y="100" width="400" height="20" fill="#0d1026"/><path d="M0 104h400M0 110h400" stroke="#ffd77a" stroke-width=".6" opacity=".35" stroke-dasharray="6 10"/></svg>';
  }
  function bannerSvg() {
    return '<svg viewBox="0 0 400 96" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 60C80 20 160 90 260 50S380 10 400 30" stroke="#ffffff" stroke-opacity=".07" stroke-width="22" fill="none"/>' +
      '<path d="M0 90C100 60 180 100 280 70S380 40 400 55" stroke="#ffffff" stroke-opacity=".05" stroke-width="30" fill="none"/>' +
      '<path d="M0 20C90 50 200 0 300 30S390 70 400 60" stroke="#000" stroke-opacity=".12" stroke-width="18" fill="none"/></svg>';
  }

  /* ---------- rotas ---------- */
  var TABS = [
    { id: "conteudo", label: "Conteúdo" },
    { id: "calendario", label: "Calendário" },
    { id: "avisos", label: "Avisos", badge: 3 },
    { id: "discussoes", label: "Discussões" },
    { id: "boletim", label: "Boletim de notas", badge: 1 },
    { id: "recorrecao", label: "Recorreção", novo: true },
    { id: "mensagens", label: "Mensagens" },
    { id: "grupos", label: "Grupos" },
    { id: "conquistas", label: "Conquistas" }
  ];
  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    });
    var name = parts[0] || "";
    if (name === "course") {
      var c = course(parts[1]);
      if (!c) return { name: "courses" };
      var tab = parts[2] || "conteudo";
      if (!TABS.some(function (t) { return t.id === tab; })) tab = "conteudo";
      return { name: "course", id: c.id, tab: tab };
    }
    if (name === "more") return { name: "more", sub: parts[1] || "" };
    if (["stream", "courses", "grades", "calendar", "recorrecao"].indexOf(name) >= 0) return { name: name };
    return { name: "courses", redirect: true };
  }

  /* ---------- cartão de serviço (todas as telas exceto Boletim de notas e Grades) ---------- */
  function isBoletim(r) { return r.name === "grades" || (r.name === "course" && r.tab === "boletim"); }
  function serviceCard(r) {
    if (isBoletim(r)) return "";
    var aberto = prazoAberto();
    var n = emAnalise().length;
    var href = r.name === "course" ? "#/course/" + r.id + "/recorrecao" : "#/recorrecao";
    return '<section class="service-card" aria-label="Pedido de Recorreção de Provas">' +
      '<div class="grow"><div class="svc-title">📝 <strong>Pedido de Recorreção de Provas</strong>.</div>' +
      '<div class="svc-sub">Serviço disponível até ' + esc(D.prazoRecorrecaoTexto) + ".</div>" +
      (n ? '<div class="svc-pending">Você tem ' + n + " pedido(s) em análise</div>" : "") + "</div>" +
      '<div class="svc-actions"><span class="pill ' + (aberto ? "pill-green" : "pill-gray") + '">' + (aberto ? "Disponível" : "Encerrado") + "</span>" +
      '<a class="btn btn-dark btn-sm" href="' + href + '" data-action="solicitar">Solicitar</a></div></section>';
  }

  /* ---------- renderização principal ---------- */
  var lastKey = "";
  function render() {
    var r = parseRoute();
    if (r.redirect) { location.replace("#/courses"); return; }
    closeDropdowns();
    var navKey = { stream: "stream", courses: "courses", course: "courses", grades: "grades", calendar: "calendar", more: "more", recorrecao: "more" }[r.name];
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (a) {
      var on = a.getAttribute("data-nav") === navKey;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var key = r.name + "/" + (r.id || "") + "/" + (r.tab || r.sub || "");
    var titles = { stream: "Stream", courses: "Courses", grades: "Grades", calendar: "Calendar", more: "More", recorrecao: "Recorreção" };
    var subTitles = { perfil: "Perfil", notificacoes: "Notificações", configuracoes: "Configurações", ajuda: "Ajuda" };
    topbar.hidden = r.name === "course";
    topTitle.textContent = r.name === "more" && subTitles[r.sub] ? subTitles[r.sub] : titles[r.name] || "";
    var html;
    switch (r.name) {
      case "stream": html = serviceCard(r) + renderStream(); break;
      case "grades": html = renderGrades(); break;
      case "calendar": html = serviceCard(r) + renderCalendar(); break;
      case "more": html = serviceCard(r) + renderMore(r.sub); break;
      case "recorrecao": html = serviceCard(r) + renderRecorrecao(r); break;
      case "course": html = renderCourse(r); break;
      default: html = serviceCard(r) + renderCourses();
    }
    view.innerHTML = html;
    document.title = (r.name === "course" ? course(r.id).titulo + " · " : (topTitle.textContent ? topTitle.textContent + " · " : "")) + "Portal do Aluno";
    afterRender(r);
    if (key !== lastKey) { window.scrollTo(0, 0); }
    lastKey = key;
  }

  function afterRender(r) {
    if (r.name === "recorrecao" || (r.name === "course" && r.tab === "recorrecao")) mountForm();
    if (r.name === "course") {
      var active = view.querySelector(".tab.active");
      if (active && active.scrollIntoView) {
        var tabs = view.querySelector(".tabs");
        tabs.scrollLeft = active.offsetLeft - tabs.clientWidth / 2 + active.clientWidth / 2;
      }
      var vistos = sload(KEY_NOTICE, {});
      if (!vistos[r.id]) {
        vistos[r.id] = true; ssave(KEY_NOTICE, vistos);
        showNoticeModal(course(r.id));
      }
    }
  }

  /* ---------- Courses ---------- */
  var courseFilter = "";
  var showCourseSearch = false;
  function renderCourses() {
    var favs = load(KEY_FAV, []);
    var list = D.cursos.slice().sort(function (a, b) {
      return (favs.indexOf(b.id) >= 0) - (favs.indexOf(a.id) >= 0);
    });
    var html = '<div class="searchbar">' +
      '<button type="button" class="icon-btn" data-action="toggle-course-search" aria-label="Buscar cursos" aria-expanded="' + showCourseSearch + '">' + I.search + "</button>" +
      "<strong>All terms</strong>" +
      '<button type="button" class="icon-btn" data-action="course-filter" aria-label="Filtrar cursos">' + I.filter + "</button></div>";
    if (showCourseSearch) html += '<label class="sr-only" for="course-search">Buscar cursos</label><input id="course-search" class="search-input" type="search" placeholder="Buscar cursos" autocomplete="off">';
    html += '<div class="course-list" id="course-list">';
    list.forEach(function (c) {
      var fav = favs.indexOf(c.id) >= 0;
      html += '<article class="course-card" data-action="open-course" data-id="' + c.id + '" data-search="' + esc((c.nome + " " + c.codigo).toLowerCase()) + '">' +
        '<div class="course-img">' + landscape(c.imagem) + "</div>" +
        '<div class="course-info"><div class="course-code-row"><span class="course-code ellipsis">' + esc(c.codigo) + "</span>" +
        '<button type="button" class="icon-btn star" data-action="fav" data-id="' + c.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? "Remover dos favoritos" : "Favoritar") + " " + esc(c.titulo) + '">' + (fav ? I.starFull : I.star) + "</button></div>" +
        '<h2 class="course-name ellipsis"><a href="#/course/' + c.id + '/conteudo" data-action="open-course" data-id="' + c.id + '" style="text-decoration:none">' + esc(c.nome) + "</a></h2>" +
        '<div class="course-open">Open</div></div></article>';
    });
    return html + "</div>";
  }

  /* ---------- Página do curso ---------- */
  function renderCourse(r) {
    var c = course(r.id);
    var html = '<header class="course-header">' +
      '<a class="home-btn" href="#/courses" aria-label="Voltar para Courses">' + I.home + "</a>" +
      '<div class="cursos-dd"><button type="button" data-action="toggle-dd" aria-haspopup="true" aria-expanded="false" aria-controls="dd-cursos">Cursos ▾</button>' +
      '<div class="dd-menu" id="dd-cursos" hidden>' +
      D.cursos.map(function (x) {
        return '<a href="#/course/' + x.id + "/" + r.tab + '" data-action="switch-course" data-id="' + x.id + '" aria-current="' + (x.id === c.id) + '">' + esc(x.nome) + "</a>";
      }).join("") + "</div></div>" +
      '<span class="vsep" aria-hidden="true"></span><span class="ch-name ellipsis">' + esc(c.nome) + "</span>" +
      '<span aria-label="Curso aberto" role="img">' + I.lockOpen + "</span></header>";
    html += '<div class="tabs-wrap"><button type="button" class="tabs-arrow" data-action="scroll-tabs" data-dir="-1" aria-label="Rolar abas para a esquerda">‹</button>' +
      '<nav class="tabs" aria-label="Seções do curso">' +
      TABS.map(function (t) {
        return '<a class="tab' + (t.id === r.tab ? " active" : "") + '" href="#/course/' + c.id + "/" + t.id + '"' + (t.id === r.tab ? ' aria-current="page"' : "") + ">" + esc(t.label) +
          (t.badge ? '<span class="badge" aria-label="' + t.badge + ' novos">' + t.badge + "</span>" : "") +
          (t.novo ? '<span class="tag-new">novo</span>' : "") + "</a>";
      }).join("") + "</nav>" +
      '<button type="button" class="tabs-arrow" data-action="scroll-tabs" data-dir="1" aria-label="Rolar abas para a direita">›</button></div>';
    html += '<div class="banner">' + bannerSvg() + "<span>" + esc(c.nome) + "</span></div>";
    html += serviceCard(r);
    var fn = {
      conteudo: tabConteudo, calendario: tabCalendario, avisos: tabAvisos, discussoes: tabDiscussoes,
      boletim: tabBoletim, recorrecao: function (c2) { return renderRecorrecao(r, c2); }, mensagens: tabMensagens,
      grupos: tabGrupos, conquistas: tabConquistas
    }[r.tab];
    return html + fn(c);
  }

  var openAcc = {};
  var openFolders = {};
  var contentFilter = { on: false };
  function tabConteudo(c) {
    var seen = load(KEY_SEEN, {});
    function acc(id, title, body) {
      var open = !!openAcc[id];
      return '<div class="accordion"><button type="button" data-action="acc" data-id="' + id + '" aria-expanded="' + open + '" aria-controls="acc-' + id + '">' + esc(title) + I.chevron + "</button>" +
        '<div class="acc-body" id="acc-' + id + '"' + (open ? "" : " hidden") + ">" + body + "</div></div>";
    }
    var html = acc("docentes", "Docentes do curso",
      '<div style="display:flex;gap:12px;align-items:center"><div class="avatar">' + I.user + '</div><div><div style="font-weight:600">' + esc(c.docente.nome) + '</div><a class="small muted" href="mailto:' + esc(c.docente.email) + '">' + esc(c.docente.email) + "</a></div></div>");
    html += acc("detalhes", "Detalhes e ações",
      '<ul class="list">' + [["Lista de participantes", "47 participantes"], ["Progresso do curso", progressText(c, seen)], ["Ferramentas do curso", "Biblioteca, Turnitin, Portfólio"], ["Frequência", c.frequencia + "%"]].map(function (x) {
        return '<li class="list-item" style="padding:10px 0"><span class="grow">' + esc(x[0]) + '</span><span class="small muted">' + esc(x[1]) + "</span></li>";
      }).join("") + "</ul>");
    html += '<div class="content-head"><h2>Conteúdo do curso</h2><div>' +
      '<button type="button" class="icon-btn" data-action="download-all" aria-label="Baixar conteúdo">' + I.download + "</button>" +
      '<button type="button" class="icon-btn" data-action="toggle-content-search" aria-label="Buscar no conteúdo" aria-expanded="' + contentFilter.on + '">' + I.search + "</button></div></div>";
    if (contentFilter.on) html += '<label class="sr-only" for="content-search">Buscar no conteúdo</label><input id="content-search" class="search-input" style="margin:0 14px 10px" type="search" placeholder="Buscar no conteúdo" autocomplete="off">';
    html += '<ul class="list content-list" id="content-list">';
    c.conteudo.forEach(function (it, idx) {
      var k = c.id + ":" + idx;
      var isSeen = !!seen[k];
      var folderKey = c.id + ":" + idx;
      var open = !!openFolders[folderKey];
      html += '<li data-search="' + esc(it.nome.toLowerCase()) + '"><div class="list-item">' +
        '<button type="button" class="seen" data-action="seen" data-key="' + k + '" aria-pressed="' + isSeen + '" aria-label="Marcar ' + esc(it.nome) + ' como visto">' + (isSeen ? I.check : "") + "</button>" +
        (it.tipo === "pasta" ? I.folder : fileIcon(it.tipo)) +
        (it.tipo === "pasta"
          ? '<button type="button" class="grow list-link ellipsis" style="background:none;padding:0" data-action="folder" data-key="' + folderKey + '" aria-expanded="' + open + '">' + esc(it.nome) + " <span aria-hidden=\"true\">" + (open ? "▾" : "▸") + "</span></button>"
          : '<button type="button" class="grow list-link ellipsis" style="background:none;padding:0" data-action="file" data-course="' + c.id + '" data-idx="' + idx + '">' + esc(it.nome) + "</button>") +
        '<button type="button" class="icon-btn" data-action="file" data-course="' + c.id + '" data-idx="' + idx + '" aria-label="Mais opções para ' + esc(it.nome) + '">' + I.dots + "</button></div>";
      if (it.tipo === "pasta" && open) {
        html += '<ul class="list subitems">' + it.itens.map(function (s) {
          return '<li class="list-item">' + fileIcon(/\.pdf$/.test(s) ? "pdf" : "pdf").replace('class="ftype"', 'class="ftype" style="width:22px;height:26px"') + '<span class="grow ellipsis">' + esc(s.replace(/\.pdf$/, "")) + "</span></li>";
        }).join("") + "</ul>";
      }
      html += "</li>";
    });
    return html + "</ul>";
  }
  function progressText(c, seen) {
    var n = 0;
    c.conteudo.forEach(function (_, i) { if (seen[c.id + ":" + i]) n++; });
    return n + " de " + c.conteudo.length + " itens vistos";
  }

  function eventsHtml(list) {
    if (!list.length) return '<div class="empty">Nenhum evento.</div>';
    var meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    return '<ul class="list card" style="margin:0 14px;overflow:hidden">' + list.map(function (e) {
      var d = new Date(e.data + "T12:00:00");
      var c = e.curso ? course(e.curso) : null;
      return '<li class="list-item"><div class="ev-date ' + (e.tipo === "recorrecao" ? "recorrecao" : "") + '"><b>' + pad(d.getDate()) + "</b><span>" + meses[d.getMonth()] + "</span></div>" +
        '<div class="grow"><div style="font-weight:600">' + esc(e.titulo) + '</div><div class="small muted">' + (c ? esc(c.titulo) : "Calendário acadêmico") + "</div></div></li>";
    }).join("") + "</ul>";
  }
  function tabCalendario(c) {
    var list = D.eventos.filter(function (e) { return !e.curso || e.curso === c.id; });
    return '<h2 class="section-title">Próximos eventos</h2>' + eventsHtml(list);
  }
  function tabAvisos(c) {
    return '<h2 class="section-title">Avisos</h2><ul class="list card" style="margin:0 14px;overflow:hidden">' + c.avisos.map(function (a, i) {
      return '<li class="list-item" style="align-items:flex-start"><div class="notice-item" style="padding:0;border:0;width:100%"><div class="ni-icon">' + I.megaphone + '</div><div class="grow">' +
        '<div style="display:flex;justify-content:space-between;gap:8px"><strong>' + esc(a.titulo) + "</strong>" + (i < 3 ? '<span class="badge" style="background:var(--red)">novo</span>' : "") + "</div>" +
        '<div class="small muted">' + esc(a.data) + '</div><p style="margin:6px 0 0;font-size:14px">' + esc(a.texto) + "</p></div></div></li>";
    }).join("") + "</ul>";
  }
  function tabDiscussoes(c) {
    return '<h2 class="section-title">Fórum da disciplina</h2><ul class="list card" style="margin:0 14px;overflow:hidden">' + c.discussoes.map(function (d) {
      return '<li class="list-item"><div class="ni-icon" style="width:38px;height:38px;border-radius:50%;background:#eef0f6;display:flex;align-items:center;justify-content:center;flex:none">' + I.chat + '</div><div class="grow"><div style="font-weight:600">' + esc(d.titulo) + '</div><div class="small muted">' + esc(d.autor) + " · " + esc(d.data) + "</div></div>" +
        '<span class="pill pill-gray">' + d.respostas + " resp.</span></li>";
    }).join("") + "</ul>";
  }
  function tabMensagens(c) {
    var msgs = [{ de: c.docente.nome, assunto: "Notas da PF e vista de prova", data: "09/12/26", lida: false }].concat(D.mensagens);
    return '<h2 class="section-title">Caixa de entrada</h2><ul class="list card" style="margin:0 14px;overflow:hidden">' + msgs.map(function (m) {
      return '<li class="list-item"><div class="avatar" style="width:38px;height:38px">' + I.mail.replace('width="22" height="22"', 'width="18" height="18"') + '</div><div class="grow"><div class="ellipsis" style="font-weight:' + (m.lida ? 400 : 700) + '">' + esc(m.assunto) + '</div><div class="small muted ellipsis">' + esc(m.de) + "</div></div>" +
        '<span class="small muted">' + esc(m.data) + "</span></li>";
    }).join("") + "</ul>";
  }
  function tabGrupos(c) {
    var nomes = ["Thiago Spielmann", "Mariana Costa", "Lucas Ferreira", "Beatriz Moura", "Rafael Nogueira"];
    var grupos = [
      { nome: "Grupo da APS - G3", membros: nomes.slice(0, 4) },
      { nome: "Turma 2B - " + c.titulo, membros: ["47 participantes"] }
    ];
    return '<h2 class="section-title">Meus grupos</h2><ul class="list card" style="margin:0 14px;overflow:hidden">' + grupos.map(function (g) {
      return '<li class="list-item"><div class="avatar" style="width:38px;height:38px;background:#7b2cbf">' + I.users.replace('width="22" height="22"', 'width="18" height="18"') + '</div><div class="grow"><div style="font-weight:600">' + esc(g.nome) + '</div><div class="small muted">' + esc(g.membros.join(", ")) + "</div></div></li>";
    }).join("") + "</ul>";
  }
  function tabConquistas() {
    return '<h2 class="section-title">Conquistas</h2><ul class="list card" style="margin:0 14px;overflow:hidden">' + D.conquistas.map(function (m) {
      return '<li class="list-item"><div class="medal' + (m.obtida ? "" : " locked") + '">' + I.medal + '</div><div class="grow"><div style="font-weight:600">' + esc(m.nome) + '</div><div class="small muted">' + esc(m.desc) + "</div></div>" +
        (m.obtida ? '<span class="pill pill-green">Obtida</span>' : '<span class="pill pill-gray">Bloqueada</span>') + "</li>";
    }).join("") + "</ul>";
  }

  /* ---------- Boletim de notas (aba do curso) ---------- */
  function studentHead(showLabel) {
    return '<div class="student-head"><div class="student-row"><div class="avatar">' + I.user + '</div><div><div class="student-name">' + esc(D.aluno.nome.toUpperCase()) + '</div><div class="small muted">' + esc(D.aluno.curso + " · " + D.aluno.periodo + " · Turma " + D.aluno.turma) + "</div></div></div>" +
      (showLabel ? '<span class="notas-label">Notas</span>' : "") + "</div>";
  }
  function tabBoletim(c) {
    var ultima = c.avaliacoes.filter(function (a) { return a.id === "PF"; })[0];
    var html = studentHead(true) + '<ul class="list">';
    c.avaliacoes.forEach(function (a) {
      var isNew = a === ultima;
      html += '<li class="grade-item">' + (isNew ? '<span class="gi-dot" aria-label="Publicada recentemente"></span>' : "") + I.doc +
        '<div class="gi-body"><div class="gi-name">' + esc(a.nome) + '</div><div class="gi-weight">Peso ' + a.peso + "%</div>" +
        '<div class="gi-pill">' + pillNota(a.nota) + "</div></div>" +
        (isNew ? '<div><button type="button" class="btn btn-dark btn-sm" data-action="exibir-nota" data-course="' + c.id + '" data-aval="' + a.id + '">Exibir</button></div>' : "") + "</li>";
    });
    html += "</ul>";
    var sit = situacao(c);
    html += '<div class="final-box"><div><div class="small muted">Média final</div><div class="final-value">' + fmt2(media(c)) + "</div>" +
      '<div class="small muted">Frequência ' + c.frequencia + "%</div></div>" +
      '<span class="pill ' + (sit === "Aprovado" ? "pill-green" : "pill-red") + '">' + sit + "</span></div>";
    html += '<div class="pager" aria-label="Paginação"><button type="button" disabled aria-label="Página anterior">‹</button><span>Página</span>' +
      '<label class="sr-only" for="pg">Página</label><select id="pg"><option>1</option></select><span>de 1</span><button type="button" disabled aria-label="Próxima página">›</button></div>';
    return html;
  }

  /* ---------- Grades (boletim consolidado) ---------- */
  function renderGrades() {
    var html = studentHead(false) + '<h2 class="section-title">Boletim de notas · ' + esc(D.semestre) + "</h2>";
    D.cursos.forEach(function (c) {
      var sit = situacao(c);
      html += '<section class="grades-course" aria-label="' + esc(c.titulo) + '"><div class="gc-head"><div class="grow"><div style="font-weight:700" class="ellipsis">' + esc(c.titulo) + '</div><div class="small muted ellipsis">' + esc(c.codigo) + "</div></div>" +
        '<div style="text-align:right"><div class="gc-avg">' + fmt2(media(c)) + '</div><div class="small muted">média final</div></div></div>' +
        '<table class="gtable"><thead><tr><th scope="col">Avaliação</th><th scope="col" class="num">Peso</th><th scope="col" class="num">Nota</th></tr></thead><tbody>' +
        c.avaliacoes.map(function (a) {
          return "<tr><td>" + esc(a.nome) + '</td><td class="num">' + a.peso + '%</td><td class="num">' + pillNota(a.nota) + "</td></tr>";
        }).join("") + "</tbody></table>" +
        '<div class="gc-foot"><span>Frequência ' + c.frequencia + '% · <span class="pill ' + (sit === "Aprovado" ? "pill-green" : "pill-red") + '">' + sit + "</span></span>" +
        '<a href="#/course/' + c.id + '/boletim" style="color:var(--purple);font-weight:600">Boletim completo ›</a></div></section>';
    });
    var medias = D.cursos.map(function (c) { return fmt2(media(c)); });
    var ms = mediaSemestre();
    html += '<section class="semester-box" aria-label="Média final do semestre"><div class="small" style="color:#cfcfd4">Média final do semestre</div><div class="val">' + fmt2(ms) + "</div>" +
      '<div class="semester-note">A média final de cada disciplina é a soma de nota × peso de cada avaliação. A média do semestre é a média simples das ' + D.cursos.length + " médias finais: (" + medias.join(" + ") + ") / " + D.cursos.length + " = " + ms.toFixed(3).replace(".", ",") + ", exibida com duas casas decimais. " +
      "Critério de aprovação: média final ≥ " + fmt2(D.criterioAprovacao.mediaMinima) + " e frequência ≥ " + D.criterioAprovacao.frequenciaMinima + "%.</div></section>";
    return html;
  }

  /* ---------- Stream ---------- */
  function renderStream() {
    var icons = { nota: I.grade, aviso: I.megaphone, arquivo: I.download };
    var tabs = { nota: "boletim", aviso: "avisos", arquivo: "conteudo" };
    var html = '<h2 class="section-title">Atividades recentes</h2><ul class="list card" style="margin:0 14px;overflow:hidden">';
    D.stream.forEach(function (s) {
      var c = course(s.curso);
      html += '<li><a class="list-item list-link" href="#/course/' + c.id + "/" + tabs[s.tipo] + '"><div class="notice-item" style="padding:0;border:0;align-items:center;width:100%"><div class="ni-icon">' + icons[s.tipo] + '</div><div class="grow" style="min-width:0"><div class="small muted ellipsis">' + esc(c.titulo) + '</div><div style="font-weight:600">' + esc(s.texto) + '</div><div class="small muted">' + esc(s.data) + "</div></div>" + I.chevronR + "</div></a></li>";
    });
    return html + "</ul>";
  }

  /* ---------- Calendar ---------- */
  function renderCalendar() {
    var year = 2026, month = 11;
    var first = new Date(year, month, 1).getDay();
    var days = new Date(year, month + 1, 0).getDate();
    var today = new Date();
    var byDay = {};
    D.eventos.forEach(function (e) {
      var d = new Date(e.data + "T12:00:00");
      if (d.getFullYear() === year && d.getMonth() === month) {
        var cur = byDay[d.getDate()];
        if (!cur || e.tipo === "recorrecao") byDay[d.getDate()] = e.tipo;
      }
    });
    var html = '<div class="month"><div class="month-title">Dezembro de 2026</div><div class="month-grid" role="grid" aria-label="Dezembro de 2026">';
    ["D", "S", "T", "Q", "Q", "S", "S"].forEach(function (d) { html += '<div class="dow" aria-hidden="true">' + d + "</div>"; });
    for (var i = 0; i < first; i++) html += "<div></div>";
    for (var d = 1; d <= days; d++) {
      var isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
      html += '<div class="day' + (byDay[d] ? " ev-" + byDay[d] : "") + (isToday ? " today" : "") + '">' + d + "</div>";
    }
    html += '</div><div class="small muted" style="margin-top:10px;display:flex;gap:12px;flex-wrap:wrap">' +
      '<span><span class="pill" style="background:#ece0f8;padding:0 8px">&nbsp;</span> Provas</span>' +
      '<span><span class="pill" style="background:#7b2cbf;padding:0 8px">&nbsp;</span> Prazo de recorreção</span>' +
      '<span><span class="pill" style="background:#e7eefc;padding:0 8px">&nbsp;</span> Prazos e aulas</span></div></div>';
    html += '<h2 class="section-title">Eventos</h2>' + eventsHtml(D.eventos);
    return html;
  }

  /* ---------- More ---------- */
  function renderMore(sub) {
    var a = D.aluno;
    if (sub === "perfil") {
      return '<div class="profile-card"><div class="avatar initials lg">' + esc(a.iniciais) + '</div><div><div style="font-weight:700;font-size:18px">' + esc(a.nome) + '</div><div class="muted small">' + esc(a.curso) + "</div></div></div>" +
        '<ul class="list card" style="margin:0 14px;overflow:hidden">' + [["Nome", a.nome], ["Curso", a.curso], ["Período", a.periodo], ["Turma", a.turma], ["Matrícula", a.matricula], ["E-mail", a.email], ["Semestre letivo", D.semestre]].map(function (x) {
          return '<li class="list-item"><span class="muted small" style="width:110px;flex:none">' + esc(x[0]) + '</span><span class="grow" style="word-break:break-all">' + esc(x[1]) + "</span></li>";
        }).join("") + "</ul>" + backToMore();
    }
    if (sub === "notificacoes") {
      var notifs = [
        ["Nota publicada: PF (Prova Final) · Contabilidade Financeira", "10/12/26 18:42"],
        ["Nota publicada: PF (Prova Final) · Cálculo II", "09/12/26 20:14"],
        ["Prazo do Pedido de Recorreção de Provas: até " + D.prazoRecorrecaoTexto, "07/12/26 08:00"],
        ["Novo aviso: Provas Substitutivas", "01/12/26 18:09"]
      ];
      return '<ul class="list card" style="margin:12px 14px;overflow:hidden">' + notifs.map(function (n) {
        return '<li class="list-item"><div class="ni-icon" style="width:36px;height:36px;border-radius:50%;background:#f1e8fa;color:#7b2cbf;display:flex;align-items:center;justify-content:center;flex:none">' + I.bell + '</div><div class="grow"><div>' + esc(n[0]) + '</div><div class="small muted">' + esc(n[1]) + "</div></div></li>";
      }).join("") + "</ul>" + backToMore();
    }
    if (sub === "configuracoes") {
      var pref = load(KEY_PREF, { push: true, email: true, resumo: false });
      var opts = [["push", "Notificações no aplicativo"], ["email", "Receber notificações por e-mail"], ["resumo", "Resumo semanal de atividades"]];
      return '<ul class="list card" style="margin:12px 14px;overflow:hidden">' + opts.map(function (o) {
        return '<li class="list-item"><label class="grow" for="pref-' + o[0] + '">' + esc(o[1]) + '</label><input class="toggle" type="checkbox" id="pref-' + o[0] + '" data-action="pref" data-key="' + o[0] + '"' + (pref[o[0]] ? " checked" : "") + "></li>";
      }).join("") + '<li class="list-item"><span class="grow">Idioma</span><span class="muted">Português (Brasil)</span></li></ul>' + backToMore();
    }
    if (sub === "ajuda") return '<div class="form-card">' + helpHtml() + "</div>" + backToMore();
    var items = [
      ["#/more/perfil", I.user.replace('width="26" height="26"', 'width="22" height="22"'), "Perfil"],
      ["#/more/notificacoes", I.bell, "Notificações"],
      ["#/more/configuracoes", I.gear, "Configurações"],
      ["#/more/ajuda", I.help, "Ajuda"],
      ["#/recorrecao", I.form, "Pedido de Recorreção de Provas"],
      ["#/courses", I.logout, "Sair"]
    ];
    return '<a class="profile-card" href="#/more/perfil" style="text-decoration:none"><div class="avatar initials lg">' + esc(a.iniciais) + '</div><div class="grow"><div style="font-weight:700;font-size:18px">' + esc(a.nome) + '</div><div class="muted small">' + esc(a.curso + " · " + a.periodo + " · Turma " + a.turma) + "</div></div>" + I.chevronR + "</a>" +
      '<ul class="list card" style="margin:0 14px;overflow:hidden">' + items.map(function (it) {
        var isRec = it[2] === "Pedido de Recorreção de Provas";
        return '<li><a class="list-item list-link" href="' + it[0] + '"' + (it[2] === "Sair" ? ' data-action="sair"' : "") + ">" + it[1] + '<span class="grow">' + esc(it[2]) + (isRec ? '<span class="tag-new">novo</span>' : "") + "</span>" + I.chevronR + "</a></li>";
      }).join("") + "</ul>" +
      '<p class="small muted" style="text-align:center;margin-top:18px">Portal do Aluno · ' + esc(D.semestre) + "</p>";
  }
  function backToMore() { return '<p style="margin:14px"><a href="#/more" class="btn btn-ghost btn-sm">‹ Voltar</a></p>'; }
  function helpHtml() {
    return "<h3 style=\"margin-top:0\">Como usar o Portal do Aluno</h3>" +
      "<p><strong>Courses</strong> lista suas disciplinas do semestre. Toque em um curso para ver conteúdo, avisos e o Boletim de notas.</p>" +
      "<p><strong>Grades</strong> mostra o boletim consolidado, com as médias de cada disciplina e a média do semestre.</p>" +
      "<p><strong>Pedido de Recorreção de Provas</strong>: escolha a matéria e a avaliação, informe o motivo e a justificativa, confira o resumo e envie. Você recebe um número de protocolo e acompanha o andamento em <em>Meus pedidos</em>. Prazo: até " + esc(D.prazoRecorrecaoTexto) + ".</p>" +
      "<p class=\"small muted\">Dúvidas sobre notas também podem ser enviadas ao docente pela aba Mensagens do curso.</p>";
  }

  /* ---------- Recorreção ---------- */
  var form = null;
  function newForm(ctx, cursoId, avalId) {
    return { ctx: ctx, step: 1, curso: cursoId || "", aval: avalId || "", motivo: "", questoes: "", just: "", ciente: false, errors: {}, result: null };
  }
  function ensureForm(r) {
    var ctx = r.name === "course" ? "course:" + r.id : "global";
    if (!form || form.ctx !== ctx) form = newForm(ctx, r.name === "course" ? r.id : "");
    return form;
  }
  function renderRecorrecao(r) {
    var f = ensureForm(r);
    var html = '<h2 class="section-title">Pedido de Recorreção de Provas</h2>' +
      '<p class="deadline">Prazo para solicitar: <strong>até ' + esc(D.prazoRecorrecaoTexto) + "</strong>. Resposta em até " + D.prazoRespostaDiasUteis + " dias úteis após o envio.</p>";
    if (!prazoAberto() && f.step !== 4) {
      html += '<div class="form-card"><strong>Prazo encerrado.</strong><p class="muted">O período de solicitação de recorreção terminou em ' + esc(D.prazoRecorrecaoTexto) + ".</p></div>";
    } else {
      html += stepper(f.step) + '<div class="form-card" id="rec-form-card">' + formStepHtml(f) + "</div>";
    }
    html += '<h2 class="section-title" id="meus-pedidos">Meus pedidos</h2>' + meusPedidosHtml();
    return html;
  }
  function stepper(step) {
    var labels = ["Matéria e avaliação", "Justificativa", "Confirmação"];
    return '<ol class="stepper" aria-label="Etapas do pedido">' + labels.map(function (l, i) {
      var n = i + 1;
      var cls = step > n ? "done" : step === n ? "current" : "";
      return '<li class="' + cls + '"' + (step === n ? ' aria-current="step"' : "") + '><div class="bar"></div>' + n + ". " + esc(l) + "</li>";
    }).join("") + "</ol>";
  }
  function errHtml(f, k) {
    return f.errors[k] ? '<div class="error" id="err-' + k + '" role="alert">' + esc(f.errors[k]) + "</div>" : "";
  }
  function fieldCls(f, k) { return "field" + (f.errors[k] ? " invalid" : ""); }
  function aria(f, k, extra) {
    var ids = [];
    if (extra) ids.push(extra);
    if (f.errors[k]) ids.push("err-" + k);
    return (ids.length ? ' aria-describedby="' + ids.join(" ") + '"' : "") + (f.errors[k] ? ' aria-invalid="true"' : "");
  }
  function avalInfoHtml(f) {
    var c = course(f.curso), a = c && aval(c, f.aval);
    if (!a) return "";
    return '<div class="aval-info" id="aval-info"><span>Nota atual:</span>' + pillNota(a.nota) + '<span class="pill pill-gray">Peso ' + a.peso + "%</span></div>";
  }
  function formStepHtml(f) {
    if (f.step === 1) {
      var c = course(f.curso);
      return '<form id="rec-form" novalidate data-step="1">' +
        '<div class="' + fieldCls(f, "curso") + '"><label for="f-curso">Matéria *</label><select id="f-curso" data-field="curso"' + aria(f, "curso") + '><option value="">Selecione a matéria</option>' +
        D.cursos.map(function (x) { return '<option value="' + x.id + '"' + (x.id === f.curso ? " selected" : "") + ">" + esc(x.titulo) + "</option>"; }).join("") + "</select>" + errHtml(f, "curso") + "</div>" +
        '<div class="' + fieldCls(f, "aval") + '"><label for="f-aval">Avaliação *</label><select id="f-aval" data-field="aval"' + aria(f, "aval") + (c ? "" : " disabled") + ">" +
        '<option value="">' + (c ? "Selecione a avaliação" : "Escolha a matéria primeiro") + "</option>" +
        (c ? c.avaliacoes.map(function (a) { return '<option value="' + a.id + '"' + (a.id === f.aval ? " selected" : "") + ">" + esc(a.nome) + " · nota " + fmt1(a.nota) + " · peso " + a.peso + "%</option>"; }).join("") : "") +
        "</select>" + avalInfoHtml(f) + errHtml(f, "aval") + "</div>" +
        '<div class="' + fieldCls(f, "motivo") + '"><label for="f-motivo">Motivo *</label><select id="f-motivo" data-field="motivo"' + aria(f, "motivo") + '><option value="">Selecione o motivo</option>' +
        D.motivos.map(function (m) { return "<option" + (m === f.motivo ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select>" + errHtml(f, "motivo") + "</div>" +
        '<div class="' + fieldCls(f, "questoes") + '"><label for="f-questoes">Questões a revisar <span class="muted small">(opcional)</span></label><input type="text" id="f-questoes" data-field="questoes" maxlength="100" placeholder="Ex.: 2, 4b" autocomplete="off"' + aria(f, "questoes") + ">" + errHtml(f, "questoes") + "</div>" +
        '<div class="form-actions"><button type="submit" class="btn btn-purple">Continuar</button></div></form>';
    }
    if (f.step === 2) {
      return '<form id="rec-form" novalidate data-step="2">' +
        '<div class="' + fieldCls(f, "just") + '"><label for="f-just">Justificativa *</label><textarea id="f-just" data-field="just" maxlength="2000"' + aria(f, "just", "just-hint") + ' placeholder="Explique o que deve ser revisto e por quê, citando as questões e o critério de correção."></textarea>' +
        '<div class="hint" id="just-hint"><span>Mínimo de 50 e máximo de 2000 caracteres.</span><span id="just-count" aria-live="polite"></span></div>' + errHtml(f, "just") + "</div>" +
        '<div class="' + fieldCls(f, "ciente") + '"><label class="check" for="f-ciente"><input type="checkbox" id="f-ciente" data-field="ciente"' + (f.ciente ? " checked" : "") + aria(f, "ciente") + ">" +
        "<span>Declaro estar ciente de que a nota pode ser mantida, aumentada ou reduzida.</span></label>" + errHtml(f, "ciente") + "</div>" +
        '<div class="form-actions"><button type="button" class="btn btn-ghost" data-action="rec-back" data-to="1">Voltar</button><button type="submit" class="btn btn-purple">Revisar pedido</button></div></form>';
    }
    if (f.step === 3) {
      return '<h3 style="margin-top:0">Confira seu pedido</h3>' + summaryHtml() + errHtml(f, "envio") +
        '<div class="form-actions" style="margin-top:14px"><button type="button" class="btn btn-ghost" data-action="rec-back" data-to="1">Voltar e editar</button><button type="button" class="btn btn-purple" data-action="rec-send">Enviar pedido</button></div>';
    }
    // etapa 4: sucesso
    var p = f.result;
    return '<div class="success"><div class="check-circle">' + I.check.replace(/14/g, "32") + "</div>" +
      "<h3 style=\"margin:0\">Pedido enviado</h3><div class=\"small muted\">Número de protocolo</div><div class=\"protocol\">" + esc(p.protocolo) + "</div>" +
      "<p style=\"margin:4px 0\">Enviado em " + esc(fmtDateTime(new Date(p.criadoEm))) + "</p>" +
      "<p style=\"margin:4px 0\">Prazo de resposta: <strong>até " + esc(fmtDate(new Date(p.prazoResposta))) + "</strong> (" + D.prazoRespostaDiasUteis + " dias úteis)</p>" +
      '<p class="small muted">Status: Em análise. Você será notificado quando houver resposta.</p>' +
      '<div class="form-actions" style="justify-content:center"><a class="btn btn-ghost" href="#meus-pedidos" data-action="goto-pedidos">Ver meus pedidos</a><button type="button" class="btn btn-purple" data-action="rec-new">Novo pedido</button></div></div>';
  }
  var SUMMARY_ROWS = [["curso", "Matéria"], ["aval", "Avaliação"], ["nota", "Nota atual"], ["peso", "Peso"], ["motivo", "Motivo"], ["questoes", "Questões"], ["just", "Justificativa"]];
  function summaryHtml() {
    return '<table class="summary"><tbody>' + SUMMARY_ROWS.map(function (r) {
      return '<tr><th scope="row">' + r[1] + '</th><td data-fill="' + r[0] + '"></td></tr>';
    }).join("") + "</tbody></table>";
  }
  function summaryValues(p) {
    return { curso: p.cursoNome, aval: p.avalNome, nota: fmt1(p.nota) + " / 10", peso: p.peso + "%", motivo: p.motivo, questoes: p.questoes || "Não informado", just: p.justificativa };
  }
  function draftPedido(f) {
    var c = course(f.curso), a = aval(c, f.aval);
    return { cursoId: c.id, cursoNome: c.titulo, avalId: a.id, avalNome: a.nome, nota: a.nota, peso: a.peso, motivo: f.motivo, questoes: f.questoes.trim(), justificativa: f.just.trim() };
  }
  function mountForm() {
    var f = form;
    if (!f) return;
    var card = document.getElementById("rec-form-card");
    if (!card) return;
    var q = document.getElementById("f-questoes");
    if (q) q.value = f.questoes;
    var j = document.getElementById("f-just");
    if (j) { j.value = f.just; updateCounter(); }
    if (f.step === 3) fill(card, summaryValues(draftPedido(f)));
    fillPedidos();
  }
  function updateCounter() {
    var j = document.getElementById("f-just"), out = document.getElementById("just-count");
    if (!j || !out) return;
    var n = j.value.trim().length;
    out.textContent = n + "/2000" + (n < 50 ? " (faltam " + (50 - n) + ")" : "");
    out.style.color = n < 50 ? "var(--muted)" : "var(--green-tx)";
  }
  function duplicado(cursoId, avalId) {
    return pedidos().filter(function (p) { return p.status === "Em análise" && p.cursoId === cursoId && p.avalId === avalId; })[0];
  }
  function validate(f, step) {
    var e = {};
    if (step === 1) {
      if (!course(f.curso)) e.curso = "Selecione a matéria.";
      else if (!aval(course(f.curso), f.aval)) e.aval = "Selecione a avaliação.";
      else {
        var dup = duplicado(f.curso, f.aval);
        if (dup) e.aval = "Já existe um pedido em análise para esta avaliação (protocolo " + dup.protocolo + "). Aguarde a resposta ou cancele o pedido anterior.";
      }
      if (D.motivos.indexOf(f.motivo) < 0) e.motivo = "Selecione o motivo do pedido.";
      if (f.questoes.trim().length > 100) e.questoes = "Use no máximo 100 caracteres.";
    }
    if (step === 2) {
      var n = f.just.trim().length;
      if (!n) e.just = "Escreva a justificativa do pedido.";
      else if (n < 50) e.just = "A justificativa precisa ter pelo menos 50 caracteres (faltam " + (50 - n) + ").";
      else if (n > 2000) e.just = "A justificativa pode ter no máximo 2000 caracteres.";
      if (!f.ciente) e.ciente = "Marque a declaração de ciência para continuar.";
    }
    return e;
  }
  function rerenderForm(focusSel) {
    render();
    var card = document.getElementById("rec-form-card");
    if (!card) return;
    var target = focusSel ? card.querySelector(focusSel) : null;
    if (!target) target = card.querySelector("[aria-invalid='true']") || card.querySelector("select, input, textarea, button");
    if (focusSel || card.querySelector("[aria-invalid='true']")) {
      if (target) { target.focus({ preventScroll: true }); card.scrollIntoView({ block: "start", behavior: "auto" }); window.scrollBy(0, -110); }
    }
  }
  function goStep(step) {
    form.step = step; form.errors = {};
    rerenderForm("select, textarea, h3, .protocol");
  }
  function submitStep(step) {
    var f = form;
    var errs = validate(f, step);
    f.errors = errs;
    if (Object.keys(errs).length) { rerenderForm(); return; }
    goStep(step + 1);
  }
  function enviar() {
    var f = form;
    var e = validate(f, 1);
    var e2 = validate(f, 2);
    Object.keys(e2).forEach(function (k) { e[k] = e2[k]; });
    if (!prazoAberto()) e.envio = "O prazo de recorreção terminou em " + D.prazoRecorrecaoTexto + ".";
    if (Object.keys(e).length) {
      f.errors = e;
      f.step = e.envio ? 3 : (e.curso || e.aval || e.motivo || e.questoes) ? 1 : 2;
      rerenderForm();
      return;
    }
    var seq = load(KEY_SEQ, 0) + 1;
    save(KEY_SEQ, seq);
    var now = new Date();
    var p = draftPedido(f);
    p.protocolo = "REC-" + D.semestre.replace("/", "") + "-" + ("000" + seq).slice(-4);
    p.criadoEm = now.toISOString();
    p.prazoResposta = addBusinessDays(now, D.prazoRespostaDiasUteis).toISOString();
    p.status = "Em análise";
    var list = pedidos();
    list.unshift(p);
    salvarPedidos(list);
    f.result = p;
    goStep(4);
  }
  function statusPill(s) {
    var cls = { "Em análise": "pill-yellow", "Deferido": "pill-green", "Indeferido": "pill-red", "Cancelado": "pill-gray" }[s] || "pill-gray";
    return '<span class="pill ' + cls + '">' + esc(s) + "</span>";
  }
  function meusPedidosHtml() {
    var list = pedidos();
    if (!list.length) return '<div class="card empty" style="margin:0 14px">Você ainda não fez nenhum pedido de recorreção.</div>';
    return '<ul class="list card" style="margin:0 14px;overflow:hidden" id="pedidos-list">' + list.map(function (p, i) {
      return '<li class="req"><div class="req-top"><strong>' + esc(p.protocolo) + "</strong>" + statusPill(p.status) + "</div>" +
        '<div class="small muted">' + esc(fmtDateTime(new Date(p.criadoEm))) + "</div>" +
        '<div style="margin-top:4px">' + esc(p.cursoNome) + " · " + esc(p.avalNome) + "</div>" +
        '<div class="small">Nota atual: ' + fmt1(p.nota) + " / 10</div>" +
        '<div class="req-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="ped-detalhes" data-idx="' + i + '">Ver detalhes</button>' +
        (p.status === "Em análise" ? '<button type="button" class="btn btn-danger btn-sm" data-action="ped-cancelar" data-idx="' + i + '">Cancelar pedido</button>' : "") + "</div></li>";
    }).join("") + "</ul>";
  }
  function fillPedidos() { /* lista usa apenas dados escapados; campos livres aparecem só em detalhes */ }
  function pedidoDetalhes(idx) {
    var p = pedidos()[idx];
    if (!p) return;
    var rows = SUMMARY_ROWS.concat([["status", "Status"], ["criado", "Enviado em"], ["prazo", "Prazo de resposta"]]);
    if (p.canceladoEm) rows.push(["cancelado", "Cancelado em"]);
    openModal("Pedido " + p.protocolo, '<table class="summary"><tbody>' + rows.map(function (r) {
      return '<tr><th scope="row">' + r[1] + '</th><td data-fill="' + r[0] + '"></td></tr>';
    }).join("") + "</tbody></table>", function (body) {
      var v = summaryValues(p);
      v.status = p.status;
      v.criado = fmtDateTime(new Date(p.criadoEm));
      v.prazo = "até " + fmtDate(new Date(p.prazoResposta));
      if (p.canceladoEm) v.cancelado = fmtDateTime(new Date(p.canceladoEm));
      fill(body, v);
    });
  }
  function pedidoCancelar(idx) {
    var p = pedidos()[idx];
    if (!p || p.status !== "Em análise") return;
    openModal("Cancelar pedido", "<p>Deseja cancelar o pedido <strong>" + esc(p.protocolo) + "</strong> (" + esc(p.cursoNome) + " · " + esc(p.avalNome) + ")? Esta ação não pode ser desfeita.</p>" +
      '<div class="form-actions"><button type="button" class="btn btn-ghost" data-action="modal-close">Manter pedido</button><button type="button" class="btn btn-danger" data-action="ped-confirmar-cancelar" data-idx="' + idx + '">Cancelar pedido</button></div>');
  }

  /* ---------- modais ---------- */
  var lastFocus = null;
  function openModal(title, html, onMount) {
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    if (onMount) onMount(modalBody);
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    var btn = modalBody.querySelector("button, a[href]") || document.getElementById("modal-close");
    (btn || modalEl).focus();
  }
  function closeModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    modalBody.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function showNoticeModal(c) {
    var a = c.avisos[0];
    openModal("Novos avisos do curso",
      '<div class="notice-item"><div class="ni-icon">' + I.megaphone + '</div><div class="grow"><strong>' + esc(a.titulo) + '</strong><div class="small muted">' + esc(a.data) + '</div><div class="small" style="margin-top:4px">' + esc(a.texto.slice(0, 33)) + "...</div></div></div>" +
      '<div style="text-align:center;margin-top:16px"><a class="btn btn-dark" href="#/course/' + c.id + '/avisos" data-action="modal-close">Exibir todos os avisos</a></div>');
  }
  function showNota(cId, aId) {
    var c = course(cId), a = aval(c, aId);
    openModal(a.nome,
      '<table class="summary"><tbody>' +
      "<tr><th scope=\"row\">Disciplina</th><td>" + esc(c.titulo) + "</td></tr>" +
      "<tr><th scope=\"row\">Nota</th><td>" + pillNota(a.nota) + "</td></tr>" +
      "<tr><th scope=\"row\">Peso</th><td>" + a.peso + "%</td></tr>" +
      "<tr><th scope=\"row\">Contribuição na média</th><td>" + (Math.round(a.nota * 10) * a.peso / 1000).toFixed(3).replace(".", ",") + "</td></tr>" +
      "<tr><th scope=\"row\">Publicada em</th><td>" + esc(a.publicada) + "</td></tr>" +
      "<tr><th scope=\"row\">Comentário do professor</th><td>" + esc(a.comentario) + "</td></tr></tbody></table>" +
      '<div class="form-actions" style="margin-top:14px"><a class="btn btn-purple btn-sm" href="#/course/' + c.id + '/recorrecao" data-action="recorrer-aval" data-course="' + c.id + '" data-aval="' + a.id + '">Solicitar recorreção desta avaliação</a></div>');
  }
  function showFile(cId, idx) {
    var c = course(cId), it = c.conteudo[idx];
    if (/^Formulario Revisao Prova/.test(it.nome)) {
      openModal(it.nome, "<p>O pedido de revisão de prova agora é feito on-line, sem formulário em PDF. Pelo <strong>Pedido de Recorreção de Provas</strong> você escolhe a avaliação, envia a justificativa e recebe um número de protocolo.</p>" +
        '<div class="form-actions"><a class="btn btn-purple" href="#/course/' + c.id + '/recorrecao" data-action="modal-close">Solicitar recorreção</a></div>');
      return;
    }
    var tipos = { pdf: "Documento PDF", pptx: "Apresentação PowerPoint", xlsx: "Planilha Excel", pasta: "Pasta" };
    openModal(it.nome, '<table class="summary"><tbody><tr><th scope="row">Tipo</th><td>' + esc(tipos[it.tipo] || it.tipo) + "</td></tr>" +
      (it.itens ? '<tr><th scope="row">Itens</th><td>' + it.itens.length + "</td></tr>" : "") +
      '<tr><th scope="row">Disciplina</th><td>' + esc(c.titulo) + '</td></tr><tr><th scope="row">Disponível desde</th><td>' + esc(c.avaliacoes[0].publicada.slice(0, 8)) + "</td></tr></tbody></table>" +
      '<div class="form-actions" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-action="seen-from-modal" data-key="' + c.id + ":" + idx + '">Marcar como visto</button></div>');
  }

  /* ---------- navegação com carregamento ---------- */
  function goCourse(id, tab) {
    loadingEl.hidden = false;
    setTimeout(function () {
      location.hash = "#/course/" + id + "/" + (tab || "conteudo");
      setTimeout(function () { loadingEl.hidden = true; }, 30);
    }, 600);
  }
  function closeDropdowns() {
    Array.prototype.forEach.call(document.querySelectorAll(".dd-menu"), function (m) { m.hidden = true; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-action='toggle-dd']"), function (b) { b.setAttribute("aria-expanded", "false"); });
  }

  /* ---------- eventos ---------- */
  var actions = {
    "open-course": function (el, e) { e.preventDefault(); goCourse(el.getAttribute("data-id")); },
    "fav": function (el, e) {
      e.stopPropagation();
      var id = el.getAttribute("data-id"), favs = load(KEY_FAV, []);
      var i = favs.indexOf(id);
      if (i >= 0) favs.splice(i, 1); else favs.push(id);
      save(KEY_FAV, favs); render();
      var b = view.querySelector('[data-action="fav"][data-id="' + id + '"]'); if (b) b.focus();
    },
    "toggle-course-search": function () { showCourseSearch = !showCourseSearch; courseFilter = ""; render(); var s = document.getElementById("course-search"); if (s) s.focus(); },
    "course-filter": function () {
      var favs = load(KEY_FAV, []);
      openModal("Filtrar cursos", '<ul class="list">' +
        '<li><button type="button" class="list-item list-link" data-action="filter-set" data-v="all">Todos os períodos (All terms)</button></li>' +
        '<li><button type="button" class="list-item list-link" data-action="filter-set" data-v="fav">Somente favoritos (' + favs.length + ")</button></li></ul>");
    },
    "filter-set": function (el) {
      closeModal();
      var favs = load(KEY_FAV, []), onlyFav = el.getAttribute("data-v") === "fav";
      Array.prototype.forEach.call(view.querySelectorAll(".course-card"), function (card) {
        card.hidden = onlyFav && favs.indexOf(card.getAttribute("data-id")) < 0;
      });
    },
    "toggle-dd": function (el, e) {
      e.stopPropagation();
      var menu = document.getElementById(el.getAttribute("aria-controls"));
      var open = menu.hidden;
      closeDropdowns();
      menu.hidden = !open; el.setAttribute("aria-expanded", String(open));
      if (open) { var cur = menu.querySelector('[aria-current="true"]') || menu.querySelector("a"); if (cur) cur.focus(); }
    },
    "switch-course": function (el, e) {
      e.preventDefault(); closeDropdowns();
      var r = parseRoute();
      goCourse(el.getAttribute("data-id"), r.tab);
    },
    "scroll-tabs": function (el) {
      var t = view.querySelector(".tabs");
      t.scrollBy({ left: 160 * Number(el.getAttribute("data-dir")), behavior: "smooth" });
    },
    "acc": function (el) { var id = el.getAttribute("data-id"); openAcc[id] = !openAcc[id]; render(); var b = view.querySelector('[data-action="acc"][data-id="' + id + '"]'); if (b) b.focus(); },
    "folder": function (el) { var k = el.getAttribute("data-key"); openFolders[k] = !openFolders[k]; render(); var b = view.querySelector('[data-action="folder"][data-key="' + k + '"]'); if (b) b.focus(); },
    "seen": function (el) { toggleSeen(el.getAttribute("data-key")); var b = view.querySelector('[data-action="seen"][data-key="' + el.getAttribute("data-key") + '"]'); if (b) b.focus(); },
    "seen-from-modal": function (el) { var seen = load(KEY_SEEN, {}); seen[el.getAttribute("data-key")] = true; save(KEY_SEEN, seen); closeModal(); render(); },
    "file": function (el) { showFile(el.getAttribute("data-course"), Number(el.getAttribute("data-idx"))); },
    "download-all": function () {
      var r = parseRoute(), c = course(r.id);
      openModal("Baixar conteúdo", "<p>Selecione um arquivo do curso <strong>" + esc(c.titulo) + "</strong>:</p><ul class=\"list\">" + c.conteudo.map(function (it, i) {
        return '<li><button type="button" class="list-item list-link" data-action="file" data-course="' + c.id + '" data-idx="' + i + '">' + esc(it.nome) + "</button></li>";
      }).join("") + "</ul>");
    },
    "toggle-content-search": function () { contentFilter.on = !contentFilter.on; render(); var s = document.getElementById("content-search"); if (s) s.focus(); },
    "exibir-nota": function (el) { showNota(el.getAttribute("data-course"), el.getAttribute("data-aval")); },
    "recorrer-aval": function (el, e) {
      e.preventDefault();
      var cId = el.getAttribute("data-course");
      form = newForm("course:" + cId, cId, el.getAttribute("data-aval"));
      closeModal();
      location.hash = "#/course/" + cId + "/recorrecao";
    },
    "solicitar": function () { /* navegação pelo href; foco no formulário após render */ setTimeout(function () { var c = document.getElementById("rec-form-card"); if (c) { c.scrollIntoView({ block: "start" }); window.scrollBy(0, -110); } }, 0); },
    "rec-back": function (el) { goStep(Number(el.getAttribute("data-to"))); },
    "rec-send": function () { enviar(); },
    "rec-new": function () { var r = parseRoute(); form = newForm(form.ctx, r.name === "course" ? r.id : ""); rerenderForm("select"); },
    "goto-pedidos": function (el, e) { e.preventDefault(); var h = document.getElementById("meus-pedidos"); if (h) h.scrollIntoView({ block: "start" }); },
    "ped-detalhes": function (el) { pedidoDetalhes(Number(el.getAttribute("data-idx"))); },
    "ped-cancelar": function (el) { pedidoCancelar(Number(el.getAttribute("data-idx"))); },
    "ped-confirmar-cancelar": function (el) {
      var list = pedidos(), p = list[Number(el.getAttribute("data-idx"))];
      if (p && p.status === "Em análise") { p.status = "Cancelado"; p.canceladoEm = new Date().toISOString(); salvarPedidos(list); }
      closeModal(); render();
      var h = document.getElementById("meus-pedidos"); if (h) h.scrollIntoView({ block: "start" });
    },
    "modal-close": function () { closeModal(); },
    "sair": function () { form = null; closeModal(); },
    "pref": function (el) { var pref = load(KEY_PREF, { push: true, email: true, resumo: false }); pref[el.getAttribute("data-key")] = el.checked; save(KEY_PREF, pref); }
  };
  function toggleSeen(k) { var seen = load(KEY_SEEN, {}); if (seen[k]) delete seen[k]; else seen[k] = true; save(KEY_SEEN, seen); render(); }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!e.target.closest(".cursos-dd")) closeDropdowns();
    if (!el) return;
    var fn = actions[el.getAttribute("data-action")];
    if (fn) fn(el, e);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); closeDropdowns(); }
    if (e.key === "Tab" && !modalEl.hidden) {
      var f = modalEl.querySelectorAll("a[href], button:not([disabled]), input, select, textarea");
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("course-card")) { e.preventDefault(); goCourse(e.target.getAttribute("data-id")); }
  });
  modalEl.addEventListener("click", function (e) { if (e.target === modalEl) closeModal(); });
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("help-fab").addEventListener("click", function () { openModal("Ajuda", helpHtml()); });

  view.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "course-search") {
      var q = t.value.toLowerCase().trim();
      Array.prototype.forEach.call(view.querySelectorAll(".course-card"), function (c) { c.hidden = q && c.getAttribute("data-search").indexOf(q) < 0; });
      return;
    }
    if (t.id === "content-search") {
      var q2 = t.value.toLowerCase().trim();
      Array.prototype.forEach.call(view.querySelectorAll("#content-list > li"), function (li) { li.hidden = q2 && li.getAttribute("data-search").indexOf(q2) < 0; });
      return;
    }
    var k = t.getAttribute("data-field");
    if (!k || !form) return;
    if (k === "questoes" || k === "just") { form[k] = t.value; if (k === "just") updateCounter(); }
  });
  view.addEventListener("change", function (e) {
    var t = e.target, k = t.getAttribute("data-field");
    if (!k || !form) return;
    if (k === "ciente") { form.ciente = t.checked; return; }
    if (k === "curso") { form.curso = t.value; form.aval = ""; delete form.errors.curso; delete form.errors.aval; rerenderForm("#f-aval:not([disabled])"); return; }
    if (k === "aval") { form.aval = t.value; delete form.errors.aval; rerenderForm("#f-aval"); return; }
    if (k === "motivo") { form.motivo = t.value; }
  });
  view.addEventListener("submit", function (e) {
    var t = e.target;
    if (t.id !== "rec-form") return;
    e.preventDefault();
    submitStep(Number(t.getAttribute("data-step")));
  });

  window.addEventListener("hashchange", render);
  window.addEventListener("storage", function (e) { if (e.key === KEY_REQ) render(); });
  if (!location.hash) location.replace("#/courses");
  render();
})();
