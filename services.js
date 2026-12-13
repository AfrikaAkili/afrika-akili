/* ===== Services : affichage depuis Supabase et gestion par l'administrateur (dans Mon espace) ===== */
(function () {
  var sb = window.AA_SB, CACHE = "aa_services", STATIC = { fr: T.fr.families, en: T.en.families };
  function reveal() { document.documentElement.classList.remove("svc-wait"); }
  if (!sb) { reveal(); return; }

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function byOrder(a, b) { return a.position - b.position || a.id - b.id; }

  /* ----- partie publique ----- */
  function families(data, l) {
    function pick(o, k) { return (l === "en" && o[k + "_en"]) || o[k + "_fr"]; }
    return data.cats.filter(function (c) { return c.status === "visible"; }).sort(byOrder).map(function (c) {
      return {
        id: c.slug, name: esc(pick(c, "name")), desc: esc(pick(c, "desc")),
        items: data.items.filter(function (s) { return s.category_id === c.id && s.status === "visible"; }).sort(byOrder)
          .map(function (s) { return [esc(pick(s, "name")), esc(pick(s, "desc")).replace(/\n/g, "<br>")]; })
      };
    }).filter(function (f) { return f.items.length; });
  }
  /* on ne redessine que les services : render() changerait la langue de la page et relancerait l'espace client */
  function redraw() {
    renderServices();
    $("teaser").innerHTML = T[lang].families.map(function (x) {
      return '<li><a href="#services-' + x.id + '" style="text-decoration:none;display:block"><strong>' + x.name + "</strong><br>" + x.desc + "<br><small>" + x.items.length + " services</small></a></li>";
    }).join("");
  }
  function publish(data) {
    T.fr.families = families(data, "fr");
    T.en.families = families(data, "en");
    redraw();
    reveal();
  }
  function cached() {
    try { var d = JSON.parse(localStorage.getItem(CACHE)); return d && d.cats && d.items ? d : null; } catch (e) { return null; }
  }

  var all = null;
  async function load() {
    var c = await sb.from("service_categories").select("*");
    var s = await sb.from("services").select("*");
    if (c.error || s.error) throw c.error || s.error;
    all = { cats: c.data, items: s.data };
    /* seul le contenu visible est affiché et gardé en mémoire, même pour l'admin */
    var visibleCats = all.cats.filter(function (x) { return x.status === "visible"; });
    var ids = visibleCats.map(function (x) { return x.id; });
    var pub = { cats: visibleCats, items: all.items.filter(function (x) { return x.status === "visible" && ids.indexOf(x.category_id) >= 0; }) };
    try { localStorage.setItem(CACHE, JSON.stringify(pub)); } catch (e) {}
    publish(pub);
  }

  var first = cached();
  if (first) publish(first);
  function fallback() {
    if (!first) { T.fr.families = STATIC.fr; T.en.families = STATIC.en; redraw(); }
    reveal();
  }
  load().catch(fallback);

  /* ----- administration ----- */
  var st = document.createElement("style");
  st.textContent =
    "#svc-box{margin-top:28px;padding-top:18px;border-top:2px solid var(--gold)}#svc-box summary{cursor:pointer;font-weight:700;font-size:18px}" +
    ".svc-cat{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:14px;margin:14px 0}" +
    ".svc-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--line);padding:8px 0}" +
    ".svc-off{opacity:.6}.svc-tag{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;background:#6b7280;color:#fff;font-size:11px;font-weight:700}" +
    ".svc-act{display:flex;flex-wrap:wrap;gap:6px}" +
    ".svc-b{border:1px solid var(--blue);background:transparent;color:var(--text);border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}" +
    ".svc-b.main{background:var(--blue);color:#fff}.svc-b.red{border-color:#c0392b;color:#c0392b}.svc-b.full{background:#c0392b;border-color:#c0392b;color:#fff}" +
    ".svc-form{background:var(--bg);border:1px solid var(--blue);border-radius:10px;padding:12px;margin:10px 0}" +
    ".svc-form label{display:block;margin:8px 0 0;font-size:14px;font-weight:600}" +
    ".svc-form input,.svc-form textarea{display:block;width:100%;margin-top:4px;padding:9px 10px;font:inherit;font-weight:400;color:var(--text);background:var(--soft);border:1px solid var(--line);border-radius:8px}" +
    ".svc-form textarea{min-height:90px;resize:vertical}.svc-form details{margin:10px 0}" +
    ".svc-msg{min-height:18px;margin:8px 0;font-size:14px;color:#c0392b}" +
    ".svc-ov{position:fixed;inset:0;z-index:110;background:rgba(2,6,28,.7);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".svc-md{max-width:460px;width:100%;background:var(--bg);color:var(--text);border-radius:14px;padding:20px}";
  document.head.appendChild(st);

  var box = document.createElement("div");
  box.id = "svc-box";
  box.innerHTML = '<details><summary>Gestion des services</summary><div id="svc-adm"></div></details>';
  var editing = null; /* {kind:"categorie"|"service", id:nombre ou 0, cat:nombre} */
  var error = "";

  function table(kind) { return kind === "categorie" ? "service_categories" : "services"; }
  function find(kind, id) { return (kind === "categorie" ? all.cats : all.items).filter(function (x) { return x.id === id; })[0]; }

  function form(kind, o) {
    return '<form class="svc-form" data-sv-form="1">' +
      "<strong>" + (o.id ? "Modifier" : "Ajouter") + (kind === "categorie" ? " une catégorie" : " un service") + "</strong>" +
      '<label>Nom<input name="name_fr" maxlength="120" required value="' + esc(o.name_fr) + '"></label>' +
      '<label>Description<textarea name="desc_fr" maxlength="' + (kind === "categorie" ? 600 : 2000) + '">' + esc(o.desc_fr) + "</textarea></label>" +
      "<details><summary>Version anglaise (facultatif, traduite automatiquement)</summary>" +
      '<label>Nom en anglais<input name="name_en" maxlength="120" value="' + esc(o.name_en) + '"></label>' +
      '<label>Description en anglais<textarea name="desc_en">' + esc(o.desc_en) + "</textarea></label></details>" +
      '<div class="svc-act"><button class="svc-b main" type="submit">Enregistrer</button>' +
      '<button class="svc-b" type="button" data-sv="close">Fermer</button></div></form>';
  }
  function buttons(kind, o) {
    function b(act, label, cls) { return '<button type="button" class="svc-b ' + (cls || "") + '" data-sv="' + act + '" data-kind="' + kind + '" data-id="' + o.id + '">' + label + "</button>"; }
    return '<div class="svc-act">' + b("edit", "Modifier") +
      (o.status === "visible" ? b("masque", "Masquer") + b("archive", "Archiver") : "") +
      (o.status === "masque" ? b("visible", "Afficher") + b("archive", "Archiver") : "") +
      (o.status === "archive" ? b("visible", "Restaurer") : "") +
      b("delete", "Supprimer", "red") + "</div>";
  }
  function tag(o) { return o.status === "visible" ? "" : '<span class="svc-tag">' + (o.status === "masque" ? "Masqué" : "Archivé") + "</span>"; }
  function row(s) {
    if (editing && editing.kind === "service" && editing.id === s.id) return form("service", s);
    return '<div class="svc-row' + (s.status === "visible" ? "" : " svc-off") + '"><span>' + esc(s.name_fr) + tag(s) + "</span>" + buttons("service", s) + "</div>";
  }
  function block(c) {
    var items = all.items.filter(function (s) { return s.category_id === c.id; }).sort(byOrder);
    var live = items.filter(function (s) { return s.status !== "archive"; }), old = items.filter(function (s) { return s.status === "archive"; });
    var head = editing && editing.kind === "categorie" && editing.id === c.id ? form("categorie", c)
      : '<div class="svc-row" style="border:0"><strong>' + esc(c.name_fr) + tag(c) + "</strong>" + buttons("categorie", c) + "</div>";
    var add = editing && editing.kind === "service" && !editing.id && editing.cat === c.id ? form("service", { id: 0 })
      : '<p><button type="button" class="svc-b main" data-sv="new" data-kind="service" data-cat="' + c.id + '">+ Ajouter un service</button></p>';
    return '<div class="svc-cat">' + head + live.map(row).join("") +
      (old.length ? '<p style="margin:10px 0 0;font-size:13px">Services archivés</p>' + old.map(row).join("") : "") + add + "</div>";
  }
  function draw() {
    var el = box.querySelector("#svc-adm");
    if (!all) { el.textContent = "Chargement..."; return; }
    var cats = all.cats.slice().sort(byOrder);
    var live = cats.filter(function (c) { return c.status !== "archive"; }), old = cats.filter(function (c) { return c.status === "archive"; });
    el.innerHTML = '<p class="svc-msg" role="alert">' + esc(error) + "</p>" +
      (editing && editing.kind === "categorie" && !editing.id ? form("categorie", { id: 0 })
        : '<p><button type="button" class="svc-b main" data-sv="new" data-kind="categorie">+ Nouvelle catégorie</button></p>') +
      live.map(block).join("") + (old.length ? "<h4>Catégories archivées</h4>" + old.map(block).join("") : "");
  }

  async function run(query) {
    error = "";
    try {
      var r = await query;
      if (r.error) throw r.error;
      await load();
    } catch (e) { error = "L'action a échoué : " + ((e && e.message) || "vérifiez votre connexion."); draw(); return false; }
    draw();
    return true;
  }
  function setStatus(kind, id, status) { return run(sb.from(table(kind)).update({ status: status }).eq("id", id)); }

  function confirmDelete(kind, id) {
    var o = find(kind, id);
    if (!o) return;
    var n = kind === "categorie" ? all.items.filter(function (s) { return s.category_id === id; }).length : 0;
    var ov = document.createElement("div");
    ov.className = "svc-ov";
    ov.innerHTML = '<div class="svc-md" role="dialog" aria-modal="true"><p><strong>Supprimer ' + (kind === "categorie" ? "la catégorie" : "le service") + " « " + esc(o.name_fr) + " »" +
      (n ? " et ses " + n + " service(s)" : "") + " ?</strong></p><p>Cette action est définitive.</p>" +
      '<div class="svc-act"><button type="button" class="svc-b" data-c="no">Annuler</button>' +
      (o.status === "archive" ? "" : '<button type="button" class="svc-b main" data-c="archive">Archiver plutôt</button>') +
      '<button type="button" class="svc-b full" data-c="yes">Supprimer</button></div></div>';
    ov.addEventListener("click", function (ev) {
      var c = ev.target.getAttribute("data-c");
      if (!c && ev.target !== ov) return;
      ov.remove();
      if (c === "archive") setStatus(kind, id, "archive");
      if (c === "yes") run(sb.from(table(kind)).delete().eq("id", id));
    });
    document.body.appendChild(ov);
  }

  box.querySelector("details").addEventListener("toggle", function () {
    if (this.open && !editing) load().then(draw).catch(function () {});
  });

  box.addEventListener("click", function (ev) {
    var el = ev.target.closest("button[data-sv]");
    if (!el) return;
    var act = el.getAttribute("data-sv"), kind = el.getAttribute("data-kind"), id = Number(el.getAttribute("data-id") || 0);
    error = "";
    if (act === "close") { editing = null; draw(); }
    else if (act === "new") { editing = { kind: kind, id: 0, cat: Number(el.getAttribute("data-cat") || 0) }; draw(); }
    else if (act === "edit") { editing = { kind: kind, id: id }; draw(); }
    else if (act === "delete") confirmDelete(kind, id);
    else setStatus(kind, id, act);
  });

  box.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var f = ev.target, btn = f.querySelector("button[type=submit]"), row = {};
    ["name_fr", "desc_fr", "name_en", "desc_en"].forEach(function (k) { row[k] = f.elements[k].value.trim(); });
    if (row.name_fr.length < 2) { error = "Le nom est obligatoire (2 lettres au moins)."; box.querySelector(".svc-msg").textContent = error; return; }
    btn.disabled = true;
    var kind = editing.kind, query;
    if (editing.id) query = sb.from(table(kind)).update(row).eq("id", editing.id);
    else {
      if (kind === "service") row.category_id = editing.cat;
      query = sb.from(table(kind)).insert(row);
    }
    var keep = editing;
    editing = null;
    error = "";
    try {
      var r = await query;
      if (r.error) throw r.error;
      await load();
      draw();
    } catch (e) {
      /* le formulaire reste ouvert : rien de ce qui a été saisi n'est perdu */
      editing = keep; btn.disabled = false;
      box.querySelector(".svc-msg").textContent = "L'enregistrement a échoué : " + ((e && e.message) || "vérifiez votre connexion.");
    }
  });

  /* L'espace est reconstruit par account.js : on replace le même bloc à chaque fois. */
  var esp = $("esp-body");
  function inject() {
    var title = esp.querySelector(".acc-adm-t");
    if (!title || box.parentNode === esp) return;
    esp.insertBefore(box, title);
    if (!box.querySelector("#svc-adm").firstChild) {
      draw();
      load().then(function () { if (!editing) draw(); }).catch(function () {});
    }
  }
  if (esp) { new MutationObserver(inject).observe(esp, { childList: true }); inject(); }
  /* après connexion ou déconnexion, on relit les données avec les bons droits */
  sb.auth.onAuthStateChange(function (ev) {
    if (ev !== "SIGNED_IN" && ev !== "SIGNED_OUT") return;
    if (ev === "SIGNED_OUT") { editing = null; all = null; box.remove(); box.querySelector("#svc-adm").textContent = ""; }
    setTimeout(function () { load().catch(function () {}); }, 0);
  });
})();
