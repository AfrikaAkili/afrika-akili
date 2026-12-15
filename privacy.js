/* ===== AFRIKA AKILI : confidentialité, consentement et comptes ===== */
(function () {
  var VERSION = "2026-12-14";
  var sb = window.AA_SB;
  var MAIL = "afrikaakili@gmail.com", TEL = "+229 01 52 98 29 63";
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- le texte ---------- */
  var TX = {
    fr: {
      link: "Politique de confidentialité", title: "Politique de confidentialité", date: "Mise à jour : 14 décembre 2026", close: "Fermer",
      box: "J'ai lu la {a} et j'accepte le traitement de mes données, y compris hors du Bénin.", box_a: "politique de confidentialité",
      need: "Coche la case pour accepter la politique de confidentialité.",
      gate_t: "Avant de continuer", gate_p: "Nous avons publié notre politique de confidentialité. Merci de la lire et de l'accepter.", ok: "Continuer", out: "Se déconnecter",
      fail: "Enregistrement impossible. Vérifie ta connexion et réessaie.",
      body: [
        ["L'essentiel", ["Nous gardons les informations que vous nous donnez pour rendre nos services.", "Nous en tirons des statistiques globales, sans nommer personne.", "Nous ne vendons pas vos données et n'affichons pas de publicité ciblée.", "Vous pouvez à tout moment les consulter, les corriger ou demander leur suppression."]],
        ["1. Responsable", "AKPOLI Noeli S., pour AFRIKA AKILI (Bénin).<br>E-mail : " + MAIL + ". Téléphone et WhatsApp : " + TEL + "."],
        ["2. Données concernées", ["<b>Compte :</b> nom, e-mail, moyen de contact.", "<b>Services :</b> demandes, rendez-vous, devis et factures.", "<b>Academy :</b> inscriptions, réponses, résultats, attestations.", "<b>Blog :</b> vos commentaires et votre nom, visibles par les autres.", "<b>Technique :</b> informations de connexion enregistrées par nos prestataires, et préférences gardées sur votre appareil."], "Les champs obligatoires sont nécessaires au service. Sans eux, nous ne pouvons pas le fournir."],
        ["3. Pourquoi", "Gérer votre compte, répondre à vos demandes, organiser les rendez-vous, envoyer les confirmations et rappels, établir les factures, délivrer les attestations, sécuriser le site et suivre notre activité.<br>Les questions à choix sont corrigées automatiquement. Vous pouvez demander une vérification par une personne.<br>Assistant Kili : votre question est envoyée à Cloudflare pour générer la réponse. Le site ne la conserve pas, il ne garde qu'un compteur de questions et un identifiant anonyme sur votre appareil. Les réponses sont produites par une IA et peuvent contenir des erreurs. N'y écrivez aucune donnée personnelle."],
        ["4. Qui y a accès", "L'équipe autorisée d'AFRIKA AKILI et nos prestataires techniques, notamment Google et Cloudflare. Certaines données sont donc traitées hors du Bénin. Les vidéos YouTube et les messageries comme WhatsApp suivent leurs propres règles.<br>Une personne qui dispose du numéro d'une attestation peut en vérifier l'authenticité."],
        ["5. Combien de temps", ["Compte : jusqu'à 3 ans sans connexion.", "Demandes et rendez-vous : 3 ans.", "Factures : 10 ans (obligations comptables).", "Attestations : 10 ans, pour rester vérifiables.", "Commentaires : jusqu'à leur suppression."]],
        ["6. Vos droits", "Accès, rectification, suppression, opposition, portabilité, retrait de votre consentement. Écrivez-nous en précisant votre demande. Nous pouvons vérifier votre identité. Réponse sous 30 jours.<br>En cas de non-respect de vos droits ou de la confidentialité de vos données, notamment leur divulgation imputable à AFRIKA AKILI, vous pouvez saisir l'APDP (Autorité de Protection des Données à caractère Personnel)."],
        ["7. Mineurs", "Les mineurs utilisent le site avec l'accord d'un parent ou tuteur."]
      ]
    },
    en: {
      link: "Privacy policy", title: "Privacy policy", date: "Updated: 14 December 2026", close: "Close",
      box: "I have read the {a} and I agree to the processing of my data, including outside Benin.", box_a: "privacy policy",
      need: "Tick the box to accept the privacy policy.",
      gate_t: "Before you continue", gate_p: "We have published our privacy policy. Please read and accept it.", ok: "Continue", out: "Sign out",
      fail: "Could not save. Check your connection and try again.",
      body: [
        ["In short", ["We keep the information you give us in order to provide our services.", "We draw overall statistics from it, without naming anyone.", "We do not sell your data and we show no targeted advertising.", "You may view it, correct it or ask for its deletion at any time."]],
        ["1. Who is responsible", "AKPOLI Noeli S., for AFRIKA AKILI (Benin).<br>Email: " + MAIL + ". Phone and WhatsApp: " + TEL + "."],
        ["2. Data concerned", ["<b>Account:</b> name, email, contact details.", "<b>Services:</b> requests, appointments, quotes and invoices.", "<b>Academy:</b> enrolments, answers, results, certificates.", "<b>Blog:</b> your comments and name, visible to others.", "<b>Technical:</b> connection information recorded by our providers, and preferences stored on your device."], "Required fields are necessary for the service. Without them, we cannot provide it."],
        ["3. Why", "To manage your account, answer your requests, organise appointments, send confirmations and reminders, issue invoices and certificates, secure the site and monitor our activity.<br>Multiple-choice questions are marked automatically. You may ask for a person to check them.<br>Kili assistant: your question is sent to Cloudflare to generate the answer. The site does not keep it, only a question counter and an anonymous identifier on your device. Answers are produced by AI and may contain errors. Do not write any personal data in it."],
        ["4. Who has access", "Authorised AFRIKA AKILI staff and our technical providers, including Google and Cloudflare. Some data is therefore processed outside Benin. YouTube videos and messaging services such as WhatsApp follow their own rules.<br>Anyone holding a certificate number can check that it is genuine."],
        ["5. How long", ["Account: up to 3 years without signing in.", "Requests and appointments: 3 years.", "Invoices: 10 years (accounting obligations).", "Certificates: 10 years, so they can be verified.", "Comments: until they are deleted."]],
        ["6. Your rights", "Access, correction, deletion, objection, portability and withdrawal of consent. Write to us and state your request. We may check your identity. We reply within 30 days.<br>If your rights or the confidentiality of your data are not respected, including a disclosure attributable to AFRIKA AKILI, you may refer the matter to the APDP (Benin's Personal Data Protection Authority)."],
        ["7. Minors", "Minors use the site with the consent of a parent or guardian."]
      ]
    }
  };
  function t(k) { return TX[L()][k]; }

  var css = document.createElement("style");
  css.textContent =
    ".pv-ov{position:fixed;inset:0;z-index:1000;background:rgba(3,8,34,.66);display:flex;align-items:center;justify-content:center;padding:12px}" +
    ".pv-ov.top2{z-index:1010}" +
    ".pv-md{background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;width:100%;max-width:640px;max-height:92vh;display:flex;flex-direction:column}" +
    ".pv-hd{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:16px 20px;border-bottom:1px solid var(--line)}" +
    ".pv-hd h2{margin:0;font-size:22px;line-height:1.3}.pv-hd p{margin:4px 0 0;font-size:13px;opacity:.75}" +
    ".pv-bd{overflow:auto;padding:4px 20px 20px;font-size:16px;line-height:1.6}" +
    ".pv-bd h3{margin:18px 0 6px;font-size:17px}.pv-bd ul{margin:0;padding-left:20px}.pv-bd p{margin:6px 0}" +
    ".pv-btn{background:var(--soft);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px 14px;font:inherit;cursor:pointer}" +
    ".pv-btn.main{background:#1f5bff;border-color:#1f5bff;color:#fff;font-weight:600}.pv-btn.bad{background:#b3261e;border-color:#b3261e;color:#fff}.pv-btn[disabled]{opacity:.5;cursor:not-allowed}" +
    ".pv-check{display:flex!important;gap:10px;align-items:flex-start;margin:12px 0;font-size:15px;line-height:1.5}.pv-check input{width:20px!important;height:20px;margin:2px 0 0;flex:none;display:inline-block!important}" +
    ".pv-check a{font-weight:600;color:inherit;text-decoration:underline}" +
    ".pv-foot{font-size:14px;color:inherit}" +
    "#cpt-box{margin:18px 0;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--soft)}#cpt-box summary{cursor:pointer;font-weight:700}" +
    ".cpt-row{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}.cpt-row small{display:block;opacity:.75}" +
    "#cpt-q{display:block;width:100%;margin:10px 0;padding:9px;font:inherit;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:8px}";
  document.head.appendChild(css);

  function overlay(html, second) {
    var ov = document.createElement("div"); ov.className = "pv-ov" + (second ? " top2" : "");
    ov.innerHTML = '<div class="pv-md" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(ov); return ov;
  }

  /* ---------- fenêtre du texte ---------- */
  var reader = null;
  function openPolicy() {
    closePolicy();
    var body = TX[L()].body.map(function (s) {
      var c = Array.isArray(s[1]) ? "<ul><li>" + s[1].join("</li><li>") + "</li></ul>" : "<p>" + s[1] + "</p>";
      return "<h3>" + s[0] + "</h3>" + c + (s[2] ? "<p>" + s[2] + "</p>" : "");
    }).join("");
    reader = overlay('<div class="pv-hd"><div><h2>' + t("title") + "</h2><p>" + t("date") + '</p></div><button type="button" class="pv-btn" data-x>' + t("close") + '</button></div><div class="pv-bd" tabindex="0">' + body + "</div>", true);
    reader.addEventListener("click", function (e) { if (e.target === reader || e.target.hasAttribute("data-x")) closePolicy(); });
    reader.querySelector("[data-x]").focus();
  }
  function closePolicy() {
    if (!reader) return;
    reader.remove(); reader = null;
    if (location.hash === "#confidentialite") history.replaceState(null, "", location.pathname + location.search);
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePolicy(); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-pv]");
    if (a) { e.preventDefault(); openPolicy(); }
  });
  addEventListener("hashchange", function () { if (location.hash === "#confidentialite") openPolicy(); });

  function checkHtml(id) {
    return '<label class="pv-check"><input type="checkbox" id="' + id + '"><span>' +
      t("box").replace("{a}", '<a href="#confidentialite" data-pv>' + t("box_a") + "</a>") + "</span></label>";
  }

  /* ---------- lien en bas du site ---------- */
  var foot = document.querySelector("footer"), footLink = document.createElement("a");
  footLink.href = "#confidentialite"; footLink.className = "pv-foot"; footLink.setAttribute("data-pv", "");
  if (foot) foot.insertBefore(footLink, foot.lastElementChild);

  /* ---------- case à l'inscription ---------- */
  function signupBox() {
    var f = $("f-signup"); if (!f) return;
    var old = $("pv-signup-wrap"), ticked = !!($("pv-signup") && $("pv-signup").checked);
    if (!old) { old = document.createElement("div"); old.id = "pv-signup-wrap"; f.insertBefore(old, $("s-msg")); }
    old.innerHTML = checkHtml("pv-signup");
    $("pv-signup").checked = ticked;
  }
  /* bloque l'envoi avant le code d'inscription si la case n'est pas cochée */
  document.addEventListener("submit", function (e) {
    if (!e.target || e.target.id !== "f-signup") return;
    if ($("pv-signup") && $("pv-signup").checked) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var m = $("s-msg"); if (m) { m.textContent = t("need"); m.className = "acc-msg"; }
  }, true);
  /* la version acceptée part avec la création du compte */
  if (sb) {
    var signUp = sb.auth.signUp.bind(sb.auth);
    sb.auth.signUp = function (c) {
      if ($("pv-signup") && $("pv-signup").checked) {
        c.options = c.options || {}; c.options.data = Object.assign({}, c.options.data, { privacy_version: VERSION });
      }
      return signUp(c);
    };
  }

  /* ---------- comptes déjà créés : une seule fois ---------- */
  var gate = null, gateFor = null;
  function closeGate() { if (gate) gate.remove(); gate = null; gateFor = null; }
  async function askIfNeeded(uid) {
    if (gateFor === uid) return;
    gateFor = uid;
    try {
      var adm = await sb.from("admins").select("user_id").eq("user_id", uid).maybeSingle();
      if (adm.data) return;
      var r = await sb.from("consents").select("version").eq("user_id", uid).eq("version", VERSION).maybeSingle();
      if (r.error || r.data) return;           /* base pas encore installée, ou déjà accepté */
      if (gateFor !== uid) return;
      showGate(uid);
    } catch (e) { gateFor = null; }
  }
  function showGate(uid) {
    if (gate) gate.remove();
    gate = overlay('<div class="pv-hd"><div><h2>' + t("gate_t") + '</h2></div></div><div class="pv-bd"><p>' + t("gate_p") + "</p>" + checkHtml("pv-gate") +
      '<p class="acc-msg" id="pv-gate-msg" role="alert"></p><button type="button" class="pv-btn main" id="pv-gate-ok" disabled>' + t("ok") + '</button> <button type="button" class="pv-btn" id="pv-gate-out">' + t("out") + "</button></div>");
    gate.addEventListener("change", function () { $("pv-gate-ok").disabled = !$("pv-gate").checked; });
    gate.addEventListener("click", async function (e) {
      if (e.target.id === "pv-gate-out") { closeGate(); await sb.auth.signOut(); location.hash = "#accueil"; }
      if (e.target.id === "pv-gate-ok") {
        e.target.disabled = true;
        var r = await sb.from("consents").insert({ user_id: uid, version: VERSION });
        if (r.error && r.error.code !== "23505") { $("pv-gate-msg").textContent = t("fail"); e.target.disabled = false; return; }
        gate.remove(); gate = null;
      }
    });
  }

  /* ---------- admin : comptes ---------- */
  var box = document.createElement("div"); box.id = "cpt-box";
  box.innerHTML = '<details><summary>Comptes et données personnelles</summary><p style="font-size:14px">Supprimer un compte à la demande de la personne. Les factures restent 10 ans.</p>' +
    '<input type="search" id="cpt-q" placeholder="Chercher un nom ou un e-mail"><p class="acc-msg" id="cpt-msg" role="status"></p><div id="cpt-list"></div></details>';
  var accounts = [];
  function q(sel) { return box.querySelector(sel); }
  function say(text, ok) { q("#cpt-msg").textContent = text; q("#cpt-msg").className = "acc-msg" + (ok ? " ok" : ""); }
  function day(d) { return d ? new Date(d).toLocaleDateString("fr-FR") : "jamais"; }
  function drawAccounts() {
    var f = q("#cpt-q").value.trim().toLowerCase(), limit = Date.now() - 3 * 365.25 * 864e5;
    var list = accounts.filter(function (a) { return !f || (a.name + " " + a.email).toLowerCase().indexOf(f) >= 0; });
    q("#cpt-list").innerHTML = list.map(function (a) {
      var idle = new Date(a.last_sign_in_at || a.created_at).getTime() < limit;
      return '<div class="cpt-row"><div><strong>' + esc(a.name || "Sans nom") + "</strong> " + esc(a.email) + "<small>Créé le " + day(a.created_at) + ", dernière connexion : " + day(a.last_sign_in_at) +
        (idle ? " (inactif depuis plus de 3 ans)" : "") + "<br>Factures : " + a.invoices + ", attestations : " + a.certificates + ", politique : " + (a.accepted_at ? "acceptée le " + day(a.accepted_at) : "pas encore acceptée") +
        '</small></div><button type="button" class="pv-btn" data-del="' + esc(a.id) + '">Supprimer</button></div>';
    }).join("") || "<p>Aucun compte.</p>";
  }
  async function loadAccounts() {
    var r = await sb.rpc("admin_accounts");
    if (r.error) { say("Liste indisponible. Avez-vous exécuté le fichier SQL dans Supabase ?"); return; }
    accounts = r.data || []; drawAccounts();
  }
  var WHY = {
    HAS_UPCOMING: "Ce compte a un rendez-vous à venir. Annulez-le d'abord, attendez 5 minutes, puis recommencez.",
    MAIL_PENDING: "Un e-mail de rendez-vous est encore en attente d'envoi. Réessayez dans 5 minutes.",
    IS_ADMIN: "Un compte administrateur ne peut pas être supprimé ici.",
    NO_ACCOUNT: "Ce compte n'existe plus."
  };
  function confirmDelete(a) {
    var ov = overlay('<div class="pv-bd"><h3>Supprimer le compte de ' + esc(a.name || a.email) + " ?</h3><p>" + esc(a.email) + "</p>" +
      "<p>Coordonnées, demandes, rendez-vous et commentaires seront effacés. L'accès sera coupé. <strong>Action définitive.</strong></p>" +
      (a.invoices ? "<p>Ses " + a.invoices + " facture(s) et son nom sont conservés.</p>" : "") +
      (a.certificates ? '<p>Ses ' + a.certificates + ' attestation(s) restent vérifiables.</p><label class="pv-check"><input type="checkbox" id="cpt-cert"><span>Effacer aussi les attestations (la personne l\'a demandé)</span></label>' : "") +
      '<button type="button" class="pv-btn" data-n>Annuler</button> <button type="button" class="pv-btn bad" data-y>Supprimer définitivement</button></div>');
    ov.addEventListener("click", async function (e) {
      if (e.target === ov || e.target.hasAttribute("data-n")) return ov.remove();
      if (!e.target.hasAttribute("data-y")) return;
      var cert = !!(ov.querySelector("#cpt-cert") || {}).checked;
      e.target.disabled = true;
      var r = await sb.rpc("admin_delete_account", { p_user: a.id, p_certificates: cert });
      ov.remove();
      if (r.error) {
        var code = Object.keys(WHY).filter(function (k) { return r.error.message.indexOf(k) >= 0; })[0];
        return say(code ? WHY[code] : "La suppression a échoué : " + r.error.message);
      }
      say("Compte supprimé.", true); loadAccounts();
    });
  }
  q("details").addEventListener("toggle", function () { if (this.open) { say(""); loadAccounts(); } });
  q("#cpt-q").addEventListener("input", drawAccounts);
  box.addEventListener("click", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-del");
    if (!id) return;
    var a = accounts.filter(function (x) { return x.id === id; })[0];
    if (a) confirmDelete(a);
  });
  var esp = $("esp-body");
  function inject() {
    var title = esp.querySelector(".acc-adm-t");
    if (title && box.parentNode !== esp) esp.insertBefore(box, title);
  }

  /* ---------- langue et connexion ---------- */
  function texts() {
    footLink.textContent = t("link");
    signupBox();
    if (reader) openPolicy();
    if (gate) showGate(gateFor);
  }
  new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  texts();
  if (location.hash === "#confidentialite") openPolicy();
  if (esp) { new MutationObserver(inject).observe(esp, { childList: true }); inject(); }
  if (sb) sb.auth.onAuthStateChange(function (ev, session) {
    var uid = session && session.user && session.user.id;
    if (!uid) { closeGate(); accounts = []; box.remove(); q("details").open = false; q("#cpt-list").textContent = ""; return; }
    setTimeout(function () { askIfNeeded(uid); }, 0);   /* jamais d'appel direct dans ce rappel */
  });
})();
