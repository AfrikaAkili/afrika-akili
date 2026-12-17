/* ===== Pages de contenu : Games & LAB, Ressources, Agence, témoignages, FAQ ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;

  var D = {
    fr: {
      loading: "Chargement...", err: "Une erreur est survenue", none: "Rien à afficher pour le moment.", hidden: "Masqué", sched: "Programmé",
      games_t: "Games & LAB", games_p: "Nos jeux à découvrir en ligne et les expérimentations de notre laboratoire.", g_t: "Jeux", l_t: "LAB",
      res_t: "Ressources", res_p: "Guides, documents et outils à télécharger ou à consulter.", ag_t: "Agence", faq_t: "Questions fréquentes", tem_t: "Ils nous font confiance",
      play: "Jouer", discover: "Découvrir", open: "Ouvrir", add_jeu: "Ajouter un jeu", add_lab: "Ajouter une expérience", add_ressource: "Ajouter une ressource", add_faq: "Ajouter une question", add_temoignage: "Ajouter un témoignage",
      edit_page: "Modifier la page", edit: "Modifier", del: "Supprimer", del_ask: "Supprimer cet élément ?", save: "Enregistrer", close: "Fermer",
      f_title: "Titre", f_name: "Nom du jeu", f_q: "Question", f_person: "Nom", f_desc: "Description", f_answer: "Réponse", f_text: "Témoignage", f_url: "Lien (https://...)", f_cat: "Catégorie (ex : Guides)",
      f_file: "ou envoyer un fichier (PDF ou image, 10 Mo maximum)", f_extra: "Fonction ou organisation", f_image: "Image", f_pos: "Ordre d'affichage", f_pub: "Visible sur le site", f_remove: "Retirer",
      f_sched: "Programmer la publication (date et heure, facultatif)",
      t_err: "Le titre est obligatoire (2 caractères minimum).", up_busy: "Envoi en cours...", up_err: "Envoi impossible (10 Mo maximum).", link_ask: "Adresse du lien (https://...)",
      tb_b: "Gras", tb_i: "Italique", tb_h2: "Titre", tb_h3: "Sous-titre", tb_ul: "Liste", tb_q: "Citation", tb_a: "Lien", tb_img: "Image", ag_empty: "La présentation de l'agence sera bientôt publiée."
    },
    en: {
      loading: "Loading...", err: "Something went wrong", none: "Nothing to show yet.", hidden: "Hidden", sched: "Scheduled",
      games_t: "Games & LAB", games_p: "Our games to play online and the experiments from our lab.", g_t: "Games", l_t: "LAB",
      res_t: "Resources", res_p: "Guides, documents and tools to download or browse.", ag_t: "Agency", faq_t: "Frequently asked questions", tem_t: "They trust us",
      play: "Play", discover: "Discover", open: "Open", add_jeu: "Add a game", add_lab: "Add an experiment", add_ressource: "Add a resource", add_faq: "Add a question", add_temoignage: "Add a testimonial",
      edit_page: "Edit the page", edit: "Edit", del: "Delete", del_ask: "Delete this item?", save: "Save", close: "Close",
      f_title: "Title", f_name: "Game name", f_q: "Question", f_person: "Name", f_desc: "Description", f_answer: "Answer", f_text: "Testimonial", f_url: "Link (https://...)", f_cat: "Category (e.g. Guides)",
      f_file: "or upload a file (PDF or image, 10 MB maximum)", f_extra: "Role or organization", f_image: "Image", f_pos: "Display order", f_pub: "Visible on the site", f_remove: "Remove",
      f_sched: "Schedule publication (date and time, optional)",
      t_err: "A title is required (2 characters minimum).", up_busy: "Uploading...", up_err: "Upload failed (10 MB maximum).", link_ask: "Link address (https://...)",
      tb_b: "Bold", tb_i: "Italic", tb_h2: "Heading", tb_h3: "Subheading", tb_ul: "List", tb_q: "Quote", tb_a: "Link", tb_img: "Image", ag_empty: "The agency presentation will be published soon."
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u, httpsOnly) { u = String(u || "").trim(); return (httpsOnly ? /^https:\/\//i : /^https?:\/\//i).test(u) ? u : ""; }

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
    ".pg-top{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.pg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin:14px 0 28px}" +
    ".pg-card{background:var(--soft);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.pg-card img.cv{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:var(--line)}" +
    ".pg-card .in{padding:14px;display:flex;flex-direction:column;gap:6px;flex:1}.pg-card h3{margin:0;font-size:18px}.pg-card p{margin:0;font-size:14px;opacity:.85}.pg-meta{font-size:12px;opacity:.7}" +
    ".pg-btn{border:1px solid var(--blue);background:var(--blue);color:#fff!important;border-radius:8px;padding:8px 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".pg-btn.ghost{background:transparent;color:var(--text)!important}.pg-btn.red{background:transparent;color:#c0392b!important;border-color:#c0392b}.pg-btn[disabled]{opacity:.6;cursor:wait}" +
    ".pg-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}.pg-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;color:#fff;background:#6b7280}.pg-badge.c{background:var(--blue)}" +
    ".pg-res{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:10px;padding:12px 14px;margin:10px 0}.pg-res p{margin:2px 0;font-size:14px;opacity:.85}" +
    ".pg-quote{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px}.pg-quote blockquote{margin:0;font-size:15px;line-height:1.6}.pg-who{display:flex;align-items:center;gap:10px;font-size:14px}.pg-who img{width:44px;height:44px;border-radius:50%;object-fit:cover}" +
    ".pg-faq details{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:8px 0}.pg-faq summary{cursor:pointer;font-weight:600}.pg-faq p{margin:8px 0 0}" +
    ".pg-body{line-height:1.7;max-width:780px}.pg-body img{max-width:100%;border-radius:8px}.pg-body blockquote{border-left:3px solid var(--cyan);margin:12px 0;padding:4px 14px}" +
    ".pg-ov{position:fixed;inset:0;z-index:100;background:rgba(2,6,28,.7);display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}" +
    ".pg-md{width:100%;max-width:720px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px}.pg-md h3{margin-top:0}.pg-md label{display:block;margin:12px 0 0;font-weight:600;font-size:14px}" +
    ".pg-in,.pg-ta{width:100%;padding:9px 10px;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;margin-top:4px}.pg-ta{min-height:90px}.pg-msg{min-height:20px;font-size:14px;color:#c0392b;margin:8px 0}" +
    ".pg-tb{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;padding:6px;background:var(--soft);border:1px solid var(--line);border-radius:8px 8px 0 0}.pg-tb button{border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:6px;padding:4px 9px;font:inherit;font-size:13px;cursor:pointer}" +
    ".pg-ed{min-height:260px;padding:12px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-top:0;border-radius:0 0 8px 8px;line-height:1.6;outline:none}.pg-ed img{max-width:100%}.pg-thumb img{width:90px;height:90px;object-fit:cover;border-radius:8px;display:block;margin-top:8px}";
  document.head.appendChild(st);

  /* ----- envoi de fichiers ----- */
  function fileToImage(file) { return new Promise(function (res, rej) { var u = URL.createObjectURL(file), img = new Image(); img.onload = function () { URL.revokeObjectURL(u); res(img); }; img.onerror = function () { rej(new Error("img")); }; img.src = u; }); }
  async function prepare(file) {
    if (file.type === "application/pdf") return file;
    var img = await fileToImage(file), s = Math.min(1, 1600 / Math.max(img.width, img.height));
    var c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error("blob")); }, "image/jpeg", 0.82); });
  }
  async function upload(file) {
    var blob = await prepare(file), pdf = blob.type === "application/pdf";
    var path = "pages/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + (pdf ? ".pdf" : ".jpg");
    var r = await sb.storage.from("media").upload(path, blob, { contentType: pdf ? "application/pdf" : "image/jpeg", cacheControl: "31536000" });
    if (r.error) throw r.error;
    return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
  }

  /* ----- données ----- */
  var isAdmin = false, SEC = {
    jeu: { name: "f_name", desc: "f_desc", btn: "play", add: "add_jeu", fields: ["url", "image"] },
    lab: { name: "f_title", desc: "f_desc", btn: "discover", add: "add_lab", fields: ["url", "image"] },
    ressource: { name: "f_title", desc: "f_desc", btn: "open", add: "add_ressource", fields: ["cat", "url", "file"] },
    faq: { name: "f_q", desc: "f_answer", add: "add_faq", fields: [] },
    temoignage: { name: "f_person", desc: "f_text", add: "add_temoignage", fields: ["extra", "image"] }
  };
  async function who() {
    var s = null; try { s = (await sb.auth.getSession()).data.session; } catch (e) { s = null; }
    isAdmin = false;
    if (s) { var a = await sb.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle(); isAdmin = !!(a && a.data); }
  }
  async function items(sections) {
    var r = await sb.from("site_items").select("*").in("section", sections).order("position").order("id");
    var by = {}; sections.forEach(function (s) { by[s] = []; });
    (r.data || []).forEach(function (x) { if (by[x.section]) by[x.section].push(x); });
    return by;
  }
  function adminBar(x) { return isAdmin ? '<button class="pg-btn ghost" type="button" data-pe="' + x.id + '">' + t("edit") + '</button><button class="pg-btn red" type="button" data-pd="' + x.id + '">' + t("del") + "</button>" : ""; }
  function hid(x) {
    if (!isAdmin) return "";
    if (!x.published) return '<span class="pg-badge">' + t("hidden") + "</span> ";
    if (x.publish_at && new Date(x.publish_at) > new Date()) return '<span class="pg-badge c">' + t("sched") + "</span> ";
    return "";
  }
  function addBtns(secs) { return isAdmin ? '<div class="pg-top">' + secs.map(function (s) { return '<button class="pg-btn" type="button" data-pa="' + s + '">' + t(SEC[s].add) + "</button>"; }).join("") + "</div>" : ""; }
  function cardHtml(x, sec) {
    var u = safeUrl(x.url);
    return '<div class="pg-card">' + (safeUrl(x.image_url, true) ? '<img class="cv" loading="lazy" alt="" src="' + esc(x.image_url) + '">' : "") + '<div class="in"><div>' + hid(x) + "</div><h3>" + esc(x.title) + "</h3><p>" + esc(x.description) + '</p><div class="pg-act">' +
      (u ? '<a class="pg-btn" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + t(SEC[sec].btn) + "</a>" : "") + adminBar(x) + "</div></div></div>";
  }

  /* ----- pages publiques ----- */
  async function showGames() {
    var w = document.querySelector("#v-games .wrap"); if (!w) return;
    w.innerHTML = "<h2>" + t("games_t") + "</h2><p>" + t("games_p") + "</p>" + t("loading"); await who();
    var by = await items(["jeu", "lab"]);
    function block(sec, title) { return "<h3>" + title + '</h3><div class="pg-grid">' + (by[sec].length ? by[sec].map(function (x) { return cardHtml(x, sec); }).join("") : "<p>" + t("none") + "</p>") + "</div>"; }
    w.innerHTML = "<h2>" + t("games_t") + "</h2><p>" + t("games_p") + "</p>" + addBtns(["jeu", "lab"]) + block("jeu", t("g_t")) + block("lab", t("l_t"));
  }
  async function showRes() {
    var w = document.querySelector("#v-ressources .wrap"); if (!w) return;
    w.innerHTML = "<h2>" + t("res_t") + "</h2><p>" + t("res_p") + "</p>" + t("loading"); await who();
    var by = await items(["ressource"]);
    var groups = {}, order = []; by.ressource.forEach(function (x) { var c = x.category || ""; if (!groups[c]) { groups[c] = []; order.push(c); } groups[c].push(x); });
    var html = order.map(function (c) {
      return (c ? "<h3>" + esc(c) + "</h3>" : "") + groups[c].map(function (x) {
        var u = safeUrl(x.url);
        return '<div class="pg-res"><div>' + hid(x) + "<strong>" + esc(x.title) + "</strong><p>" + esc(x.description) + '</p></div><div class="pg-act">' + (u ? '<a class="pg-btn" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + t("open") + "</a>" : "") + adminBar(x) + "</div></div>";
      }).join("");
    }).join("");
    w.innerHTML = "<h2>" + t("res_t") + "</h2><p>" + t("res_p") + "</p>" + addBtns(["ressource"]) + (html || "<p>" + t("none") + "</p>");
  }
  async function showAgence() {
    var w = document.querySelector("#v-agence .wrap"); if (!w) return;
    w.innerHTML = "<h2>" + t("ag_t") + "</h2>" + t("loading"); await who();
    var p = await sb.from("site_pages").select("content").eq("key", "agence").maybeSingle(), by = await items(["temoignage"]);
    var content = (p && p.data && p.data.content) || "";
    w.innerHTML = "<h2>" + t("ag_t") + "</h2>" + (isAdmin ? '<div class="pg-top"><button class="pg-btn" type="button" data-pp="agence">' + t("edit_page") + '</button><button class="pg-btn" type="button" data-pa="temoignage">' + t("add_temoignage") + "</button></div>" : "") +
      '<div class="pg-body">' + (content ? sanitize(content) : "<p>" + t("ag_empty") + "</p>") + "</div>" +
      (by.temoignage.length ? "<h3>" + t("tem_t") + '</h3><div class="pg-grid">' + by.temoignage.map(function (x) {
        return '<div class="pg-quote"><div>' + hid(x) + "</div><blockquote>&laquo; " + esc(x.description) + ' &raquo;</blockquote><div class="pg-who">' + (safeUrl(x.image_url, true) ? '<img alt="" loading="lazy" src="' + esc(x.image_url) + '">' : "") + "<div><strong>" + esc(x.title) + "</strong><br><span class=\"pg-meta\">" + esc(x.extra) + '</span></div></div><div class="pg-act">' + adminBar(x) + "</div></div>";
      }).join("") + "</div>" : "");
  }
  async function showFaq() {
    var c = document.querySelector("#v-contact .wrap"); if (!c) return;
    var box = $("pg-faq"); if (!box) { box = document.createElement("div"); box.id = "pg-faq"; box.className = "pg-faq"; c.appendChild(box); }
    await who();
    var by = await items(["faq"]);
    if (!by.faq.length && !isAdmin) { box.innerHTML = ""; return; }
    box.innerHTML = '<h3 style="margin-top:32px">' + t("faq_t") + "</h3>" + (isAdmin ? '<div class="pg-top"><button class="pg-btn" type="button" data-pa="faq">' + t("add_faq") + "</button></div>" : "") +
      by.faq.map(function (x) { return "<details><summary>" + hid(x) + esc(x.title) + "</summary><p>" + esc(x.description).replace(/\n/g, "<br>") + '</p><div class="pg-act">' + adminBar(x) + "</div></details>"; }).join("");
  }

  /* ----- formulaire d'un élément ----- */
  function overlay(html) { var o = $("pg-ov"); if (o) o.remove(); var ov = document.createElement("div"); ov.className = "pg-ov"; ov.id = "pg-ov"; ov.innerHTML = '<div class="pg-md">' + html + "</div>"; ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); }); document.body.appendChild(ov); return ov; }
  function itemForm(sec, it) {
    var cfg = SEC[sec], d = it || { title: "", description: "", url: "", image_url: "", category: "", extra: "", position: 0, published: true, publish_at: null }, image = d.image_url || "";
    var when = d.publish_at ? new Date(new Date(d.publish_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
    var f = cfg.fields;
    var ov = overlay("<h3>" + t(it ? "edit" : cfg.add) + "</h3><label>" + t(cfg.name) + '<input class="pg-in" id="i-title" maxlength="200" value="' + esc(d.title) + '"></label>' +
      "<label>" + t(cfg.desc) + '<textarea class="pg-ta" id="i-desc" maxlength="5000">' + esc(d.description) + "</textarea></label>" +
      (f.indexOf("cat") >= 0 ? "<label>" + t("f_cat") + '<input class="pg-in" id="i-cat" maxlength="60" value="' + esc(d.category) + '"></label>' : "") +
      (f.indexOf("extra") >= 0 ? "<label>" + t("f_extra") + '<input class="pg-in" id="i-extra" maxlength="200" value="' + esc(d.extra) + '"></label>' : "") +
      (f.indexOf("url") >= 0 ? "<label>" + t("f_url") + '<input class="pg-in" id="i-url" placeholder="https://..." value="' + esc(d.url) + '"></label>' : "") +
      (f.indexOf("file") >= 0 ? "<label>" + t("f_file") + '</label><input type="file" id="i-file" accept="application/pdf,image/*">' : "") +
      (f.indexOf("image") >= 0 ? "<label>" + t("f_image") + '</label><input type="file" id="i-img" accept="image/*"><div class="pg-thumb" id="i-thumb">' + (image ? '<img alt="" src="' + esc(image) + '">' : "") + "</div>" : "") +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>' + t("f_pos") + '<input class="pg-in" id="i-pos" type="number" value="' + (d.position || 0) + '"></label><label>' + t("f_pub") + '<select class="pg-in" id="i-pub"><option value="1"' + (d.published ? " selected" : "") + ">Oui</option><option value=\"0\"" + (d.published ? "" : " selected") + ">Non</option></select></label></div>" +
      "<label>" + t("f_sched") + '<input class="pg-in" id="i-when" type="datetime-local" value="' + when + '"></label>' +
      '<p class="pg-msg" id="i-msg" role="alert"></p><div class="pg-act"><button class="pg-btn" id="i-save" type="button">' + t("save") + '</button><button class="pg-btn ghost" id="i-close" type="button">' + t("close") + "</button></div>");
    var msg = function (m) { $("i-msg").textContent = m || ""; };
    ov.addEventListener("change", async function (e) {
      var fl = e.target.files && e.target.files[0]; if (!fl) return;
      try {
        msg(t("up_busy"));
        if (e.target.id === "i-img") { image = await upload(fl); $("i-thumb").innerHTML = '<img alt="" src="' + esc(image) + '">'; }
        if (e.target.id === "i-file") { $("i-url").value = await upload(fl); }
        msg("");
      } catch (err) { msg(t("up_err")); }
      e.target.value = "";
    });
    ov.addEventListener("click", async function (e) {
      if (e.target.id === "i-close") return ov.remove();
      if (e.target.id !== "i-save") return;
      var title = $("i-title").value.trim(); if (title.length < 2) return msg(t("t_err"));
      var row = { section: sec, title: title, description: $("i-desc").value.trim(), position: Number($("i-pos").value) || 0, published: $("i-pub").value === "1", image_url: image, publish_at: $("i-when").value ? new Date($("i-when").value).toISOString() : null };
      if ($("i-url")) row.url = safeUrl($("i-url").value); if ($("i-cat")) row.category = $("i-cat").value.trim(); if ($("i-extra")) row.extra = $("i-extra").value.trim();
      e.target.disabled = true;
      var r = it ? await sb.from("site_items").update(row).eq("id", it.id) : await sb.from("site_items").insert(row);
      if (r.error) { msg(t("err") + " (" + r.error.message + ")"); e.target.disabled = false; return; }
      ov.remove(); route();
    });
  }

  /* ----- éditeur de la page Agence ----- */
  function pageEditor(content) {
    var tb = [["b", "tb_b", "B"], ["i", "tb_i", "I"], ["h2", "tb_h2", "H2"], ["h3", "tb_h3", "H3"], ["ul", "tb_ul", "&bull;"], ["q", "tb_q", "&ldquo;"], ["a", "tb_a", "&#128279;"], ["img", "tb_img", "&#128247;"]];
    var ov = overlay("<h3>" + t("edit_page") + '</h3><div class="pg-tb">' + tb.map(function (b) { return '<button type="button" data-cmd="' + b[0] + '" title="' + t(b[1]) + '">' + b[2] + "</button>"; }).join("") + '</div><div class="pg-ed" id="p-ed" contenteditable="true">' + sanitize(content) + '</div><input type="file" id="p-img" accept="image/*" hidden><p class="pg-msg" id="p-msg" role="alert"></p><div class="pg-act"><button class="pg-btn" id="p-save" type="button">' + t("save") + '</button><button class="pg-btn ghost" id="p-close" type="button">' + t("close") + "</button></div>");
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) { }
    ov.addEventListener("change", async function (e) {
      var fl = e.target.files && e.target.files[0]; if (!fl) return;
      try { $("p-msg").textContent = t("up_busy"); var u = await upload(fl); $("p-ed").focus(); document.execCommand("insertImage", false, u); $("p-msg").textContent = ""; } catch (err) { $("p-msg").textContent = t("up_err"); }
      e.target.value = "";
    });
    ov.addEventListener("click", async function (e) {
      var el = e.target.closest ? e.target.closest("button") : null; if (!el) return;
      if (el.id === "p-close") return ov.remove();
      if (el.hasAttribute("data-cmd")) {
        var c = el.getAttribute("data-cmd"); $("p-ed").focus();
        if (c === "b") document.execCommand("bold"); else if (c === "i") document.execCommand("italic");
        else if (c === "h2" || c === "h3") document.execCommand("formatBlock", false, c); else if (c === "ul") document.execCommand("insertUnorderedList");
        else if (c === "q") document.execCommand("formatBlock", false, "blockquote");
        else if (c === "a") { var u = window.prompt(t("link_ask"), "https://"); if (u && safeUrl(u)) document.execCommand("createLink", false, u.trim()); }
        else if (c === "img") $("p-img").click();
        return;
      }
      if (el.id === "p-save") {
        el.disabled = true;
        var r = await sb.from("site_pages").update({ content: sanitize($("p-ed").innerHTML), updated_at: new Date().toISOString() }).eq("key", "agence");
        if (r.error) { $("p-msg").textContent = t("err"); el.disabled = false; return; }
        ov.remove(); route();
      }
    });
  }

  /* ----- clics (ajouter, modifier, supprimer) ----- */
  document.addEventListener("click", async function (ev) {
    var b = ev.target.closest ? ev.target.closest("button") : null; if (!b || !b.hasAttribute) return;
    var zone = b.closest ? b.closest("#v-games, #v-ressources, #v-agence, #pg-faq") : null; if (!zone) return;
    try {
      if (b.hasAttribute("data-pa")) return itemForm(b.getAttribute("data-pa"), null);
      if (b.hasAttribute("data-pp")) { var p = await sb.from("site_pages").select("content").eq("key", "agence").maybeSingle(); return pageEditor((p && p.data && p.data.content) || ""); }
      if (b.hasAttribute("data-pe")) { var r = await sb.from("site_items").select("*").eq("id", Number(b.getAttribute("data-pe"))).maybeSingle(); if (r.data) itemForm(r.data.section, r.data); return; }
      if (b.hasAttribute("data-pd")) { if (!window.confirm(t("del_ask"))) return; var d = await sb.from("site_items").delete().eq("id", Number(b.getAttribute("data-pd"))); if (d.error) alert(t("err")); else route(); }
    } catch (e) { alert(t("err")); }
  });

  function route() {
    var h = (location.hash || "").slice(1);
    if (h === "games") return showGames();
    if (h === "ressources") return showRes();
    if (h === "agence") return showAgence();
    if (h === "contact") return showFaq();
  }
  new MutationObserver(route).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", route);
  route();
})();
