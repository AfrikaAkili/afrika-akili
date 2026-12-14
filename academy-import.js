/* ===== Academy : import de questions depuis un document (module ajouté, academy.js reste intact) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var MAMMOTH = "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js";
  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/";
  var courseId = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, " ").trim(); }

  var st = document.createElement("style");
  st.textContent = "#aci-ov{z-index:105}#aci-ov textarea{min-height:220px;font-size:14px}#aci-ov .aci-q{border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:8px 0;font-size:14px}" +
    "#aci-ov .aci-q.bad{border-color:#c0392b}#aci-ov .aci-good{color:#1c8a4a;font-weight:700}#aci-ov .aci-err{color:#c0392b}#aci-ov .aci-warn{color:#b8860b}";
  document.head.appendChild(st);

  /* ----- analyse du texte ----- */
  var RE_Q = /^(?:question\s*(?:(?:n[°o]\s*)?\d+\s*[:.)\-–—]?|[:\-–—])|\d{1,3}\s*(?:[.):]|[\-–—](?=\s)))(?:\s+|$)(.*)$/i;
  var RE_C = /^(?:\(([A-Ha-h])\)|([A-Ha-h])\s*(?:[).:]|[\-–—](?=\s)))\s*(.*)$/;
  var RE_A = /^(?:la\s+|les\s+)?(?:bonnes?\s+)?r[ée]ponses?(?:\s+(?:correctes?|exactes?|justes?))?\s*(?::|=|,?\s*c['’]est\b|est\b|sont\b)\s*(.*)$/i;
  var RE_P = /^points?\s*[:=]\s*(\d+)/i;
  var RE_T = /^type\s*[:=]\s*(?:question\s+)?ouverte/i;
  var RE_SKIP = /^(?:module|partie|section|chapitre)(?:\s*:|\s*(?:\d+|[ivx]+\b)\s*(?:[:.\-–—]|$))/i;

  function parse(text) {
    var list = [], q = null, ignored = [];
    function start(p) { q = { prompt: p || "", opts: [], letters: [], answer: null, points: 1, open: false }; list.push(q); }
    String(text).split(/\r?\n/).forEach(function (raw) {
      var line = raw.replace(/ /g, " ").replace(/\*\*/g, "").trim(), m;
      if (!line) return;
      var bullet = /^(?:[•●▪◦‣]|[-*](?=\s))/.test(line);
      if (bullet) line = line.replace(/^(?:[•●▪◦‣]|[-*](?=\s))\s*/, "");
      if (RE_SKIP.test(line)) { q = null; return; }
      if (q && (m = line.match(RE_A))) { q.answer = m[1].trim(); return; }
      if (q && (m = line.match(RE_P))) { q.points = Number(m[1]); return; }
      if (q && RE_T.test(line)) { q.open = true; return; }
      if (q && q.answer === null && q.prompt && (m = line.match(RE_C))) { q.letters.push((m[1] || m[2]).toUpperCase()); q.opts.push(m[3].trim()); return; }
      if ((m = line.match(RE_Q))) return start(m[1].trim());
      if (bullet) {
        if (!q || q.answer !== null) return start(line);
        if (!q.prompt) { q.prompt = line; return; }
        q.letters.push("ABCDEFGH".charAt(q.opts.length)); q.opts.push(line); return;
      }
      if (q && q.answer === null) {
        if (q.opts.length) q.opts[q.opts.length - 1] += " " + line;
        else q.prompt += (q.prompt ? " " : "") + line;
        return;
      }
      ignored.push(line);
    });
    list.forEach(check);
    return { list: list, ignored: ignored };
  }

  function check(q) {
    q.errors = []; q.warns = []; q.correct = [];
    q.kind = q.opts.length && !q.open ? "qcm" : "ouverte";
    if (q.prompt.length < 3) q.errors.push("Intitulé de la question manquant.");
    if (!(q.points >= 1 && q.points <= 20)) q.errors.push("Les points vont de 1 à 20.");
    if (q.kind === "ouverte") {
      if (!q.open && q.answer !== null && /^[A-H]\b/i.test(q.answer)) q.errors.push("Une réponse est indiquée mais aucun choix n'a été lu.");
      else q.warns.push("Sera une question ouverte, à corriger par vous.");
      return;
    }
    if (q.opts.length < 2) q.errors.push("Il faut au moins 2 choix.");
    if (q.opts.some(function (o) { return !o; })) q.errors.push("Un choix est vide.");
    if (q.opts.some(function (o) { return o.length > 160; })) q.errors.push("Un choix dépasse 160 caractères.");
    if (q.opts.map(norm).some(function (o, i, a) { return a.indexOf(o) !== i; })) q.errors.push("Deux choix sont identiques.");
    if (q.letters.some(function (l, i, a) { return a.indexOf(l) !== i; })) q.errors.push("La même lettre est utilisée deux fois.");
    if (q.opts.some(function (o) { return /ci-dessus|ci-dessous|pr[ée]c[ée]dent|\b[A-H]\s+et\s+[A-H]\b/i.test(o); })) q.warns.push("Un choix renvoie à un autre : il n'aura plus de sens après le mélange.");
    if (q.answer === null || !q.answer) { q.errors.push("Aucune bonne réponse indiquée."); return; }
    var whole = q.opts.map(norm).indexOf(norm(q.answer.replace(/[.\s]+$/, "")));
    if (whole > -1) { q.correct = [whole]; return; }
    var rest = q.answer.replace(/\([^)]{4,}\)/g, " ").replace(/c['’]est|\b(?:le|la|les|lettres?|choix|option|et)\b/gi, " ").split(/[\s,;\/&+]+/).filter(Boolean);
    var letters = [], extra = false;
    for (var i = 0; i < rest.length; i++) {
      var m = rest[i].match(/^\(?([A-Ha-h])[).:]?$/);
      if (m && !extra) letters.push(m[1].toUpperCase()); else extra = true;
      if (!letters.length) break;
    }
    /* « C. Animer une communauté » : la lettre suivie du texte du choix */
    var lead = q.answer.match(/^\(?([A-H])\s*[).:\-–]\s+\S.{2,}/);
    if (lead) letters = [lead[1]]; else if (extra) letters = [];
    if (!letters.length) { q.errors.push("Bonne réponse illisible : « " + q.answer + " »."); return; }
    letters.forEach(function (l) {
      var k = q.letters.indexOf(l);
      if (k < 0) q.errors.push("La réponse " + l + " ne correspond à aucun choix.");
      else if (q.correct.indexOf(k) < 0) q.correct.push(k);
    });
    q.correct.sort();
  }
  window.AA_IMPORT_PARSE = parse;

  /* ----- lecture des fichiers ----- */
  function script(src, ready) {
    if (ready()) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res;
      s.onerror = function () { s.remove(); rej(new Error("Chargement impossible, vérifiez la connexion.")); };
      document.head.appendChild(s);
    });
  }
  function htmlToText(html) {
    var out = [];
    (function walk(node) {
      Array.prototype.forEach.call(node.children, function (el) {
        var tag = el.tagName;
        if (tag === "OL" || tag === "UL" || tag === "TABLE" || tag === "TBODY" || tag === "TR" || tag === "TD") return walk(el);
        var copy = el.cloneNode(true);
        copy.querySelectorAll("ol,ul").forEach(function (x) { x.remove(); });
        copy.querySelectorAll("br").forEach(function (x) { x.replaceWith("\n"); });
        copy.textContent.split("\n").forEach(function (l) { if (l.trim()) out.push((tag === "LI" ? "• " : "") + l.trim()); });
        el.querySelectorAll(":scope > ol, :scope > ul").forEach(walk);
      });
    })(new DOMParser().parseFromString(html, "text/html").body);
    return out.join("\n");
  }
  async function readFile(f) {
    if (/\.docx$/i.test(f.name)) {
      await script(MAMMOTH, function () { return window.mammoth; });
      var r = await window.mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() });
      return htmlToText(r.value);
    }
    if (/\.pdf$/i.test(f.name)) {
      await script(PDFJS + "build/pdf.min.js", function () { return window.pdfjsLib; });
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "build/pdf.worker.min.js";
      var pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false, cMapUrl: PDFJS + "cmaps/", cMapPacked: true, standardFontDataUrl: PDFJS + "standard_fonts/" }).promise;
      var text = "";
      for (var p = 1; p <= pdf.numPages; p++) {
        var items = (await (await pdf.getPage(p)).getTextContent()).items, y = null;
        items.forEach(function (it) {
          if (y !== null && Math.abs(it.transform[5] - y) > 3) text += "\n";
          text += it.str; y = it.transform[5];
        });
        text += "\n";
      }
      return text;
    }
    if (/\.txt$/i.test(f.name)) return f.text();
    throw new Error("Format non pris en charge. Utilisez Word (.docx), PDF ou texte (.txt).");
  }

  /* ----- fenêtre d'import ----- */
  async function open(cid) {
    var old = document.getElementById("aci-ov"); if (old) old.remove();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "aci-ov";
    ov.innerHTML = '<div class="ac-md"><h3>Importer des questions</h3><p class="ac-meta" id="aci-info">Chargement...</p>' +
      '<label>Document (Word, PDF ou texte)<input class="ac-in" type="file" id="aci-file" accept=".docx,.pdf,.txt"></label>' +
      '<label>Texte lu (vous pouvez coller ou corriger ici)<textarea class="ac-ta" id="aci-text" placeholder="Question 1 : ...\nA) ...\nB) ...\nC) ...\nD) ...\nRéponse : C"></textarea></label>' +
      '<p class="ac-msg" id="aci-msg" role="alert"></p><div id="aci-view"></div>' +
      '<div class="ac-act"><button class="ac-btn" type="button" id="aci-go" disabled>Mettre en ligne</button><button class="ac-btn ghost" type="button" id="aci-close">Fermer</button></div></div>';
    document.body.appendChild(ov);
    var $ = function (i) { return ov.querySelector("#" + i); };
    var existing = [], ready = false, busy = false, toAdd = [], timer;

    function preview() {
      var r = parse($("aci-text").value), seen = existing.slice(), bad = 0, dup = 0;
      toAdd = [];
      var html = r.list.map(function (q, i) {
        var again = seen.indexOf(norm(q.prompt)) > -1;
        if (again) dup++; else if (q.errors.length) bad++; else toAdd.push(q);
        seen.push(norm(q.prompt));
        return '<div class="aci-q' + (!again && q.errors.length ? " bad" : "") + '"><strong>' + (i + 1) + ". " + esc(q.prompt) + "</strong>" +
          (q.kind === "qcm" ? q.opts.map(function (o, j) { return '<div class="' + (q.correct.indexOf(j) > -1 ? "aci-good" : "") + '">' + esc(q.letters[j]) + ") " + esc(o) + (q.correct.indexOf(j) > -1 ? " ✓" : "") + "</div>"; }).join("") : "") +
          (again ? '<div class="aci-warn">Déjà présente : elle ne sera pas ajoutée.</div>' :
            q.errors.map(function (e) { return '<div class="aci-err">' + esc(e) + "</div>"; }).join("") + q.warns.map(function (w) { return '<div class="aci-warn">' + esc(w) + "</div>"; }).join("")) + "</div>";
      }).join("");
      var sum = r.list.length ? "<p><strong>" + r.list.length + " question(s) lue(s), " + toAdd.length + " prête(s), " + bad + " à corriger, " + dup + " déjà présente(s).</strong></p>" : "";
      if (r.ignored.length) sum += '<p class="aci-warn">Lignes ignorées : ' + r.ignored.slice(0, 8).map(esc).join(" | ") + (r.ignored.length > 8 ? " ..." : "") + "</p>";
      $("aci-view").innerHTML = sum + html;
      $("aci-go").disabled = !ready || busy || bad > 0 || !toAdd.length;
      $("aci-go").textContent = toAdd.length ? "Mettre en ligne (" + toAdd.length + ")" : "Mettre en ligne";
    }

    async function publish() {
      busy = true; $("aci-go").disabled = true; $("aci-text").readOnly = true; $("aci-file").disabled = true; $("aci-close").disabled = true;
      var msg = $("aci-msg"), done = [], n = toAdd.length;
      try {
        var last = await sb.from("questions").select("position").eq("course_id", cid).order("position", { ascending: false }).limit(1);
        if (last.error) throw last.error;
        var pos = (last.data[0] && last.data[0].position) || 0;
        for (var i = 0; i < n; i++) {
          var q = toAdd[i];
          msg.textContent = "Mise en ligne " + (i + 1) + " / " + n + "...";
          var r = await sb.from("questions").insert({ course_id: cid, kind: q.kind, prompt: q.prompt, options: q.kind === "qcm" ? q.opts : [], points: q.points, position: pos + i + 1 }).select("id").maybeSingle();
          if (r.error || !r.data) throw r.error || new Error("enregistrement refusé");
          done.push(r.data.id);
          if (q.kind === "qcm") { var k = await sb.from("question_keys").insert({ question_id: r.data.id, correct: q.correct }); if (k.error) throw k.error; }
        }
        close(true); alert(n + " question(s) mise(s) en ligne.");
      } catch (e) {
        /* tout ou rien : on retire ce qui vient d'être ajouté */
        var undo = done.length ? await sb.from("questions").delete().in("id", done) : {};
        msg.textContent = "Échec : " + ((e && e.message) || e) + (undo.error ? " Vérifiez la liste : certaines questions sont restées." : " Rien n'a été ajouté.");
        busy = false; $("aci-text").readOnly = false; $("aci-file").disabled = false; $("aci-close").disabled = false; preview();
      }
    }

    function close(reload) {
      ov.remove();
      if (!reload) return;
      var again = document.querySelector('[data-ac="qs"][data-id="' + cid + '"]');
      if (again) again.click();
    }

    $("aci-text").addEventListener("input", function () { clearTimeout(timer); $("aci-go").disabled = true; timer = setTimeout(preview, 300); });
    $("aci-file").addEventListener("change", async function () {
      var f = this.files[0]; if (!f) return;
      $("aci-msg").textContent = "Lecture du document...";
      try { $("aci-text").value = await readFile(f); $("aci-msg").textContent = ""; preview(); }
      catch (e) { $("aci-msg").textContent = (e && e.message) || "Lecture impossible."; }
    });
    $("aci-go").addEventListener("click", publish);
    $("aci-close").addEventListener("click", function () { close(false); });

    var c = await sb.from("courses").select("status").eq("id", cid).maybeSingle();
    var old_q = await sb.from("questions").select("prompt").eq("course_id", cid);
    if (old_q.error) { $("aci-msg").textContent = old_q.error.message; return; }
    existing = old_q.data.map(function (x) { return norm(x.prompt); });
    ready = true;
    var live = c.data && (c.data.status === "publiee" || c.data.status === "programmee");
    $("aci-info").textContent = existing.length + " question(s) déjà dans cette formation. Les nouvelles s'ajoutent à la suite." +
      (live ? " Attention : la formation est publiée, les élèves les verront aussitôt." : "");
    preview();
  }

  /* ----- bouton dans la fenêtre « Questions » ----- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-ac="qs"]');
    if (b) courseId = Number(b.getAttribute("data-id"));
  }, true);
  new MutationObserver(function () {
    var modal = document.querySelector("#ac-ov #qm-list");
    if (!modal || !courseId || document.getElementById("aci-open")) return;
    var p = document.createElement("p"), b = document.createElement("button");
    b.type = "button"; b.id = "aci-open"; b.className = "ac-btn"; b.textContent = "Importer des questions";
    b.addEventListener("click", function () { open(courseId); });
    p.appendChild(b); modal.parentNode.insertBefore(p, modal);
  }).observe(document.body, { childList: true });
})();
