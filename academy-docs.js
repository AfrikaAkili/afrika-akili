/* ===== Academy : documents PDF (module ajouté, academy.js reste intact) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var BUCKET = "course-docs", MAX = 10 * 1024 * 1024;
  var LIB = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/";
  var D = {
    fr: { docs: "Documents", title: "Titre (facultatif, pour un seul fichier)", files: "Fichiers PDF (10 Mo max chacun)", dl: "Autoriser le téléchargement", add: "Ajouter", close: "Fermer", none: "Aucun document.", loading: "Chargement...", sending: "Envoi en cours...", done: "Ajouté.", bad: "Choisis uniquement des PDF de 10 Mo maximum.", ask: "Supprimer ce document ?", err: "Une erreur est survenue", prev: "Précédent", next: "Suivant", download: "Télécharger", read: "Lire", up: "Monter" },
    en: { docs: "Documents", title: "Title (optional, single file only)", files: "PDF files (10 MB max each)", dl: "Allow download", add: "Add", close: "Close", none: "No documents.", loading: "Loading...", sending: "Uploading...", done: "Added.", bad: "PDF files only, 10 MB maximum.", ask: "Delete this document?", err: "Something went wrong", prev: "Previous", next: "Next", download: "Download", read: "Read", up: "Move up" }
  };
  function t(k) { return D[document.documentElement.lang === "en" ? "en" : "fr"][k]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fail(e) { return t("err") + (e && e.message ? " (" + e.message + ")" : ""); }

  var st = document.createElement("style");
  st.textContent =
    ".acd-list{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}" +
    ".acd-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:10px 0}" +
    ".acd-bar input{width:64px;padding:7px;font:inherit;text-align:center;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".acd-stage{overflow:auto;max-height:80vh;border:1px solid var(--line);border-radius:8px;background:#fff}" +
    ".acd-stage canvas{display:block;margin:0 auto}";
  document.head.appendChild(st);

  function list(cid) { return sb.from("course_docs").select("id,title,path,position,allow_download").eq("course_id", cid).order("position").order("id"); }

  /* ----- gestion (administrateur) ----- */
  function closeModal() { var o = document.getElementById("acd-ov"); if (o) o.remove(); }
  async function manage(cid) {
    closeModal();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "acd-ov";
    ov.innerHTML = '<div class="ac-md"><h3>' + t("docs") + '</h3><div id="acd-rows">' + t("loading") + "</div>" +
      "<label>" + t("files") + '<input class="ac-in" id="acd-file" type="file" accept="application/pdf" multiple></label>' +
      "<label>" + t("title") + '<input class="ac-in" id="acd-title" maxlength="160"></label>' +
      '<label><input type="checkbox" id="acd-dl"> ' + t("dl") + "</label>" +
      '<p class="ac-msg" id="acd-msg" role="alert"></p><div class="ac-act"><button class="ac-btn" type="button" id="acd-add">' + t("add") + '</button><button class="ac-btn ghost" type="button" id="acd-close">' + t("close") + "</button></div></div>";
    document.body.appendChild(ov);
    var q = function (s) { return ov.querySelector(s); }, rows = [];
    function say(text, ok) { var m = q("#acd-msg"); m.className = "ac-msg" + (ok ? " ok" : ""); m.textContent = text; }
    async function refresh() {
      var r = await list(cid); if (r.error) { say(fail(r.error)); return; }
      rows = r.data || [];
      q("#acd-rows").innerHTML = rows.length ? rows.map(function (d, i) {
        return '<div class="ac-row"><span>' + (i + 1) + ". " + esc(d.title) + "</span><span>" + (i ? '<button class="ac-btn ghost" type="button" title="' + t("up") + '" data-up="' + i + '">&uarr;</button> ' : "") + '<button class="ac-x" type="button" data-rm="' + i + '">&times;</button></span></div>';
      }).join("") : "<p>" + t("none") + "</p>";
    }
    ov.addEventListener("click", async function (e) {
      var b = e.target;
      if (b === ov || b.id === "acd-close") return closeModal();
      try {
        if (b.hasAttribute("data-rm")) {
          if (!window.confirm(t("ask"))) return;
          var d = rows[+b.getAttribute("data-rm")];
          var s = await sb.storage.from(BUCKET).remove([d.path]); if (s.error) throw s.error;
          var x = await sb.from("course_docs").delete().eq("id", d.id); if (x.error) throw x.error;
          await refresh();
        } else if (b.hasAttribute("data-up")) {
          var i = +b.getAttribute("data-up"), order = rows.slice();
          order.splice(i - 1, 2, rows[i], rows[i - 1]);
          for (var n = 0; n < order.length; n++) { var u = await sb.from("course_docs").update({ position: n + 1 }).eq("id", order[n].id); if (u.error) throw u.error; }
          await refresh();
        } else if (b.id === "acd-add") {
          var files = Array.prototype.slice.call(q("#acd-file").files);
          if (!files.length || files.some(function (f) { return !/\.pdf$/i.test(f.name) || f.size > MAX; })) { say(t("bad")); return; }
          b.disabled = true; say(t("sending"), true);
          var pos = rows.reduce(function (m, r) { return Math.max(m, r.position); }, 0);
          for (var k = 0; k < files.length; k++) {
            var path = cid + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".pdf";
            var up = await sb.storage.from(BUCKET).upload(path, files[k], { contentType: "application/pdf" }); if (up.error) throw up.error;
            var name = (files.length === 1 && q("#acd-title").value.trim()) || files[k].name.replace(/\.pdf$/i, "");
            var ins = await sb.from("course_docs").insert({ course_id: cid, title: name.slice(0, 160), path: path, position: ++pos, allow_download: q("#acd-dl").checked });
            if (ins.error) { await sb.storage.from(BUCKET).remove([path]); throw ins.error; }
          }
          q("#acd-file").value = ""; q("#acd-title").value = ""; b.disabled = false; say(t("done"), true);
          await refresh();
        }
      } catch (err) { b.disabled = false; say(fail(err)); }
    });
    await refresh();
  }

  /* ----- lecteur ----- */
  function loadLib() {
    return new Promise(function (res, rej) {
      if (window.pdfjsLib) return res(window.pdfjsLib);
      var s = document.createElement("script"); s.src = LIB + "build/pdf.min.js";
      s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIB + "build/pdf.worker.min.js"; res(window.pdfjsLib); };
      s.onerror = function () { s.remove(); rej(new Error("pdf.js")); };
      document.head.appendChild(s);
    });
  }
  function reader(box, docs) {
    box.innerHTML = "<h3>" + t("docs") + '</h3><div class="acd-list">' + docs.map(function (d, i) { return '<button class="ac-btn ghost" type="button" data-open="' + i + '">' + t("read") + " : " + esc(d.title) + "</button>"; }).join("") + '</div><div class="acd-view"></div>';
    var view = box.querySelector(".acd-view"), pdf = null, cur = null, page = 1, zoom = 1, task = null, seq = 0, x0 = null;
    function key() { return "aa-doc-" + cur.id; }
    async function draw() {
      var mine = ++seq, p = await pdf.getPage(page);
      if (mine !== seq) return;
      if (task) task.cancel();
      var stage = view.querySelector(".acd-stage"), cv = stage.querySelector("canvas");
      var base = p.getViewport({ scale: 1 }), css = (stage.clientWidth || 600) / base.width * zoom, ratio = Math.min(window.devicePixelRatio || 1, 2);
      var vp = p.getViewport({ scale: css * ratio });
      cv.width = vp.width; cv.height = vp.height; cv.style.width = vp.width / ratio + "px"; cv.style.height = vp.height / ratio + "px";
      task = p.render({ canvasContext: cv.getContext("2d"), viewport: vp });
      try { await task.promise; } catch (e) { if (e && e.name === "RenderingCancelledException") return; throw e; }
      view.querySelector("input").value = page;
      view.querySelector("[data-nav=prev]").disabled = page <= 1;
      view.querySelector("[data-nav=next]").disabled = page >= pdf.numPages;
      try { localStorage.setItem(key(), page); } catch (e) {}
    }
    function goTo(n) { if (!pdf) return; page = Math.min(Math.max(1, n || 1), pdf.numPages); view.querySelector(".acd-stage").scrollTop = 0; draw(); }
    async function open(d) {
      cur = d; pdf = null; zoom = 1; var mine = ++seq;
      view.innerHTML = "<p>" + t("loading") + "</p>";
      try {
        var lib = await loadLib(), f = await sb.storage.from(BUCKET).download(d.path); if (f.error) throw f.error;
        var doc = await lib.getDocument({ data: await f.data.arrayBuffer(), isEvalSupported: false, cMapUrl: LIB + "cmaps/", cMapPacked: true, standardFontDataUrl: LIB + "standard_fonts/" }).promise;
        if (cur !== d || mine !== seq) return;
        pdf = doc; page = 1;
        try { page = Math.min(Math.max(1, +localStorage.getItem(key()) || 1), pdf.numPages); } catch (e) {}
        var nav = '<div class="acd-bar"><button class="ac-btn" type="button" data-nav="prev">&lsaquo; ' + t("prev") + '</button><span><input type="number" min="1" max="' + pdf.numPages + '"> / ' + pdf.numPages + '</span><button class="ac-btn" type="button" data-nav="next">' + t("next") + " &rsaquo;</button></div>";
        view.innerHTML = "<p><strong>" + esc(d.title) + "</strong></p>" + nav + '<div class="acd-stage"><canvas></canvas></div><div class="acd-bar"><button class="ac-btn ghost" type="button" data-nav="out">&minus;</button><button class="ac-btn ghost" type="button" data-nav="in">+</button>' + (d.allow_download ? '<button class="ac-btn ghost" type="button" data-nav="dl">' + t("download") + "</button>" : "") + "</div>";
        view.querySelector("input").addEventListener("change", function (e) { goTo(+e.target.value); });
        var stage = view.querySelector(".acd-stage");
        stage.addEventListener("touchstart", function (e) { x0 = zoom === 1 && e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
        stage.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) goTo(page + (dx < 0 ? 1 : -1)); }, { passive: true });
        await draw();
      } catch (e) { view.innerHTML = '<p class="ac-msg">' + esc(fail(e)) + "</p>"; }
    }
    box.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-open")) return open(docs[+b.getAttribute("data-open")]);
      var a = b.getAttribute("data-nav");
      if (a === "prev") goTo(page - 1);
      else if (a === "next") goTo(page + 1);
      else if (a === "in" || a === "out") { if (!pdf) return; zoom = Math.min(3, Math.max(1, zoom + (a === "in" ? 0.25 : -0.25))); draw(); }
      else if (a === "dl") { var r = await sb.storage.from(BUCKET).createSignedUrl(cur.path, 60, { download: cur.title + ".pdf" }); if (r.error) alert(fail(r.error)); else location.assign(r.data.signedUrl); }
    });
    open(docs[0]);
  }

  /* ----- branchement sur les pages existantes ----- */
  var vAcad = document.querySelector("#v-academy .wrap"), vCours = document.querySelector("#v-cours .wrap");
  if (vAcad) {
    var addButtons = function () {
      vAcad.querySelectorAll('button[data-ac="qs"]').forEach(function (b) {
        if (b.parentNode.querySelector("[data-acd]")) return;
        var n = document.createElement("button"); n.type = "button"; n.className = "ac-btn ghost"; n.setAttribute("data-acd", b.getAttribute("data-id")); n.textContent = t("docs");
        b.parentNode.insertBefore(n, b);
      });
    };
    new MutationObserver(addButtons).observe(vAcad, { childList: true, subtree: true });
    addButtons();
    vAcad.addEventListener("click", function (e) { var b = e.target.closest("[data-acd]"); if (b) manage(+b.getAttribute("data-acd")); });
  }
  async function attach() {
    var m = location.hash.match(/^#cours-(\d+)$/), title = vCours.querySelector("h2");
    if (!m || !title || vCours.querySelector(".acd-box")) return;
    var box = document.createElement("div"); box.className = "ac-box acd-box"; box.hidden = true;
    var video = vCours.querySelector(".ac-video"), meta = vCours.querySelector("p.ac-meta");
    (video || meta || title).insertAdjacentElement("afterend", box);
    var r = await list(+m[1]);
    if (!box.isConnected) return;
    if (r.error) { box.hidden = false; box.textContent = fail(r.error); return; }
    if (!r.data || !r.data.length) return;
    box.hidden = false; reader(box, r.data);
  }
  if (vCours) { new MutationObserver(attach).observe(vCours, { childList: true }); attach(); }
  addEventListener("hashchange", closeModal);
})();
