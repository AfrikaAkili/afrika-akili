/* ===== Academy : modèle d'attestation (textes, image personnalisée, placement) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var JSPDF = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
  var BUCKET = "cert-assets", W = 297, H = 210;
  var NAMES = { name: "Nom de l'élève", course: "Titre de la formation", score: "Résultat", date: "Date", number: "Numéro", verify: "Lien de vérification" };
  var TEXTS = { org: "Organisme (en haut)", title: "Titre", to: "Phrase avant le nom", for: "Phrase avant la formation", score: "Phrase avant le résultat", signer_title: "Fonction du signataire", signer_name: "Nom du signataire" };
  var FIELDS = {
    name: { x: 148.5, y: 100, size: 30, color: "#1f5bff", show: true },
    course: { x: 148.5, y: 128, size: 19, color: "#0a1330", show: true },
    score: { x: 148.5, y: 148, size: 12, color: "#0a1330", show: true },
    date: { x: 60, y: 176, size: 10, color: "#0a1330", show: true },
    number: { x: 60, y: 184, size: 10, color: "#0a1330", show: true },
    verify: { x: 148.5, y: 199, size: 8, color: "#64748b", show: true }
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
  async function pdfJs() { var l = await script(PDFJS + "pdf.min.js", function () { return window.pdfjsLib; }); l.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; return l; }
  function loadImg(src, size) {
    return new Promise(function (res) {
      setTimeout(function () { res(null); }, 2500);
      var img = new Image();
      img.onload = function () { try { var c = document.createElement("canvas"); c.width = c.height = size; c.getContext("2d").drawImage(img, 0, 0, size, size); res(c.toDataURL("image/png")); } catch (e) { res(null); } };
      img.onerror = function () { res(null); };
      img.src = src;
    });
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
    var se = await sb.from("invoice_settings").select("company,signer_title,signer_name").eq("id", 1).maybeSingle();
    var a = { settings: (se && se.data) || {} };
    if (model.mode === "custom") a.template = template || await loadTemplate(model.image);
    else { a.logo = await loadImg("logo.png", 160); a.stamp = await loadImg("cachet.png", 300); }
    return a;
  }

  /* ----- dessin ----- */
  function draw(JsPDF, model, a, data) {
    var doc = new JsPDF({ unit: "mm", format: "a4", orientation: "landscape" }), cx = W / 2, T = model.texts, s = a.settings, E = en();
    var link = location.origin + location.pathname + "#verification-" + data.number;
    function tx(k, fr, eng) { return !E && T[k] ? T[k] : (E ? eng : fr); }
    var score = tx("score", "avec un résultat de", "with a score of") + " " + pc(data.percent) + " %";
    if (model.mode === "custom") {
      doc.addImage(a.template, "JPEG", 0, 0, W, H);
      var values = { name: data.holder, course: data.course, score: score, date: (E ? "Issued on " : "Délivrée le ") + dfmt(data.issued), number: (E ? "No. " : "N° ") + data.number, verify: link };
      Object.keys(FIELDS).forEach(function (k) {
        var f = model.fields[k]; if (!f.show && k !== "number") return;
        var size = f.size;
        doc.setFont("helvetica", k === "name" || k === "course" ? "bold" : "normal"); doc.setTextColor(f.color); doc.setFontSize(size);
        if (k === "name") while (size > 12 && doc.getTextWidth(values.name) > 240) doc.setFontSize(--size);
        doc.text(k === "course" ? doc.splitTextToSize(values[k], 220) : values[k], f.x, f.y, { align: "center" });
      });
      return doc;
    }
    doc.setDrawColor(10, 19, 48); doc.setLineWidth(1.6); doc.rect(8, 8, W - 16, H - 16);
    doc.setDrawColor(25, 211, 243); doc.setLineWidth(0.5); doc.rect(11.5, 11.5, W - 23, H - 23);
    if (a.logo) doc.addImage(a.logo, "PNG", cx - 14, 17, 28, 28);
    function line(text, y, size, bold, color) { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(color); doc.text(text, cx, y, { align: "center" }); }
    line((T.org || (s.company || "AFRIKA AKILI") + " ACADEMY").toUpperCase(), 52, 11, true, "#0a1330");
    line(tx("title", "ATTESTATION DE RÉUSSITE", "CERTIFICATE OF ACHIEVEMENT"), 70, 27, true, "#0a1330");
    line(tx("to", "décernée à", "awarded to"), 83, 12, false, "#5a6478");
    line(data.holder, 100, 30, true, "#1f5bff");
    doc.setDrawColor(212, 166, 58); doc.setLineWidth(0.8); doc.line(cx - 55, 104, cx + 55, 104);
    line(tx("for", "pour avoir suivi avec succès la formation", "for successfully completing the course"), 116, 12, false, "#5a6478");
    doc.setFont("helvetica", "bold"); doc.setFontSize(19);
    var title = doc.splitTextToSize(data.course, 220);
    line(title, 126, 19, true, "#0a1330");
    line(score, 126 + title.length * 8 + 2, 12, false, "#5a6478");
    doc.setFontSize(10); doc.setTextColor(10, 19, 48);
    doc.text((E ? "Issued on " : "Délivrée le ") + dfmt(data.issued), 24, 168); doc.text((E ? "No. " : "N° ") + data.number, 24, 174);
    doc.setFontSize(8); doc.setTextColor(100, 110, 130);
    doc.text(E ? "Verify the authenticity of this certificate:" : "Vérifier l'authenticité de cette attestation :", 24, 184); doc.text(link, 24, 188.5);
    var sx = W - 62; doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(10, 19, 48);
    doc.text(doc.splitTextToSize(T.signer_title || s.signer_title || "", 80), sx, 150, { align: "center" });
    if (a.stamp) doc.addImage(a.stamp, "PNG", sx - 20, 152, 40, 40);
    var signer = T.signer_name || s.signer_name;
    if (signer) { doc.setFont("helvetica", "normal"); doc.text(signer, sx, 196, { align: "center" }); }
    return doc;
  }
  function watermark(doc) { doc.setFont("helvetica", "bold"); doc.setFontSize(46); doc.setTextColor(215, 60, 60); doc.text(en() ? "PREVIEW" : "APERÇU", W - 62, 40, { align: "center", angle: 20 }); }
  function sample(title, percent) { return { holder: en() ? "Student FULL NAME" : "Prénom NOM de l'élève", course: title, percent: percent, issued: new Date().toISOString(), number: "AKILI-" + new Date().getFullYear() + "-APERCU" }; }

  /* attestation d'un élève, ou aperçu (preview = true ou fenêtre ouverte) */
  async function pdf(cert, course, preview) {
    var JsPDF = await jsPdf(), model = await loadModel(), a = await assets(model), data;
    if (preview) data = sample(course.title, course.pass_score);
    else {
      var pr = await sb.from("profiles").select("full_name").eq("id", cert.user_id).maybeSingle();
      data = { holder: (pr && pr.data && pr.data.full_name) || "", course: course.title, percent: cert.percent, issued: cert.issued_at, number: cert.number };
    }
    var doc = draw(JsPDF, model, a, data);
    if (preview) { watermark(doc); if (preview !== true) { preview.location.href = URL.createObjectURL(doc.output("blob")); return; } }
    doc.save((preview ? "Apercu-attestation" : "Attestation-" + data.number) + ".pdf");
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

    var model, saved, template = null, pending = null, a, JsPDF, lib, selected = "name", timer, seq = 0, task = null;
    try {
      JsPDF = await jsPdf(); lib = await pdfJs(); model = await loadModel(); saved = model.image;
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
    function current() { return draw(JsPDF, model, a, sample("Rédiger un rapport d'atelier", 80)); }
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

  window.AA_CERT = { pdf: pdf, editor: editor };
  if (location.hash === "#academy") dispatchEvent(new Event("hashchange"));
})();
