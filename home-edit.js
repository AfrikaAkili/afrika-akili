/* ===== Accueil modifiable par l'admin : bouton « Modifier l'accueil » (textes FR, anglais automatique) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb || typeof T === "undefined" || typeof render !== "function") return;

  var FIELDS = [
    ["Bandeau d'accueil", [["hero_kicker", "Petit titre au-dessus", 1], ["hero_title", "Grand titre", 2], ["hero_sub", "Sous-titre", 3], ["cta_quote", "Bouton 1", 1], ["cta_services", "Bouton 2", 1]]],
    ["Notre point de départ", [["story_t", "Titre", 1], ["story_p1", "Paragraphe 1", 5], ["story_p2", "Paragraphe 2", 5]]],
    ["Mission", [["mission_t", "Titre", 1], ["mission_p", "Texte", 3], ["verbs_0_t", "Carte 1 : titre", 1], ["verbs_0_d", "Carte 1 : texte", 2], ["verbs_1_t", "Carte 2 : titre", 1], ["verbs_1_d", "Carte 2 : texte", 2], ["verbs_2_t", "Carte 3 : titre", 1], ["verbs_2_d", "Carte 3 : texte", 2], ["verbs_3_t", "Carte 4 : titre", 1], ["verbs_3_d", "Carte 4 : texte", 2]]],
    ["Vision", [["vision_t", "Titre", 1], ["vision_p", "Texte", 3], ["values", "Valeurs", 2]]],
    ["Services et accueil", [["all_services", "Bouton « Tous les services »", 1], ["welcome", "Message de bienvenue", 3]]],
    ["Contact", [["contact_p", "Texte de la page Contact", 2], ["wa_label", "Bouton WhatsApp", 1]]],
    ["Menu", [["nav_home", "Accueil", 1], ["nav_agency", "Agence", 1], ["nav_services", "Services", 1], ["nav_projects", "Projets", 1], ["nav_resources", "Ressources", 1], ["nav_academy", "Academy", 1], ["nav_games", "Games", 1], ["nav_blog", "Blog", 1], ["nav_contact", "Contact", 1]]]
  ];
  var KEYS = [];
  FIELDS.forEach(function (g) { g[1].forEach(function (f) { KEYS.push(f[0]); }); });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function slot(key) { var m = /^verbs_(\d)_(t|d)$/.exec(key); return m ? { v: +m[1], i: m[2] === "t" ? 0 : 1 } : null; }
  function get(l, key) { var s = slot(key); if (s) { var raw = T[l].verbs[s.v][s.i]; return String(raw).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&"); } return T[l][key]; }
  function put(l, key, v) { var s = slot(key); if (s) T[l].verbs[s.v][s.i] = esc(v); else T[l][key] = v; }

  var ORIG = { fr: {}, en: {} };
  ["fr", "en"].forEach(function (l) { KEYS.forEach(function (k) { ORIG[l][k] = get(l, k); }); });

  var rows = {}, isAdmin = false, busy = false;

  function applyAll() {
    ["fr", "en"].forEach(function (l) { KEYS.forEach(function (k) { put(l, k, ORIG[l][k]); }); });
    Object.keys(rows).forEach(function (k) {
      if (KEYS.indexOf(k) < 0) return;
      put("fr", k, rows[k].fr);
      if (rows[k].en) put("en", k, rows[k].en);
    });
    render();
  }
  function store(list) {
    rows = {}; (list || []).forEach(function (r) { rows[r.key] = { fr: r.fr, en: r.en }; });
    try { localStorage.setItem("aa_texts", JSON.stringify(list || [])); } catch (e) {}
    applyAll();
  }
  async function refresh() {
    var r = await sb.from("site_texts").select("key,fr,en");
    if (r && !r.error && r.data) store(r.data);
  }
  try { var cache = JSON.parse(localStorage.getItem("aa_texts") || "null"); if (cache && cache.length) store(cache); } catch (e) {}
  refresh().catch(function () {});

  /* ----- admin ----- */
  async function checkAdmin() {
    var s = null; try { s = (await sb.auth.getSession()).data.session; } catch (e) { s = null; }
    isAdmin = false;
    if (s) { var a = await sb.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle(); isAdmin = !!(a && a.data); }
    mount();
  }
  function mount() {
    var old = $("he-bar"); if (old) old.remove();
    if (!isAdmin) return;
    var host = document.querySelector("#v-accueil > .wrap"); if (!host) return;
    var bar = document.createElement("p"); bar.id = "he-bar";
    bar.innerHTML = '<button type="button" class="he-btn" id="he-open">Modifier l\'accueil</button>';
    host.insertBefore(bar, host.firstChild);
    $("he-open").onclick = openForm;
  }
  checkAdmin().catch(function () {});
  try { sb.auth.onAuthStateChange(function () { setTimeout(function () { checkAdmin().catch(function () {}); }, 300); }); } catch (e) {}

  var st = document.createElement("style");
  st.textContent = ".he-btn{border:1px solid var(--blue);background:var(--blue);color:#fff;border-radius:8px;padding:9px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}.he-btn.ghost{background:transparent;color:var(--text)}.he-btn.red{background:transparent;color:#c0392b;border-color:#c0392b}.he-btn[disabled]{opacity:.6;cursor:wait}" +
    ".he-ov{position:fixed;inset:0;z-index:200;background:rgba(2,6,28,.7);display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}.he-md{width:100%;max-width:760px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px}" +
    ".he-md h3{margin:18px 0 6px;font-size:18px}.he-md h3:first-child{margin-top:0}.he-md label{display:block;margin:12px 0 0;font-weight:600;font-size:14px}.he-md textarea{width:100%;padding:9px 10px;font:inherit;color:var(--text);background:var(--soft);border:1px solid var(--line);border-radius:8px;margin-top:4px;resize:vertical}" +
    ".he-md details{margin-top:4px;font-size:13px}.he-md summary{cursor:pointer;opacity:.8}.he-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;position:sticky;bottom:0;background:var(--bg);padding:10px 0}.he-msg{min-height:20px;font-size:14px;color:#c0392b}.he-msg.ok{color:#1c8a4a}.he-x{background:none;border:0;color:#c0392b;cursor:pointer;font:inherit;font-size:12px;padding:0 0 0 8px}";
  document.head.appendChild(st);

  function openForm() {
    var h = '<h3>Modifier l\'accueil</h3><p class="he-note">Écris en français. L\'anglais se traduit tout seul en quelques minutes ; tu peux le corriger à la main sous chaque champ.</p>';
    FIELDS.forEach(function (g) {
      h += "<h3>" + g[0] + "</h3>";
      g[1].forEach(function (f) {
        var k = f[0];
        h += '<label>' + f[1] + (rows[k] ? '<button type="button" class="he-x" data-reset="' + k + '">Rétablir l\'original</button>' : "") +
          '<textarea rows="' + f[2] + '" maxlength="2000" data-k="' + k + '" data-l="fr">' + esc(get("fr", k)) + "</textarea></label>" +
          '<details><summary>Anglais</summary><textarea rows="' + f[2] + '" maxlength="2000" data-k="' + k + '" data-l="en">' + esc(get("en", k)) + "</textarea></details>";
      });
    });
    h += '<p class="he-msg" id="he-msg"></p><div class="he-row"><button type="button" class="he-btn" id="he-save">Enregistrer</button><button type="button" class="he-btn ghost" id="he-close">Fermer</button></div>';
    var ov = document.createElement("div"); ov.className = "he-ov"; ov.id = "he-ov"; ov.innerHTML = '<div class="he-md">' + h + "</div>";
    document.body.appendChild(ov);
    var snap = {};
    ov.querySelectorAll("textarea").forEach(function (t) { snap[t.dataset.k + "|" + t.dataset.l] = t.value; });
    $("he-close").onclick = function () { ov.remove(); };
    ov.addEventListener("click", async function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-reset]") : null;
      if (!b || busy) return;
      if (!window.confirm("Rétablir le texte d'origine pour ce champ ?")) return;
      busy = true;
      var r = await sb.rpc("text_reset", { p_key: b.getAttribute("data-reset") });
      busy = false;
      if (r.error) { alert("Impossible de rétablir. Réessaie."); return; }
      await refresh(); ov.remove(); openForm();
    });
    $("he-save").onclick = async function () {
      if (busy) return;
      var msg = $("he-msg"), jobs = [], pending = false;
      KEYS.forEach(function (k) {
        var fr = ov.querySelector('[data-k="' + k + '"][data-l="fr"]').value.trim(), en = ov.querySelector('[data-k="' + k + '"][data-l="en"]').value.trim();
        var frCh = fr !== snap[k + "|fr"].trim(), enCh = en !== snap[k + "|en"].trim();
        if (!frCh && !enCh) return;
        if (!fr) { jobs.push(null); return; }
        if (frCh && !enCh) pending = true;
        jobs.push({ p_key: k, p_fr: fr, p_en: enCh ? en : (frCh ? null : (rows[k] && rows[k].en) || null) });
      });
      if (jobs.indexOf(null) >= 0) { msg.className = "he-msg"; msg.textContent = "Un champ français est vide. Remplis-le ou clique sur « Rétablir l'original »."; return; }
      if (!jobs.length) { msg.className = "he-msg"; msg.textContent = "Aucun changement."; return; }
      busy = true; $("he-save").disabled = true; msg.className = "he-msg"; msg.textContent = "Enregistrement...";
      try {
        for (var i = 0; i < jobs.length; i++) { var r = await sb.rpc("text_save", jobs[i]); if (r.error) throw r.error; }
        await refresh();
        msg.className = "he-msg ok"; msg.textContent = "Enregistré." + (pending ? " L'anglais sera traduit dans quelques minutes." : "");
        setTimeout(function () { if ($("he-ov")) ov.remove(); }, 1400);
      } catch (e) { msg.className = "he-msg"; msg.textContent = "Échec de l'enregistrement. Réessaie. (" + ((e && e.message) || "") + ")"; }
      busy = false; $("he-save").disabled = false;
    };
  }
})();
