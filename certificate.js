/* dessin de l'attestation sur un canvas de 1754 x 1240 (A4 paysage) */
window.AA_DESIGN = function (g, d, img) {
  var W = 1754, H = 1240, NAVY = "#08184f", BLUE = "#0057ff", CYAN = "#00b4ff", GOLD = "#ffbf00", cx = 1085;
  function grad(x0, y0, x1, y1, stops) { var l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (c, i) { l.addColorStop(i / (stops.length - 1), c); }); return l; }
  function path(fill, f) { g.beginPath(); f(); g.fillStyle = fill; g.fill(); }
  function stroke(color, w, f) { g.beginPath(); f(); g.strokeStyle = color; g.lineWidth = w; g.stroke(); }
  function dot(x, y, r, c) { path(c, function () { g.arc(x, y, r, 0, 7); }); }
  function text(t, x, y, size, weight, color, spacing, family, max) {
    g.fillStyle = color; g.textAlign = "center"; g.letterSpacing = (spacing || 0) + "px";
    var s = size; do { g.font = weight + " " + s + "px " + (family || "Montserrat") + ", sans-serif"; s -= 2; } while (max && s > 14 && g.measureText(t).width > max);
    g.fillText(t, x, y); g.letterSpacing = "0px";
  }
  g.lineCap = "round"; g.lineJoin = "round";
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  var glow = g.createRadialGradient(cx, 520, 50, cx, 520, 900); glow.addColorStop(0, "#ffffff"); glow.addColorStop(1, "#e6f3ff");
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  /* ondes comme sur le logo */
  g.globalAlpha = .13; for (var r = 80; r <= 440; r += 45) { stroke(BLUE, 3, function () { g.arc(1754, 0, r, 0, 7); }); } g.globalAlpha = 1;

  if (img.logo) {
  var k = img.logo.width / 1254, wm = document.createElement("canvas"); wm.width = 430; wm.height = 385;
  var wg = wm.getContext("2d"); wg.drawImage(img.logo, 405 * k, 568 * k, 425 * k, 377 * k, 5, 8, 425, 377);
  var px = wg.getImageData(0, 0, 430, 385), p = px.data;
  for (var j = 0; j < p.length; j += 4) { var light = .3 * p[j] + .59 * p[j + 1] + .11 * p[j + 2]; p[j + 3] = light < 110 ? p[j + 3] : 0; p[j] = 0; p[j + 1] = 87; p[j + 2] = 255; }
  wg.putImageData(px, 0, 0);
  g.globalAlpha = .06; g.drawImage(wm, cx - 330, 330, 660, 591); g.globalAlpha = 1;
  }

  /* coins dynamiques */
  path(grad(1250, 0, 1754, 260, [CYAN, BLUE]), function () { g.moveTo(1330, 0); g.bezierCurveTo(1520, 30, 1680, 90, 1754, 250); g.lineTo(1754, 0); });
  stroke(GOLD, 9, function () { g.moveTo(1285, 0); g.bezierCurveTo(1520, 36, 1670, 125, 1754, 305); });
  path(grad(900, 1240, 1754, 1050, [CYAN, BLUE, NAVY]), function () { g.moveTo(520, 1240); g.bezierCurveTo(1000, 1150, 1450, 1240, 1754, 1010); g.lineTo(1754, 1240); });
  stroke(GOLD, 7, function () { g.moveTo(520, 1232); g.bezierCurveTo(1000, 1130, 1450, 1215, 1754, 975); });

  /* bande gauche */
  function band(dx) { g.moveTo(0, 0); g.lineTo(430 + dx, 0); g.bezierCurveTo(330 + dx, 300, 540 + dx, 640, 420 + dx, 930); g.bezierCurveTo(360 + dx, 1080, 400 + dx, 1170, 520 + dx, 1240); g.lineTo(0, 1240); }
  path(GOLD, function () { band(34); }); path("#fff", function () { band(20); });
  path(grad(0, 0, 420, 1240, [NAVY, "#0038c9", BLUE, CYAN]), function () { band(0); });
  g.save(); g.beginPath(); band(0); g.clip();
  g.globalAlpha = .35;
  [[0, 130, 90, 130, 150, 190, 250, 190], [0, 320, 50, 320, 100, 270, 180, 270], [0, 1010, 110, 1010, 170, 950, 300, 950], [0, 1120, 60, 1120, 120, 1180, 240, 1180], [360, 0, 360, 60, 300, 120, 300, 150]].forEach(function (p) {
    stroke("#8fe3ff", 4, function () { g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.lineTo(p[6], p[7]); }); dot(p[6], p[7], 10, "#fff");
  });
  g.globalAlpha = 1; g.restore();

  /* puce et réseau numérique */
  var ox = 205, oy = 735;
  function hexa(x, y, r) { for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; g[i ? "lineTo" : "moveTo"](x + r * Math.cos(a), y + r * Math.sin(a)); } g.closePath(); }
  var halo = g.createRadialGradient(ox, oy, 20, ox, oy, 300); halo.addColorStop(0, "rgba(90,220,255,.55)"); halo.addColorStop(1, "rgba(90,220,255,0)");
  dot(ox, oy, 300, halo);
  var nodes = [[ox - 112, oy - 205], [ox + 118, oy - 190], [ox + 150, oy + 40], [ox + 100, oy + 222], [ox - 105, oy + 215], [ox - 148, oy - 5]];
  g.globalAlpha = .75;
  nodes.forEach(function (n, i) {
    var m = nodes[(i + 1) % 6];
        stroke("#c9f1ff", 4, function () { g.moveTo(ox, oy); g.lineTo(ox + (n[0] - ox) * .42, n[1]); g.lineTo(n[0], n[1]); });
  });
  g.globalAlpha = 1;
  nodes.forEach(function (n, i) {
    path("#fff", function () { hexa(n[0], n[1], 46); }); stroke(i % 2 ? GOLD : CYAN, 5, function () { hexa(n[0], n[1], 56); });
    g.save(); g.translate(n[0], n[1]);
    if (i === 0) { stroke(BLUE, 7, function () { g.moveTo(-10, -15); g.lineTo(-24, 0); g.lineTo(-10, 15); g.moveTo(10, -15); g.lineTo(24, 0); g.lineTo(10, 15); }); }
    if (i === 1) { stroke(BLUE, 6, function () { g.roundRect(-24, -18, 48, 32, 4); g.moveTo(0, 14); g.lineTo(0, 23); g.moveTo(-13, 23); g.lineTo(13, 23); }); }
    if (i === 2) { stroke(BLUE, 6, function () { g.moveTo(-17, 16); g.bezierCurveTo(-34, 14, -30, -10, -13, -7); g.bezierCurveTo(-10, -27, 18, -25, 17, -6); g.bezierCurveTo(33, -7, 33, 17, 16, 16); g.closePath(); }); }
    if (i === 3) { stroke(BLUE, 6, function () { [9, 21, 33].forEach(function (r) { g.moveTo(-r * .72, 16 - r * .72); g.arc(0, 16, r, -Math.PI * .75, -Math.PI * .25); }); }); dot(0, 16, 5, BLUE); }
    if (i === 4) { path(BLUE, function () { g.moveTo(-13, -23); g.lineTo(19, 8); g.lineTo(4, 9); g.lineTo(13, 24); g.lineTo(3, 28); g.lineTo(-5, 12); g.lineTo(-15, 22); }); }
    if (i === 5) { [[-18, 8, 12], [-4, -6, 26], [10, -20, 40]].forEach(function (r) { path(BLUE, function () { g.roundRect(r[0], r[1], 9, r[2], 3); }); }); }
    g.restore();
  });
  for (var k = -2; k <= 2; k++) {
    stroke("#e8f8ff", 6, function () { var p = k * 30; g.moveTo(ox + p, oy - 100); g.lineTo(ox + p, oy - 76); g.moveTo(ox + p, oy + 76); g.lineTo(ox + p, oy + 100); g.moveTo(ox - 100, oy + p); g.lineTo(ox - 76, oy + p); g.moveTo(ox + 76, oy + p); g.lineTo(ox + 100, oy + p); });
  }
  g.save(); g.shadowColor = "rgba(0,200,255,.9)"; g.shadowBlur = 50;
  path(grad(ox - 76, oy - 76, ox + 76, oy + 76, [BLUE, NAVY]), function () { g.roundRect(ox - 76, oy - 76, 152, 152, 24); }); g.restore();
  stroke("#8fe3ff", 4, function () { g.roundRect(ox - 54, oy - 54, 108, 108, 14); });
  text("IA", ox, oy + 22, 60, 800, "#fff");

  /* logo sur le côté */
  g.save(); g.shadowColor = "rgba(0,5,40,.45)"; g.shadowBlur = 36; g.shadowOffsetY = 12; dot(205, 225, 158, "#fff"); g.restore();
  stroke(GOLD, 6, function () { g.arc(205, 225, 172, 0, 7); });
  if (img.logo) { g.save(); g.beginPath(); g.arc(205, 225, 158, 0, 7); g.clip(); g.drawImage(img.logo, 47, 67, 316, 316); g.restore(); }

  /* contenu */
  text(d.org, cx + 5, 165, 30, 700, BLUE, 10, "Montserrat", 1100);
  stroke(GOLD, 5, function () { g.moveTo(cx - 45, 192); g.lineTo(cx + 45, 192); });
  text(d.title, cx + 6, 320, 104, 800, NAVY, 10, "Montserrat", 1150);
  var sw = 450; path(grad(cx - sw / 2, 0, cx + sw / 2, 0, [BLUE, CYAN]), function () { g.roundRect(cx - sw / 2, 348, sw, 62, 31); });
  text(d.subtitle, cx + 3, 389, 30, 700, "#fff", 8, "Montserrat", sw - 40);
  text(d.to, cx, 485, 28, 500, "#4a5a82");
  text(d.holder, cx, 610, 112, 400, BLUE, 0, "'Great Vibes'", 1000);
  stroke(GOLD, 4, function () { g.moveTo(cx - 330, 648); g.lineTo(cx - 24, 648); g.moveTo(cx + 24, 648); g.lineTo(cx + 330, 648); });
  path(GOLD, function () { g.moveTo(cx, 634); g.lineTo(cx + 14, 648); g.lineTo(cx, 662); g.lineTo(cx - 14, 648); });
  text(d.for, cx, 718, 28, 500, "#4a5a82", 0, "Montserrat", 1100);
  var words = d.course.split(" "), lines = [""]; g.font = "800 46px Montserrat, sans-serif";
  words.forEach(function (w) { var t = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(t).width > 1000 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; });
  lines.slice(0, 3).forEach(function (l, i) { text(l, cx, 792 + i * 54 - (lines.length > 2 ? 18 : 0), lines.length > 2 ? 40 : 46, 800, NAVY, 0, "Montserrat", 1100); });

  /* date et numéro */
  text(d.dateLabel, 770, 932, 21, 600, "#6b7a9e", 3); text(d.date, 770, 973, 32, 700, NAVY);
  stroke(GOLD, 3, function () { g.moveTo(735, 1000); g.lineTo(805, 1000); });
  text(d.numberLabel, 770, 1042, 21, 600, "#6b7a9e", 3); text(d.number, 770, 1081, 26, 700, BLUE, 0, "Montserrat", 380);
  /* signature et cachet */
  text(d.signerTitle, 1400, 888, 25, 700, NAVY, 0, "Montserrat", 380);
  if (img.stamp) { var z = 190 / Math.max(img.stamp.width, img.stamp.height); g.drawImage(img.stamp, 1400 - img.stamp.width * z / 2, 997 - img.stamp.height * z / 2, img.stamp.width * z, img.stamp.height * z); }
  text(d.signerName, 1400, 1106, 25, 600, NAVY, 0, "Montserrat", 380);
  if (img.qr) {
    path("#fff", function () { g.roundRect(125, 1028, 160, 160, 14); });
    g.imageSmoothingEnabled = false; g.drawImage(img.qr, 130, 1033, 150, 150); g.imageSmoothingEnabled = true;
    text("Scanner pour vérifier", 205, 1217, 18, 600, "#fff");
  }
  text(d.verify, 1100, 1220, 17, 500, "#fff", 0, "Montserrat", 900);
};

/* ===== Academy : modèle d'attestation (textes, image personnalisée, placement) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var JSPDF = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
  var BUCKET = "cert-assets", W = 297, H = 210;
  var NAMES = { name: "Nom de l'élève", course: "Titre de la formation", date: "Date", number: "Numéro", verify: "Lien de vérification", qr: "QR code de vérification" };
  var TEXTS = { org: "Organisme (en haut)", title: "Titre (grand)", subtitle: "Sous-titre (bandeau)", to: "Phrase avant le nom", for: "Phrase avant la formation", signer_title: "Fonction du signataire", signer_name: "Nom du signataire" };
  var FIELDS = {
    name: { x: 148.5, y: 100, size: 30, color: "#1f5bff", show: true },
    course: { x: 148.5, y: 128, size: 19, color: "#0a1330", show: true },
    date: { x: 60, y: 176, size: 10, color: "#0a1330", show: true },
    number: { x: 60, y: 184, size: 10, color: "#0a1330", show: true },
    verify: { x: 148.5, y: 199, size: 8, color: "#64748b", show: true },
    qr: { x: 28, y: 178, size: 24, color: "#000000", show: true }
  };

  function en() { return document.documentElement.lang === "en"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dfmt(iso) { var d = new Date(new Date(iso).getTime() + 3600000); return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear(); }
  function pc(n) { return en() ? String(n) : String(n).replace(".", ","); }

  function script(src, ready) {
    return new Promise(function (res, rej) {
      if (ready()) return res(ready());
      var s = document.createElement("script"); s.src = src;
      s.onload = function () { ready() ? res(ready()) : rej(new Error(src)); };
      s.onerror = function () { s.remove(); rej(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  function jsPdf() { return script(JSPDF, function () { return window.jspdf && window.jspdf.jsPDF; }); }
  var QR = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
  async function qrImage(link) {
    var make = await script(QR, function () { return window.qrcode; }), q = make(0, "M"); q.addData(link); q.make();
    var n = q.getModuleCount(), c = document.createElement("canvas"), px = 10; c.width = c.height = (n + 4) * px;
    var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#08184f";
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) g.fillRect((j + 2) * px, (i + 2) * px, px, px);
    return c;
  }
  function linkFor(number) { return location.origin + location.pathname + "#verification-" + number; }
  async function pdfJs() { var l = await script(PDFJS + "pdf.min.js", function () { return window.pdfjsLib; }); l.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; return l; }
  function loadImg(src) {
    return new Promise(function (res) {
      var img = new Image(), done = setTimeout(function () { res(null); }, 6000);
      img.onload = function () { clearTimeout(done); res(img); };
      img.onerror = function () { clearTimeout(done); res(null); };
      img.src = src;
    });
  }
  var FONTS = "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@500;600;700;800&display=swap", sheet;
  async function loadFonts(sampleText) {
    if (!sheet) sheet = new Promise(function (res) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS;
      l.onload = res; l.onerror = function () { l.remove(); sheet = null; res(); };
      document.head.appendChild(l);
    });
    await sheet;
    var text = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÉÈÀÇéèàêëïîôûùç" + (sampleText || "");
    var wanted = ["500", "600", "700", "800"].map(function (w) { return w + " 40px Montserrat"; }).concat("40px 'Great Vibes'");
    await Promise.all(wanted.map(function (f) { return document.fonts.load(f, text).catch(function () {}); }));
  }
  function readUrl(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); }); }

  /* ----- modèle enregistré ----- */
  async function loadModel() {
    var r = await sb.from("certificate_model").select("data").eq("id", 1).maybeSingle();
    if (r.error) throw r.error;
    var d = (r.data && r.data.data) || {}, m = { mode: d.mode === "custom" && d.image ? "custom" : "default", image: d.image || "", texts: Object.assign({}, d.texts), fields: {} };
    Object.keys(FIELDS).forEach(function (k) { m.fields[k] = Object.assign({}, FIELDS[k], d.fields && d.fields[k]); });
    return m;
  }
  async function loadTemplate(path) { var f = await sb.storage.from(BUCKET).download(path); if (f.error) throw f.error; return readUrl(f.data); }
  async function assets(model, template) {
    var se = await sb.rpc("certificate_signer");
    var a = { settings: (se && se.data) || {} };
    if (model.mode === "custom") a.template = template || await loadTemplate(model.image);
    else { await loadFonts(); a.logo = await loadImg("logo-attestation.png") || await loadImg("logo.png"); a.stamp = await loadImg("cachet.png"); }
    return a;
  }

  /* ----- dessin ----- */
  function draw(JsPDF, model, a, data, qr) {
    var doc = new JsPDF({ unit: "mm", format: "a4", orientation: "landscape" }), cx = W / 2, T = model.texts, s = a.settings, E = en();
    var link = location.origin + location.pathname + "#verification-" + data.number;
    function tx(k, fr, eng) { return !E && T[k] ? T[k] : (E ? eng : fr); }
    if (model.mode === "custom") {
      doc.addImage(a.template, "JPEG", 0, 0, W, H);
      var values = { name: data.holder, course: data.course, date: (E ? "Issued on " : "Délivrée le ") + dfmt(data.issued), number: (E ? "No. " : "N° ") + data.number, verify: link };
      Object.keys(FIELDS).forEach(function (k) {
        var f = model.fields[k]; if (!f.show && k !== "number") return;
        if (k === "qr") { if (qr) doc.addImage(qr.toDataURL("image/png"), "PNG", f.x - f.size / 2, f.y - f.size / 2, f.size, f.size); return; }
        var size = f.size;
        doc.setFont("helvetica", k === "name" || k === "course" ? "bold" : "normal"); doc.setTextColor(f.color); doc.setFontSize(size);
        if (k === "name") while (size > 12 && doc.getTextWidth(values.name) > 240) doc.setFontSize(--size);
        doc.text(k === "course" ? doc.splitTextToSize(values[k], 220) : values[k], f.x, f.y, { align: "center" });
      });
      return doc;
    }
    var canvas = document.createElement("canvas"); canvas.width = 3508; canvas.height = 2480;
    var g = canvas.getContext("2d"); g.scale(2, 2);
    window.AA_DESIGN(g, {
      org: (T.org || (s.company || "AFRIKA AKILI") + " ACADEMY").toUpperCase(),
      title: tx("title", "ATTESTATION", "CERTIFICATE").toUpperCase(),
      subtitle: tx("subtitle", "DE RÉUSSITE", "OF ACHIEVEMENT").toUpperCase(),
      to: tx("to", "décernée à", "awarded to"),
      holder: data.holder,
      "for": tx("for", "pour avoir suivi avec succès la formation", "for successfully completing the course"),
      course: data.course,
      dateLabel: E ? "ISSUED ON" : "DÉLIVRÉE LE", date: dfmt(data.issued),
      numberLabel: E ? "NUMBER" : "NUMÉRO", number: data.number,
      signerTitle: T.signer_title || s.signer_title || "", signerName: T.signer_name || s.signer_name || "",
      verify: (E ? "Verify: " : "Vérifier l'authenticité : ") + link.replace(/^https?:\/\//, "")
    }, { logo: a.logo, stamp: a.stamp, qr: qr });
    doc.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
    return doc;
  }
  function watermark(doc) { doc.setFont("helvetica", "bold"); doc.setFontSize(30); doc.setTextColor(215, 60, 60); doc.text(en() ? "PREVIEW" : "APERÇU", W - 30, 32, { align: "center", angle: 20 }); }
  function sample(title, percent) { return { holder: en() ? "Student FULL NAME" : "Prénom NOM de l'élève", course: title, percent: percent, issued: new Date().toISOString(), number: "AKILI-" + new Date().getFullYear() + "-APERCU" }; }

  /* attestation d'un élève, ou aperçu (preview = true ou fenêtre ouverte) */
  async function pdf(cert, course, preview) {
    var JsPDF = await jsPdf(), model = await loadModel(), a = await assets(model), data;
    if (preview) data = sample(course.title, course.pass_score);
    else {
      var pr = await sb.from("profiles").select("full_name").eq("id", cert.user_id).maybeSingle();
      data = { holder: (pr && pr.data && pr.data.full_name) || "", course: course.title, percent: cert.percent, issued: cert.issued_at, number: cert.number };
    }
    if (model.mode !== "custom") await loadFonts(data.holder + data.course);
    var doc = draw(JsPDF, model, a, data, await qrImage(linkFor(data.number)));
    if (preview) { watermark(doc); if (preview !== true) { preview.location.href = URL.createObjectURL(doc.output("blob")); return; } }
    doc.save((preview ? "Apercu-attestation" : "Attestation-" + data.number) + ".pdf");
  }

  /* ----- copie affichée sur la page de vérification ----- */
  async function verify(out, row, number) {
    var holder = document.createElement("div"); holder.textContent = en() ? "Loading the certificate..." : "Chargement de l'attestation..."; out.appendChild(holder);
    try {
      var JsPDF = await jsPdf(), lib = await pdfJs(), model = await loadModel(), a = await assets(model);
      var data = { holder: row.holder, course: row.course, percent: row.percent, issued: row.issued_at, number: number };
      if (model.mode !== "custom") await loadFonts(data.holder + data.course);
      var doc = draw(JsPDF, model, a, data, await qrImage(linkFor(number)));
      doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.28 }));
      doc.setFont("helvetica", "bold"); doc.setFontSize(52); doc.setTextColor(200, 30, 30);
      doc.text(en() ? "VERIFICATION COPY" : "COPIE DE VÉRIFICATION", 78, 180, { angle: 33 });
      doc.restoreGraphicsState();
      var pdfDoc = await lib.getDocument({ data: doc.output("arraybuffer"), isEvalSupported: false }).promise, page = await pdfDoc.getPage(1);
      var vp = page.getViewport({ scale: 1400 / page.getViewport({ scale: 1 }).width }), c = document.createElement("canvas");
      c.className = "acc-view"; c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      if (holder.isConnected) holder.replaceWith(c);
    } catch (e) { holder.textContent = ""; }
  }

  /* ----- éditeur (administrateur) ----- */
  var st = document.createElement("style");
  st.textContent = ".acc-view{width:100%;display:block;border:1px solid var(--line);border-radius:8px;background:#fff;margin-top:10px}.acc-four{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.acc-four .ac-in{min-width:0}@media (max-width:560px){.acc-four{grid-template-columns:1fr 1fr}}";
  document.head.appendChild(st);

  async function editor() {
    var old = document.getElementById("acc-ov"); if (old) old.remove();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "acc-ov";
    ov.innerHTML = '<div class="ac-md" style="max-width:860px"><h3>Modèle d\'attestation</h3><p class="ac-msg" id="acc-msg" role="alert"></p><div id="acc-body">Chargement...</div><div class="ac-act"><button class="ac-btn" type="button" id="acc-save" hidden>Enregistrer</button><button class="ac-btn ghost" type="button" id="acc-test" hidden>Télécharger un essai</button><button class="ac-btn ghost" type="button" id="acc-close">Fermer</button></div></div>';
    document.body.appendChild(ov);
    var q = function (s) { return ov.querySelector(s); };
    function say(text, ok) { var m = q("#acc-msg"); m.className = "ac-msg" + (ok ? " ok" : ""); m.textContent = text; }
    function fail(e) { say("Une erreur est survenue" + (e && e.message ? " (" + e.message + ")" : "")); }
    q("#acc-close").addEventListener("click", function () { ov.remove(); });

    var model, qr, saved, template = null, pending = null, a, JsPDF, lib, selected = "name", timer, seq = 0, task = null;
    try {
      JsPDF = await jsPdf(); lib = await pdfJs(); model = await loadModel(); saved = model.image; qr = await qrImage(linkFor("AKILI-APERCU"));
      if (model.image) template = await loadTemplate(model.image);
      a = await assets(model, template);
    } catch (e) { q("#acc-body").textContent = ""; fail(e); return; }

    var keys = Object.keys(FIELDS);
    q("#acc-body").innerHTML =
      '<label>Modèle utilisé<select class="ac-sl" id="acc-mode"><option value="default">Modèle AFRIKA AKILI (textes modifiables)</option><option value="custom">Mon modèle (image importée)</option></select></label>' +
      '<canvas class="acc-view" id="acc-canvas"></canvas>' +
      '<div id="acc-texts">' + Object.keys(TEXTS).map(function (k) { return "<label>" + TEXTS[k] + '<input class="ac-in" data-text="' + k + '" maxlength="120" placeholder="Laisser vide = texte actuel" value="' + esc(model.texts[k] || "") + '"></label>'; }).join("") + "</div>" +
      '<div id="acc-custom"><label>Importer mon modèle (PNG ou JPG, A4 paysage)<input class="ac-in" type="file" id="acc-file" accept="image/png,image/jpeg"></label>' +
      '<label>Élément à placer (puis touche l\'aperçu à l\'endroit voulu)<select class="ac-sl" id="acc-field">' + keys.map(function (k) { return '<option value="' + k + '">' + NAMES[k] + "</option>"; }).join("") + "</select></label>" +
      '<div class="acc-four"><label>Horizontal<input class="ac-in" type="number" step="0.5" data-p="x"></label><label>Vertical<input class="ac-in" type="number" step="0.5" data-p="y"></label><label>Taille<input class="ac-in" type="number" min="6" max="60" data-p="size"></label><label>Couleur<input class="ac-in" type="color" data-p="color" style="height:42px"></label></div>' +
      '<label><input type="checkbox" data-p="show"> Afficher cet élément</label></div>';
    q("#acc-mode").value = model.mode; q("#acc-save").hidden = false; q("#acc-test").hidden = false;
    var canvas = q("#acc-canvas");

    function panel() {
      var custom = q("#acc-mode").value === "custom";
      q("#acc-texts").hidden = custom; q("#acc-custom").hidden = !custom;
      var f = model.fields[selected];
      ov.querySelectorAll("[data-p]").forEach(function (i) { var p = i.getAttribute("data-p"); if (p === "show") { i.checked = f.show || selected === "number"; i.disabled = selected === "number"; } else i.value = f[p]; });
    }
    function current() { return draw(JsPDF, model, a, sample("Rédiger un rapport d'atelier", 80), qr); }
    async function render() {
      var mine = ++seq;
      if (model.mode === "custom" && !a.template) { canvas.hidden = true; return; }
      canvas.hidden = false;
      try {
        var d = await lib.getDocument({ data: current().output("arraybuffer"), isEvalSupported: false, standardFontDataUrl: PDFJS.replace("build/", "standard_fonts/") }).promise;
        var p = await d.getPage(1); if (mine !== seq) return;
        if (task) task.cancel();
        var vp = p.getViewport({ scale: 1600 / p.getViewport({ scale: 1 }).width });
        canvas.width = vp.width; canvas.height = vp.height;
        task = p.render({ canvasContext: canvas.getContext("2d"), viewport: vp });
        await task.promise;
      } catch (e) { if (!e || e.name !== "RenderingCancelledException") fail(e); }
    }
    function later() { clearTimeout(timer); timer = setTimeout(render, 250); }

    async function setMode() {
      model.mode = q("#acc-mode").value; say(""); panel();
      try { a = await assets(model, template || (model.mode === "custom" && model.image ? await loadTemplate(model.image) : null) || "none"); if (a.template === "none") a.template = null; } catch (e) { fail(e); }
      render();
    }
    function importFile(file) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        if (Math.abs(img.width / img.height - W / H) > 0.04) return say("Ton image doit être au format A4 paysage (par exemple 3508 x 2480 pixels).");
        var c = document.createElement("canvas"); c.width = 2480; c.height = 1754;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(async function (blob) { pending = blob; template = await readUrl(blob); a.template = template; say("Modèle importé. Place les éléments, puis enregistre.", true); render(); }, "image/jpeg", 0.92);
      };
      img.onerror = function () { say("Image illisible."); };
      img.src = url;
    }

    ov.addEventListener("change", function (e) {
      if (e.target.id === "acc-mode") setMode();
      else if (e.target.id === "acc-field") { selected = e.target.value; panel(); }
      else if (e.target.id === "acc-file" && e.target.files[0]) importFile(e.target.files[0]);
    });
    ov.addEventListener("input", function (e) {
      var text = e.target.getAttribute("data-text"), p = e.target.getAttribute("data-p");
      if (text) model.texts[text] = e.target.value.trim();
      else if (p) model.fields[selected][p] = p === "show" ? e.target.checked : p === "color" ? e.target.value : Number(e.target.value) || model.fields[selected][p];
      else return;
      later();
    });
    canvas.addEventListener("click", function (e) {
      if (model.mode !== "custom") return;
      var r = canvas.getBoundingClientRect(), f = model.fields[selected];
      f.x = Math.round((e.clientX - r.left) / r.width * W * 2) / 2; f.y = Math.round((e.clientY - r.top) / r.height * H * 2) / 2;
      panel(); render();
    });
    q("#acc-test").addEventListener("click", function () {
      if (model.mode === "custom" && !a.template) return say("Importe d'abord ton modèle.");
      var doc = current(); watermark(doc); doc.save("Apercu-attestation.pdf");
    });
    q("#acc-save").addEventListener("click", async function (e) {
      if (model.mode === "custom" && !template) return say("Importe d'abord ton modèle.");
      var btn = e.target, previous = saved; btn.disabled = true; say("Enregistrement...", true);
      try {
        if (pending) {
          var path = "template-" + Date.now() + ".jpg";
          var up = await sb.storage.from(BUCKET).upload(path, pending, { contentType: "image/jpeg" }); if (up.error) throw up.error;
          model.image = path;
        }
        var r = await sb.from("certificate_model").upsert({ id: 1, data: model }); if (r.error) throw r.error;
        pending = null; saved = model.image;
        if (previous && previous !== saved) await sb.storage.from(BUCKET).remove([previous]);
        say("Enregistré. Les attestations utilisent maintenant ce modèle.", true);
      } catch (err) { fail(err); }
      btn.disabled = false;
    });
    panel(); render();
  }

  window.AA_CERT = { pdf: pdf, editor: editor, verify: verify };
  if (/^#(academy$|verification)/.test(location.hash)) dispatchEvent(new Event("hashchange"));
})();
