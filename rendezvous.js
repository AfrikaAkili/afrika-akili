/* ===== Rendez-vous : en ligne (Google Meet) ou en présentiel, déplacement, annulation (heure du Bénin) ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var HASH = "rendez-vous", SLOTS = [9, 11, 15, 17], HORIZON = 28;

  var D = {
    fr: {
      rdv_btn: "Prendre rendez-vous",
      rdv_t: "Prendre rendez-vous",
      rdv_p: "Un rendez-vous pour parler de ton projet, en ligne ou en présentiel. En ligne : heure du Bénin (UTC+1), du lundi au vendredi, 4 horaires par jour, 2 rendez-vous au maximum par jour.",
      online: "En ligne (Google Meet)", onsite: "En présentiel", service_l: "Service concerné", service_none: "Choisis un service", service_other: "Autre",
      ct_l: "Comment veux-tu qu'on te contacte ?", cv_l: "Ton numéro ou pseudo", avail_l: "Tes disponibilités (facultatif)", avail_ph: "Ex : mardi ou jeudi après-midi, à Calavi",
      send_req: "Envoyer ma demande", req_ok: "Demande envoyée. Nous te contactons pour fixer la date et le lieu.", my_req: "Mes demandes en présentiel", adm_req: "Demandes en présentiel à planifier",
      waiting: "En attente", call: "Appel téléphonique", other: "Autre", err_contact: "Indique ton numéro ou pseudo.", err_service: "Choisis le service concerné.",
      move: "Déplacer", move_t: "Choisis le nouveau créneau ci-dessous.", move_ok_btn: "Confirmer le déplacement", move_stop: "Abandonner", moved: "Rendez-vous déplacé.",
      link_btn: "Changer le lien", link_l: "Nouveau lien (https://...)", when_l: "Date et heure (heure du Bénin)", place_l: "Adresse ou lieu", plan: "Fixer la date", save: "Enregistrer", close: "Fermer",
      link_wait: "Lien en préparation (quelques minutes)", err_place: "Indique le lieu.", err_date: "Choisis une date et une heure à venir.", err_link: "Le lien doit commencer par https://",
      err_moves: "Ce rendez-vous a déjà été déplacé 3 fois.", err_often: "Trop de demandes en 24 heures. Réessaie demain.", err_presential: "Pour déplacer un rendez-vous en présentiel, contacte-nous.", manage: "Gérer les rendez-vous",
      pick_day: "1. Choisis un jour", pick_slot: "2. Choisis un horaire", topic_l: "Sujet du rendez-vous (facultatif)",
      topic_ph: "Ex : présenter mon projet de site web", book: "Confirmer le rendez-vous",
      full: "Complet", free: "libre(s)", taken: "Pris", no_slot: "Choisis d'abord un jour.",
      booked_ok: "Rendez-vous confirmé. Tu vas recevoir un e-mail ; le lien apparaîtra dans « Mes rendez-vous ».",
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
      rdv_p: "A meeting to talk about your project, online or in person. Online: Benin time (UTC+1), Monday to Friday, 4 time slots per day, 2 meetings maximum per day.",
      online: "Online (Google Meet)", onsite: "In person", service_l: "Service", service_none: "Choose a service", service_other: "Other",
      ct_l: "How should we contact you?", cv_l: "Your number or username", avail_l: "Your availability (optional)", avail_ph: "E.g. Tuesday or Thursday afternoon, in Calavi",
      send_req: "Send my request", req_ok: "Request sent. We will contact you to agree on the date and place.", my_req: "My in-person requests", adm_req: "In-person requests to schedule",
      waiting: "Pending", call: "Phone call", other: "Other", err_contact: "Enter your number or username.", err_service: "Choose the service.",
      move: "Reschedule", move_t: "Pick the new time below.", move_ok_btn: "Confirm the new time", move_stop: "Give up", moved: "Meeting rescheduled.",
      link_btn: "Change link", link_l: "New link (https://...)", when_l: "Date and time (Benin time)", place_l: "Address or place", plan: "Set the date", save: "Save", close: "Close",
      link_wait: "Link being prepared (a few minutes)", err_place: "Enter the place.", err_date: "Pick a future date and time.", err_link: "The link must start with https://",
      err_moves: "This meeting has already been rescheduled 3 times.", err_often: "Too many requests in 24 hours. Try again tomorrow.", err_presential: "To reschedule an in-person meeting, contact us.", manage: "Manage meetings",
      pick_day: "1. Pick a day", pick_slot: "2. Pick a time", topic_l: "Meeting topic (optional)",
      topic_ph: "E.g. present my website project", book: "Confirm the meeting",
      full: "Full", free: "free", taken: "Taken", no_slot: "Pick a day first.",
      booked_ok: "Meeting confirmed. You will get an e-mail; the link will appear in \"My meetings\".",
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
    ".rdv-join{background:var(--blue);color:#fff;border:1px solid var(--blue)}.rdv-cancel{background:transparent;color:#c0392b;border:1px solid #c0392b}" +
    ".rdv-alt{background:transparent;color:var(--text);border:1px solid var(--blue)}" +
    ".rdv-mode{display:flex;gap:18px;flex-wrap:wrap;margin-bottom:12px;font-weight:600}.rdv-mode[hidden]{display:none}" +
    ".rdv-box select,.rdv-box input[type=text],.rdv-form input{display:block;width:100%;margin:6px 0 12px;padding:10px;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px}" +
    ".rdv-form{flex-basis:100%;border-top:1px solid var(--line);padding-top:10px}";
  document.head.appendChild(st);

  /* ----- vue ----- */
  var main = document.querySelector("main");
  var view = document.createElement("section");
  view.className = "view"; view.id = "v-rdv"; view.hidden = true;
  view.innerHTML =
    '<div class="wrap"><div class="rdv-wrap"><h2 data-r="rdv_t"></h2><p data-r="rdv_p"></p>' +
    '<div class="rdv-box"><p id="rdv-moving" hidden><strong data-r="move_t"></strong></p>' +
    '<div class="rdv-mode" id="rdv-mode"><label><input type="radio" name="rdv-mode" value="en_ligne" checked> <span data-r="online"></span></label>' +
    '<label><input type="radio" name="rdv-mode" value="presentiel"> <span data-r="onsite"></span></label></div>' +
    '<div id="rdv-svc-wrap"><label><span data-r="service_l"></span><select id="rdv-service"></select></label></div>' +
    '<div id="rdv-online"><h4 data-r="pick_day"></h4><div class="rdv-days" id="rdv-days"></div>' +
    '<h4 data-r="pick_slot"></h4><div class="rdv-slots" id="rdv-slots"></div></div>' +
    '<div id="rdv-onsite" hidden><label><span data-r="ct_l"></span><select id="rdv-ct"><option value="whatsapp">WhatsApp</option><option value="telegram">Telegram</option><option value="discord">Discord</option><option value="appel" data-r="call"></option><option value="autre" data-r="other"></option></select></label>' +
    '<label><span data-r="cv_l"></span><input type="text" id="rdv-cv" maxlength="120"></label></div>' +
    '<div id="rdv-topic-wrap"><label><span id="rdv-topic-l"></span><textarea id="rdv-topic" maxlength="500"></textarea></label></div>' +
    '<p class="acc-msg" id="rdv-msg" role="alert"></p><button class="btn" id="rdv-book" type="button"></button> ' +
    '<button class="btn ghost" id="rdv-stop" type="button" data-r="move_stop" hidden></button></div>' +
    '<div id="rdv-adm"></div><div id="rdv-reqs"></div><h3 data-r="my_rdv"></h3><div id="rdv-mine"></div></div></div>';
  main.appendChild(view);
    /* service "Autre" : saisie libre */
  $("rdv-svc-wrap").insertAdjacentHTML("beforeend", '<input type="text" id="rdv-other" maxlength="150" hidden>');
  $("rdv-service").addEventListener("change", function () {
    var o = $("rdv-other");
    o.hidden = this.value !== "Autre";
    o.placeholder = L() === "en" ? "Write the service you need" : "Écris le service souhaité";
    if (!o.hidden) o.focus();
  });

  var days = [], busy = {}, busyCount = {}, selDay = null, selSlot = null, me = null, isAdmin = false, mine = [], all = [], profs = {};
  var mode = "en_ligne", moving = null, open = null, reqs = [], myProfile = {};

  function services() {
    var sel = $("rdv-service"), keep = sel.value;
    var fams = (typeof T !== "undefined" && T[L()] && T[L()].families) || [];
    /* les noms venant de services.js sont déjà protégés (échappés) */
    sel.innerHTML = '<option value="">' + t("service_none") + "</option>" + fams.map(function (f) {
      return '<optgroup label="' + f.name + '">' + f.items.map(function (i) { return "<option>" + i[0] + "</option>"; }).join("") + "</optgroup>";
    }).join("") + '<option value="Autre">' + t("service_other") + "</option>";
    sel.value = keep;
  }
  function formMode() {
    var onsite = !moving && mode === "presentiel";
    $("rdv-moving").hidden = !moving; $("rdv-stop").hidden = !moving;
    $("rdv-mode").hidden = !!moving; $("rdv-svc-wrap").hidden = !!moving; $("rdv-topic-wrap").hidden = !!moving;
    $("rdv-online").hidden = onsite; $("rdv-onsite").hidden = !onsite;
    $("rdv-topic-l").textContent = t(onsite ? "avail_l" : "topic_l");
    $("rdv-topic").setAttribute("placeholder", t(onsite ? "avail_ph" : "topic_ph"));
    $("rdv-book").textContent = t(moving ? "move_ok_btn" : onsite ? "send_req" : "book");
    $("rdv-book").disabled = !onsite && !selSlot;
  }

  function applyTexts() {
    view.querySelectorAll("[data-r]").forEach(function (el) { el.textContent = t(el.getAttribute("data-r")); });
    view.querySelectorAll("[data-rp]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-rp"))); });
    var b = $("rdv-btn"); if (b) b.textContent = t(document.querySelector("#esp-body .acc-adm-t") ? "manage" : "rdv_btn");
    var c = $("rdv-contact"); if (c) c.textContent = t("rdv_btn");
    if (!view.hidden) { services(); drawDays(); drawSlots(); formMode(); drawLists(); }
  }
  function msg(text, ok) { var m = $("rdv-msg"); m.textContent = text || ""; m.className = "acc-msg" + (ok ? " ok" : ""); }
  function errText(e) {
    var m = (e && e.message) || "";
    if (/SLOT_TAKEN|appointments_one_per_slot|duplicate key/i.test(m)) return t("err_taken");
    if (/TOO_MANY_MOVES/.test(m)) return t("err_moves");
    if (/TOO_OFTEN/.test(m)) return t("err_often");
    if (/PRESENTIEL/.test(m)) return t("err_presential");
    if (/PAST/.test(m)) return t("err_date");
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
    if (!d) { box.innerHTML = '<span class="acc-hint">' + t("no_slot") + "</span>"; formMode(); return; }
    box.innerHTML = SLOTS.map(function (h) {
      var s = slotInfo(d, h);
      return '<button type="button" class="rdv-slot' + (selSlot === s.ms ? " on" : "") + '" data-slot="' + s.ms + '"' + (s.free ? "" : " disabled") + ">" +
        fmtTime(s.ms) + (s.free ? "" : " , " + (s.taken ? t("taken") : t("full"))) + "</button>";
    }).join("");
    formMode();
  }
  function reach(type, val) {
    var v = String(val || "").trim();
    if (type === "whatsapp") {
      var d = v.replace(/\D/g, "");
      if (d.indexOf("229") !== 0 && d.length === 10) d = "229" + d;
      if (d) return '<a href="https://wa.me/' + d + '" target="_blank" rel="noopener noreferrer">WhatsApp ' + esc(v) + "</a>";
    }
    if (type === "telegram") {
      var h = v.replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "");
      if (h) return '<a href="https://t.me/' + h + '" target="_blank" rel="noopener noreferrer">Telegram @' + h + "</a>";
    }
    var names = { whatsapp: "WhatsApp", telegram: "Telegram", discord: "Discord", appel: t("call"), autre: t("other") };
    return esc(names[type] || "") + " " + esc(v);
  }
  function localValue(ms) { return ben(ms).toISOString().slice(0, 16); }
  function btn(act, id, label, cls) { return '<button type="button" class="' + cls + '" data-act="' + act + '" data-id="' + id + '">' + label + "</button>"; }
  function item(a, adm) {
    var ms = new Date(a.start_at).getTime(), old = a.status !== "confirme" || ms < Date.now() - 3600000, pr = profs[a.user_id] || {};
    var onsite = a.mode === "presentiel", list = adm ? "a" : "m";
    var link = /^https:\/\//.test(a.meet_url || "") ? a.meet_url : (a.mail_due ? "" : "https://meet.jit.si/" + encodeURIComponent(a.room));
    var html = '<div class="rdv-item' + (old ? " old" : "") + '"><div><p><strong>' + esc(fmtDay(ms)) + " , " + fmtTime(ms) + "</strong> (" + t("benin") + ")" +
      (a.status === "annule" ? " , " + t("cancelled") : "") + "</p>" +
      '<p class="s">' + t(onsite ? "onsite" : "online") + (a.service ? " , " + esc(a.service) : "") + "</p>" +
      (adm ? '<p class="s">' + t("client_l") + " : " + esc(pr.full_name || "?") + " , " + reach(pr.contact_type, pr.contact_value) + "</p>" : "") +
      (onsite && a.place ? '<p class="s">' + t("place_l") + " : " + esc(a.place) + "</p>" : "") +
      (a.topic ? '<p class="s">' + esc(a.topic) + "</p>" : "") + "</div>";
    if (old) return html + "</div>";
    html += '<div class="rdv-act">';
    if (!onsite) html += link ? '<a class="rdv-join" target="_blank" rel="noopener noreferrer" href="' + esc(link) + '">' + t("join") + "</a>" : '<span class="acc-hint">' + t("link_wait") + "</span>";
    if (adm || !onsite) html += btn(adm ? "admmove" : "move", a.id, t("move"), "rdv-alt");
    if (adm && !onsite) html += btn("link", a.id, t("link_btn"), "rdv-alt");
    html += btn("cancel", a.id, t("cancel"), "rdv-cancel") + "</div>";
    if (open && open.list === list && open.id === a.id) {
      if (open.act === "admmove") html += '<div class="rdv-form"><label>' + t("when_l") + '<input type="datetime-local" id="rdv-f-when" value="' + localValue(ms) + '"></label>' +
        (onsite ? "<label>" + t("place_l") + '<input type="text" id="rdv-f-place" maxlength="300" value="' + esc(a.place) + '"></label>' : "") +
        '<div class="rdv-act">' + btn("savemove", a.id, t("save"), "rdv-join") + btn("close", a.id, t("close"), "rdv-alt") + "</div></div>";
      if (open.act === "link") html += '<div class="rdv-form"><label>' + t("link_l") + '<input type="url" id="rdv-f-link" maxlength="400" value="' + esc(a.meet_url) + '"></label>' +
        '<div class="rdv-act">' + btn("savelink", a.id, t("save"), "rdv-join") + btn("close", a.id, t("close"), "rdv-alt") + "</div></div>";
    }
    return html + "</div>";
  }
  function request(r, adm) {
    var pr = profs[r.user_id] || {}, html = '<div class="rdv-item"><div><p><strong>' + t("onsite") + "</strong> , " + t("waiting") + "</p>" +
      (r.service ? '<p class="s">' + esc(r.service) + "</p>" : "") +
      (adm ? '<p class="s">' + t("client_l") + " : " + esc(pr.full_name || "?") + "</p>" : "") +
      '<p class="s">' + reach(r.contact_type, r.contact_value) + "</p>" + (r.availability ? '<p class="s">' + esc(r.availability) + "</p>" : "") + "</div>" +
      '<div class="rdv-act">' + (adm ? btn("plan", r.id, t("plan"), "rdv-join") : "") + btn("cancelreq", r.id, t("cancel"), "rdv-cancel") + "</div>";
    if (adm && open && open.act === "plan" && open.id === r.id) html += '<div class="rdv-form"><label>' + t("when_l") + '<input type="datetime-local" id="rdv-f-when"></label>' +
      "<label>" + t("place_l") + '<input type="text" id="rdv-f-place" maxlength="300"></label><div class="rdv-act">' + btn("saveplan", r.id, t("save"), "rdv-join") + btn("close", r.id, t("close"), "rdv-alt") + "</div></div>";
    return html + "</div>";
  }
  function drawLists() {
    var limit = Date.now() - 3600000;
    var up = mine.filter(function (a) { return a.status === "confirme" && new Date(a.start_at).getTime() >= limit; });
    var past = mine.filter(function (a) { return up.indexOf(a) < 0; }).slice(0, 5);
    var myReqs = reqs.filter(function (r) { return r.user_id === me; });
    $("rdv-mine").innerHTML = (up.length ? up.map(function (a) { return item(a, false); }).join("") : "<p>" + t("none_rdv") + "</p>") +
      (past.length ? '<h4 style="margin:18px 0 0">' + t("past") + "</h4>" + past.map(function (a) { return item(a, false); }).join("") : "");
    $("rdv-reqs").innerHTML = (isAdmin && reqs.length ? '<h3 class="acc-adm-t">' + t("adm_req") + "</h3>" + reqs.map(function (r) { return request(r, true); }).join("") : "") +
      (!isAdmin && myReqs.length ? "<h3>" + t("my_req") + "</h3>" + myReqs.map(function (r) { return request(r, false); }).join("") : "");
    $("rdv-adm").innerHTML = isAdmin
      ? '<h3 class="acc-adm-t">' + t("adm_rdv") + "</h3>" + (all.length ? all.map(function (a) { return item(a, true); }).join("") : "<p>" + t("none_rdv") + "</p>")
      : "";
  }

  /* ----- données ----- */
  var COLS = "id,user_id,start_at,status,topic,room,mode,service,place,meet_url,mail_due";
  async function load() {
    $("rdv-mine").textContent = t("loading");
    days = makeDays();
    var from = new Date().toISOString(), to = new Date(Date.now() + 70 * 86400000).toISOString();
    var b = await sb.rpc("busy_slots", { d_from: from, d_to: to });
    var m = await sb.from("appointments").select(COLS).eq("user_id", me).order("start_at", { ascending: false });
    if (m.error) throw m.error;
    mine = m.data || [];
    var a = await sb.from("admins").select("user_id").eq("user_id", me).maybeSingle();
    isAdmin = !!(a && a.data);
    var p0 = await sb.from("profiles").select("full_name,contact_type,contact_value").eq("id", me).maybeSingle();
    myProfile = (p0 && p0.data) || {};
    if (!$("rdv-cv").value) { $("rdv-cv").value = myProfile.contact_value || ""; if (myProfile.contact_type) $("rdv-ct").value = myProfile.contact_type; }
    var q = await sb.from("presential_requests").select("id,user_id,service,contact_type,contact_value,availability,status").eq("status", "en_attente").order("id");
    reqs = q.data || [];
    all = [];
    if (isAdmin) {
      var r = await sb.from("appointments").select(COLS).eq("status", "confirme").gte("start_at", new Date(Date.now() - 3600000).toISOString()).order("start_at", { ascending: true });
      all = r.data || [];
      var p = await sb.from("profiles").select("id,full_name,contact_type,contact_value");
      profs = {}; (p.data || []).forEach(function (x) { profs[x.id] = x; });
    }
    /* pendant un déplacement, l'ancien créneau ne compte pas */
    var skip = moving ? new Date(moving.start_at).getTime() : null;
    busy = {}; busyCount = {};
    (b.data || []).forEach(function (x) { var ms = new Date(x.start_at).getTime(); if (ms === skip) return; busy[ms] = true; var k = dayKey(ms); busyCount[k] = (busyCount[k] || 0) + 1; });
    services(); drawDays(); drawSlots(); formMode(); drawLists();
  }

  /* ----- actions ----- */
  async function send(query, okText) {
    var res;
    try { res = await query; } catch (e) { res = { error: e }; }
    if (res && res.error) { msg(errText(res.error)); $("rdv-msg").scrollIntoView({ block: "center" }); return false; }
    msg(okText || "", true);
    return true;
  }
  function fieldTime() {
    var v = $("rdv-f-when").value, ms = v ? Date.parse(v + ":00+01:00") : NaN;
    return isNaN(ms) ? null : ms;
  }
  view.addEventListener("change", function (ev) {
    if (ev.target.name !== "rdv-mode") return;
    mode = ev.target.value; msg(""); formMode();
  });
  view.addEventListener("click", async function (ev) {
    var el = ev.target.closest ? ev.target.closest("button") : ev.target;
    if (!el || !el.getAttribute) return;
    if (el.hasAttribute("data-day")) { selDay = el.getAttribute("data-day"); selSlot = null; msg(""); drawDays(); drawSlots(); return; }
    if (el.hasAttribute("data-slot")) { selSlot = Number(el.getAttribute("data-slot")); msg(""); drawSlots(); return; }
    if (el.id === "rdv-stop") { moving = null; selDay = null; selSlot = null; msg(""); await load(); return; }
    var act = el.getAttribute("data-act"), id = Number(el.getAttribute("data-id") || 0);
    if (act) {
      var list = el.closest("#rdv-adm") ? "a" : "m";
      if (act === "close") { open = null; drawLists(); return; }
      if (act === "admmove" || act === "link" || act === "plan") { open = { list: list, id: id, act: act }; msg(""); drawLists(); return; }
      if (act === "move") {
        moving = mine.filter(function (a) { return a.id === id; })[0] || null;
        selDay = null; selSlot = null; msg(""); await load(); window.scrollTo(0, 0); return;
      }
      var done = false;
      if (act === "cancel") {
        if (!window.confirm(t("cancel_ask"))) return;
        done = await send(sb.from("appointments").update({ status: "annule" }).eq("id", id));
      }
      if (act === "cancelreq") {
        if (!window.confirm(t("cancel_ask"))) return;
        done = await send(sb.rpc("cancel_presential", { p_id: id }));
      }
      if (act === "savelink") {
        var url = $("rdv-f-link").value.trim();
        if (url && !/^https:\/\//.test(url)) return msg(t("err_link"));
        done = await send(sb.from("appointments").update({ meet_url: url }).eq("id", id));
      }
      if (act === "savemove" || act === "saveplan") {
        var when = fieldTime(), place = $("rdv-f-place") ? $("rdv-f-place").value.trim() : null;
        if (when === null) return msg(t("err_date"));
        if (act === "saveplan" && !place) return msg(t("err_place"));
        done = await send(sb.rpc(act === "saveplan" ? "plan_presential" : "move_appointment", { p_id: id, p_start: new Date(when).toISOString(), p_place: place }));
      }
      if (done) { open = null; await load(); }
      return;
    }
    if (el.id !== "rdv-book") return;
    var service = $("rdv-service").value, topic = $("rdv-topic").value.trim(), ok = false;
    msg("");
    if (moving) {
      if (!selSlot) return;
      el.disabled = true;
      ok = await send(sb.rpc("move_appointment", { p_id: moving.id, p_start: new Date(selSlot).toISOString() }), t("moved"));
      if (ok) { moving = null; selDay = null; selSlot = null; }
    } else {
      if (!service) return msg(t("err_service"));
            if (service === "Autre") {
        service = $("rdv-other").value.trim();
        if (service.length < 3) return msg(L() === "en" ? "Write the service you need." : "Écris le service souhaité.");
      }
      if (mode === "presentiel") {
        var cv = $("rdv-cv").value.trim();
        if (cv.length < 3) return msg(t("err_contact"));
        el.disabled = true;
        ok = await send(sb.from("presential_requests").insert({ user_id: me, service: service, contact_type: $("rdv-ct").value, contact_value: cv, availability: topic }), t("req_ok"));
        if (ok) $("rdv-topic").value = "";
      } else {
        if (!selSlot) return;
        el.disabled = true;
        ok = await send(sb.from("appointments").insert({ user_id: me, start_at: new Date(selSlot).toISOString(), topic: topic, service: service }), t("booked_ok"));
        if (ok) { selDay = null; selSlot = null; $("rdv-topic").value = ""; }
      }
    }
    var keep = $("rdv-msg").textContent;
    try { await load(); } catch (e) { msg(errText(e)); return; }
    msg(keep, ok);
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
    var cur = $("rdv-btn"), label = t(document.querySelector("#esp-body .acc-adm-t") ? "manage" : "rdv_btn");
    if (cur && cur.textContent !== label) cur.textContent = label;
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
