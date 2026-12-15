/* ===== Factures pro forma : e-mail au client (aperçu en image), état d'envoi, bouton Renvoyer, lien ?facture= ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var LIB = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js";
  var WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  var COLS = "id,user_id,number,issued_at,lines,vat_percent,notes,status,subject,currency,client_ifu,client_city";
  var map = {}, mapAt = 0, loading = false, busy = false, flashed = false, timer = null;

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function frDate(iso) {
    var d = new Date(new Date(iso).getTime() + 3600000);
    return pad(d.getUTCDate()) + "/" + pad(d.getUTCMonth() + 1) + "/" + d.getUTCFullYear() + " à " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes());
  }
  function withTimeout(p, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error("délai dépassé")); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }

  /* ----- image de la page 1 du vrai PDF (pdf.js chargé à la demande) ----- */
  function loadLib() {
    return new Promise(function (res, rej) {
      function ready() {
        if (!window.pdfjsLib) return rej(new Error("pdfjs"));
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        res(window.pdfjsLib);
      }
      if (window.pdfjsLib) return ready();
      var s = document.createElement("script");
      s.src = LIB; s.onload = ready; s.onerror = function () { rej(new Error("pdfjs")); };
      document.head.appendChild(s);
    });
  }
  async function pageImage(buf) {
    var lib = await loadLib();
    var pdf = await lib.getDocument({ data: buf }).promise;
    var page = await pdf.getPage(1);
    var v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 900 / v0.width });
    var c = document.createElement("canvas");
    c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return c.toDataURL("image/jpeg", 0.82).split(",")[1];
  }

  /* ----- programmer l'e-mail (création ou renvoi) ----- */
  async function queue(id) {
    var r = await sb.from("invoices").select(COLS).eq("id", id).maybeSingle();
    var inv = r && r.data;
    if (!inv) throw new Error("facture introuvable");
    var img = null;
    try {
      var buf = await window.AA_INV.makePdf(Object.assign({}, inv, { sortieBuffer: true }));
      img = await withTimeout(pageImage(buf), 25000);
    } catch (e) { img = null; }
    var q = await sb.rpc("facture_queue_mail", { p_id: id, p_preview: img });
    if (q.error) throw q.error;
    refresh().catch(function () {});
  }
  window.AA_INV_MAIL = { queue: queue };

  /* ----- état d'envoi, bouton Renvoyer, surlignage ----- */
  async function refresh() {
    var r = await sb.rpc("facture_mail_status"), m = {};
    ((r && r.data) || []).forEach(function (x) { m[x.invoice_id] = x; });
    map = m; mapAt = Date.now(); decorate();
  }
  function decorate() {
    var box = $("inv-box");
    if (!box) return;
    box.querySelectorAll(".inv-row").forEach(function (row) {
      var pdfBtn = row.querySelector("[data-inv-pdf]");
      if (!pdfBtn) return;
      var id = pdfBtn.getAttribute("data-inv-pdf");
      row.setAttribute("data-inv-row", id);
      if (!row.querySelector("[data-inv-cancel]")) return; /* réservé à l'admin, facture non annulée */
      var m = map[id], txt = !m ? "" : m.due ? "E-mail en attente d'envoi (quelques minutes)" : m.sent_at ? "E-mail envoyé au client le " + frDate(m.sent_at) : "";
      var line = row.querySelector(".inv-mailtxt");
      if (!line) { line = document.createElement("p"); line.className = "s inv-mailtxt"; row.firstElementChild.appendChild(line); }
      if (line.textContent !== txt) line.textContent = txt;
      if (!row.querySelector("[data-inv-mail]")) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "inv-btn ghost"; b.setAttribute("data-inv-mail", id); b.textContent = "Renvoyer l'e-mail";
        var act = row.querySelector(".inv-act"); if (act) act.insertBefore(b, act.firstChild);
      }
    });
    flash();
  }
  function flash() {
    if (flashed) return;
    var w = (new URLSearchParams(location.search).get("facture") || "").replace(/\D/g, "");
    if (!w) return;
    var box = $("inv-box"), row = box && box.querySelector('[data-inv-row="' + w + '"]');
    if (!row || row.offsetParent === null) return;
    flashed = true;
    row.style.outline = "3px solid var(--gold)"; row.style.outlineOffset = "2px";
    row.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function onChange() {
    var box = $("inv-box");
    if (!box || !box.querySelector(".inv-row")) return;
    decorate();
    var admin = !!document.querySelector("#esp-body .acc-adm-t");
    if (admin && !loading && Date.now() - mapAt > 20000) {
      loading = true;
      refresh().catch(function () {}).then(function () { loading = false; });
    }
  }
  var esp = $("esp-body");
  if (esp) new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(onChange, 60); }).observe(esp, { childList: true, subtree: true });

  document.addEventListener("click", async function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-inv-mail]") : null;
    if (!el || busy) return;
    if (!window.confirm("Envoyer (ou renvoyer) l'e-mail de cette facture au client ?")) return;
    busy = true; el.disabled = true;
    var old = el.textContent; el.textContent = "Préparation...";
    try { await queue(Number(el.getAttribute("data-inv-mail"))); alert("E-mail programmé. Il part dans quelques minutes."); }
    catch (e) { alert("Impossible de programmer l'e-mail. Réessaie. (" + ((e && e.message) || "") + ")"); }
    busy = false; el.disabled = false; el.textContent = old;
  });
})();
