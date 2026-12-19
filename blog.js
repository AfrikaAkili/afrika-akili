/* ===== Blog & Actualités, Projets & Réalisations ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;

  var D = {
    fr: {
      blog_t: "Blog & Actualités", blog_p: "Articles, nouvelles et publications de l'équipe.", proj_t: "Projets & Réalisations", proj_p: "Les projets que nous avons menés ou accompagnés.",
      none: "Rien à afficher pour le moment.", loading: "Chargement...", err: "Une erreur est survenue", back: "Retour", read: "Lire", more: "Voir plus",
      new_article: "Nouvel article", new_quick: "Publication rapide", new_proj: "Nouvelle fiche projet", edit: "Modifier", del: "Supprimer", del_ask: "Supprimer définitivement ?",
      draft:"Brouillon", published: "Publié", scheduled: "Programmé", f_sched: "Programmer la publication (date et heure, facultatif)", s_res: "Résultats", s_gallery: "Photos", s_tdr: "Document TDR", s_album: "Voir l'album photos", s_summary: "Résumé",
      c_t: "Commentaires", c_none: "Pas encore de commentaire.", c_ph: "Ton commentaire...", c_send: "Publier mon commentaire", c_login: "Connecte-toi pour commenter.", c_wait: "Ton commentaire sera visible après validation.",
      c_pending: "En attente de validation", c_short: "Écris au moins 2 caractères.",
      m_t: "Commentaires à modérer", m_none: "Aucun commentaire en attente.", m_ok: "Approuver", m_no: "Rejeter", m_on: "sur",
      f_title: "Titre", f_excerpt: "Résumé court", f_quick: "Texte (500 caractères maximum)", f_body: "Contenu", f_cover: "Image de couverture", f_gallery: "Photos du projet", f_results: "Résultats",
      f_tdr: "Document TDR (PDF ou lien)", f_album: "Lien de l'album photos", f_status: "Statut", f_up: "Choisir un fichier", f_remove: "Retirer", save: "Enregistrer", close: "Fermer",
      up_busy: "Envoi en cours...", up_err: "Envoi impossible (image ou PDF de 10 Mo maximum).", t_err: "Le titre est obligatoire (2 caractères minimum).", link_ask: "Adresse du lien (https://...)",
      tb_b: "Gras", tb_i: "Italique", tb_h2: "Titre", tb_h3: "Sous-titre", tb_ul: "Liste", tb_ol: "Liste numérotée", tb_q: "Citation", tb_a: "Lien", tb_img: "Image", tb_x: "Effacer la mise en forme", st_edit: "Modifier les chiffres", st_help: "Laisse la valeur vide pour masquer une sphère.", st_val: "Valeur (exemple : 12+)", st_fr: "Texte en français", st_en: "Texte en anglais"
    },
    en: {
      blog_t: "Blog & News", blog_p: "Articles, news and posts from the team.", proj_t: "Projects & Work", proj_p: "Projects we have led or supported.",
      none: "Nothing to show yet.", loading: "Loading...", err: "Something went wrong", back: "Back", read: "Read", more: "Show more",
      new_article: "New article", new_quick: "Quick post", new_proj: "New project sheet", edit: "Edit", del: "Delete", del_ask: "Delete permanently?",
      draft: "Draft", published: "Published", scheduled: "Scheduled", f_sched: "Schedule publication (date and time, optional)", s_res: "Results", s_gallery: "Photos", s_tdr: "ToR document", s_album: "See the photo album", s_summary: "Summary",
      c_t: "Comments", c_none: "No comments yet.", c_ph: "Your comment...", c_send: "Post my comment", c_login: "Log in to comment.", c_wait: "Your comment will show after approval.",
      c_pending: "Waiting for approval", c_short: "Write at least 2 characters.",
      m_t: "Comments to moderate", m_none: "No comment waiting.", m_ok: "Approve", m_no: "Reject", m_on: "on",
      f_title: "Title", f_excerpt: "Short summary", f_quick: "Text (500 characters maximum)", f_body: "Content", f_cover: "Cover image", f_gallery: "Project photos", f_results: "Results",
      f_tdr: "ToR document (PDF or link)", f_album: "Photo album link", f_status: "Status", f_up: "Choose a file", f_remove: "Remove", save: "Save", close: "Close",
      up_busy: "Uploading...", up_err: "Upload failed (image or PDF, 10 MB maximum).", t_err: "A title is required (2 characters minimum).", link_ask: "Link address (https://...)",
      tb_b: "Bold", tb_i: "Italic", tb_h2: "Heading", tb_h3: "Subheading", tb_ul: "List", tb_ol: "Numbered list", tb_q: "Quote", tb_a: "Link", tb_img: "Image",tb_x: "Clear formatting", st_edit: "Edit the figures", st_help: "Leave the value empty to hide a sphere.", st_val: "Value (example: 12+)", st_fr: "French text", st_en: "English text"
    }
  };
  D.fr.f_album = "Lien de la vidéo (Facebook, YouTube...) ou de l'album photos"; D.fr.s_album = "Voir la vidéo ou l'album photos"; D.en.f_album = "Video link (Facebook, YouTube...) or photo album link"; D.en.s_album = "Watch the video or see the photo album";
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dfmt(iso) { if (!iso) return ""; var d = new Date(new Date(iso).getTime() + 3600000); return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear(); }
  function safeUrl(u, httpsOnly) { u = String(u || "").trim(); return (httpsOnly ? /^https:\/\//i : /^https?:\/\//i).test(u) ? u : ""; }

  /* ----- nettoyage du HTML saisi dans l'éditeur ----- */
  var OK = { P: 1, DIV: 1, BR: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, H2: 1, H3: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, A: 1, IMG: 1, HR: 1 };
  function sanitize(html) {
    var doc = new DOMParser().parseFromString("<body>" + String(html || "") + "</body>", "text/html");
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) return;
        if (ch.nodeType !== 1) { node.removeChild(ch); return; }
        var tag = ch.tagName;
        if (!OK[tag]) {
          if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|FORM|INPUT|BUTTON|TEXTAREA|SELECT|SVG|MATH|TEMPLATE|NOSCRIPT)$/.test(tag)) { node.removeChild(ch); return; }
          walk(ch); while (ch.firstChild) node.insertBefore(ch.firstChild, ch); node.removeChild(ch); return;
        }
        Array.prototype.slice.call(ch.attributes).forEach(function (a) {
          var n = a.name.toLowerCase(), v = a.value.trim();
          var keep = (tag === "A" && n === "href" && /^(https?:|mailto:)/i.test(v)) || (tag === "IMG" && ((n === "src" && /^https:\/\//i.test(v)) || n === "alt"));
          if (!keep) ch.removeAttribute(a.name);
        });
        if (tag === "A") { ch.setAttribute("target", "_blank"); ch.setAttribute("rel", "noopener noreferrer"); }
        if (tag === "IMG") ch.setAttribute("loading", "lazy");
        walk(ch);
      });
    })(doc.body);
    return doc.body.innerHTML;
  }

  /* ----- styles ----- */
  var st = document.createElement("style");
  st.textContent =
    ".bl-top{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.bl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin:16px 0}" +
    ".bl-card{background:var(--soft);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.bl-card img.cv{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:var(--line)}" +
    ".bl-card .in{padding:14px;display:flex;flex-direction:column;gap:6px;flex:1}.bl-card h3{margin:0;font-size:18px}.bl-card p{margin:0;font-size:14px;opacity:.85}.bl-meta{font-size:12px;opacity:.7}" +
    ".bl-btn{border:1px solid var(--blue);background:var(--blue);color:#fff!important;border-radius:8px;padding:8px 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".bl-btn.ghost{background:transparent;color:var(--text)!important}.bl-btn.red{background:transparent;color:#c0392b!important;border-color:#c0392b}.bl-btn[disabled]{opacity:.6;cursor:wait}" +
    ".bl-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}.bl-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;color:#fff;background:#6b7280}.bl-badge.publie{background:#1c8a4a}" +
    ".bl-post{max-width:780px;margin:0 auto}.bl-post img.cv{width:100%;border-radius:12px;margin:12px 0}.bl-body img{max-width:100%;border-radius:8px}.bl-body{line-height:1.7}.bl-body blockquote{border-left:3px solid var(--cyan);margin:12px 0;padding:4px 14px;opacity:.9}" +
    ".bl-sec{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:16px;margin:16px 0}.bl-sec h3{margin-top:0}.bl-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.bl-gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}" +
    ".bl-cm{padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}.bl-cm .h{font-size:12px;opacity:.7}.bl-msg{min-height:20px;font-size:14px;color:#c0392b;margin:8px 0}.bl-msg.ok{color:#1c8a4a}" +
    ".bl-ta,.bl-in,.bl-sl{width:100%;padding:9px 10px;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;margin-top:4px}.bl-ta{min-height:80px}" +
    ".bl-ov{position:fixed;inset:0;z-index:100;background:rgba(2,6,28,.7);display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}" +
    ".bl-md{width:100%;max-width:760px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px}.bl-md h3{margin-top:0}.bl-md label{display:block;margin:12px 0 0;font-weight:600;font-size:14px}" +
    ".bl-tb{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;padding:6px;background:var(--soft);border:1px solid var(--line);border-radius:8px 8px 0 0}.bl-tb button{border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:6px;padding:4px 9px;font:inherit;font-size:13px;cursor:pointer}" +
    ".bl-ed{min-height:220px;padding:12px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-top:0;border-radius:0 0 8px 8px;font-weight:400;line-height:1.6;outline:none}.bl-ed img{max-width:100%}" +
    ".bl-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bl-thumbs div{position:relative}.bl-thumbs img{width:90px;height:90px;object-fit:cover;border-radius:8px;display:block}.bl-thumbs button{position:absolute;top:2px;right:2px;border:0;border-radius:50%;width:22px;height:22px;background:#c0392b;color:#fff;cursor:pointer}" +
    ".bl-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media (max-width:560px){.bl-two{grid-template-columns:1fr}}" + ".bl-grid.bl-mas{display:block;column-width:240px;column-gap:16px}.bl-grid.bl-mas .bl-card{break-inside:avoid;margin:0 0 16px}.bl-card.k-projet img.cv{aspect-ratio:auto;height:auto}";
 st.textContent += '.bl-vid{position:relative;display:block}.bl-play{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(29,68,214,.88);box-shadow:0 4px 14px rgba(0,0,0,.35)}.bl-play:after{content:"";position:absolute;left:22px;top:16px;border-style:solid;border-width:12px 0 12px 19px;border-color:transparent transparent transparent #fff}';
document.head.appendChild(st);

  /* ----- vues ----- */
  var main = document.querySelector("main");
  var vBlog = document.querySelector("#v-blog .wrap"), vProj = document.querySelector("#v-projets .wrap");
  var vPostSec = document.createElement("section"); vPostSec.className = "view"; vPostSec.id = "v-post"; vPostSec.hidden = true; vPostSec.innerHTML = '<div class="wrap"></div>'; main.appendChild(vPostSec);
  var vPost = vPostSec.querySelector(".wrap");
  var me = null, isAdmin = false, LIMIT = 30;

  async function who() {
    var s = null; try { s = (await sb.auth.getSession()).data.session; } catch (e) { s = null; }
    me = s ? s.user.id : null; isAdmin = false;
    if (me) { var a = await sb.from("admins").select("user_id").eq("user_id", me).maybeSingle(); isAdmin = !!(a && a.data); }
  }
  function showView(id) {
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = v.id !== id; });
    document.querySelectorAll("nav a").forEach(function (a) { a.classList.remove("on"); });
    window.scrollTo(0, 0);
  }
  function go(h) { location.hash = "#" + h; }

  /* ----- envoi de fichiers ----- */
  function fileToImage(file) {
    return new Promise(function (res, rej) { var u = URL.createObjectURL(file), img = new Image(); img.onload = function () { URL.revokeObjectURL(u); res(img); }; img.onerror = function () { rej(new Error("img")); }; img.src = u; });
  }
  async function prepare(file) {
    if (file.type === "application/pdf") return file;
    var img = await fileToImage(file), max = 1600, s = Math.min(1, max / Math.max(img.width, img.height));
    var c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error("blob")); }, "image/jpeg", 0.82); });
  }
  async function upload(file) {
    var blob = await prepare(file), pdf = blob.type === "application/pdf";
    var path = "posts/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + (pdf ? ".pdf" : ".jpg");
    var r = await sb.storage.from("media").upload(path, blob, { contentType: pdf ? "application/pdf" : "image/jpeg", cacheControl: "31536000" });
    if (r.error) throw r.error;
    return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
  }

  /* ----- chiffres en spheres ----- */
var STAT_MAX = 6;
var st2 = document.createElement("style");
st2.textContent =
  ".bl-orbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:24px 14px;margin:24px 0 10px;justify-items:center}" +
  ".bl-orb{text-align:center;width:100%;max-width:210px}" +
  ".bl-ball{width:150px;height:150px;border-radius:50%;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:30px;background:radial-gradient(circle at 32% 28%,#9bebff 0%,#2f6bff 38%,#1d44d6 70%,#132ea3 100%);box-shadow:0 12px 30px rgba(29,68,214,.45),inset -10px -14px 26px rgba(8,20,90,.45),inset 8px 8px 18px rgba(255,255,255,.28);animation:blfloat 6s ease-in-out infinite}" +
  ".bl-ball b{text-shadow:0 2px 6px rgba(0,20,90,.55);white-space:nowrap}" +
  ".bl-ball.sm{font-size:21px}" +
  ".bl-orb:first-child .bl-ball{outline:3px solid #d4a82a;outline-offset:4px}" +
  ".bl-orb:nth-child(2) .bl-ball{animation-delay:-1.5s}.bl-orb:nth-child(3) .bl-ball{animation-delay:-3s}.bl-orb:nth-child(4) .bl-ball{animation-delay:-4.5s}" +
  ".bl-orb span{display:block;font-size:13px;line-height:1.4;opacity:.85}" +
  "@keyframes blfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}" +
  "@media (prefers-reduced-motion:reduce){.bl-ball{animation:none}}" +
  "@media (max-width:560px){.bl-ball{width:128px;height:128px;font-size:26px}.bl-ball.sm{font-size:18px}}";
document.head.appendChild(st2);

function countUp(el) {
  var raw = el.getAttribute("data-v") || "", m = raw.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (!m || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { el.textContent = raw; return; }
  var dec = (m[1].split(/[.,]/)[1] || "").length, sep = m[1].indexOf(",") >= 0 ? "," : ".", end = parseFloat(m[1].replace(",", ".")), t0 = null;
  function step(ts) {
    if (!t0) t0 = ts;
    var k = Math.min(1, (ts - t0) / 1200);
    el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(dec).replace(".", sep) + m[2];
    if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
  }
  requestAnimationFrame(step);
}
function orbsAnim(box) {
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); countUp(en.target); } }); }, { threshold: 0.4 });
  box.querySelectorAll(".bl-num").forEach(function (n) { io.observe(n); });
}
async function loadStats() {
  var box = $("bl-stats"); if (!box) return;
  var r = await sb.from("site_stats").select("id,value,label_fr,label_en").order("id");
  var rows = (r.data || []).filter(function (x) { return String(x.value || "").trim() !== ""; }), en = L() === "en";
  var h = rows.length ? '<div class="bl-orbs">' + rows.map(function (x) {
    var v = String(x.value).trim(), lab = en ? (x.label_en || x.label_fr) : (x.label_fr || x.label_en);
    return '<div class="bl-orb"><div class="bl-ball' + (v.length > 6 ? " sm" : "") + '"><b class="bl-num" data-v="' + esc(v) + '">' + esc(v) + "</b></div><span>" + esc(lab) + "</span></div>";
  }).join("") + "</div>" : "";
  if (isAdmin) h += '<div class="bl-act"><button class="bl-btn ghost" type="button" data-stats="1">' + t("st_edit") + "</button></div>";
  box.innerHTML = h; orbsAnim(box);
}
async function statsEditor() {
  var r = await sb.from("site_stats").select("id,value,label_fr,label_en").order("id"), byId = {};
  (r.data || []).forEach(function (x) { byId[x.id] = x; });
  var ov = document.createElement("div"); ov.className = "bl-ov";
  var h = '<div class="bl-md"><h3>' + t("st_edit") + "</h3><p>" + t("st_help") + "</p>";
  for (var i = 1; i <= STAT_MAX; i++) {
    var x = byId[i] || { value: "", label_fr: "", label_en: "" };
    h += '<div class="bl-sec"><strong>#' + i + "</strong><label>" + t("st_val") + '<input class="bl-in" id="s-v' + i + '" maxlength="12" value="' + esc(x.value) + '"></label><label>' + t("st_fr") + '<input class="bl-in" id="s-f' + i + '" maxlength="90" value="' + esc(x.label_fr) + '"></label><label>' + t("st_en") + '<input class="bl-in" id="s-e' + i + '" maxlength="90" value="' + esc(x.label_en) + '"></label></div>';
  }
  h += '<p class="bl-msg" id="s-msg" role="alert"></p><div class="bl-act"><button class="bl-btn" id="s-save" type="button">' + t("save") + '</button><button class="bl-btn ghost" id="s-close" type="button">' + t("close") + "</button></div></div>";
  ov.innerHTML = h;
  ov.addEventListener("click", async function (e) {
    if (e.target === ov) return ov.remove();
    var el = e.target.closest ? e.target.closest("button") : null; if (!el) return;
    if (el.id === "s-close") return ov.remove();
    if (el.id === "s-save") {
      var rows = [];
      for (var j = 1; j <= STAT_MAX; j++) rows.push({ id: j, value: $("s-v" + j).value.trim(), label_fr: $("s-f" + j).value.trim(), label_en: $("s-e" + j).value.trim() });
      el.disabled = true;
      var res = await sb.from("site_stats").upsert(rows);
      if (res.error) { $("s-msg").textContent = t("err") + " (" + res.error.message + ")"; el.disabled = false; return; }
      ov.remove(); loadStats();
    }
  });
  document.body.appendChild(ov);
}/* ----- listes ----- */
  var VID = /^https?:\/\/([a-z0-9-]+\.)?(facebook\.com|fb\.watch|fb\.com|youtube\.com|youtu\.be|tiktok\.com|instagram\.com)\//i;
function ytThumb(u) { var m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/); return m ? "https://img.youtube.com/vi/" + m[1] + "/hqdefault.jpg" : ""; }
function coverHtml(p, open) {
  var vid = safeUrl(p.album_url, true) && VID.test(p.album_url) ? p.album_url : "";
  var img = safeUrl(p.cover_url, true) ? p.cover_url : (vid ? ytThumb(vid) : "");
  if (!img) return "";
  var tag = '<img class="cv" loading="lazy" alt="" src="' + esc(img) + '">';
  if (!vid) return '<a href="' + open + '">' + tag + "</a>";
  return '<a class="bl-vid" href="' + esc(vid) + '" target="_blank" rel="noopener noreferrer">' + tag + '<span class="bl-play" aria-hidden="true"></span></a>';
}
function card(p) {
    var open = "#post-" + p.id;
    return '<div class="bl-card k-' + p.kind + '">' + coverHtml(p, open) + '<div class="in"><div>' +
      (isAdmin ? '<span class="bl-badge ' + p.status + '">' + t(p.status === "publie" ? (p.publish_at && new Date(p.publish_at) > new Date() ? "scheduled" : "published") : "draft") + "</span> " : "") + '<span class="bl-meta">' + dfmt(p.published_at || p.created_at) + "</span></div><h3>" + esc(p.title) + "</h3><p>" + esc(p.excerpt) +
      '</p><div class="bl-act"><a class="bl-btn" href="' + open + '">' + t("read") + "</a>" +
      (isAdmin ? '<button class="bl-btn ghost" type="button" data-edit="' + p.id + '">' + t("edit") + '</button><button class="bl-btn red" type="button" data-del="' + p.id + '">' + t("del") + "</button>" : "") + "</div></div></div>";
  }
  async function showList(kinds, wrap, titleKey, introKey, adminBtns) {
    if (!wrap) return;
    wrap.innerHTML = "<h2>" + t(titleKey) + "</h2><p>" + t(introKey) + '</p>' + (kinds.indexOf("projet") >= 0 ? '<div id="bl-stats"></div>' : "") + '<div id="bl-body">' + t("loading") + "</div>";
    await who();
    if (kinds.indexOf("projet") >= 0) loadStats(); var q = sb.from("posts").select("id,kind,title,excerpt,cover_url,album_url,status,published_at,publish_at,created_at").in("kind", kinds).order("created_at", { ascending: false });
    var r = await q, rows = (r.data || []).slice(0, LIMIT);
    var html = isAdmin ? '<div class="bl-top">' + adminBtns.map(function (b) { return '<button class="bl-btn" type="button" data-new="' + b[0] + '">' + t(b[1]) + "</button>"; }).join("") + "</div>" : "";
    html += (isAdmin && kinds.indexOf("article") >= 0 ? '<div id="bl-mod"></div>' : "") + (rows.length ? '<div class="bl-grid' + (kinds.indexOf("projet") >= 0 ? " bl-mas" : "") + '">' + rows.map(card).join("") + "</div>" : "<p>" + t("none") + "</p>");
    $("bl-body").innerHTML = html;
    if (isAdmin && kinds.indexOf("article") >= 0) moderation();
  }
  function bindList(wrap) {
    if (!wrap) return;
    wrap.addEventListener("click", async function (ev) {
      var b = ev.target.closest ? ev.target.closest("button") : null; if (!b) return;
      try {
        if (b.hasAttribute("data-stats")) return statsEditor(); if (b.hasAttribute("data-new")) return editor(b.getAttribute("data-new"), null, wrap);
        if (b.hasAttribute("data-edit")) { var r = await sb.from("posts").select("*").eq("id", Number(b.getAttribute("data-edit"))).maybeSingle(); if (r.data) editor(r.data.kind, r.data, wrap); return; }
        if (b.hasAttribute("data-del")) { if (!window.confirm(t("del_ask"))) return; var d = await sb.from("posts").delete().eq("id", Number(b.getAttribute("data-del"))); if (d.error) alert(t("err")); else refresh(); return; }
        if (b.hasAttribute("data-mod")) {
          var s = b.getAttribute("data-mod").split(":"); b.disabled = true;
          var u = await sb.from("comments").update({ status: s[1] }).eq("id", Number(s[0])); if (u.error) alert(t("err")); else moderation(); return;
        }
      } catch (e) { alert(t("err")); }
    });
  }
  function refresh() { var h = (location.hash || "").slice(1); if (h === "blog") route(); else if (h === "projets") route(); }
  bindList(vBlog); bindList(vProj);

  /* ----- modération ----- */
  async function moderation() {
    var box = $("bl-mod"); if (!box) return;
    var c = await sb.from("comments").select("id,post_id,user_id,body,created_at").eq("status", "en_attente").order("id"), rows = c.data || [], names = {}, titles = {};
    if (rows.length) {
      var ids = [], pids = []; rows.forEach(function (x) { if (ids.indexOf(x.user_id) < 0) ids.push(x.user_id); if (pids.indexOf(x.post_id) < 0) pids.push(x.post_id); });
      var p = await sb.from("profiles").select("id,full_name").in("id", ids); (p.data || []).forEach(function (x) { names[x.id] = x.full_name; });
      var q = await sb.from("posts").select("id,title").in("id", pids); (q.data || []).forEach(function (x) { titles[x.id] = x.title; });
    }
    box.innerHTML = '<div class="bl-sec"><h3>' + t("m_t") + " (" + rows.length + ")</h3>" + (rows.length ? rows.map(function (x) {
      return '<div class="bl-cm"><div class="h">' + esc(names[x.user_id] || "?") + " " + t("m_on") + " « " + esc(titles[x.post_id] || "") + " » , " + dfmt(x.created_at) + "</div><div>" + esc(x.body) +
        '</div><div class="bl-act"><button class="bl-btn" type="button" data-mod="' + x.id + ':approuve">' + t("m_ok") + '</button><button class="bl-btn red" type="button" data-mod="' + x.id + ':rejete">' + t("m_no") + "</button></div></div>";
    }).join("") : "<p>" + t("m_none") + "</p>") + "</div>";
  }

  /* ----- page d'un billet ----- */
  async function loadPost(id) {
    vPost.innerHTML = t("loading"); await who();
    var r = await sb.from("posts").select("*").eq("id", id).maybeSingle(), p = r.data;
    if (!p) { vPost.innerHTML = '<p>' + t("none") + '</p><a class="bl-btn" href="#blog">' + t("back") + "</a>"; return; }
    var back = p.kind === "projet" ? "projets" : "blog";
    var gal = Array.isArray(p.gallery) ? p.gallery.filter(function (u) { return safeUrl(u, true); }) : [];
    var h = '<div class="bl-post"><p><a href="#' + back + '">&larr; ' + t("back") + "</a></p><h2>" + esc(p.title) + '</h2><p class="bl-meta">' + dfmt(p.published_at || p.created_at) + (isAdmin ? " , " + t(p.status === "publie" ? "published" : "draft") : "") + "</p>";
    if (safeUrl(p.cover_url, true)) h += '<img class="cv" alt="" src="' + esc(p.cover_url) + '">';
    if (p.excerpt) h += "<p><strong>" + esc(p.excerpt) + "</strong></p>";
    if (p.body) h += '<div class="bl-body">' + sanitize(p.body) + "</div>";
    if (p.kind === "projet") {
      if (p.results) h += '<div class="bl-sec"><h3>' + t("s_res") + "</h3><p>" + esc(p.results).replace(/\n/g, "<br>") + "</p></div>";
      if (gal.length) h += '<div class="bl-sec"><h3>' + t("s_gallery") + '</h3><div class="bl-gal">' + gal.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="" src="' + esc(u) + '"></a>'; }).join("") + "</div></div>";
      var links = ""; if (safeUrl(p.tdr_url)) links += '<a class="bl-btn" target="_blank" rel="noopener noreferrer" href="' + esc(p.tdr_url) + '">' + t("s_tdr") + "</a> ";
      if (safeUrl(p.album_url)) links += '<a class="bl-btn ghost" target="_blank" rel="noopener noreferrer" href="' + esc(p.album_url) + '">' + t("s_album") + "</a>";
      if (links) h += '<div class="bl-act">' + links + "</div>";
    }
    h += '<div class="bl-sec" id="bl-cm"><h3>' + t("c_t") + "</h3>" + t("loading") + "</div></div>";
    vPost.innerHTML = h;
    comments(p.id);
  }
  async function comments(pid) {
    var box = $("bl-cm"); if (!box) return;
    var r = await sb.rpc("post_comments", { p_post: pid }), rows = r.data || [];
    var h = "<h3>" + t("c_t") + " (" + rows.filter(function (x) { return x.status === "approuve"; }).length + ")</h3>" + (rows.length ? rows.map(function (x) {
      return '<div class="bl-cm"><div class="h">' + esc(x.author) + " , " + dfmt(x.created_at) + (x.status !== "approuve" ? " , <em>" + t("c_pending") + "</em>" : "") + "</div><div>" + esc(x.body).replace(/\n/g, "<br>") + "</div></div>";
    }).join("") : "<p>" + t("c_none") + "</p>");
    h += me ? '<textarea class="bl-ta" id="bl-ctext" maxlength="1000" placeholder="' + t("c_ph") + '"></textarea><p class="bl-msg" id="bl-cmsg" role="alert"></p><button class="bl-btn" id="bl-csend" type="button">' + t("c_send") + "</button>"
      : '<p><a href="#connexion">' + t("c_login") + "</a></p>";
    box.innerHTML = h;
    var b = $("bl-csend");
    if (b) b.addEventListener("click", async function () {
      var v = $("bl-ctext").value.trim(), m = $("bl-cmsg");
      if (v.length < 2) { m.className = "bl-msg"; m.textContent = t("c_short"); return; }
      b.disabled = true;
      var ins = await sb.from("comments").insert({ post_id: pid, user_id: me, body: v });
      if (ins.error) { m.className = "bl-msg"; m.textContent = t("err"); b.disabled = false; return; }
      await comments(pid); var m2 = $("bl-cmsg"); if (m2) { m2.className = "bl-msg ok"; m2.textContent = t("c_wait"); }
    });
  }

  /* ----- éditeur ----- */
  function thumbs(list) { return list.map(function (u, i) { return '<div><img alt="" src="' + esc(u) + '"><button type="button" data-rmg="' + i + '" aria-label="' + t("f_remove") + '">&times;</button></div>'; }).join(""); }
  function editor(kind, p, wrap) {
    var data = p || { kind: kind, title: "", excerpt: "", body: "", cover_url: "", gallery: [], results: "", tdr_url: "", album_url: "", status: "brouillon" };
    var gal = Array.isArray(data.gallery) ? data.gallery.slice() : [], cover = data.cover_url || "";
    var rich = kind !== "rapide"; var whenVal = data.publish_at ? new Date(new Date(data.publish_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
    var ov = document.createElement("div"); ov.className = "bl-ov"; ov.id = "bl-ov";
    ov.innerHTML = '<div class="bl-md"><h3>' + t(p ? "edit" : kind === "article" ? "new_article" : kind === "rapide" ? "new_quick" : "new_proj") + "</h3>" +
      "<label>" + t("f_title") + '<input class="bl-in" id="e-title" maxlength="200" value="' + esc(data.title) + '"></label>' +
      "<label>" + t(kind === "rapide" ? "f_quick" : "f_excerpt") + '<textarea class="bl-ta" id="e-excerpt" maxlength="' + (kind === "rapide" ? 500 : 1000) + '">' + esc(data.excerpt) + "</textarea></label>" +
      "<label>" + t("f_cover") + '</label><input type="file" id="e-coverfile" accept="image/*"><div class="bl-thumbs" id="e-cover">' + (cover ? '<div><img alt="" src="' + esc(cover) + '"><button type="button" data-rmc="1">&times;</button></div>' : "") + "</div>" +
      (kind === "projet" ? "<label>" + t("f_gallery") + '</label><input type="file" id="e-galfile" accept="image/*" multiple><div class="bl-thumbs" id="e-gal">' + thumbs(gal) + "</div>" +
        "<label>" + t("f_results") + '<textarea class="bl-ta" id="e-results" maxlength="5000">' + esc(data.results) + "</textarea></label>" +
        "<label>" + t("f_tdr") + '<input class="bl-in" id="e-tdr" placeholder="https://..." value="' + esc(data.tdr_url) + '"></label><input type="file" id="e-tdrfile" accept="application/pdf">' +
        "<label>" + t("f_album") + '<input class="bl-in" id="e-album" placeholder="https://..." value="' + esc(data.album_url) + '"></label>' : "") +
      (rich ? "<label>" + t("f_body") + '</label><div class="bl-tb" id="e-tb">' + [["b", "tb_b", "B"], ["i", "tb_i", "I"], ["h2", "tb_h2", "H2"], ["h3", "tb_h3", "H3"], ["ul", "tb_ul", "&bull;"], ["ol", "tb_ol", "1."], ["q", "tb_q", "&ldquo;"], ["a", "tb_a", "&#128279;"], ["img", "tb_img", "&#128247;"], ["x", "tb_x", "Tx"]].map(function (b) { return '<button type="button" data-cmd="' + b[0] + '" title="' + t(b[1]) + '">' + b[2] + "</button>"; }).join("") + '</div><div class="bl-ed" id="e-body" contenteditable="true">' + sanitize(data.body) + '</div><input type="file" id="e-imgfile" accept="image/*" hidden>' : "") +
      "<label>" + t("f_status") + '<select class="bl-sl" id="e-status"><option value="brouillon"' + (data.status === "brouillon" ? " selected" : "") + ">" + t("draft") + '</option><option value="publie"' + (data.status === "publie" ? " selected" : "") + ">" + t("published") + "</option></select></label>" +
     "<label>" + t("f_sched") + '<input class="bl-in" id="e-when" type="datetime-local" value="' + whenVal + '"></label><p class="bl-msg" id="e-msg" role="alert"></p><div class="bl-act"><button class="bl-btn" id="e-save" type="button">' + t("save") + '</button><button class="bl-btn ghost" id="e-close" type="button">' + t("close") + "</button></div></div>";
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    var msg = function (m, ok) { var x = $("e-msg"); x.className = "bl-msg" + (ok ? " ok" : ""); x.textContent = m || ""; };
    var drawCover = function () { $("e-cover").innerHTML = cover ? '<div><img alt="" src="' + esc(cover) + '"><button type="button" data-rmc="1">&times;</button></div>' : ""; };
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) { }
    ov.addEventListener("change", async function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        msg(t("up_busy"));
        if (e.target.id === "e-coverfile") { cover = await upload(f); drawCover(); }
        else if (e.target.id === "e-galfile") { for (var i = 0; i < e.target.files.length; i++) gal.push(await upload(e.target.files[i])); $("e-gal").innerHTML = thumbs(gal); }
        else if (e.target.id === "e-tdrfile") { $("e-tdr").value = await upload(f); }
        else if (e.target.id === "e-imgfile") { var u = await upload(f); $("e-body").focus(); document.execCommand("insertImage", false, u); }
        msg("");
      } catch (err) { msg(t("up_err")); }
      e.target.value = "";
    });
    ov.addEventListener("click", async function (e) {
      var el = e.target.closest ? e.target.closest("button") : null; if (!el) return;
      if (el.id === "e-close") return ov.remove();
      if (el.hasAttribute("data-rmc")) { cover = ""; drawCover(); return; }
      if (el.hasAttribute("data-rmg")) { gal.splice(Number(el.getAttribute("data-rmg")), 1); $("e-gal").innerHTML = thumbs(gal); return; }
      if (el.hasAttribute("data-cmd")) {
        var c = el.getAttribute("data-cmd"); $("e-body").focus();
        if (c === "b") document.execCommand("bold"); else if (c === "i") document.execCommand("italic");
        else if (c === "h2" || c === "h3") document.execCommand("formatBlock", false, c);
        else if (c === "ul") document.execCommand("insertUnorderedList"); else if (c === "ol") document.execCommand("insertOrderedList");
        else if (c === "q") document.execCommand("formatBlock", false, "blockquote");
        else if (c === "a") { var u = window.prompt(t("link_ask"), "https://"); if (u && safeUrl(u)) document.execCommand("createLink", false, u.trim()); }
        else if (c === "img") $("e-imgfile").click();
        else if (c === "x") { document.execCommand("removeFormat"); document.execCommand("formatBlock", false, "p"); }
        return;
      }
      if (el.id === "e-save") {
        var title = $("e-title").value.trim(); if (title.length < 2) { msg(t("t_err")); return; }
        var row = { kind: kind, title: title, excerpt: $("e-excerpt").value.trim(), cover_url: cover, status: $("e-status").value, publish_at: $("e-when").value ? new Date($("e-when").value).toISOString() : null, body: rich ? sanitize($("e-body").innerHTML) : "" };
        if (kind === "projet") { row.gallery = gal; row.results = $("e-results").value.trim(); row.tdr_url = safeUrl($("e-tdr").value); row.album_url = safeUrl($("e-album").value); }
        if (!p) { var me2 = (await sb.auth.getSession()).data.session; row.created_by = me2 ? me2.user.id : null; }
        el.disabled = true; msg("");
        var res = p ? await sb.from("posts").update(row).eq("id", p.id) : await sb.from("posts").insert(row);
        if (res.error) { msg(t("err") + " (" + res.error.message + ")"); el.disabled = false; return; }
        ov.remove(); refresh();
      }
    });
  }

  /* ----- routage ----- */
  function route() {
    var h = (location.hash || "").slice(1), m;
    if (h === "blog") return showList(["article", "rapide"], vBlog, "blog_t", "blog_p", [["article", "new_article"], ["rapide", "new_quick"]]);
    if (h === "projets") return showList(["projet"], vProj, "proj_t", "proj_p", [["projet", "new_proj"]]);
    if ((m = h.match(/^post-(\d+)$/))) { showView("v-post"); loadPost(Number(m[1])); }
  }
  new MutationObserver(function () { var h = (location.hash || "").slice(1); if (h === "blog" || h === "projets" || /^post-/.test(h)) route(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", route);
  route();
})();
