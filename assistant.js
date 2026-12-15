/* ===== Assistant IA + Partager dans un seul bouton (module ajouté) ===== */
(function () {
  var API = "https://aa-assistant.afrikaakili.workers.dev";
  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/";
  var WA = "https://wa.me/2290152982863";
  var sb = window.AA_SB, history = [], scope = "", busy = false, pages = {};

  var D = {
    fr: { open: "Demander à Kili", title: "Kili, assistant AFRIKA AKILI", share: "Partager", close: "Fermer", ph: "Ta question...", send: "Envoyer",
      hello: "Bonjour ! Voici ce que tu trouves ici :", services: "Services", projets: "Projets", academy: "Academy (formations)", blog: "Blog", devis: "Devis",
      ask: "Pose-moi ta question.", course: "Mode révision : pose-moi une question sur ce cours. Je ne donne pas les réponses du test.",
      cta: "Pour plus d'expertise, contacte AFRIKA AKILI :", quote: "Demander un devis", wa: "WhatsApp", signup: "Créer un compte",
      e_signup: "Tes 2 questions gratuites sont utilisées. Crée un compte pour continuer.", e_quota: "Tu as utilisé tes questions du jour. Reviens demain.",
      e_test: "Cette question ressemble à une question du test : je ne peux pas y répondre. Demande-moi d'expliquer une notion du cours.",
      e_long: "Question trop longue : fais plus court.", e_busy: "L'assistant est indisponible pour le moment.",
      locked: "Assistant désactivé pendant le test.", note: "IA : réponses à vérifier. N'écris aucune donnée personnelle.", start: "Commencer le test", wait: "Réflexion..." },
    en: { open: "Ask Kili", title: "Kili, AFRIKA AKILI assistant", share: "Share", close: "Close", ph: "Your question...", send: "Send",
      hello: "Hello! Here is what you will find:", services: "Services", projets: "Projects", academy: "Academy (courses)", blog: "Blog", devis: "Quote",
      ask: "Ask me your question.", course: "Revision mode: ask me about this course. I do not give test answers.",
      cta: "For more expertise, contact AFRIKA AKILI:", quote: "Request a quote", wa: "WhatsApp", signup: "Create an account",
      e_signup: "Your 2 free questions are used. Create an account to continue.", e_quota: "You have used today's questions. Come back tomorrow.",
      e_test: "This looks like a test question, so I cannot answer it. Ask me to explain a topic of the course.",
      e_long: "Question too long: make it shorter.", e_busy: "The assistant is unavailable right now.",
      locked: "Assistant disabled during the test.", note: "AI: check the answers. Do not type personal data.", start: "Start the test", wait: "Thinking..." }
  };
  function t(k) { return D[document.documentElement.lang === "en" ? "en" : "fr"][k]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/^#+\s*(.+)$/gm, "<strong>$1</strong>").replace(/^\s*[*-]\s+/gm, "• ").replace(/\n+/g, "<br>"); }
  function courseId() { var m = location.hash.match(/^#cours-(\d+)$/); return m ? +m[1] : 0; }
  function testing() { var f = document.querySelector("#v-cours #ac-test"); return !!(f && courseId() && !f.classList.contains("aa-wait")); }
  function visitorId() {
    try {
      var v = localStorage.getItem("aa_vid");
      if (!v) { v = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); localStorage.setItem("aa_vid", v); }
      return v;
    } catch (e) { return window.AA_VID || (window.AA_VID = Math.random().toString(36).slice(2, 14)); }
  }

  var st = document.createElement("style");
  st.textContent = ".acs-float{display:none!important}#v-cours .aa-wait{display:none}" +
    ".aia-btn{position:fixed;left:16px;bottom:16px;z-index:90;box-shadow:0 4px 14px rgba(0,0,0,.25);border-radius:999px;padding:12px 18px}" +
    ".aia{position:fixed;left:16px;bottom:16px;z-index:95;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden}" +
    ".aia[hidden],.aia-btn[hidden]{display:none}.aia-head{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line)}.aia-head strong{margin-right:auto}" +
    ".aia-head button{border:1px solid var(--line);background:transparent;color:var(--text);border-radius:8px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer}" +
    ".aia-log{flex:1;overflow:auto;padding:12px;font-size:14px}.aia-m{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:var(--soft);overflow-wrap:anywhere}.aia-m.me{margin-left:40px;background:var(--blue);color:#fff}" +
    ".aia-m a{display:inline-block;margin:6px 6px 0 0;padding:5px 10px;border:1px solid var(--blue);border-radius:999px;color:var(--text);text-decoration:none;font-size:13px}" +
    ".aia-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}.aia-form input{flex:1;min-width:0;padding:10px;font:inherit;font-size:16px;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".aia-note{font-size:11px;opacity:.65;padding:0 12px 8px}";
  document.head.appendChild(st);

  var fab = document.createElement("button"); fab.type = "button"; fab.className = "ac-btn aia-btn";
  var box = document.createElement("div"); box.className = "aia"; box.hidden = true; box.setAttribute("role", "dialog");
  box.innerHTML = '<div class="aia-head"><strong></strong><button type="button" data-a="share"></button><button type="button" data-a="close">&times;</button></div>' +
    '<div class="aia-log" aria-live="polite"></div><form class="aia-form"><input maxlength="500" autocomplete="off"><button class="ac-btn" type="submit"></button></form><div class="aia-note"></div>';
  document.body.appendChild(fab); document.body.appendChild(box);
  var log = box.querySelector(".aia-log"), form = box.querySelector("form"), input = form.querySelector("input"), send = form.querySelector("button");

  function link(href, label) { return '<a href="' + href + '"' + (href === WA ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>"; }
  function say(html, me) {
    var d = document.createElement("div"); d.className = "aia-m" + (me ? " me" : ""); d.innerHTML = html; log.appendChild(d);
    log.scrollTop = me ? log.scrollHeight : d.offsetTop - log.offsetTop - 8;
    return d;
  }
  function welcome() {
    log.innerHTML = "";
    if (courseId()) return say(t("course"));
    say(t("hello") + "<br>" + ["services", "projets", "academy", "blog", "devis"].map(function (r) { return link("#" + r, t(r)); }).join("") + "<br><br>" + t("ask"));
  }
  function refresh() {
    var h = location.hash, hide = /^#(connexion|inscription|facture|verification)/.test(h);
    var s = (courseId() ? "c" + courseId() : "site") + document.documentElement.lang;
    if (s !== scope) { scope = s; history = []; welcome(); }
    if (hide) box.hidden = true;
    fab.hidden = hide || !box.hidden;
    fab.textContent = t("open");
    box.querySelector("strong").textContent = t("title");
    var share = box.querySelector('[data-a="share"]'), old = document.querySelector(".acs-float");
    share.textContent = t("share"); share.hidden = !old || old.hidden;
    var locked = testing();
    input.disabled = send.disabled = locked || busy;
    input.placeholder = locked ? t("locked") : t("ph");
    send.textContent = t("send");
    box.querySelector(".aia-note").textContent = t("note");
  }

  /* le cours est souvent en PDF : on envoie seulement les pages les plus proches de la question */
  async function extract(cid, question) {
    try {
      if (!pages[cid]) {
        var r = await sb.from("course_docs").select("path").eq("course_id", cid).order("position");
        if (!(r.data || []).length) return "";
        if (!window.pdfjsLib) await new Promise(function (res, rej) { var s = document.createElement("script"); s.src = PDFJS + "build/pdf.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "build/pdf.worker.min.js";
        var all = [];
        for (var i = 0; i < r.data.length; i++) {
          var f = await sb.storage.from("course-docs").download(r.data[i].path); if (f.error) continue;
          var pdf = await window.pdfjsLib.getDocument({ data: await f.data.arrayBuffer(), isEvalSupported: false }).promise;
          for (var p = 1; p <= pdf.numPages && all.length < 200; p++) {
            var items = (await (await pdf.getPage(p)).getTextContent()).items;
            all.push(items.map(function (x) { return x.str; }).join(" ").replace(/\s+/g, " ").slice(0, 3000));
          }
        }
        pages[cid] = all;
      }
      var keys = question.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(function (w) { return w.length > 2; });
      return pages[cid].map(function (text) {
        var low = text.toLowerCase();
        return { text: text, score: keys.filter(function (k) { return low.indexOf(k) > -1; }).length };
      }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3).map(function (x) { return x.text; }).join("\n").slice(0, 6000);
    } catch (e) { return ""; }
  }

  async function ask(q) {
    busy = true; refresh(); say(esc(q), true);
    var wait = say(t("wait")), cid = courseId(), mine = scope, data;
    try {
      var headers = { "content-type": "application/json" }, session = null;
      if (sb) session = (await sb.auth.getSession()).data.session;
      if (session) headers.authorization = "Bearer " + session.access_token;
      var res = await fetch(API, { method: "POST", headers: headers, body: JSON.stringify({ message: q, history: history, lang: document.documentElement.lang, visitorId: visitorId(), courseId: cid, extract: cid && session ? await extract(cid, q) : "" }) });
      data = await res.json();
    } catch (e) { data = { error: "busy" }; }
    wait.remove(); busy = false;
    if (mine === scope) {
      if (data.answer) {
        history.push({ role: "user", content: q }, { role: "assistant", content: data.answer });
        var extra = "";
        if (data.cta) extra = "<br><br>" + t("cta") + "<br>" + link("#devis", t("quote")) + link(WA, t("wa")) + (data.visitor && data.left <= 0 ? link("#inscription", t("signup")) : "");
        else if (data.visitor && data.left <= 0) extra = "<br>" + link("#inscription", t("signup")) + link("#devis", t("quote"));
        say(md(data.answer) + extra);
      } else {
        var err = data.error;
        say(t("e_" + (D.fr["e_" + err] ? err : "busy")) + (err === "signup" ? "<br>" + link("#inscription", t("signup")) + link("#devis", t("quote")) : err === "quota" || err === "busy" ? "<br>" + link(WA, t("wa")) : ""));
      }
    }
    refresh();
  }

  fab.addEventListener("click", function () { box.hidden = false; refresh(); });
  box.addEventListener("click", function (e) {
    var a = e.target.getAttribute("data-a");
    if (a === "close") { box.hidden = true; refresh(); }
    else if (a === "share") { var old = document.querySelector(".acs-float"); if (old) old.click(); }
    else if (e.target.tagName === "A" && e.target.getAttribute("href") !== WA && window.innerWidth < 600) { box.hidden = true; refresh(); }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || busy || testing()) return;
    input.value = ""; ask(q);
  });

  /* le test ne s'ouvre que sur demande : on peut réviser avec l'assistant avant */
  var vCours = document.querySelector("#v-cours .wrap");
  function gate() {
    var f = vCours.querySelector("#ac-test"), b = vCours.querySelector(".aia-start");
    if (f && !f.getAttribute("data-gate")) {
      f.setAttribute("data-gate", "1"); f.classList.add("aa-wait");
      if (b) b.remove();
      b = document.createElement("button"); b.type = "button"; b.className = "ac-btn aia-start"; b.textContent = t("start");
      b.addEventListener("click", function () { f.classList.remove("aa-wait"); b.remove(); refresh(); });
      f.parentNode.insertBefore(b, f);
    } else if (!f && b) b.remove();
    refresh();
  }
  if (vCours) new MutationObserver(gate).observe(vCours, { childList: true });
  addEventListener("hashchange", function () { setTimeout(refresh, 0); });
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (vCours) gate(); else refresh();
})();
