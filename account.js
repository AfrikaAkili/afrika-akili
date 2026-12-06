/* ===== Comptes clients : inscription, connexion, espace client, demande de devis ===== */
(function () {
  var cfg = window.AA || {};
  var VIEWS = ["connexion", "inscription", "espace", "devis"];

  var D = {
    fr: {
      acc_login: "Connexion", acc_space: "Mon espace",
      login_t: "Connexion", login_p: "Heureux de te revoir. Entre ton e-mail et ton mot de passe.",
      email: "Adresse e-mail", password: "Mot de passe", login_btn: "Se connecter",
      no_account: "Pas encore de compte ?", create_account: "Créer un compte",
      signup_t: "Créer un compte", signup_p: "Un compte te permet de demander un devis et de suivre tes commandes. Aucune confirmation par e-mail n'est nécessaire.",
      full_name: "Nom complet", contact_type: "Où peut-on te joindre ?", contact_value: "Ton contact",
      wa: "WhatsApp", tg: "Telegram", dc: "Discord",
      pw_hint: "Au moins 8 caractères", signup_btn: "Créer mon compte",
      have_account: "Déjà un compte ?", login_link: "Se connecter",
      logout: "Se déconnecter", hello: "Bonjour", new_quote: "Demander un devis",
      my_requests: "Mes demandes", none_yet: "Aucune demande pour le moment. Ta première demande de devis apparaîtra ici avec son statut.",
      admin_tag: "Administrateur",
      kind_devis: "Devis", kind_commande: "Commande",
      st_en_attente: "En attente", st_confirme: "Confirmé", st_en_cours: "En cours", st_livre: "Livré", st_annule: "Annulé",
      file_open: "Fichier joint",
      quote_t: "Demander un devis", quote_p: "Écris avec tes mots le service que tu veux. Nous te répondons avec le prix et les moyens de paiement, puis nous confirmons ta demande.",
      service_label: "Service voulu", service_ph: "Ex : site web pour mon entreprise, logo, vidéo...",
      need_label: "Décris ton besoin", need_ph: "Explique ce que tu veux, le délai, le public visé...",
      file_label: "Lien vers un fichier volumineux (facultatif)", file_ph: "https://... (Drive, Dropbox, WeTransfer)",
      send: "Envoyer ma demande", sent: "Demande envoyée. Elle apparaît dans ton espace avec le statut « En attente ».",
      loading: "Chargement...", need_login: "Connecte-toi pour continuer.",
      err_login: "E-mail ou mot de passe incorrect.", err_exists: "Un compte existe déjà avec cet e-mail. Connecte-toi.",
      err_contact: "Vérifie ton contact (WhatsApp, Telegram ou Discord) : il est obligatoire.",
      err_pw: "Le mot de passe doit contenir au moins 8 caractères.", err_email: "Cette adresse e-mail n'est pas valide.",
      err_rate: "Trop de tentatives. Réessaie dans quelques minutes.", err_generic: "Une erreur est survenue",
      err_fields: "Merci de remplir le service voulu et ton besoin (au moins quelques mots).",
      err_link: "Le lien doit commencer par http:// ou https://.", err_lib: "Le service de comptes n'est pas disponible pour le moment.",
      signup_ok_login: "Compte créé. Connecte-toi pour continuer.",
      adm_t: "Administration : toutes les demandes", adm_all: "Toutes", adm_none: "Aucune demande dans ce filtre.", client_l: "Client",
      step_ph: "Nouvelle étape (ex : maquette validée)", add_step: "Ajouter", del_step: "Supprimer", my_own: "Mes propres demandes"
    },
    en: {
      acc_login: "Log in", acc_space: "My account",
      login_t: "Log in", login_p: "Good to see you again. Enter your e-mail and password.",
      email: "E-mail address", password: "Password", login_btn: "Log in",
      no_account: "No account yet?", create_account: "Create an account",
      signup_t: "Create an account", signup_p: "An account lets you request a quote and follow your orders. No e-mail confirmation is needed.",
      full_name: "Full name", contact_type: "Where can we reach you?", contact_value: "Your contact",
      wa: "WhatsApp", tg: "Telegram", dc: "Discord",
      pw_hint: "At least 8 characters", signup_btn: "Create my account",
      have_account: "Already have an account?", login_link: "Log in",
      logout: "Log out", hello: "Hello", new_quote: "Request a quote",
      my_requests: "My requests", none_yet: "No requests yet. Your first quote request will appear here with its status.",
      admin_tag: "Administrator",
      kind_devis: "Quote", kind_commande: "Order",
      st_en_attente: "Pending", st_confirme: "Confirmed", st_en_cours: "In progress", st_livre: "Delivered", st_annule: "Cancelled",
      file_open: "Attached file",
      quote_t: "Request a quote", quote_p: "Describe in your own words the service you want. We reply with the price and payment options, then confirm your request.",
      service_label: "Service wanted", service_ph: "E.g. website for my business, logo, video...",
      need_label: "Describe your need", need_ph: "Explain what you want, the deadline, the audience...",
      file_label: "Link to a large file (optional)", file_ph: "https://... (Drive, Dropbox, WeTransfer)",
      send: "Send my request", sent: "Request sent. It now shows in your account with the status \"Pending\".",
      loading: "Loading...", need_login: "Log in to continue.",
      err_login: "Incorrect e-mail or password.", err_exists: "An account already exists with this e-mail. Please log in.",
      err_contact: "Check your contact (WhatsApp, Telegram or Discord): it is required.",
      err_pw: "The password must contain at least 8 characters.", err_email: "This e-mail address is not valid.",
      err_rate: "Too many attempts. Try again in a few minutes.", err_generic: "Something went wrong",
      err_fields: "Please fill in the service wanted and your need (a few words at least).",
      err_link: "The link must start with http:// or https://.", err_lib: "The account service is not available right now.",
      signup_ok_login: "Account created. Log in to continue.",
      adm_t: "Administration: all requests", adm_all: "All", adm_none: "No request in this filter.", client_l: "Client",
      step_ph: "New step (e.g. mockup approved)", add_step: "Add", del_step: "Delete", my_own: "My own requests"
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  var sb = null;
  try { if (window.supabase && cfg.url && cfg.key) sb = window.supabase.createClient(cfg.url, cfg.key); } catch (e) { sb = null; }
  window.AA_SB = sb;
  var cur = null, ready = false, next = "espace", cache = null, admFilter = "all";

  /* ----- styles propres aux comptes ----- */
  var st = document.createElement("style");
  st.textContent =
    ".accbtn{display:inline-block;background:var(--blue);color:#fff!important;text-decoration:none;padding:6px 12px;border-radius:8px;font-size:13px;font-weight:600;white-space:nowrap}" +
    ".acc-card{max-width:520px;margin:0 auto;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:22px}" +
    ".acc-card h2{margin-top:0}.acc-card label{display:block;margin:14px 0 0;font-weight:600;font-size:14px}" +
    ".acc-card input,.acc-card select,.acc-card textarea{display:block;width:100%;margin-top:6px;padding:11px 12px;font:inherit;font-weight:400;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".acc-card textarea{min-height:130px;resize:vertical}" +
    ".acc-card input:focus,.acc-card select:focus,.acc-card textarea:focus{outline:2px solid var(--blue);outline-offset:1px}" +
    ".acc-card .btn{margin-top:18px;border:0;cursor:pointer;font:inherit;font-weight:600}.acc-card .btn[disabled]{opacity:.6;cursor:wait}" +
    ".acc-msg{min-height:20px;margin:12px 0 0;font-size:14px;color:#c0392b}.acc-msg.ok{color:#1c8a4a}" +
    ".acc-alt{margin:16px 0 0;font-size:14px}.acc-alt a{color:var(--blue);font-weight:600}.acc-hint{font-size:12px;font-weight:400;opacity:.7}" +
    ".acc-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:flex-start}" +
    ".acc-head h2{margin:0 0 4px}.acc-sub{margin:0;opacity:.8}.acc-actions{display:flex;gap:8px;flex-wrap:wrap}" +
    ".acc-actions .btn{border:1px solid var(--blue);cursor:pointer;font:inherit;font-weight:600;padding:10px 16px}" +
    ".acc-actions .btn:not(.ghost){background:var(--blue);color:#fff}" +
    ".acc-tag{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:var(--gold);color:#1a1405;font-size:12px;font-weight:700}" +
    ".acc-req{background:var(--soft);border:1px solid var(--line);border-left:3px solid var(--cyan);border-radius:10px;padding:14px;margin:12px 0}" +
    ".acc-req-top{display:flex;justify-content:space-between;gap:10px;align-items:center}" +
    ".acc-small{margin:4px 0 8px;font-size:13px;opacity:.7}.acc-req p{margin:6px 0}" +
    ".acc-badge{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;color:#fff}" +
    ".st-en_attente{background:#b8860b}.st-confirme{background:#1c8a4a}.st-en_cours{background:#1f5bff}.st-livre{background:#0e8fa8}.st-annule{background:#6b7280}" +
    ".acc-steps{list-style:none;padding:0;margin:10px 0 0;font-size:14px}.acc-steps li{padding:3px 0 3px 22px;position:relative}" +
    ".acc-steps li:before{content:'';position:absolute;left:0;top:9px;width:11px;height:11px;border-radius:50%;border:2px solid var(--cyan)}" +
    ".acc-steps li.done:before{background:var(--cyan)}" +
    ".acc-adm-t{margin-top:28px;padding-top:18px;border-top:2px solid var(--gold)}" +
    ".acc-sel,.acc-in{padding:8px 10px;font:inherit;font-size:14px;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".acc-stp{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:3px 0;font-size:14px}.acc-stp input{margin-right:6px}" +
    ".acc-x{border:0;background:none;color:#c0392b;cursor:pointer;font-weight:700;padding:2px 8px}" +
    ".acc-add{display:flex;gap:8px;margin-top:10px}.acc-add .acc-in{flex:1;min-width:0}" +
    ".acc-addb{border:1px solid var(--blue);background:var(--blue);color:#fff;border-radius:8px;padding:8px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}" +
    "@media (max-width:460px){.logo span{display:none}}";
  document.head.appendChild(st);

  /* ----- vues ----- */
  var main = document.querySelector("main");
  function addView(name, html) {
    var s = document.createElement("section");
    s.className = "view"; s.id = "v-" + name; s.hidden = true; s.innerHTML = html;
    main.appendChild(s);
  }
  addView("connexion",
    '<div class="wrap"><div class="acc-card"><h2 data-t="login_t"></h2><p data-t="login_p"></p>' +
    '<form id="f-login" novalidate><label><span data-t="email"></span><input type="email" id="l-email" autocomplete="email"></label>' +
    '<label><span data-t="password"></span><input type="password" id="l-pass" autocomplete="current-password"></label>' +
    '<p class="acc-msg" id="l-msg" role="alert"></p><button class="btn" type="submit" data-t="login_btn"></button></form>' +
    '<p class="acc-alt"><span data-t="no_account"></span> <a href="#inscription" data-t="create_account"></a></p></div></div>');
  addView("inscription",
    '<div class="wrap"><div class="acc-card"><h2 data-t="signup_t"></h2><p data-t="signup_p"></p>' +
    '<form id="f-signup" novalidate><label><span data-t="full_name"></span><input type="text" id="s-name" autocomplete="name"></label>' +
    '<label><span data-t="email"></span><input type="email" id="s-email" autocomplete="email"></label>' +
    '<label><span data-t="password"></span> <span class="acc-hint" data-t="pw_hint"></span><input type="password" id="s-pass" autocomplete="new-password"></label>' +
    '<label><span data-t="contact_type"></span><select id="s-ct"><option value="whatsapp" data-t="wa"></option><option value="telegram" data-t="tg"></option><option value="discord" data-t="dc"></option></select></label>' +
    '<label><span data-t="contact_value"></span><input type="text" id="s-cv"></label>' +
    '<p class="acc-msg" id="s-msg" role="alert"></p><button class="btn" type="submit" data-t="signup_btn"></button></form>' +
    '<p class="acc-alt"><span data-t="have_account"></span> <a href="#connexion" data-t="login_link"></a></p></div></div>');
  addView("espace", '<div class="wrap"><div id="esp-body"></div></div>');
  addView("devis",
    '<div class="wrap"><div class="acc-card"><h2 data-t="quote_t"></h2><p data-t="quote_p"></p>' +
    '<form id="f-quote" novalidate><label><span data-t="service_label"></span><input type="text" id="q-service" data-tp="service_ph"></label>' +
    '<label><span data-t="need_label"></span><textarea id="q-msg" data-tp="need_ph"></textarea></label>' +
    '<label><span data-t="file_label"></span><input type="url" id="q-file" data-tp="file_ph"></label>' +
    '<p class="acc-msg" id="q-msg-out" role="alert"></p><button class="btn" type="submit" data-t="send"></button></form></div></div>');

  /* bouton de compte dans l'en-tête */
  var accBtn = document.createElement("a");
  accBtn.id = "accBtn"; accBtn.className = "accbtn"; accBtn.href = "#connexion";
  var tools = document.querySelector(".tools");
  if (tools) tools.insertBefore(accBtn, tools.firstChild);

  /* les boutons « Demander un devis » mènent au formulaire */
  document.querySelectorAll('a[data-i18n="cta_quote"]').forEach(function (a) { a.setAttribute("href", "#devis"); });

  function applyTexts() {
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    document.querySelectorAll("[data-tp]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-tp"))); });
    accBtn.textContent = cur ? t("acc_space") : t("acc_login");
    accBtn.setAttribute("href", cur ? "#espace" : "#connexion");
    setCvPlaceholder();
    if (cache && !$("v-espace").hidden) drawEspace();
  }
  function setCvPlaceholder() {
    var ct = $("s-ct"), cv = $("s-cv");
    if (!ct || !cv) return;
    cv.setAttribute("placeholder", ct.value === "whatsapp" ? "+229 01 00 00 00 00" : ct.value === "telegram" ? "@pseudo" : "pseudo");
  }
  function msg(id, text, ok) { var m = $(id); m.textContent = text || ""; m.className = "acc-msg" + (ok ? " ok" : ""); }
  function go(h) { location.hash = "#" + h; }
  function errText(e) {
    var m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return t("err_login");
    if (/already registered|already exists/i.test(m)) return t("err_exists");
    if (/database error saving new user/i.test(m)) return t("err_contact");
    if (/password should be|weak password/i.test(m)) return t("err_pw");
    if (/valid email|invalid format|unable to validate email/i.test(m)) return t("err_email");
    if (/rate limit|too many/i.test(m)) return t("err_rate");
    return t("err_generic") + (m ? " (" + m + ")" : "");
  }
  function busy(form, on) { var b = form.querySelector("button[type=submit]"); if (b) b.disabled = on; }

  /* ----- routage des pages de compte ----- */
  function handle() {
    var h = (location.hash || "").slice(1);
    if (VIEWS.indexOf(h) < 0) return;
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = v.id !== "v-" + h; });
    document.querySelectorAll("nav a").forEach(function (a) { a.classList.remove("on"); });
    window.scrollTo(0, 0);
    var guarded = h === "espace" || h === "devis";
    if (guarded && !ready) { if (h === "espace") $("esp-body").textContent = t("loading"); return; }
    if (guarded && !cur) { next = h; go("connexion"); msg("l-msg", t("need_login")); return; }
    if ((h === "connexion" || h === "inscription") && cur) { go("espace"); return; }
    if (h === "espace") loadEspace();
    if (h === "devis") msg("q-msg-out", "");
  }

  /* ----- inscription ----- */
  $("s-ct").addEventListener("change", setCvPlaceholder);
  $("f-signup").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (!sb) return msg("s-msg", t("err_lib"));
    var name = $("s-name").value.trim(), email = $("s-email").value.trim(), pass = $("s-pass").value;
    var ct = $("s-ct").value, cv = $("s-cv").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return msg("s-msg", t("err_email"));
    if (pass.length < 8) return msg("s-msg", t("err_pw"));
    if (cv.length < 3) return msg("s-msg", t("err_contact"));
    msg("s-msg", ""); busy(ev.target, true);
    try {
      var r = await sb.auth.signUp({ email: email, password: pass, options: { data: { full_name: name, contact_type: ct, contact_value: cv } } });
      if (r.error) msg("s-msg", errText(r.error));
      else if (r.data && r.data.session) { cur = r.data.session; applyTexts(); next = "espace"; go("espace"); }
      else { go("connexion"); msg("l-msg", t("signup_ok_login"), true); }
    } catch (e) { msg("s-msg", errText(e)); }
    busy(ev.target, false);
  });

  /* ----- connexion ----- */
  $("f-login").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (!sb) return msg("l-msg", t("err_lib"));
    var email = $("l-email").value.trim(), pass = $("l-pass").value;
    if (!/^\S+@\S+\.\S+$/.test(email)) return msg("l-msg", t("err_email"));
    if (!pass) return msg("l-msg", t("err_login"));
    msg("l-msg", ""); busy(ev.target, true);
    try {
      var r = await sb.auth.signInWithPassword({ email: email, password: pass });
      if (r.error) msg("l-msg", errText(r.error));
      else { cur = r.data.session; applyTexts(); $("l-pass").value = ""; var n = next; next = "espace"; go(n); }
    } catch (e) { msg("l-msg", errText(e)); }
    busy(ev.target, false);
  });

  /* ----- demande de devis ----- */
  $("f-quote").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (!sb || !cur) return msg("q-msg-out", t("need_login"));
    var service = $("q-service").value.trim(), need = $("q-msg").value.trim(), link = $("q-file").value.trim();
    if (service.length < 2 || need.length < 5) return msg("q-msg-out", t("err_fields"));
    if (link && !/^https?:\/\//i.test(link)) return msg("q-msg-out", t("err_link"));
    msg("q-msg-out", ""); busy(ev.target, true);
    try {
      var r = await sb.from("requests").insert({ user_id: cur.user.id, kind: "devis", service: service, message: need, file_link: link || null });
      if (r.error) msg("q-msg-out", errText(r.error));
      else {
        msg("q-msg-out", t("sent"), true);
        $("q-service").value = ""; $("q-msg").value = ""; $("q-file").value = "";
        setTimeout(function () { if ((location.hash || "") === "#devis") go("espace"); }, 1400);
      }
    } catch (e) { msg("q-msg-out", errText(e)); }
    busy(ev.target, false);
  });

  /* ----- espace client ----- */
  async function loadEspace(quiet) {
    var body = $("esp-body");
    if (!quiet) body.textContent = t("loading");
    try {
      var uid = cur.user.id;
      var p = await sb.from("profiles").select("full_name,contact_type,contact_value").eq("id", uid).maybeSingle();
      var a = await sb.from("admins").select("user_id").eq("user_id", uid).maybeSingle();
      var r = await sb.from("requests").select("id,kind,service,message,file_link,status,created_at").eq("user_id", uid).order("created_at", { ascending: false });
      var reqs = r.data || [], steps = [];
      if (reqs.length) {
        var s = await sb.from("order_steps").select("id,request_id,label,done").in("request_id", reqs.map(function (x) { return x.id; })).order("id");
        steps = s.data || [];
      }
      cache = { profile: p.data || {}, admin: !!(a && a.data), reqs: reqs, steps: steps, adm: null };
      if (cache.admin) {
        var ar = await sb.from("requests").select("id,user_id,kind,service,message,file_link,status,created_at").order("created_at", { ascending: false });
        var ap = await sb.from("profiles").select("id,full_name,contact_type,contact_value");
        var areqs = ar.data || [], asteps = [], pmap = {};
        (ap.data || []).forEach(function (x) { pmap[x.id] = x; });
        if (areqs.length) {
          var as = await sb.from("order_steps").select("id,request_id,label,done").in("request_id", areqs.map(function (x) { return x.id; })).order("id");
          asteps = as.data || [];
        }
        cache.adm = { reqs: areqs, steps: asteps, profs: pmap };
      }
      drawEspace();
    } catch (e) { body.textContent = errText(e); }
  }
  function drawEspace() {
    var body = $("esp-body"), c = cache, p = c.profile, names = { whatsapp: "WhatsApp", telegram: "Telegram", discord: "Discord" };
    var html = '<div class="acc-head"><div><h2>' + t("hello") + " " + esc(p.full_name || "") + '</h2><p class="acc-sub">' +
      esc(names[p.contact_type] || "") + " : " + esc(p.contact_value || "") +
      (c.admin ? '<span class="acc-tag">' + t("admin_tag") + "</span>" : "") + "</p></div>" +
      '<div class="acc-actions"><a class="btn" href="#devis">' + t("new_quote") + '</a><button class="btn ghost" id="esp-out" type="button">' + t("logout") + "</button></div></div>" +
      (c.adm ? admHtml(c.adm) : "") + "<h3>" + t(c.adm ? "my_own" : "my_requests") + "</h3>";
    if (!c.reqs.length) html += "<p>" + t("none_yet") + "</p>";
    c.reqs.forEach(function (q) {
      var date = new Date(q.created_at).toLocaleDateString(L() === "en" ? "en-GB" : "fr-FR");
      var mine = c.steps.filter(function (s) { return s.request_id === q.id; });
      html += '<div class="acc-req"><div class="acc-req-top"><strong>' + esc(q.service || "") + '</strong><span class="acc-badge st-' + esc(q.status) + '">' + t("st_" + q.status) + "</span></div>" +
        '<p class="acc-small">' + t("kind_" + q.kind) + " , " + date + "</p><p>" + esc(q.message).replace(/\n/g, "<br>") + "</p>" +
        (q.file_link && /^https?:\/\//i.test(q.file_link) ? '<p><a href="' + esc(q.file_link) + '" target="_blank" rel="noopener noreferrer">' + t("file_open") + "</a></p>" : "") +
        (mine.length ? '<ul class="acc-steps">' + mine.map(function (s) { return '<li class="' + (s.done ? "done" : "") + '">' + esc(s.label) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
    });
    body.innerHTML = html;
    $("esp-out").addEventListener("click", function () { if (sb) sb.auth.signOut().then(function () { cur = null; cache = null; applyTexts(); go("accueil"); }); });
  }


  var STATUSES = ["en_attente", "confirme", "en_cours", "livre", "annule"];
  function contactLink(type, val) {
    var v = (val || "").trim();
    if (type === "whatsapp") {
      var d = v.replace(/\D/g, "");
      if (!d) return esc(v);
      if (d.indexOf("229") !== 0 && d.length === 10) d = "229" + d;
      return '<a href="https://wa.me/' + d + '" target="_blank" rel="noopener noreferrer">WhatsApp ' + esc(v) + "</a>";
    }
    if (type === "telegram") {
      var h = v.replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "");
      return h ? '<a href="https://t.me/' + h + '" target="_blank" rel="noopener noreferrer">Telegram @' + h + "</a>" : esc(v);
    }
    return "Discord " + esc(v);
  }
  function admHtml(a) {
    var list = a.reqs.filter(function (q) { return admFilter === "all" || q.status === admFilter; });
    var html = '<h3 class="acc-adm-t">' + t("adm_t") + " (" + a.reqs.length + ")</h3>" +
      '<p><select id="adm-filter" class="acc-sel"><option value="all">' + t("adm_all") + "</option>" +
      STATUSES.map(function (x) { return '<option value="' + x + '"' + (x === admFilter ? " selected" : "") + ">" + t("st_" + x) + "</option>"; }).join("") + "</select></p>";
    if (!list.length) html += "<p>" + t("adm_none") + "</p>";
    list.forEach(function (q) {
      var pr = a.profs[q.user_id] || {};
      var date = new Date(q.created_at).toLocaleDateString(L() === "en" ? "en-GB" : "fr-FR");
      var mine = a.steps.filter(function (s) { return s.request_id === q.id; });
      html += '<div class="acc-req"><div class="acc-req-top"><strong>' + esc(q.service || "") + "</strong>" +
        '<select class="acc-sel" data-st="' + q.id + '">' + STATUSES.map(function (x) { return '<option value="' + x + '"' + (x === q.status ? " selected" : "") + ">" + t("st_" + x) + "</option>"; }).join("") + "</select></div>" +
        '<p class="acc-small">' + t("client_l") + " : " + esc(pr.full_name || "?") + " , " + contactLink(pr.contact_type, pr.contact_value) + " , " + date + "</p>" +
        "<p>" + esc(q.message).replace(/\n/g, "<br>") + "</p>" +
        (q.file_link && /^https?:\/\//i.test(q.file_link) ? '<p><a href="' + esc(q.file_link) + '" target="_blank" rel="noopener noreferrer">' + t("file_open") + "</a></p>" : "") +
        mine.map(function (s) {
          return '<div class="acc-stp"><label><input type="checkbox" data-step="' + s.id + '"' + (s.done ? " checked" : "") + "> " + esc(s.label) + '</label><button type="button" class="acc-x" data-delstep="' + s.id + '" aria-label="' + t("del_step") + '">x</button></div>';
        }).join("") +
        '<div class="acc-add"><input type="text" class="acc-in" data-newstep="' + q.id + '" placeholder="' + t("step_ph") + '"><button type="button" class="acc-addb" data-addstep="' + q.id + '">' + t("add_step") + "</button></div></div>";
    });
    return html;
  }
  async function admAct(fn) {
    try { var r = await fn(); if (r && r.error) alert(errText(r.error)); } catch (e) { alert(errText(e)); }
    loadEspace(true);
  }
  $("esp-body").addEventListener("change", function (ev) {
    var el = ev.target;
    if (!sb || !cache || !cache.admin) return;
    if (el.id === "adm-filter") { admFilter = el.value; drawEspace(); return; }
    if (el.hasAttribute("data-st")) admAct(function () { return sb.from("requests").update({ status: el.value }).eq("id", Number(el.getAttribute("data-st"))); });
    else if (el.hasAttribute("data-step")) admAct(function () { return sb.from("order_steps").update({ done: el.checked }).eq("id", Number(el.getAttribute("data-step"))); });
  });
  $("esp-body").addEventListener("click", function (ev) {
    var el = ev.target;
    if (!sb || !cache || !cache.admin || !el.getAttribute) return;
    if (el.hasAttribute("data-delstep")) admAct(function () { return sb.from("order_steps").delete().eq("id", Number(el.getAttribute("data-delstep"))); });
    else if (el.hasAttribute("data-addstep")) {
      var rid = Number(el.getAttribute("data-addstep")), inp = el.parentNode.querySelector("[data-newstep]"), label = inp ? inp.value.trim() : "";
      if (label.length < 2) return;
      admAct(function () { return sb.from("order_steps").insert({ request_id: rid, label: label }); });
    }
  });

  /* ----- session ----- */
  if (sb) {
    sb.auth.getSession().then(function (r) { cur = (r.data && r.data.session) || null; ready = true; applyTexts(); handle(); }).catch(function () { ready = true; applyTexts(); handle(); });
    sb.auth.onAuthStateChange(function (ev, s) {
      cur = s || null; ready = true; applyTexts();
      if (ev === "SIGNED_OUT") { cache = null; var h = (location.hash || "").slice(1); if (h === "espace" || h === "devis") go("accueil"); }
    });
  } else { ready = true; }

  new MutationObserver(applyTexts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", handle);
  applyTexts();
  handle();
})();
