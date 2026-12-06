/* ===== Rendez-vous en visioconférence (créneaux fixes, heure du Bénin, lien Jitsi Meet) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var HASH = "rendez-vous", SLOTS = [9, 11, 15, 17], HORIZON = 28;

  var D = {
    fr: {
      rdv_btn: "Prendre rendez-vous",
      rdv_t: "Prendre rendez-vous",
      rdv_p: "Un rendez-vous en visioconférence (Jitsi Meet) pour parler de ton projet. Heure du Bénin (UTC+1), du lundi au vendredi : 4 horaires par jour, 2 rendez-vous au maximum par jour.",
      pick_day: "1. Choisis un jour", pick_slot: "2. Choisis un horaire", topic_l: "Sujet du rendez-vous (facultatif)",
      topic_ph: "Ex : présenter mon projet de site web", book: "Confirmer le rendez-vous",
      full: "Complet", free: "libre(s)", taken: "Pris", no_slot: "Choisis d'abord un jour.",
      booked_ok: "Rendez-vous confirmé. Le lien de visioconférence est dans « Mes rendez-vous ».",
      my_rdv: "Mes rendez-vous", none_rdv: "Aucun rendez-vous à venir.", join: "Rejoindre la visio", cancel: "Annuler",
      cancel_ask: "Annuler ce rendez-vous ?", past: "Passés ou annulés", benin: "heure du Bénin", cancelled: "Annulé",
      adm_rdv: "Administration : rendez-vous à venir", client_l: "Client", loading: "Chargement...",
      need_login: "Connecte-toi pour prendre rendez-vous.",
      err_taken: "Ce créneau vient d'être pris. Choisis-en un autre.", err_full: "Cette journée est complète.",
      err_soon: "Ce créneau est trop proche : il faut au moins 12 heures d'avance.",
      err_many: "Tu as déjà 2 rendez-vous à venir. Annule-en un pour en prendre un autre.",
      err_generic: "Une erreur est survenue",
      days: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
      months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
    },
    en: {
      rdv_btn: "Book a meeting",
      rdv_t: "Book a meeting",
      rdv_p: "A video meeting (Jitsi Meet) to talk about your project. Benin time (UTC+1), Monday to Friday: 4 time slots per day, 2 meetings maximum per day.",
      pick_day: "1. Pick a day", pick_slot: "2. Pick a time", topic_l: "Meeting topic (optional)",
      topic_ph: "E.g. present my website project", book: "Confirm the meeting",
      full: "Full", free: "free", taken: "Taken", no_slot: "Pick a day first.",
      booked_ok: "Meeting confirmed. The video link is in \"My meetings\".",
      my_rdv: "My meetings", none_rdv: "No upcoming meetings.", join: "Join the video call", cancel: "Cancel",
      cancel_ask: "Cancel this meeting?", past: "Past or cancelled", benin: "Benin time", cancelled: "Cancelled",
      adm_rdv: "Administration: upcoming meetings", client_l: "Client", loading: "Loading...",
      need_login: "Log in to book a meeting.",
      err_taken: "This slot was just taken. Pick another one.", err_full: "This day is full.",
      err_soon: "This slot is too close: at least 12 hours notice is required.",
      err_many: "You already have 2 upcoming meetings. Cancel one to book another.",
      err_generic: "Something went wrong",
      days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ----- heure du Bénin (UTC+1, sans changement d'heure) ----- */
  function ben(ms) { return new Date(ms + 3600000); }
  function dayKey(ms) { var d = ben(ms); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function fmtDay(ms) { var d = ben(ms); return t("days")[d.getUTCDay()] + " " + d.getUTCDate() + " " + t("months")[d.getUTCMonth()]; }
  function fmtTime(ms) { var d = ben(ms); return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); }
  function slotMs(day, h) { return Date.UTC(day.y, day.m, day.d, h - 1, 0, 0); }
  function makeDays() {
    var n = ben(Date.now()), out = [];
    for (var i = 0; i < HORIZON; i++) {
      var d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + i));
      var wd = d.getUTCDay();
      if (wd === 0 || wd === 6) continue;
      out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), key: d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()), ms: slotMs({ y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }, 12) });
    }
    return out;
  }

  /* ----- styles ----- */
  var st = document.createElement("style");
  st.textContent =
    ".rdv-days,.rdv-slots{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}" +
    ".rdv-day,.rdv-slot{border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:10px;padding:8px 12px;font:inherit;font-size:14px;cursor:pointer;text-align:center;line-height:1.3}" +
    ".rdv-day small{display:block;opacity:.7;font-size:12px}" +
    ".rdv-day.on,.rdv-slot.on{background:var(--blue);border-color:var(--blue);color:#fff}.rdv-day.on small{opacity:.9}" +
    ".rdv-day[disabled],.rdv-slot[disabled]{opacity:.45;cursor:not-allowed}" +
    ".rdv-wrap{max-width:720px;margin:0 auto}.rdv-wrap h3{margin:22px 0 4px}" +
    ".rdv-box{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:20px}" +
    ".rdv-box textarea{display:block;width:100%;min-height:70px;margin-top:6px;padding:10px;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".rdv-box .btn{border:0;cursor:pointer;font:inherit;font-weight:600;margin-top:14px}.rdv-box .btn[disabled]{opacity:.5;cursor:not-allowed}" +
    ".rdv-item{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-left:3px solid var(--cyan);border-radius:10px;padding:12px 14px;margin:10px 0}" +
    ".rdv-item.old{opacity:.6;border-left-color:var(--line)}.rdv-item p{margin:2px 0}.rdv-item .s{font-size:13px;opacity:.75}" +
    ".rdv-act{display:flex;gap:8px;flex-wrap:wrap}.rdv-act a,.rdv-act button{border-radius:8px;padding:8px 12px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none}" +
    ".rdv-join{background:var(--blue);color:#fff;border:1px solid var(--blue)}.rdv-cancel{background:transparent;color:#c0392b;border:1px solid #c0392b}";
  document.head.appendChild(st);

  /* ----- vue ----- */
  var main = document.querySelector("main");
  var view = document.createElement("section");
  view.className = "view"; view.id = "v-rdv"; view.hidden = true;
  view.innerHTML =
    '<div class="wrap"><div class="rdv-wrap"><h2 data-r="rdv_t"></h2><p data-r="rdv_p"></p>' +
    '<div class="rdv-box"><h4 data-r="pick_day"></h4><div class="rdv-days" id="rdv-days"></div>' +
    '<h4 data-r="pick_slot"></h4><div class="rdv-slots" id="rdv-slots"></div>' +
    '<label><span data-r="topic_l"></span><textarea id="rdv-topic" maxlength="200" data-rp="topic_ph"></textarea></label>' +
    '<p class="acc-msg" id="rdv-msg" role="alert"></p><button class="btn" id="rdv-book" type="button" data-r="book" disabled></button></div>' +
    '<h3 data-r="my_rdv"></h3><div id="rdv-mine"></div><div id="rdv-adm"></div></div></div>';
  main.appendChild(view);

  var days = [], busy = {}, busyCount = {}, selDay = null, selSlot = null, me = null, isAdmin = false, mine = [], all = [], profs = {};

  function applyTexts() {
    view.querySelectorAll("[data-r]").forEach(function (el) { el.textContent = t(el.getAttribute("data-r")); });
    view.querySelectorAll("[data-rp]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-rp"))); });
    var b = $("rdv-btn"); if (b) b.textContent = t("rdv_btn");
    var c = $("rdv-contact"); if (c) c.textContent = t("rdv_btn");
    if (!view.hidden) { drawDays(); drawSlots(); drawLists(); }
  }
  function msg(text, ok) { var m = $("rdv-msg"); m.textContent = text || ""; m.className = "acc-msg" + (ok ? " ok" : ""); }
  function errText(e) {
    var m = (e && e.message) || "";
    if (/SLOT_TAKEN|appointments_one_per_slot|duplicate key/i.test(m)) return t("err_taken");
    if (/DAY_FULL/.test(m)) return t("err_full");
    if (/TOO_SOON|BAD_SLOT|DAY_OFF|TOO_FAR/.test(m)) return t("err_soon");
    if (/TOO_MANY/.test(m)) return t("err_many");
    return t("err_generic") + (m ? " (" + m + ")" : "");
  }

  /* ----- jours et horaires ----- */
  function slotInfo(day, h) {
    var ms = slotMs(day, h), full = (busyCount[day.key] || 0) >= 2;
    return { ms: ms, taken: !!busy[ms], tooSoon: ms < Date.now() + 12 * 3600000, full: full, free: !busy[ms] && !full && ms >= Date.now() + 12 * 3600000 };
  }
  function drawDays() {
    $("rdv-days").innerHTML = days.map(function (d) {
      var nfree = SLOTS.filter(function (h) { return slotInfo(d, h).free; }).length;
      return '<button type="button" class="rdv-day' + (selDay === d.key ? " on" : "") + '" data-day="' + d.key + '"' + (nfree ? "" : " disabled") + ">" +
        esc(fmtDay(d.ms)) + "<small>" + (nfree ? nfree + " " + t("free") : t("full")) + "</small></button>";
    }).join("");
  }
  function drawSlots() {
    var box = $("rdv-slots"), d = days.filter(function (x) { return x.key === selDay; })[0];
    if (!d) { box.innerHTML = '<span class="acc-hint">' + t("no_slot") + "</span>"; $("rdv-book").disabled = true; return; }
    box.innerHTML = SLOTS.map(function (h) {
      var s = slotInfo(d, h);
      return '<button type="button" class="rdv-slot' + (selSlot === s.ms ? " on" : "") + '" data-slot="' + s.ms + '"' + (s.free ? "" : " disabled") + ">" +
        fmtTime(s.ms) + (s.free ? "" : " , " + (s.taken ? t("taken") : t("full"))) + "</button>";
    }).join("");
    $("rdv-book").disabled = !selSlot;
  }
  function item(a, withClient) {
    var old = a.status !== "confirme" || new Date(a.start_at).getTime() < Date.now();
    var ms = new Date(a.start_at).getTime(), pr = profs[a.user_id] || {};
    return '<div class="rdv-item' + (old ? " old" : "") + '"><div><p><strong>' + esc(fmtDay(ms)) + " , " + fmtTime(ms) + "</strong> (" + t("benin") + ")" +
      (a.status === "annule" ? " , " + t("cancelled") : "") + "</p>" +
      (withClient ? '<p class="s">' + t("client_l") + " : " + esc(pr.full_name || "?") + " , " + esc(pr.contact_value || "") + "</p>" : "") +
      (a.topic ? '<p class="s">' + esc(a.topic) + "</p>" : "") + "</div>" +
      (old ? "" : '<div class="rdv-act"><a class="rdv-join" target="_blank" rel="noopener noreferrer" href="https://meet.jit.si/' + encodeURIComponent(a.room) + '">' + t("join") + "</a>" +
        '<button type="button" class="rdv-cancel" data-cancel="' + a.id + '">' + t("cancel") + "</button></div>") + "</div>";
  }
  function drawLists() {
    var up = mine.filter(function (a) { return a.status === "confirme" && new Date(a.start_at).getTime() >= Date.now(); });
    var past = mine.filter(function (a) { return up.indexOf(a) < 0; }).slice(0, 5);
    $("rdv-mine").innerHTML = (up.length ? up.map(function (a) { return item(a, false); }).join("") : "<p>" + t("none_rdv") + "</p>") +
      (past.length ? '<h4 style="margin:18px 0 0">' + t("past") + "</h4>" + past.map(function (a) { return item(a, false); }).join("") : "");
    $("rdv-adm").innerHTML = isAdmin
      ? '<h3 class="acc-adm-t">' + t("adm_rdv") + "</h3>" + (all.length ? all.map(function (a) { return item(a, true); }).join("") : "<p>" + t("none_rdv") + "</p>")
      : "";
  }

  /* ----- données ----- */
  async function load() {
    $("rdv-mine").textContent = t("loading");
    days = makeDays();
    var from = new Date().toISOString(), to = new Date(Date.now() + 70 * 86400000).toISOString();
    var b = await sb.rpc("busy_slots", { d_from: from, d_to: to });
    busy = {}; busyCount = {};
    (b.data || []).forEach(function (x) { var ms = new Date(x.start_at).getTime(); busy[ms] = true; var k = dayKey(ms); busyCount[k] = (busyCount[k] || 0) + 1; });
    var m = await sb.from("appointments").select("id,user_id,start_at,status,topic,room").eq("user_id", me).order("start_at", { ascending: false });
    mine = m.data || [];
    var a = await sb.from("admins").select("user_id").eq("user_id", me).maybeSingle();
    isAdmin = !!(a && a.data);
    all = [];
    if (isAdmin) {
      var r = await sb.from("appointments").select("id,user_id,start_at,status,topic,room").eq("status", "confirme").gte("start_at", new Date().toISOString()).order("start_at", { ascending: true });
      all = r.data || [];
      var p = await sb.from("profiles").select("id,full_name,contact_type,contact_value");
      profs = {}; (p.data || []).forEach(function (x) { profs[x.id] = x; });
    }
    drawDays(); drawSlots(); drawLists();
  }

  /* ----- actions ----- */
  view.addEventListener("click", async function (ev) {
    var el = ev.target.closest ? ev.target.closest("button") : ev.target;
    if (!el || !el.getAttribute) return;
    if (el.hasAttribute("data-day")) { selDay = el.getAttribute("data-day"); selSlot = null; msg(""); drawDays(); drawSlots(); return; }
    if (el.hasAttribute("data-slot")) { selSlot = Number(el.getAttribute("data-slot")); msg(""); drawSlots(); return; }
    if (el.hasAttribute("data-cancel")) {
      if (!window.confirm(t("cancel_ask"))) return;
      var r = await sb.from("appointments").update({ status: "annule" }).eq("id", Number(el.getAttribute("data-cancel")));
      if (r && r.error) msg(errText(r.error)); else msg("");
      await load(); return;
    }
    if (el.id === "rdv-book") {
      if (!selSlot) return;
      el.disabled = true; msg("");
      try {
        var res = await sb.from("appointments").insert({ user_id: me, start_at: new Date(selSlot).toISOString(), topic: $("rdv-topic").value.trim() });
        if (res.error) msg(errText(res.error));
        else { msg(t("booked_ok"), true); selDay = null; selSlot = null; $("rdv-topic").value = ""; }
      } catch (e) { msg(errText(e)); }
      await load();
    }
  });

  /* ----- affichage de la page ----- */
  async function show() {
    if ((location.hash || "").slice(1) !== HASH) return;
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = v.id !== "v-rdv"; });
    document.querySelectorAll("nav a").forEach(function (a) { a.classList.remove("on"); });
    window.scrollTo(0, 0);
    applyTexts();
    var s = null;
    try { s = (await sb.auth.getSession()).data.session; } catch (e) { s = null; }
    if (!s) {
      location.hash = "#connexion";
      var lm = $("l-msg"); if (lm) lm.textContent = t("need_login");
      return;
    }
    me = s.user.id;
    try { await load(); } catch (e) { msg(errText(e)); }
  }

  /* ----- boutons d'accès : espace client et page Contact ----- */
  function inject() {
    var actions = document.querySelector("#esp-body .acc-actions");
    if (actions && !$("rdv-btn")) {
      var a = document.createElement("a");
      a.id = "rdv-btn"; a.className = "btn"; a.href = "#" + HASH; a.textContent = t("rdv_btn");
      actions.insertBefore(a, actions.children[1] || null);
    }
  }
  var esp = $("esp-body");
  if (esp) new MutationObserver(inject).observe(esp, { childList: true, subtree: true });
  var contact = $("v-contact");
  if (contact) {
    var cw = contact.querySelector(".wrap");
    if (cw) {
      var p = document.createElement("p"), a2 = document.createElement("a");
      a2.id = "rdv-contact"; a2.className = "btn ghost"; a2.href = "#" + HASH; a2.textContent = t("rdv_btn");
      p.appendChild(a2); cw.appendChild(p);
    }
  }

  new MutationObserver(applyTexts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", show);
  applyTexts();
  show();
})();
