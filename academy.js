/* ===== Academy : formations, tests, attestations ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var PDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  var STATUSES = ["brouillon", "publiee", "verrouillee", "programmee", "archivee"];

  var D = {
    fr: {
      acad_t: "Academy", acad_p: "Des formations pour apprendre, valider tes acquis et obtenir une attestation vérifiable.",
      none: "Aucune formation pour le moment.", loading: "Chargement...", err: "Une erreur est survenue", back: "Retour aux formations",
      st_brouillon: "Brouillon", st_publiee: "Publiée", st_verrouillee: "Inscriptions fermées", st_programmee: "Programmée", st_archivee: "Archivée",
      enroll: "S'inscrire", go: "Continuer", open: "Ouvrir", need_login: "Connecte-toi pour t'inscrire.", closed: "Les inscriptions sont fermées.", threshold: "Seuil de réussite",
      not_enrolled: "Inscris-toi pour accéder au contenu et au test.", content_t: "Contenu de la formation", video_t: "Vidéo",
      test_t: "Test final", test_hint: "Coche toutes les bonnes réponses. Les questions ouvertes sont corrigées par l'équipe.", submit: "Envoyer mes réponses",
      pts: "pt(s)", pending: "Ton test est en attente de correction. Tu seras notifié dans cet espace.", passed_msg: "Bravo, tu as réussi.", failed_msg: "Pas encore : tu peux réessayer.",
      result: "Résultat", cert_t: "Ton attestation", cert_dl: "Télécharger l'attestation (PDF)", cert_check: "Vérifier l'attestation", attempts_t: "Mes tentatives", waiting: "En attente", ok: "Réussi", ko: "Échoué",
      new_course: "Nouvelle formation", preview: "Aperçu attestation", cert_model: "Modèle d'attestation", p_sample: "Prénom NOM de l'élève", p_mark: "APERÇU", edit: "Modifier", questions: "Questions", grading: "Corrections", del: "Supprimer", del_ask: "Supprimer cette formation ?", del_fail: "Impossible : des élèves y sont inscrits. Archive-la à la place.",
      f_title: "Titre", f_desc: "Description courte", f_video: "Vidéo YouTube (lien non répertorié)", f_content: "Contenu du cours (texte, liens)", f_pass: "Seuil de réussite (%)", f_status: "Statut", f_when: "Date de publication", save: "Enregistrer", close: "Fermer", saved: "Enregistré.",
      q_kind: "Type", q_qcm: "QCM (noté automatiquement)", q_open: "Question ouverte (corrigée par toi)", q_prompt: "Question", q_points: "Points", q_opts: "Réponses (coche les bonnes)", q_add_opt: "Ajouter une réponse", q_add: "Ajouter la question", q_save: "Enregistrer la modification", q_cancel: "Annuler", q_del: "Supprimer cette question ?",
      q_err: "Pour un QCM : au moins 2 réponses et au moins une bonne réponse. Question : 3 caractères minimum.", q_list: "Questions existantes", correct: "bonne(s) réponse(s)",
      g_none: "Aucun test à corriger.", g_by: "Élève", g_validate: "Valider la correction", g_done: "Corrigé", g_of: "sur",
      v_t: "Vérifier une attestation", v_p: "Saisis le numéro inscrit sur l'attestation.", v_ph: "Ex : AKILI-2026-1A2B3C4D", v_btn: "Vérifier", v_ok: "Attestation valide", v_ko: "Attestation inexistante. Aucune attestation délivrée par AFRIKA AKILI ne correspond à ce numéro. Vérifiez la saisie.", v_holder: "Titulaire", v_course: "Formation", v_date: "Délivrée le", v_score: "Résultat",
      p_title: "ATTESTATION DE RÉUSSITE", p_to: "décernée à", p_for: "pour avoir suivi avec succès la formation", p_score: "avec un résultat de", p_no: "N°", p_date: "Délivrée le", p_verify: "Vérifier l'authenticité de cette attestation :",
      e_NOT_ENROLLED: "Tu n'es pas inscrit à cette formation.", e_PENDING: "Un test est déjà en attente de correction.", e_ALREADY_CERTIFIED: "Tu as déjà ton attestation.", e_NO_QUESTIONS: "Cette formation n'a pas encore de questions."
    },
    en: {
      acad_t: "Academy", acad_p: "Courses to learn, validate your skills and earn a verifiable certificate.",
      none: "No courses yet.", loading: "Loading...", err: "Something went wrong", back: "Back to courses",
      st_brouillon: "Draft", st_publiee: "Published", st_verrouillee: "Enrollment closed", st_programmee: "Scheduled", st_archivee: "Archived",
      enroll: "Enroll", go: "Continue", open: "Open", need_login: "Log in to enroll.", closed: "Enrollment is closed.", threshold: "Pass mark",
      not_enrolled: "Enroll to access the content and the test.", content_t: "Course content", video_t: "Video",
      test_t: "Final test", test_hint: "Tick all the right answers. Open questions are graded by the team.", submit: "Submit my answers",
      pts: "pt(s)", pending: "Your test is waiting for grading. You will see the result in this space.", passed_msg: "Well done, you passed.", failed_msg: "Not yet: you can try again.",
      result: "Result", cert_t: "Your certificate", cert_dl: "Download the certificate (PDF)", cert_check: "Verify the certificate", attempts_t: "My attempts", waiting: "Pending", ok: "Passed", ko: "Failed",
      new_course: "New course", preview: "Certificate preview", cert_model: "Certificate template", p_sample: "Student FULL NAME", p_mark: "PREVIEW", edit: "Edit", questions: "Questions", grading: "Grading", del: "Delete", del_ask: "Delete this course?", del_fail: "Not possible: students are enrolled. Archive it instead.",
      f_title: "Title", f_desc: "Short description", f_video: "YouTube video (unlisted link)", f_content: "Course content (text, links)", f_pass: "Pass mark (%)", f_status: "Status", f_when: "Publication date", save: "Save", close: "Close", saved: "Saved.",
      q_kind: "Type", q_qcm: "Multiple choice (auto-graded)", q_open: "Open question (graded by you)", q_prompt: "Question", q_points: "Points", q_opts: "Answers (tick the right ones)", q_add_opt: "Add an answer", q_add: "Add the question", q_save: "Save the change", q_cancel: "Cancel", q_del: "Delete this question?",
      q_err: "For multiple choice: at least 2 answers and one right answer. Question: 3 characters minimum.", q_list: "Existing questions", correct: "right answer(s)",
      g_none: "No test to grade.", g_by: "Student", g_validate: "Confirm grading", g_done: "Graded", g_of: "out of",
      v_t: "Verify a certificate", v_p: "Enter the number printed on the certificate.", v_ph: "E.g. AKILI-2026-1A2B3C4D", v_btn: "Verify", v_ok: "Valid certificate", v_ko: "Certificate not found. No certificate issued by AFRIKA AKILI matches this number. Please check your entry.", v_holder: "Holder", v_course: "Course", v_date: "Issued on", v_score: "Score",
      p_title: "CERTIFICATE OF ACHIEVEMENT", p_to: "awarded to", p_for: "for successfully completing the course", p_score: "with a score of", p_no: "No.", p_date: "Issued on", p_verify: "Verify the authenticity of this certificate:",
      e_NOT_ENROLLED: "You are not enrolled in this course.", e_PENDING: "A test is already waiting for grading.", e_ALREADY_CERTIFIED: "You already have your certificate.", e_NO_QUESTIONS: "This course has no questions yet."
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rich(s) { return esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\n/g, "<br>"); }
  function pc(n) { var x = String(n); return L() === "fr" ? x.replace(".", ",") : x; }
  function dfmt(iso) { var d = new Date(new Date(iso).getTime() + 3600000); return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear(); }
  function ytId(u) {
    var m = String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }
  function errMsg(e) {
    var m = (e && e.message) || "";
    var k = /NOT_ENROLLED|PENDING|ALREADY_CERTIFIED|NO_QUESTIONS/.exec(m);
    return k ? t("e_" + k[0]) : t("err") + (m ? " (" + m + ")" : "");
  }

  /* ----- styles ----- */
  var st = document.createElement("style");
  st.textContent =
    ".ac-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin:14px 0}" +
    ".ac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;margin:16px 0}" +
    ".ac-card{background:var(--soft);border:1px solid var(--line);border-top:3px solid var(--cyan);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:8px}" +
    ".ac-card h3{margin:0;font-size:18px}.ac-card p{margin:0;font-size:14px;opacity:.85}.ac-meta{font-size:12px;opacity:.7}" +
    ".ac-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}" +
    ".ac-btn{border:1px solid var(--blue);background:var(--blue);color:#fff!important;border-radius:8px;padding:8px 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".ac-btn.ghost{background:transparent;color:var(--text)!important}.ac-btn.red{background:transparent;color:#c0392b!important;border-color:#c0392b}.ac-btn[disabled]{opacity:.6;cursor:wait}" +
    ".ac-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;color:#fff;background:#6b7280}" +
    ".ac-badge.publiee{background:#1c8a4a}.ac-badge.verrouillee{background:#b8860b}.ac-badge.programmee{background:#1f5bff}.ac-badge.brouillon{background:#6b7280}.ac-badge.archivee{background:#4b5563}.ac-badge.ok{background:#1c8a4a}.ac-badge.ko{background:#c0392b}.ac-badge.wait{background:#b8860b}" +
    ".ac-box{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:18px;margin:16px 0}.ac-box h3{margin-top:0}" +
    ".ac-video{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#000;margin:14px 0}.ac-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}" +
    ".ac-q{margin:16px 0;padding-bottom:12px;border-bottom:1px solid var(--line)}.ac-q label.o{display:block;margin:6px 0;font-weight:400}.ac-q textarea,.ac-in,.ac-ta,.ac-sl{width:100%;padding:9px 10px;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;margin-top:4px}" +
    ".ac-q textarea,.ac-ta{min-height:90px}.ac-msg{min-height:20px;font-size:14px;color:#c0392b;margin:10px 0}.ac-msg.ok{color:#1c8a4a}" +
    ".ac-ov{position:fixed;inset:0;z-index:100;background:rgba(2,6,28,.7);display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}" +
    ".ac-md{width:100%;max-width:680px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px}.ac-md h3{margin-top:0}.ac-md label{display:block;margin:12px 0 0;font-weight:600;font-size:14px}" +
    ".ac-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ac-opt{display:grid;grid-template-columns:28px 1fr 30px;gap:6px;align-items:center;margin-top:6px}.ac-opt input[type=text]{margin:0}" +
    ".ac-x{border:0;background:none;color:#c0392b;font-size:18px;cursor:pointer}.ac-row{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}" +
    ".ac-ans{background:var(--soft);border-radius:8px;padding:8px 10px;margin:4px 0;font-size:14px;white-space:pre-wrap}" +
    "@media (max-width:560px){.ac-two{grid-template-columns:1fr}}";
  document.head.appendChild(st);

  /* ----- vues ----- */
  var main = document.querySelector("main");
  function addView(id) { var s = document.createElement("section"); s.className = "view"; s.id = id; s.hidden = true; s.innerHTML = '<div class="wrap"></div>'; main.appendChild(s); return s.querySelector(".wrap"); }
  var vCours = addView("v-cours"), vVerif = addView("v-verif");
  var vAcad = document.querySelector("#v-academy .wrap");
  var me = null, isAdmin = false, redraw = null, settings = null;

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

  /* ----- fenêtres ----- */
  function overlay(html) {
    closeOv();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "ac-ov"; ov.innerHTML = '<div class="ac-md">' + html + "</div>";
    ov.addEventListener("click", function (e) { if (e.target === ov) closeOv(); });
    document.body.appendChild(ov); return ov;
  }
  function closeOv() { var o = $("ac-ov"); if (o) o.remove(); }

  /* ----- catalogue ----- */
  async function showCatalog() {
    if (!vAcad) return;
    vAcad.innerHTML = '<h2>' + t("acad_t") + "</h2><p>" + t("acad_p") + '</p><p><a class="ac-btn ghost" href="#verification">' + t("v_t") + '</a></p><div id="ac-list">' + t("loading") + "</div>";
    await who();
    var c = await sb.from("courses").select("id,title,description,status,publish_at,pass_score").order("id", { ascending: false });
    var courses = c.data || [], enrolled = {}, pend = {};
    if (me) { var e = await sb.from("enrollments").select("course_id").eq("user_id", me); (e.data || []).forEach(function (x) { enrolled[x.course_id] = true; }); }
    if (isAdmin) { var p = await sb.from("attempts").select("id,course_id").eq("status", "en_attente"); (p.data || []).forEach(function (x) { pend[x.course_id] = (pend[x.course_id] || 0) + 1; }); }
    redraw = function () {
      var html = (isAdmin ? '<div class="ac-top"><span></span><button class="ac-btn" type="button" data-ac="new">' + t("new_course") + "</button>" + (window.AA_CERT ? '<button class="ac-btn ghost" type="button" data-ac="certmodel">' + t("cert_model") + "</button>" : "") + "</div>" : "");
      if (!courses.length) html += "<p>" + t("none") + "</p>";
      html += '<div class="ac-grid">' + courses.map(function (k) {
        var open = k.status === "publiee" || (k.status === "programmee" && new Date(k.publish_at) <= new Date());
        var act = "";
        if (enrolled[k.id] || isAdmin) act += '<a class="ac-btn" href="#cours-' + k.id + '">' + t(enrolled[k.id] ? "go" : "open") + "</a>";
        if (!enrolled[k.id] && open) act += '<button class="ac-btn" type="button" data-enroll="' + k.id + '">' + t("enroll") + "</button>";
        if (!enrolled[k.id] && !open && !isAdmin) act += '<span class="ac-meta">' + t("closed") + "</span>";
        if (isAdmin) act += '<button class="ac-btn ghost" type="button" data-ac="edit" data-id="' + k.id + '">' + t("edit") + '</button><button class="ac-btn ghost" type="button" data-ac="qs" data-id="' + k.id + '">' + t("questions") +
          '</button><button class="ac-btn ghost" type="button" data-ac="grade" data-id="' + k.id + '">' + t("grading") + (pend[k.id] ? " (" + pend[k.id] + ")" : "") + '</button><button class="ac-btn ghost" type="button" data-ac="preview" data-id="' + k.id + '">' + t("preview") + '</button><button class="ac-btn red" type="button" data-ac="del" data-id="' + k.id + '">' + t("del") + "</button>";
        return '<div class="ac-card"><div><span class="ac-badge ' + esc(k.status) + '">' + t("st_" + k.status) + "</span>" + (k.status === "programmee" && k.publish_at ? ' <span class="ac-meta">' + dfmt(k.publish_at) + "</span>" : "") + "</div><h3>" + esc(k.title) + "</h3><p>" + esc(k.description) +
          '</p><span class="ac-meta">' + t("threshold") + " : " + k.pass_score + " %</span><div class=\"ac-act\">" + act + "</div></div>";
      }).join("") + "</div>";
      var l = $("ac-list"); if (l) l.innerHTML = html;
      vAcad._courses = courses;
    };
    redraw();
  }
  if (vAcad) vAcad.addEventListener("click", async function (ev) {
    var b = ev.target.closest ? ev.target.closest("button") : null; if (!b) return;
    var id = Number(b.getAttribute("data-id") || b.getAttribute("data-enroll"));
    try {
      if (b.hasAttribute("data-enroll")) {
        if (!me) { go("connexion"); var lm = $("l-msg"); if (lm) lm.textContent = t("need_login"); return; }
        b.disabled = true; var r = await sb.from("enrollments").insert({ course_id: id, user_id: me });
        if (r.error && !/duplicate/i.test(r.error.message)) { alert(errMsg(r.error)); b.disabled = false; return; }
        go("cours-" + id); return;
      }
      var a = b.getAttribute("data-ac");
      if (a === "new") return courseForm(null);
      if (a === "certmodel") return window.AA_CERT.editor();
      if (a === "edit") return courseForm(id);
      if (a === "qs") return questionsModal(id);
      if (a === "grade") return gradeModal(id);
      if (a === "preview") {
        var win = window.open("", "_blank");
        var course = vAcad._courses.filter(function (x) { return x.id === id; })[0];
        var sample = { number: "AKILI-" + new Date().getFullYear() + "-APERCU", percent: course.pass_score, issued_at: new Date().toISOString(), user_id: me };
        try { await certPdf(sample, course, win || true); } catch (e) { if (win) win.close(); throw e; }
        return;
      }
      if (a === "del") {
        if (!window.confirm(t("del_ask"))) return;
        var d = await sb.from("courses").delete().eq("id", id);
        if (d.error) { alert(/foreign key|violates|restrict/i.test(d.error.message) ? t("del_fail") : errMsg(d.error)); return; }
        showCatalog();
      }
    } catch (e) { alert(errMsg(e)); }
  });

  /* ----- formulaire formation ----- */
  async function courseForm(id) {
    var k = { title: "", description: "", status: "brouillon", publish_at: null, pass_score: 70 }, ct = { video_url: "", content: "" };
    if (id) {
      var r = await sb.from("courses").select("*").eq("id", id).maybeSingle(); if (r.data) k = r.data;
      var c = await sb.from("course_content").select("*").eq("course_id", id).maybeSingle(); if (c.data) ct = c.data;
    }
    var when = k.publish_at ? new Date(new Date(k.publish_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
    var ov = overlay("<h3>" + t(id ? "edit" : "new_course") + '</h3><label>' + t("f_title") + '<input class="ac-in" id="cf-title" maxlength="160" value="' + esc(k.title) + '"></label>' +
      '<label>' + t("f_desc") + '<input class="ac-in" id="cf-desc" maxlength="300" value="' + esc(k.description) + '"></label>' +
      '<label>' + t("f_video") + '<input class="ac-in" id="cf-video" placeholder="https://youtu.be/..." value="' + esc(ct.video_url) + '"></label><div id="cf-docs"></div>' +
      '<label>' + t("f_content") + '<textarea class="ac-ta" id="cf-content" style="min-height:160px">' + esc(ct.content) + "</textarea></label>" +
      '<div id="cf-pay"></div><div class="ac-two"><label>' + t("f_status") + '<select class="ac-sl" id="cf-status">' + STATUSES.map(function (s) { return '<option value="' + s + '"' + (s === k.status ? " selected" : "") + ">" + t("st_" + s) + "</option>"; }).join("") + "</select></label>" +
      "<label>" + t("f_pass") + '<input class="ac-in" id="cf-pass" type="number" min="1" max="100" value="' + k.pass_score + '"></label></div>' +
      "<label>" + t("f_when") + '<input class="ac-in" id="cf-when" type="datetime-local" value="' + when + '"></label>' +
      '<p class="ac-msg" id="cf-msg" role="alert"></p><div class="ac-act"><button class="ac-btn" id="cf-save" type="button">' + t("save") + '</button><button class="ac-btn ghost" id="cf-close" type="button">' + t("close") + "</button></div>");
    var docs = window.AA_DOCS ? window.AA_DOCS.form(ov.querySelector("#cf-docs"), id) : null;
    var pay = window.AA_PAY ? window.AA_PAY.form(ov.querySelector("#cf-pay"), id) : null;
    ov.addEventListener("click", async function (e) {
      if (e.target.id === "cf-close") return closeOv();
      if (e.target.id !== "cf-save") return;
      var v = function (i) { return ov.querySelector("#" + i).value.trim(); }, msg = ov.querySelector("#cf-msg"), status = ov.querySelector("#cf-status").value;
      if (v("cf-title").length < 2) { msg.textContent = t("f_title") + " ?"; return; }
      if (status === "programmee" && !v("cf-when")) { msg.textContent = t("f_when") + " ?"; return; }
      if (pay && pay.check()) { msg.textContent = pay.check(); return; }
      var row = { title: v("cf-title"), description: v("cf-desc"), status: status, pass_score: Number(v("cf-pass")) || 70, publish_at: status === "programmee" ? new Date(v("cf-when")).toISOString() : null };
      e.target.disabled = true;
      var res = id ? await sb.from("courses").update(row).eq("id", id) : await sb.from("courses").insert(row).select("id").maybeSingle();
      if (res.error) { msg.textContent = errMsg(res.error); e.target.disabled = false; return; }
      var cid = id || (res.data && res.data.id);
      if (cid) { var r2 = await sb.from("course_content").upsert({ course_id: cid, video_url: v("cf-video"), content: ov.querySelector("#cf-content").value }); if (r2.error) { msg.textContent = errMsg(r2.error); e.target.disabled = false; return; } }
      id = cid;
      if (cid && pay) { try { await pay.save(cid); } catch (err) { msg.textContent = errMsg(err); e.target.disabled = false; return; } }
      if (cid && docs) { try { await docs.save(cid); } catch (err) { msg.textContent = errMsg(err); e.target.disabled = false; return; } }
      closeOv(); showCatalog();
    });
  }

  /* ----- questions ----- */
  function optRow(txt, ok) { return '<div class="ac-opt"><input type="checkbox" data-ok="1"' + (ok ? " checked" : "") + '><input class="ac-in" type="text" data-o="1" maxlength="160" value="' + esc(txt || "") + '"><button class="ac-x" type="button" data-rm="1">&times;</button></div>'; }
  async function questionsModal(cid) {
    var ov = overlay('<h3>' + t("questions") + '</h3><div id="qm-list">' + t("loading") + "</div><hr>" +
      '<label>' + t("q_kind") + '<select class="ac-sl" id="qm-kind"><option value="qcm">' + t("q_qcm") + '</option><option value="ouverte">' + t("q_open") + "</option></select></label>" +
      '<label>' + t("q_prompt") + '<textarea class="ac-ta" id="qm-prompt" style="min-height:70px"></textarea></label>' +
      '<label>' + t("q_points") + '<input class="ac-in" id="qm-pts" type="number" min="1" max="20" value="1"></label>' +
      '<div id="qm-opts"><label>' + t("q_opts") + "</label>" + optRow("", false) + optRow("", false) + '</div><p><button class="ac-btn ghost" id="qm-addopt" type="button">' + t("q_add_opt") + "</button></p>" +
      '<p class="ac-msg" id="qm-msg" role="alert"></p><div class="ac-act"><button class="ac-btn" id="qm-add" type="button">' + t("q_add") + '</button><button class="ac-btn ghost" id="qm-cancel" type="button" hidden>' + t("q_cancel") + '</button><button class="ac-btn ghost" id="qm-close" type="button">' + t("close") + "</button></div>");
    var editing = null, all = [], allKeys = {};
    function fill(x) {
      editing = x ? x.id : null;
      ov.querySelector("#qm-kind").value = x ? x.kind : "qcm";
      ov.querySelector("#qm-prompt").value = x ? x.prompt : "";
      ov.querySelector("#qm-pts").value = x ? x.points : 1;
      ov.querySelectorAll(".ac-opt").forEach(function (r) { r.remove(); });
      var o = x && x.kind === "qcm" ? x.options || [] : [], good = x ? allKeys[x.id] || [] : [];
      for (var i = 0; i < Math.max(2, o.length); i++) ov.querySelector("#qm-opts").insertAdjacentHTML("beforeend", optRow(o[i] || "", good.indexOf(i) > -1));
      ov.querySelector("#qm-add").textContent = t(x ? "q_save" : "q_add");
      ov.querySelector("#qm-cancel").hidden = !x;
      ov.querySelector("#qm-msg").textContent = "";
    }
    async function list() {
      var q = await sb.from("questions").select("id,kind,prompt,options,points").eq("course_id", cid).order("position").order("id");
      var qs = q.data || [], keys = {};
      if (qs.length) { var k = await sb.from("question_keys").select("question_id,correct").in("question_id", qs.map(function (x) { return x.id; })); (k.data || []).forEach(function (x) { keys[x.question_id] = x.correct; }); }
      all = qs; allKeys = keys;
      ov.querySelector("#qm-list").innerHTML = qs.length ? qs.map(function (x, i) {
        var ans = x.kind === "qcm" ? (keys[x.id] || []).map(function (n) { return esc((x.options || [])[n]); }).join(", ") : "";
        return '<div class="ac-row"><div><strong>' + (i + 1) + ". " + esc(x.prompt) + '</strong><br><span class="ac-meta">' + t(x.kind === "qcm" ? "q_qcm" : "q_open") + " , " + x.points + " " + t("pts") + (ans ? " , " + t("correct") + " : " + ans : "") + '</span></div><div style="display:flex;gap:6px;align-items:center"><button class="ac-btn ghost" type="button" data-editq="' + x.id + '">' + t("edit") + '</button><button class="ac-x" type="button" data-delq="' + x.id + '">&times;</button></div></div>';
      }).join("") : "<p>" + t("none") + "</p>";
    }
    await list();
    ov.addEventListener("click", async function (e) {
      var el = e.target, msg = ov.querySelector("#qm-msg");
      if (el.id === "qm-close") return closeOv();
      if (el.id === "qm-cancel") return fill(null);
      if (el.hasAttribute && el.hasAttribute("data-editq")) {
        var eid = Number(el.getAttribute("data-editq"));
        fill(all.filter(function (x) { return x.id === eid; })[0]);
        ov.querySelector("#qm-prompt").focus(); return;
      }
      if (el.id === "qm-addopt") { ov.querySelector("#qm-opts").insertAdjacentHTML("beforeend", optRow("", false)); return; }
      if (el.hasAttribute && el.hasAttribute("data-rm")) { if (ov.querySelectorAll(".ac-opt").length > 2) el.parentNode.remove(); return; }
      if (el.hasAttribute && el.hasAttribute("data-delq")) {
        if (!window.confirm(t("q_del"))) return;
        var d = await sb.from("questions").delete().eq("id", Number(el.getAttribute("data-delq"))); if (d.error) msg.textContent = errMsg(d.error); else { if (editing === Number(el.getAttribute("data-delq"))) fill(null); list(); } return;
      }
      if (el.id === "qm-add") {
        var kind = ov.querySelector("#qm-kind").value, prompt = ov.querySelector("#qm-prompt").value.trim(), pts = Number(ov.querySelector("#qm-pts").value) || 1;
        var opts = [], cor = [];
        if (kind === "qcm") ov.querySelectorAll(".ac-opt").forEach(function (r) { var tx = r.querySelector("[data-o]").value.trim(); if (tx) { if (r.querySelector("[data-ok]").checked) cor.push(opts.length); opts.push(tx); } });
        if (prompt.length < 3 || (kind === "qcm" && (opts.length < 2 || !cor.length))) { msg.textContent = t("q_err"); return; }
        el.disabled = true; msg.textContent = "";
        if (editing) {
          var up = await sb.from("questions").update({ kind: kind, prompt: prompt, options: opts, points: pts }).eq("id", editing);
          if (up.error) { msg.textContent = errMsg(up.error); el.disabled = false; return; }
          var key = kind === "qcm" ? await sb.from("question_keys").upsert({ question_id: editing, correct: cor }) : await sb.from("question_keys").delete().eq("question_id", editing);
          if (key.error) { msg.textContent = errMsg(key.error); el.disabled = false; return; }
          el.disabled = false; fill(null); await list(); return;
        }
        var n = await sb.from("questions").select("id").eq("course_id", cid);
        var r = await sb.from("questions").insert({ course_id: cid, kind: kind, prompt: prompt, options: opts, points: pts, position: (n.data || []).length + 1 }).select("id").maybeSingle();
        if (r.error || !r.data) { msg.textContent = errMsg(r.error); el.disabled = false; return; }
        if (kind === "qcm") { var k = await sb.from("question_keys").insert({ question_id: r.data.id, correct: cor }); if (k.error) { msg.textContent = errMsg(k.error); el.disabled = false; return; } }
        el.disabled = false; fill(null); await list();
      }
    });
  }

  /* ----- corrections ----- */
  async function gradeModal(cid) {
    var ov = overlay("<h3>" + t("grading") + '</h3><div id="gm-body">' + t("loading") + '</div><p class="ac-msg" id="gm-msg" role="alert"></p><div class="ac-act"><button class="ac-btn ghost" id="gm-close" type="button">' + t("close") + "</button></div>");
    async function load() {
      var a = await sb.from("attempts").select("id,user_id,answers,created_at").eq("course_id", cid).eq("status", "en_attente").order("id");
      var q = await sb.from("questions").select("id,prompt,points").eq("course_id", cid).eq("kind", "ouverte").order("position").order("id");
      var at = a.data || [], qs = q.data || [], names = {};
      if (at.length) { var p = await sb.from("profiles").select("id,full_name").in("id", at.map(function (x) { return x.user_id; })); (p.data || []).forEach(function (x) { names[x.id] = x.full_name; }); }
      ov.querySelector("#gm-body").innerHTML = at.length ? at.map(function (x) {
        return '<div class="ac-box" data-att="' + x.id + '"><strong>' + t("g_by") + " : " + esc(names[x.user_id] || "?") + '</strong> <span class="ac-meta">' + dfmt(x.created_at) + "</span>" + qs.map(function (qq) {
          return "<p><strong>" + esc(qq.prompt) + '</strong></p><div class="ac-ans">' + esc((x.answers || {})[qq.id] || "") + '</div><label>' + t("q_points") + " (" + t("g_of") + " " + qq.points + ')<input class="ac-in" type="number" min="0" max="' + qq.points + '" step="any" value="0" data-q="' + qq.id + '"></label>';
        }).join("") + '<p><button class="ac-btn" type="button" data-grade="' + x.id + '">' + t("g_validate") + "</button></p></div>";
      }).join("") : "<p>" + t("g_none") + "</p>";
    }
    await load();
    ov.addEventListener("click", async function (e) {
      if (e.target.id === "gm-close") { closeOv(); showCatalog(); return; }
      if (!e.target.hasAttribute || !e.target.hasAttribute("data-grade")) return;
      var box = e.target.closest("[data-att]"), pts = {};
      box.querySelectorAll("[data-q]").forEach(function (i) { pts[i.getAttribute("data-q")] = Number(i.value) || 0; });
      e.target.disabled = true;
      var r = await sb.rpc("grade_attempt", { p_attempt: Number(e.target.getAttribute("data-grade")), p_open: pts });
      var msg = ov.querySelector("#gm-msg");
      if (r.error) { msg.className = "ac-msg"; msg.textContent = errMsg(r.error); e.target.disabled = false; return; }
      msg.className = "ac-msg ok"; msg.textContent = t("g_done") + " : " + pc(r.data && r.data.percent) + " %"; load();
    });
  }

  /* ----- page d'une formation ----- */
  async function loadCourse(id) {
    vCours.innerHTML = t("loading");
    await who();
    var c = await sb.from("courses").select("id,title,description,status,pass_score,publish_at").eq("id", id).maybeSingle();
    var k = c.data;
    if (!k) { vCours.innerHTML = '<p>' + t("none") + '</p><a class="ac-btn" href="#academy">' + t("back") + "</a>"; return; }
    var enrolled = false;
    if (me) { var e = await sb.from("enrollments").select("id").eq("course_id", id).eq("user_id", me).maybeSingle(); enrolled = !!(e && e.data); }
    var ct = { video_url: "", content: "" }, qs = [], atts = [], cert = null;
    if (enrolled || isAdmin) {
      var r = await Promise.all([
        sb.from("course_content").select("video_url,content").eq("course_id", id).maybeSingle(),
        sb.from("questions").select("id,kind,prompt,options,points").eq("course_id", id).order("position").order("id"),
        me ? sb.from("attempts").select("id,status,percent,passed,created_at").eq("course_id", id).eq("user_id", me).order("id", { ascending: false }) : { data: [] },
        me ? sb.from("certificates").select("id,number,percent,issued_at,user_id").eq("course_id", id).eq("user_id", me).maybeSingle() : { data: null }
      ]);
      ct = (r[0] && r[0].data) || ct; qs = (r[1] && r[1].data) || []; atts = (r[2] && r[2].data) || []; cert = r[3] && r[3].data;
    }
    var open = k.status === "publiee" || (k.status === "programmee" && new Date(k.publish_at) <= new Date());
    redraw = function () {
      var h = '<p><a href="#academy">&larr; ' + t("back") + "</a></p><h2>" + esc(k.title) + "</h2><p>" + esc(k.description) + '</p><p class="ac-meta">' + t("threshold") + " : " + k.pass_score + " %</p>";
      if (!enrolled && !isAdmin) {
        h += '<div class="ac-box"><p>' + t("not_enrolled") + "</p>" + (open ? '<button class="ac-btn" type="button" data-enroll="' + id + '">' + t("enroll") + "</button>" : "<p>" + t("closed") + "</p>") + "</div>";
      } else {
        var vid = ytId(ct.video_url);
        if (vid) h += '<div class="ac-video"><iframe src="https://www.youtube-nocookie.com/embed/' + vid + '" title="' + t("video_t") + '" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
        if (ct.content) h += '<div class="ac-box"><h3>' + t("content_t") + "</h3><p>" + rich(ct.content) + "</p></div>";
        var pending = atts.some(function (a) { return a.status === "en_attente"; });
        if (cert) {
          h += '<div class="ac-box"><h3>' + t("cert_t") + "</h3><p>" + esc(cert.number) + " , " + pc(cert.percent) + ' %</p><div class="ac-act"><button class="ac-btn" type="button" data-cert="1">' + t("cert_dl") + '</button><a class="ac-btn ghost" href="#verification-' + esc(cert.number) + '">' + t("cert_check") + "</a></div></div>";
        } else if (pending) {
          h += '<div class="ac-box"><p>' + t("pending") + "</p></div>";
        } else if (qs.length && enrolled) {
          h += '<form class="ac-box" id="ac-test" novalidate><h3>' + t("test_t") + '</h3><p class="ac-meta">' + t("test_hint") + "</p>" + qs.map(function (q, i) {
            return '<div class="ac-q" data-qid="' + q.id + '" data-kind="' + q.kind + '"><strong>' + (i + 1) + ". " + esc(q.prompt) + '</strong> <span class="ac-meta">(' + q.points + " " + t("pts") + ")</span>" +
              (q.kind === "qcm" ? (q.options || []).map(function (o, j) { return '<label class="o"><input type="checkbox" value="' + j + '"> ' + esc(o) + "</label>"; }).join("") : '<textarea></textarea>') + "</div>";
          }).join("") + '<p class="ac-msg" id="ac-tmsg" role="alert"></p><button class="ac-btn" type="submit">' + t("submit") + "</button></form>";
        }
        if (atts.length) h += '<div class="ac-box"><h3>' + t("attempts_t") + "</h3>" + atts.slice(0, 8).map(function (a) {
          return '<div class="ac-row"><span>' + dfmt(a.created_at) + "</span><span>" + (a.status === "en_attente" ? '<span class="ac-badge wait">' + t("waiting") + "</span>" : pc(a.percent) + ' % <span class="ac-badge ' + (a.passed ? "ok" : "ko") + '">' + t(a.passed ? "ok" : "ko") + "</span>") + "</span></div>";
        }).join("") + "</div>";
      }
      vCours.innerHTML = h;
      var f = $("ac-test");
      if (f) f.addEventListener("submit", async function (ev) {
        ev.preventDefault();
        var ans = {}; f.querySelectorAll(".ac-q").forEach(function (q) {
          ans[q.getAttribute("data-qid")] = q.getAttribute("data-kind") === "qcm" ? Array.prototype.map.call(q.querySelectorAll("input:checked"), function (i) { return Number(i.value); }) : q.querySelector("textarea").value.trim();
        });
        var btn = f.querySelector("button[type=submit]"), m = $("ac-tmsg"); btn.disabled = true; m.textContent = "";
        var rr = await sb.rpc("submit_attempt", { p_course: id, p_answers: ans });
        if (rr.error) { m.className = "ac-msg"; m.textContent = errMsg(rr.error); btn.disabled = false; return; }
        loadCourse(id);
      });
    };
    redraw();
    vCours._cert = cert; vCours._course = k;
  }
  vCours.addEventListener("click", async function (ev) {
    var b = ev.target.closest ? ev.target.closest("button") : null; if (!b) return;
    if (b.hasAttribute("data-enroll")) {
      if (!me) { go("connexion"); var lm = $("l-msg"); if (lm) lm.textContent = t("need_login"); return; }
      b.disabled = true; var r = await sb.from("enrollments").insert({ course_id: Number(b.getAttribute("data-enroll")), user_id: me });
      if (r.error && !/duplicate/i.test(r.error.message)) { alert(errMsg(r.error)); b.disabled = false; return; }
      loadCourse(Number(b.getAttribute("data-enroll")));
    }
    if (b.hasAttribute("data-cert")) { b.disabled = true; try { await certPdf(vCours._cert, vCours._course); } catch (e) { alert(t("err")); } b.disabled = false; }
  });

  /* ----- attestation PDF ----- */
  function loadPdf() {
    return new Promise(function (res, rej) {
      if (window.jspdf && window.jspdf.jsPDF) return res(window.jspdf.jsPDF);
      var s = document.createElement("script"); s.src = PDF_URL;
      s.onload = function () { window.jspdf && window.jspdf.jsPDF ? res(window.jspdf.jsPDF) : rej(new Error("pdf")); }; s.onerror = function () { rej(new Error("pdf")); };
      document.head.appendChild(s);
    });
  }
  function loadImg(src, size) {
    return new Promise(function (res) {
      setTimeout(function () { res(null); }, 2500);
      try { var img = new Image(); img.onload = function () { try { var c = document.createElement("canvas"); c.width = size; c.height = size; c.getContext("2d").drawImage(img, 0, 0, size, size); res(c.toDataURL("image/png")); } catch (e) { res(null); } }; img.onerror = function () { res(null); }; img.src = src; } catch (e) { res(null); }
    });
  }
  async function certPdf(cert, course, preview) {
    if (window.AA_CERT) return window.AA_CERT.pdf(cert, course, preview);
    var JsPDF = await loadPdf(), imgs = await Promise.all([loadImg("logo.png", 160), loadImg("cachet.png", 300)]);
    var pr = await sb.from("profiles").select("full_name").eq("id", cert.user_id).maybeSingle();
    var se = await sb.from("invoice_settings").select("company,signer_title,signer_name").eq("id", 1).maybeSingle();
    var holder = preview ? t("p_sample") : (pr && pr.data && pr.data.full_name) || "", s = (se && se.data) || {};
    var doc = new JsPDF({ unit: "mm", format: "a4", orientation: "landscape" }), W = 297, H = 210, cx = W / 2;
    doc.setDrawColor(10, 19, 48); doc.setLineWidth(1.6); doc.rect(8, 8, W - 16, H - 16);
    doc.setDrawColor(25, 211, 243); doc.setLineWidth(0.5); doc.rect(11.5, 11.5, W - 23, H - 23);
    if (imgs[0]) doc.addImage(imgs[0], "PNG", cx - 14, 17, 28, 28);
    doc.setTextColor(10, 19, 48); doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(((s.company || "AFRIKA AKILI") + " ACADEMY").toUpperCase(), cx, 52, { align: "center", charSpace: 1.2 });
    doc.setFontSize(27); doc.text(t("p_title"), cx, 70, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(90, 100, 120); doc.text(t("p_to"), cx, 83, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(30); doc.setTextColor(31, 91, 255); doc.text(holder, cx, 100, { align: "center" });
    doc.setDrawColor(212, 166, 58); doc.setLineWidth(0.8); doc.line(cx - 55, 104, cx + 55, 104);
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(90, 100, 120); doc.text(t("p_for"), cx, 116, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(19); doc.setTextColor(10, 19, 48);
    var tl = doc.splitTextToSize(course.title, 220); doc.text(tl, cx, 126, { align: "center" });
    var yy = 126 + tl.length * 8 + 2;
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(90, 100, 120); doc.text(t("p_score") + " " + pc(cert.percent) + " %", cx, yy, { align: "center" });
    doc.setFontSize(10); doc.setTextColor(10, 19, 48);
    doc.text(t("p_date") + " " + dfmt(cert.issued_at), 24, 168); doc.text(t("p_no") + " " + cert.number, 24, 174);
    doc.setFontSize(8); doc.setTextColor(100, 110, 130);
    doc.text(t("p_verify"), 24, 184); doc.text(location.origin + location.pathname + "#verification-" + cert.number, 24, 188.5);
    var sx = W - 62; doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(10, 19, 48);
    doc.text(doc.splitTextToSize(s.signer_title || "", 80), sx, 150, { align: "center" });
    if (imgs[1]) doc.addImage(imgs[1], "PNG", sx - 20, 152, 40, 40);
    if (s.signer_name) { doc.setFont("helvetica", "normal"); doc.text(s.signer_name, sx, 196, { align: "center" }); }
    if (preview) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(46); doc.setTextColor(215, 60, 60); doc.text(t("p_mark"), W - 62, 44, { align: "center", angle: 20 });
      if (preview !== true) { preview.location.href = URL.createObjectURL(doc.output("blob")); return; }
    }
    doc.save((preview ? "Apercu-attestation" : "Attestation-" + cert.number) + ".pdf");
  }

  /* ----- vérification publique ----- */
  function initVerif(num) {
    vVerif.innerHTML = '<div class="ac-box" style="max-width:560px;margin:0 auto"><h2 style="margin-top:0">' + t("v_t") + "</h2><p>" + t("v_p") + '</p><input class="ac-in" id="v-num" placeholder="' + t("v_ph") + '" value="' + esc(num || "") + '"><p><button class="ac-btn" id="v-go" type="button">' + t("v_btn") + '</button></p><div id="v-out"></div></div>';
    $("v-go").addEventListener("click", check);
    $("v-num").addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    if (num) check();
    async function check() {
      var n = $("v-num").value.trim(), out = $("v-out"); if (!n) return;
      out.textContent = t("loading");
      var r = await sb.rpc("verify_certificate", { p_number: n });
      var row = r.data && r.data[0];
      out.innerHTML = row ? '<div class="ac-msg ok" style="font-weight:700">&#10003; ' + t("v_ok") + "</div><p>" + t("v_holder") + " : <strong>" + esc(row.holder) + "</strong><br>" + t("v_course") + " : <strong>" + esc(row.course) + "</strong><br>" + t("v_date") + " : " + dfmt(row.issued_at) + "<br>" + t("v_score") + " : " + pc(row.percent) + " %</p>" : '<div class="ac-msg">' + t("v_ko") + "</div>";
      if (row && window.AA_CERT) window.AA_CERT.verify(out, row, n.toUpperCase());
    }
  }

  /* ----- routage ----- */
  function route() {
    var h = (location.hash || "").slice(1), m;
    if (h === "academy") { showCatalog(); return; }
    if ((m = h.match(/^cours-(\d+)$/))) { showView("v-cours"); loadCourse(Number(m[1])); return; }
    if ((m = h.match(/^verification(?:-(.+))?$/))) { showView("v-verif"); initVerif(m[1] ? decodeURIComponent(m[1]) : ""); }
  }
  new MutationObserver(function () { var h = (location.hash || "").slice(1); if (h === "academy" || /^cours-/.test(h) || /^verification/.test(h)) route(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("hashchange", route);
  route();
})();
