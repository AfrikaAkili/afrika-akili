/* ===== Academy : documents PDF (module ajouté, academy.js reste intact) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var BUCKET = "course-docs", MAX = 10 * 1024 * 1024;
  var LIB = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/";
  var D = {
    fr: { docs: "Documents", files: "Documents PDF (10 Mo max chacun)", dl: "Autoriser le téléchargement", remove: "Retirer", loading: "Chargement...", sending: "Envoi en cours...", bad: "Choisis uniquement des PDF de 10 Mo maximum.", err: "Une erreur est survenue", prev: "Précédent", next: "Suivant", download: "Télécharger", read: "Lire", up: "Monter" },
    en: { docs: "Documents", files: "PDF documents (10 MB max each)", dl: "Allow download", remove: "Remove", loading: "Loading...", sending: "Uploading...", bad: "PDF files only, 10 MB maximum.", err: "Something went wrong", prev: "Previous", next: "Next", download: "Download", read: "Read", up: "Move up" }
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
  st.textContent += ".acd-item{flex-wrap:wrap;align-items:center}.acd-item>.ac-in{flex:1 1 220px;width:auto}.acd-tools{display:flex;gap:8px;align-items:center}.ac-md .acd-tools label{margin:0;font-weight:400}";
  document.head.appendChild(st);

  function list(cid) { return sb.from("course_docs").select("id,title,path,position,allow_download").eq("course_id", cid).order("position").order("id"); }

  /* ----- champ PDF dans le formulaire de formation ----- */
  function form(box, cid) {
    var items = [], removed = [];
    box.innerHTML = "<label>" + t("files") + '<input class="ac-in" type="file" accept="application/pdf" multiple></label><div class="acd-rows"></div><p class="ac-msg" role="alert"></p>';
    var input = box.querySelector("input[type=file]"), rows = box.querySelector(".acd-rows"), msg = box.querySelector(".ac-msg");
    function paint() {
      rows.innerHTML = items.map(function (d, i) {
        return '<div class="ac-row acd-item" data-i="' + i + '"><input class="ac-in" data-f="title" maxlength="160" value="' + esc(d.title) + '"><span class="acd-tools"><label><input type="checkbox" data-f="dl"' + (d.allow_download ? " checked" : "") + "> " + t("dl") + "</label>" +
          (i ? '<button class="ac-btn ghost" type="button" title="' + t("up") + '" data-up="1">&uarr;</button>' : "") + '<button class="ac-x" type="button" title="' + t("remove") + '" data-rm="1">&times;</button></span></div>';
      }).join("");
    }
    var ready = cid ? list(cid).then(function (r) { if (r.error) msg.textContent = fail(r.error); else { items = (r.data || []).concat(items); paint(); } }) : Promise.resolve();
    input.addEventListener("change", function () {
      msg.textContent = "";
      Array.prototype.forEach.call(input.files, function (f) {
        if (!/\.pdf$/i.test(f.name) || f.size > MAX) { msg.textContent = t("bad") + " (" + f.name + ")"; return; }
        items.push({ file: f, title: f.name.replace(/\.pdf$/i, "").slice(0, 160), allow_download: false });
      });
      input.value = ""; paint();
    });
    rows.addEventListener("input", function (e) {
      var row = e.target.closest(".acd-item"), k = e.target.getAttribute("data-f"); if (!row || !k) return;
      var d = items[+row.getAttribute("data-i")];
      if (k === "title") d.title = e.target.value; else d.allow_download = e.target.checked;
    });
    rows.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var i = +b.closest(".acd-item").getAttribute("data-i");
      if (b.hasAttribute("data-up")) items.splice(i - 1, 2, items[i], items[i - 1]);
      else { if (items[i].id) removed.push(items[i]); items.splice(i, 1); }
      paint();
    });
    return {
      save: async function (courseId) {
        await ready;
        while (removed.length) {
          var old = removed[0];
          var s = await sb.storage.from(BUCKET).remove([old.path]); if (s.error) throw s.error;
          var x = await sb.from("course_docs").delete().eq("id", old.id); if (x.error) throw x.error;
          removed.shift();
        }
        for (var n = 0; n < items.length; n++) {
          var d = items[n], row = { title: d.title.trim() || "Document " + (n + 1), position: n + 1, allow_download: d.allow_download };
          if (d.id) { var u = await sb.from("course_docs").update(row).eq("id", d.id); if (u.error) throw u.error; continue; }
          msg.className = "ac-msg ok"; msg.textContent = t("sending") + " " + (n + 1) + " / " + items.length;
          var path = courseId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".pdf";
          var up = await sb.storage.from(BUCKET).upload(path, d.file, { contentType: "application/pdf" }); if (up.error) throw up.error;
          row.course_id = courseId; row.path = path;
          var ins = await sb.from("course_docs").insert(row).select("id").maybeSingle();
          if (ins.error) { await sb.storage.from(BUCKET).remove([path]); throw ins.error; }
          d.id = ins.data.id; d.path = path;
        }
      }
    };
  }
  window.AA_DOCS = { form: form };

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
      dispatchEvent(new CustomEvent("aa-page", { detail: { doc: cur.id, page: page, total: pdf.numPages } }));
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

  /* ----- affichage sur la page d'une formation ----- */
  var vCours = document.querySelector("#v-cours .wrap");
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
})();
