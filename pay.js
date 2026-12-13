/* ===== Academy : tarifs, accès, élèves et statistiques ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var vAcad = document.querySelector("#v-academy .wrap"), vCours = document.querySelector("#v-cours .wrap");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString("fr-FR") + " FCFA"; }
  function dfmt(iso) { return iso ? new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Africa/Porto-Novo" }) : ""; }
  function fail(e) { return "Une erreur est survenue" + (e && e.message ? " (" + e.message + ")" : ""); }
  async function who() {
    var s = null; try { s = (await sb.auth.getSession()).data.session; } catch (e) {}
    if (!s) return { user: null, admin: false };
    var a = await sb.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle();
    return { user: s.user, admin: !!(a && a.data) };
  }
  async function pricing(cid) {
    var r = await sb.from("course_pricing").select("course_price,cert_price").eq("course_id", cid).maybeSingle();
    return (r && r.data) || { course_price: 0, cert_price: 0 };
  }
  async function whatsapp() {
    var r = await sb.from("pay_settings").select("whatsapp").eq("id", 1).maybeSingle();
    var n = (r && r.data && r.data.whatsapp) || "";
    if (!n) { var a = document.querySelector('a[href*="wa.me/"],a[href*="whatsapp.com/send"]'); n = a ? (a.href.match(/(?:wa\.me\/|phone=)\+?(\d+)/) || [])[1] || "" : ""; }
    return n.replace(/\D/g, "");
  }

  var st = document.createElement("style");
  st.textContent = ".acp-price{font-size:12px;font-weight:700;color:var(--blue)}.acp-lock{border:2px solid #ffbf00}" +
    ".acp-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0}.acp-kpi{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:10px}.acp-kpi b{display:block;font-size:22px;color:var(--blue)}.acp-kpi span{font-size:12px}" +
    ".acp-scroll{overflow-x:auto}.acp-t{width:100%;border-collapse:collapse;font-size:13px}.acp-t th,.acp-t td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}.acp-t button{font-size:12px;padding:5px 9px;margin-top:3px}";
  document.head.appendChild(st);

  function overlay(html) {
    var o = document.getElementById("acp-ov"); if (o) o.remove();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "acp-ov"; ov.innerHTML = '<div class="ac-md" style="max-width:960px">' + html + "</div>";
    document.body.appendChild(ov);
    ov.addEventListener("click", function (e) { if (e.target === ov || e.target.hasAttribute("data-close")) ov.remove(); });
    return ov;
  }

  /* ----- tarifs dans la fenêtre de formation ----- */
  function form(box, cid) {
    function block(k, label) {
      return '<div class="ac-two"><label>' + label + '<select class="ac-sl" data-s="' + k + '"><option value="0">Gratuite</option><option value="1">Payante</option></select></label>' +
        '<label>Montant (FCFA)<input class="ac-in" type="number" min="0" step="1" data-v="' + k + '" disabled></label></div>';
    }
    box.innerHTML = block("course", "Formation") + block("cert", "Attestation");
    var sel = function (k) { return box.querySelector('[data-s="' + k + '"]'); }, val = function (k) { return box.querySelector('[data-v="' + k + '"]'); };
    var loaded = false;
    box.addEventListener("change", function (e) { var k = e.target.getAttribute("data-s"); if (k) val(k).disabled = e.target.value === "0"; });
    var ready = cid ? sb.from("course_pricing").select("course_price,cert_price").eq("course_id", cid).maybeSingle().then(function (r) {
      if (r.error) return;
      ["course", "cert"].forEach(function (k) { var n = r.data ? r.data[k + "_price"] : 0; sel(k).value = n ? "1" : "0"; val(k).value = n || ""; val(k).disabled = !n; });
      loaded = true;
    }) : Promise.resolve().then(function () { loaded = true; });
    function price(k) { return sel(k).value === "1" ? Math.round(Number(val(k).value)) : 0; }
    return {
      check: function () { return ["course", "cert"].every(function (k) { return sel(k).value === "0" || price(k) > 0; }) ? "" : "Indique le montant de chaque élément payant."; },
      save: async function (courseId) {
        await ready;
        if (!loaded) throw new Error("Le tarif n'a pas pu être chargé. Ferme puis rouvre la fenêtre.");
        var r = await sb.from("course_pricing").upsert({ course_id: courseId, course_price: price("course"), cert_price: price("cert") });
        if (r.error) throw r.error;
      }
    };
  }

  /* ----- élèves et accès ----- */
  async function rows() { var r = await sb.rpc("admin_students"); if (r.error) throw r.error; return r.data || []; }
  function pagesPct(x) {
    var d = x.pages || {}, sum = 0;
    Object.keys(d).forEach(function (k) { if (d[k].total) sum += Math.min(1, d[k].page / d[k].total); });
    return x.doc_count ? Math.min(100, Math.round(sum / x.doc_count * 100)) : null;
  }
  function state(x) {
    if (x.passed) return "Réussi";
    if (Number(x.pending)) return "En correction";
    if (Number(x.attempts)) return "Échoué";
    if (x.course_price && !x.course_ok) return "Attend le paiement";
    return x.started_at ? "En cours" : "Jamais commencé";
  }
  function accessButton(x, i, kind) {
    var price = kind === "course" ? x.course_price : x.cert_price, ok = kind === "course" ? x.course_ok : x.cert_ok, name = kind === "course" ? "formation" : "attestation";
    if (!price) return "";
    return '<div><button class="ac-btn ' + (ok ? "red" : "") + '" type="button" data-i="' + i + '" data-kind="' + kind + '" data-ok="' + (ok ? 0 : 1) + '">' + (ok ? "Bloquer " : "Débloquer ") + name + "</button></div>";
  }
  async function students() {
    var ov = overlay('<h3>Élèves et accès</h3><label>Numéro WhatsApp pour les paiements (avec indicatif, ex : 229...)<input class="ac-in" id="acp-wa" inputmode="tel"></label><p><button class="ac-btn ghost" type="button" id="acp-wasave">Enregistrer le numéro</button></p><p class="ac-msg" id="acp-msg" role="alert"></p><input class="ac-in" id="acp-q" placeholder="Chercher un nom, un e-mail ou une formation"><div id="acp-list">Chargement...</div><div class="ac-act"><button class="ac-btn ghost" type="button" data-close="1">Fermer</button></div>');
    var q = function (s) { return ov.querySelector(s); }, data = [];
    function say(t, ok) { var m = q("#acp-msg"); m.className = "ac-msg" + (ok ? " ok" : ""); m.textContent = t; }
    function paint() {
      var f = q("#acp-q").value.trim().toLowerCase();
      var html = data.map(function (x, i) {
        if (f && (x.name + " " + x.email + " " + x.course).toLowerCase().indexOf(f) < 0) return "";
        var pct = pagesPct(x);
        return "<tr><td><strong>" + esc(x.name || "?") + "</strong><br>" + esc(x.email) + "</td><td>" + esc(x.course) + "<br><span class=\"ac-meta\">inscrit le " + dfmt(x.enrolled_at) + "</span></td><td>" + state(x) + (pct === null ? "" : "<br><span class=\"ac-meta\">PDF lus : " + pct + " %</span>") +
          "</td><td>" + (x.points ? esc(x.points) + " pts<br>" + String(x.best).replace(".", ",") + " %" : "-") + "</td><td>" + (x.cert_number ? esc(x.cert_number) + (x.cert_price && !x.cert_ok ? "<br><span class=\"ac-meta\">non payée</span>" : "") : "-") + "</td><td>" + accessButton(x, i, "course") + accessButton(x, i, "cert") + (!x.course_price && !x.cert_price ? "Gratuit" : "") + "</td></tr>";
      }).join("");
      q("#acp-list").innerHTML = html ? '<div class="acp-scroll"><table class="acp-t"><tr><th>Élève</th><th>Formation</th><th>Avancement</th><th>Note</th><th>Attestation</th><th>Accès</th></tr>' + html + "</table></div>" : "<p>Aucun élève inscrit.</p>";
    }
    q("#acp-q").addEventListener("input", paint);
    ov.addEventListener("click", async function (e) {
      var b = e.target;
      if (b.id === "acp-wasave") {
        var r = await sb.from("pay_settings").upsert({ id: 1, whatsapp: q("#acp-wa").value.replace(/\D/g, "") });
        return say(r.error ? fail(r.error) : "Numéro enregistré.", !r.error);
      }
      if (!b.hasAttribute("data-kind")) return;
      var x = data[+b.getAttribute("data-i")], kind = b.getAttribute("data-kind"), ok = b.getAttribute("data-ok") === "1";
      if (!window.confirm((ok ? "Débloquer" : "Bloquer") + " " + (kind === "course" ? "la formation" : "l'attestation") + " « " + x.course + " » pour " + (x.name || x.email) + " ?")) return;
      b.disabled = true;
      var res = await sb.rpc("set_access", { p_user: x.user_id, p_course: x.course_id, p_kind: kind, p_ok: ok });
      if (res.error) { b.disabled = false; return say(fail(res.error)); }
      try { data = await rows(); paint(); say("Accès mis à jour.", true); } catch (err) { say(fail(err)); }
    });
    try { q("#acp-wa").value = await whatsapp(); data = await rows(); paint(); } catch (e) { q("#acp-list").textContent = ""; say(fail(e)); }
  }

  /* ----- statistiques ----- */
  function month(iso) { return iso ? new Date(new Date(iso).getTime() + 3600000).toISOString().slice(0, 7) : ""; }
  function summary(list) {
    var k = { "Inscrits": list.length, "Attendent le paiement": 0, "Jamais commencé": 0, "En cours": 0, "En correction": 0, "Test terminé": 0, "Réussis": 0, "Échoués": 0, "Attestations délivrées": 0 }, sum = 0, n = 0, paid = 0;
    list.forEach(function (x) {
      var s = state(x);
      if (s === "Attend le paiement") k["Attendent le paiement"]++;
      if (s === "Jamais commencé") k["Jamais commencé"]++;
      if (s === "En cours") k["En cours"]++;
      if (s === "En correction") k["En correction"]++;
      if (Number(x.attempts)) k["Test terminé"]++;
      if (s === "Réussi") k["Réussis"]++;
      if (s === "Échoué") k["Échoués"]++;
      if (x.cert_number && (!x.cert_price || x.cert_ok)) k["Attestations délivrées"]++;
      if (x.best !== null && x.best !== undefined) { sum += Number(x.best); n++; }
      paid += Number(x.paid || 0);
    });
    k["Note moyenne"] = n ? String(Math.round(sum / n * 10) / 10).replace(".", ",") + " %" : "-";
    k["Recettes"] = money(paid);
    return k;
  }
  async function stats() {
    var ov = overlay('<h3>Statistiques</h3><label>Inscriptions du mois<select class="ac-sl" id="acp-month"></select></label><p class="ac-msg" id="acp-msg" role="alert"></p><div id="acp-body">Chargement...</div><div class="ac-act"><button class="ac-btn ghost" type="button" data-close="1">Fermer</button></div>');
    var q = function (s) { return ov.querySelector(s); }, data;
    try { data = await rows(); } catch (e) { q("#acp-body").textContent = ""; q("#acp-msg").textContent = fail(e); return; }
    var months = data.map(function (x) { return month(x.enrolled_at); }).filter(function (m, i, a) { return a.indexOf(m) === i; }).sort().reverse();
    q("#acp-month").innerHTML = '<option value="">Depuis le début</option>' + months.map(function (m) { return '<option value="' + m + '">' + m.slice(5) + "/" + m.slice(0, 4) + "</option>"; }).join("");
    function paint() {
      var m = q("#acp-month").value, list = data.filter(function (x) { return !m || month(x.enrolled_at) === m; }), total = summary(list);
      var by = {}; list.forEach(function (x) { (by[x.course_id] = by[x.course_id] || []).push(x); });
      var keys = Object.keys(total);
      var people = list.map(function (x) { return x.user_id; }).filter(function (u, i, a) { return a.indexOf(u) === i; }).length;
      q("#acp-body").innerHTML = '<div class="acp-kpis"><div class="acp-kpi"><b>' + people + "</b><span>Élèves différents</span></div>" + keys.map(function (k) { return '<div class="acp-kpi"><b>' + total[k] + "</b><span>" + k + "</span></div>"; }).join("") + "</div>" +
        (list.length ? '<h4>Par formation</h4><div class="acp-scroll"><table class="acp-t"><tr><th>Formation</th>' + keys.map(function (k) { return "<th>" + k + "</th>"; }).join("") + "</tr>" + Object.keys(by).map(function (c) { var s = summary(by[c]); return "<tr><td><strong>" + esc(by[c][0].course) + "</strong></td>" + keys.map(function (k) { return "<td>" + s[k] + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>" : "");
    }
    q("#acp-month").addEventListener("change", paint);
    paint();
  }

  /* ----- catalogue : boutons et prix ----- */
  var busy = false;
  async function decorate() {
    var list = vAcad.querySelector("#ac-list"); if (!list || busy) return;
    var top = list.querySelector(".ac-top");
    if (top && !top.querySelector("[data-acp]")) {
      [["stats", "Statistiques"], ["students", "Élèves et accès"]].forEach(function (b) {
        var n = document.createElement("button"); n.type = "button"; n.className = "ac-btn ghost"; n.setAttribute("data-acp", b[0]); n.textContent = b[1]; top.appendChild(n);
      });
    }
    var cards = Array.prototype.filter.call(list.querySelectorAll(".ac-card"), function (c) { return !c.hasAttribute("data-priced"); });
    if (!cards.length) return;
    busy = true; cards.forEach(function (c) { c.setAttribute("data-priced", "1"); });
    var r = await sb.from("course_pricing").select("course_id,course_price,cert_price"), map = {};
    (r.data || []).forEach(function (p) { map[p.course_id] = p; });
    cards.forEach(function (c) {
      var el = c.querySelector("[data-enroll],[data-id],a[href^='#cours-']"); if (!el) return;
      var id = el.getAttribute("data-enroll") || el.getAttribute("data-id") || el.getAttribute("href").split("-")[1];
      var p = map[id] || { course_price: 0, cert_price: 0 }, s = document.createElement("span"); s.className = "acp-price";
      s.textContent = "Formation : " + (p.course_price ? money(p.course_price) : "gratuite") + " , Attestation : " + (p.cert_price ? money(p.cert_price) : "gratuite");
      c.insertBefore(s, c.querySelector(".ac-act"));
    });
    busy = false; decorate();
  }
  if (vAcad) {
    new MutationObserver(decorate).observe(vAcad, { childList: true, subtree: true });
    vAcad.addEventListener("click", function (e) {
      var b = e.target.closest("[data-acp]"); if (!b) return;
      if (b.getAttribute("data-acp") === "stats") stats(); else students();
    });
    decorate();
  }

  /* ----- page d'une formation : cadenas et paiement ----- */
  var current = null;
  function payBox(title, text, what, amount, course, w, phone) {
    var msg = "Bonjour, je souhaite payer " + what + " de la formation « " + course + " » (" + money(amount) + "). Nom : " + (w.name || "") + ". E-mail : " + w.user.email + ".";
    var box = document.createElement("div"); box.className = "ac-box acp-box acp-lock";
    box.innerHTML = "<h3>&#128274; " + title + "</h3><p>" + text + " Montant : <strong>" + money(amount) + "</strong>.</p>" +
      (phone ? '<a class="ac-btn" target="_blank" rel="noopener" href="https://wa.me/' + phone + "?text=" + encodeURIComponent(msg) + '">Contacter sur WhatsApp pour payer</a>' : "<p>Contacte-nous pour obtenir les moyens de paiement.</p>");
    return box;
  }
  async function lockCourse() {
    var m = location.hash.match(/^#cours-(\d+)$/), title = vCours.querySelector("h2");
    if (!m || !title || title.hasAttribute("data-acp")) return;
    title.setAttribute("data-acp", "1");
    var id = +m[1], w = await who();
    if (!w.user) return;
    var price = await pricing(id);
    var e = await sb.from("enrollments").select("id").eq("course_id", id).eq("user_id", w.user.id).maybeSingle(), enrolled = !!(e && e.data);
    var a = await sb.from("course_access").select("course_ok,cert_ok").eq("course_id", id).eq("user_id", w.user.id).maybeSingle(), access = (a && a.data) || {};
    var locked = !w.admin && price.course_price > 0 && !access.course_ok;
    var certLocked = !w.admin && price.cert_price > 0 && !access.cert_ok;
    var pr = await sb.from("profiles").select("full_name").eq("id", w.user.id).maybeSingle(); w.name = pr && pr.data && pr.data.full_name;
    var phone = locked || certLocked ? await whatsapp() : "";
    if (!title.isConnected) return;
    current = enrolled && !locked && !w.admin ? id : null;
    if (current) sb.rpc("track_progress", { p_course: id, p_doc: null, p_page: 0, p_total: 0 }).then(function () {});
    if (locked) {
      if (enrolled) title.parentNode.appendChild(payBox("Formation bloquée", "Cette formation est payante. Elle s'ouvrira dès que ton paiement sera confirmé.", "l'accès", price.course_price, title.textContent, w, phone));
      else title.insertAdjacentHTML("afterend", '<p class="acp-price">Formation payante : ' + money(price.course_price) + ". Inscris-toi, puis procède au paiement.</p>");
    }
    var cert = vCours.querySelector("button[data-cert]");
    if (cert && certLocked) {
      var box = cert.closest(".ac-box"), pay = payBox("Attestation à débloquer", "Bravo, tu as réussi ! L'attestation de cette formation est payante.", "l'attestation", price.cert_price, title.textContent, w, phone);
      box.replaceWith(pay);
    }
  }
  if (vCours) { new MutationObserver(lockCourse).observe(vCours, { childList: true }); lockCourse(); }
  addEventListener("aa-page", function (e) {
    if (!current) return;
    sb.rpc("track_progress", { p_course: current, p_doc: e.detail.doc, p_page: e.detail.page, p_total: e.detail.total }).then(function () {});
  });
  addEventListener("hashchange", function () { current = null; var o = document.getElementById("acp-ov"); if (o) o.remove(); });

  window.AA_PAY = { form: form };
})();
