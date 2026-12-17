/* ===== Statistiques : suivi des visites (sans cookie) et tableau de bord admin ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;

  /* ----- suivi des visites : aucune adresse IP, aucun cookie, un identifiant aléatoire local ----- */
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var vid = store.get("aa_vid");
  if (!vid) { vid = ""; var abc = "abcdefghijklmnopqrstuvwxyz0123456789"; for (var i = 0; i < 18; i++) vid += abc[Math.floor(Math.random() * abc.length)]; store.set("aa_vid", vid); }
  var last = "", timer = 0, refSent = false;
  function track() {
    if (store.get("aa_notrack")) return;
    var h = (location.hash || "").slice(1) || "accueil";
    var path = h.replace(/-.*$/, "").replace(/[^a-z0-9_]/gi, "").toLowerCase() || "accueil";
    if (path === "statistiques" || path === last) return;
    last = path;
    var ref = "";
    if (!refSent) { refSent = true; try { var u = new URL(document.referrer); if (u.host && u.host !== location.host) ref = u.host.replace(/^www\./, ""); } catch (e) { } }
    var device = window.matchMedia && matchMedia("(max-width: 820px)").matches ? "mobile" : "desktop";
    try { var p = sb.rpc("track_view", { p_path: path, p_vid: vid, p_device: device, p_ref: ref }); if (p && p.then) p.then(function () { }, function () { }); } catch (e) { }
  }
  function trackSoon() { clearTimeout(timer); timer = setTimeout(track, 400); }
  addEventListener("hashchange", trackSoon);
  trackSoon();

  /* ----- tableau de bord ----- */
  var D = {
    fr: {
      t: "Statistiques", intro: "Des chiffres réels, calculés à partir de ta base de données. Les visites sont comptées sans cookie et sans adresse IP.", loading: "Chargement...", err: "Impossible de charger les statistiques.", denied: "Cette page est réservée à l'administrateur.",
      d7: "7 jours", d30: "30 jours", d90: "90 jours", csv: "Télécharger en CSV", back: "Retour à mon espace",
      visits: "Visites", visitors: "Visiteurs", views: "Pages vues", today: "Visiteurs aujourd'hui", daily: "Visiteurs par jour", top: "Pages les plus vues", devices: "Appareils", sources: "Sources de trafic", none: "Pas encore de données.",
      activity: "Activité de la plateforme", members: "Membres inscrits", new_: "nouveaux", requests: "Demandes de devis", appts: "Rendez-vous", upcoming: "à venir", done: "passés", cancelled: "annulés",
      invoices: "Factures pro forma émises", billed: "Total facturé", academy: "Academy", courses: "formations ouvertes", enroll: "inscriptions", certs: "attestations délivrées", pass: "taux de réussite aux tests",
      content: "Contenu", articles: "articles et publications", projects: "projets", comments: "commentaires approuvés", pending: "à modérer",
      mobile: "Mobile", desktop: "Ordinateur", direct: "Accès direct", st_en_attente: "en attente", st_confirme: "confirmées", st_en_cours: "en cours", st_livre: "livrées", st_annule: "annulées",
      p_accueil: "Accueil", p_agence: "Agence", p_services: "Services", p_projets: "Projets", p_ressources: "Ressources", p_academy: "Academy", p_games: "Games & LAB", p_blog: "Blog", p_contact: "Contact",
      p_post: "Articles et projets", p_cours: "Formations", p_devis: "Devis", p_rendez: "Rendez-vous", p_connexion: "Connexion", p_inscription: "Inscription", p_espace: "Espace client", p_verification: "Vérification",
      csv_h: "Indicateur;Valeur"
    },
    en: {
      t: "Statistics", intro: "Real figures computed from your database. Visits are counted without cookies and without IP addresses.", loading: "Loading...", err: "Could not load the statistics.", denied: "This page is for the administrator only.",
      d7: "7 days", d30: "30 days", d90: "90 days", csv: "Download as CSV", back: "Back to my account",
      visits: "Visits", visitors: "Visitors", views: "Page views", today: "Visitors today", daily: "Visitors per day", top: "Most viewed pages", devices: "Devices", sources: "Traffic sources", none: "No data yet.",
      activity: "Platform activity", members: "Registered members", new_: "new", requests: "Quote requests", appts: "Appointments", upcoming: "upcoming", done: "past", cancelled: "cancelled",
      invoices: "Pro forma invoices issued", billed: "Total billed", academy: "Academy", courses: "open courses", enroll: "enrollments", certs: "certificates issued", pass: "test pass rate",
      content: "Content", articles: "articles and posts", projects: "projects", comments: "approved comments", pending: "to moderate",
      mobile: "Mobile", desktop: "Desktop", direct: "Direct", st_en_attente: "pending", st_confirme: "confirmed", st_en_cours: "in progress", st_livre: "delivered", st_annule: "cancelled",
      p_accueil: "Home", p_agence: "Agency", p_services: "Services", p_projets: "Projects", p_ressources: "Resources", p_academy: "Academy", p_games: "Games & LAB", p_blog: "Blog", p_contact: "Contact",
      p_post: "Articles and projects", p_cours: "Courses", p_devis: "Quote", p_rendez: "Appointments", p_connexion: "Log in", p_inscription: "Sign up", p_espace: "Client area", p_verification: "Verification",
      csv_h: "Indicator;Value"
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nf(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, L() === "en" ? "," : " "); }
  function pname(p) { var v = D[L()]["p_" + p.replace(/_/g, "")]; return v || p; }
  function dm(iso) { var d = String(iso).slice(8, 10) + "/" + String(iso).slice(5, 7); return d; }

  var st = document.createElement("style");
  st.textContent =
    ".st-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin:14px 0}.st-kpi{background:var(--soft);border:1px solid var(--line);border-top:3px solid var(--cyan);border-radius:12px;padding:14px}" +
    ".st-kpi b{display:block;font-size:28px;line-height:1.2}.st-kpi span{font-size:13px;opacity:.75}.st-kpi small{display:block;font-size:12px;opacity:.7;margin-top:4px}" +
    ".st-box{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:16px;margin:14px 0}.st-box h3{margin:0 0 10px}.st-row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px}" +
    ".st-bar{height:8px;border-radius:4px;background:var(--cyan);margin-top:4px}.st-btn{border:1px solid var(--blue);background:var(--blue);color:#fff!important;border-radius:8px;padding:8px 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".st-btn.ghost{background:transparent;color:var(--text)!important}.st-btn.on{background:var(--blue);color:#fff!important}.st-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.st-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media (max-width:700px){.st-two{grid-template-columns:1fr}}";
  document.head.appendChild(st);

  var sec = document.createElement("section"); sec.className = "view"; sec.id = "v-stats"; sec.hidden = true; sec.innerHTML = '<div class="wrap"></div>';
  document.querySelector("main").appendChild(sec);
  var wrap = sec.querySelector(".wrap"), days = 30, data = null;

  function chart(daily) {
    var W = 600, H = 150, pad = 24, max = Math.max.apply(null, daily.map(function (d) { return d.visitors; }).concat([1])), n = daily.length, bw = (W - pad) / n;
    var bars = daily.map(function (d, i) {
      var h = Math.round((H - pad) * d.visitors / max), x = pad + i * bw;
      return '<rect x="' + (x + 1).toFixed(1) + '" y="' + (H - 16 - h) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + h + '" rx="2" fill="#19d3f3"><title>' + dm(d.day) + " : " + d.visitors + "</title></rect>";
    }).join("");
    var step = Math.ceil(n / 8), labels = daily.map(function (d, i) { return i % step === 0 ? '<text x="' + (pad + i * bw).toFixed(1) + '" y="' + (H - 3) + '" font-size="9" fill="currentColor" opacity=".7">' + dm(d.day) + "</text>" : ""; }).join("");
    return '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto" role="img"><text x="0" y="12" font-size="10" fill="currentColor" opacity=".7">' + max + "</text>" + bars + labels + "</svg>";
  }
  function kpi(v, label, sub) { return '<div class="st-kpi"><b>' + v + "</b><span>" + label + "</span>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>"; }
  function list(rows, label, val, fmt) {
    if (!rows.length) return "<p>" + t("none") + "</p>";
    var mx = Math.max.apply(null, rows.map(function (r) { return Number(r[val]); }).concat([1]));
    return rows.map(function (r) { return '<div><div class="st-row"><span>' + esc(fmt ? fmt(r[label]) : r[label]) + "</span><strong>" + nf(r[val]) + '</strong></div><div class="st-bar" style="width:' + Math.round(100 * Number(r[val]) / mx) + '%"></div></div>'; }).join("");
  }

  function draw() {
    var s = data, v = s.visits, st2 = s.requests.by_status || {};
    var stl = Object.keys(st2).map(function (k) { return st2[k] + " " + t("st_" + k); }).join(" , ");
    var totals = (s.invoices.totals || []).map(function (x) { return nf(x.total) + " " + (x.currency === "EUR" ? "\u20AC" : x.currency === "USD" ? "$" : "FCFA"); }).join(" , ") || "0";
    var rate = s.academy.attempts ? Math.round(100 * s.academy.passed / s.academy.attempts) + " %" : "0 %";
    wrap.innerHTML = '<p><a href="#espace">&larr; ' + t("back") + "</a></p><h2>" + t("t") + "</h2><p>" + t("intro") + '</p><div class="st-top">' +
      [7, 30, 90].map(function (d) { return '<button class="st-btn ghost' + (d === days ? " on" : "") + '" type="button" data-days="' + d + '">' + t("d" + d) + "</button>"; }).join("") + '<button class="st-btn" type="button" data-csv="1">' + t("csv") + "</button></div>" +
      "<h3>" + t("visits") + '</h3><div class="st-kpis">' + kpi(nf(v.visitors), t("visitors")) + kpi(nf(v.views), t("views")) + kpi(nf(v.today), t("today")) + "</div>" +
      '<div class="st-box"><h3>' + t("daily") + "</h3>" + chart(v.daily) + '</div><div class="st-two"><div class="st-box"><h3>' + t("top") + "</h3>" + list(v.pages, "path", "views", pname) + '</div><div><div class="st-box"><h3>' + t("devices") + "</h3>" +
      list(v.devices, "device", "visitors", function (d) { return t(d); }) + '</div><div class="st-box"><h3>' + t("sources") + "</h3>" + list(v.refs, "ref", "visitors") + "</div></div></div>" +
      "<h3>" + t("activity") + '</h3><div class="st-kpis">' + kpi(nf(s.members.total), t("members"), "+" + nf(s.members.new) + " " + t("new_")) + kpi(nf(s.requests.total), t("requests"), stl || "") +
      kpi(nf(s.appointments.upcoming), t("appts"), nf(s.appointments.done) + " " + t("done") + " , " + nf(s.appointments.cancelled) + " " + t("cancelled")) + kpi(nf(s.invoices.count), t("invoices"), t("billed") + " : " + totals) +
      kpi(nf(s.academy.courses), t("academy"), nf(s.academy.enrollments) + " " + t("enroll") + " , " + nf(s.academy.certificates) + " " + t("certs") + " , " + rate + " " + t("pass")) +
      kpi(nf(s.content.articles), t("content"), nf(s.content.projects) + " " + t("projects") + " , " + nf(s.content.comments) + " " + t("comments") + " , " + nf(s.content.pending) + " " + t("pending")) + "</div>";
  }
  function csv() {
    var s = data, rows = [[t("visitors"), s.visits.visitors], [t("views"), s.visits.views], [t("members"), s.members.total], [t("requests"), s.requests.total], [t("appts") + " (" + t("upcoming") + ")", s.appointments.upcoming], [t("invoices"), s.invoices.count], [t("academy") + " (" + t("enroll") + ")", s.academy.enrollments], [t("certs"), s.academy.certificates], [t("articles"), s.content.articles], [t("projects"), s.content.projects]];
    (s.invoices.totals || []).forEach(function (x) { rows.push([t("billed") + " " + x.currency, x.total]); });
    s.visits.daily.forEach(function (d) { rows.push([d.day + " , " + t("visitors"), d.visitors]); });
    var text = "\ufeff" + t("csv_h") + "\n" + rows.map(function (r) { return '"' + String(r[0]).replace(/"/g, '""') + '";' + r[1]; }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })); a.download = "statistiques-afrika-akili.csv"; document.body.appendChild(a); a.click(); a.remove();
  }
  async function load() {
    wrap.innerHTML = "<h2>" + t("t") + "</h2><p>" + t("loading") + "</p>";
    var s = null; try { s = (await sb.auth.getSession()).data.session; } catch (e) { s = null; }
    var adm = false;
    if (s) { var a = await sb.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle(); adm = !!(a && a.data); }
    if (!adm) { wrap.innerHTML = "<h2>" + t("t") + "</h2><p>" + t("denied") + '</p><a class="st-btn" href="#connexion">OK</a>'; return; }
    store.set("aa_notrack", "1");
    var r = await sb.rpc("admin_stats", { p_days: days });
    if (r.error || !r.data) { wrap.innerHTML = "<h2>" + t("t") + "</h2><p>" + t("err") + "</p>"; return; }
    data = r.data; draw();
  }
  wrap.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
    if (b.hasAttribute("data-days")) { days = Number(b.getAttribute("data-days")); load(); }
    if (b.hasAttribute("data-csv") && data) csv();
  });

  /* ----- lien dans l'espace administrateur ----- */
  function inject() {
    var h = document.querySelector("#esp-body .acc-adm-t");
    if (h && !$("st-link")) { var a = document.createElement("a"); a.id = "st-link"; a.className = "st-btn"; a.href = "#statistiques"; a.textContent = t("t"); a.style.margin = "0 0 12px"; a.style.display = "inline-block"; h.parentNode.insertBefore(a, h.nextSibling); }
  }
  var esp = $("esp-body"); if (esp) new MutationObserver(inject).observe(esp, { childList: true, subtree: true });

  function route() {
    if ((location.hash || "").slice(1) !== "statistiques") return;
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = v.id !== "v-stats"; });
    document.querySelectorAll("nav a").forEach(function (a) { a.classList.remove("on"); });
    window.scrollTo(0, 0); load();
  }
  new MutationObserver(function () { var l = $("st-link"); if (l) l.textContent = t("t"); if (data && !sec.hidden) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", route);
  route();
})();
