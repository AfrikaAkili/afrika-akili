/* ===== Factures pro forma : création par l'admin, liste dans l'espace client, PDF ===== */
(function () {
  var sb = window.AA_SB;
  if (!sb) return;
  var PDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";

  var D = {
    fr: {
      inv_t_admin: "Factures pro forma émises", inv_t_client: "Mes factures pro forma", none: "Aucune facture pour le moment.",
      new_inv: "Créer une facture pro forma", model: "Modèle de facture", pdf: "Télécharger le PDF", cancel_inv: "Annuler la facture",
      cancel_ask: "Annuler cette facture ? Elle restera visible comme annulée.", cancelled: "Annulée", client_l: "Client",
      form_t: "Nouvelle facture pro forma", desc: "Désignation", qty: "Qté", price: "Prix unitaire", add_line: "Ajouter une ligne", del: "Supprimer la ligne",
      vat: "TVA (%)", f_subject: "Objet", f_cur: "Monnaie", f_ifu: "N° IFU du client (facultatif)", f_city: "Ville du client (facultatif)",
      notes: "Note pour le client (facultatif)", total_l: "Total", create: "Créer la facture", close: "Fermer", save: "Enregistrer",
      s_t: "Modèle de facture", s_company: "Nom de l'entreprise", s_address: "Adresse", s_phone: "Téléphone", s_email: "E-mail", s_ifu: "N° IFU de l'entreprise",
      s_rccm: "N° RCCM (facultatif)", s_signer: "Titre du signataire", s_signer_name: "Nom du signataire (facultatif)",
      s_payment: "Texte sur le paiement", s_legal: "Mentions en bas de page", s_cur: "Monnaie par défaut", saved: "Modèle enregistré.",
      err_lines: "Chaque ligne doit avoir une désignation, une quantité supérieure à 0 et un prix.", err_generic: "Une erreur est survenue",
      err_pdf: "Impossible de créer le PDF pour le moment. Vérifie ta connexion et réessaie.", loading: "Chargement...",
      p_title: "FACTURE PRO FORMA", p_no: "N°", p_date: "Date", p_client: "CLIENT", p_object: "OBJET", p_ifu: "IFU", p_contact: "Contact", p_city: "Ville",
      p_desc: "Désignation", p_qty: "Qté", p_price: "Prix unitaire", p_line: "Total", p_sub: "Sous-total", p_vat: "TVA", p_total: "TOTAL", p_pay: "Paiement",
      p_cancelled: "ANNULÉE", p_sign: "Signature et cachet"
    },
    en: {
      inv_t_admin: "Pro forma invoices issued", inv_t_client: "My pro forma invoices", none: "No invoices yet.",
      new_inv: "Create a pro forma invoice", model: "Invoice template", pdf: "Download PDF", cancel_inv: "Cancel invoice",
      cancel_ask: "Cancel this invoice? It will stay visible as cancelled.", cancelled: "Cancelled", client_l: "Client",
      form_t: "New pro forma invoice", desc: "Description", qty: "Qty", price: "Unit price", add_line: "Add a line", del: "Delete line",
      vat: "VAT (%)", f_subject: "Subject", f_cur: "Currency", f_ifu: "Client tax ID, IFU (optional)", f_city: "Client city (optional)",
      notes: "Note for the client (optional)", total_l: "Total", create: "Create invoice", close: "Close", save: "Save",
      s_t: "Invoice template", s_company: "Company name", s_address: "Address", s_phone: "Phone", s_email: "E-mail", s_ifu: "Company tax ID (IFU)",
      s_rccm: "Trade register no. (optional)", s_signer: "Signatory title", s_signer_name: "Signatory name (optional)",
      s_payment: "Payment text", s_legal: "Footer notice", s_cur: "Default currency", saved: "Template saved.",
      err_lines: "Each line needs a description, a quantity above 0 and a price.", err_generic: "Something went wrong",
      err_pdf: "Could not create the PDF right now. Check your connection and try again.", loading: "Loading...",
      p_title: "PRO FORMA INVOICE", p_no: "No.", p_date: "Date", p_client: "CLIENT", p_object: "SUBJECT", p_ifu: "Tax ID (IFU)", p_contact: "Contact", p_city: "City",
      p_desc: "Description", p_qty: "Qty", p_price: "Unit price", p_line: "Total", p_sub: "Subtotal", p_vat: "VAT", p_total: "TOTAL", p_pay: "Payment",
      p_cancelled: "CANCELLED", p_sign: "Signature and stamp"
    }
  };
  function L() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function t(k) { return D[L()][k] || k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function num(n, cur) {
    var en = L() === "en", dec = cur === "FCFA" ? 0 : 2, v = Number(n) || 0;
    var parts = v.toFixed(dec).split("."), sep = en ? "," : " ";
    var ip = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return dec ? ip + (en ? "." : ",") + parts[1] : ip;
  }
  function money(n, cur) {
    cur = cur || "FCFA";
    var x = num(n, cur);
    if (cur === "FCFA") return x + " FCFA";
    var sym = cur === "EUR" ? "\u20AC" : "$";
    return L() === "en" ? sym + x : x + " " + sym;
  }
  function totals(inv) {
    var sub = 0;
    (inv.lines || []).forEach(function (l) { sub += Number(l.qty) * Number(l.price); });
    var vat = sub * Number(inv.vat_percent || 0) / 100;
    return { sub: sub, vat: vat, total: sub + vat };
  }
  function dateFr(iso, plusDays) {
    var d = new Date(new Date(iso).getTime() + (plusDays || 0) * 86400000 + 3600000);
    return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear();
  }

  /* ----- styles ----- */
  var st = document.createElement("style");
  st.textContent =
    ".inv-box{margin-top:30px}.inv-box h3{margin:0 0 6px}.inv-sub{margin:0 0 10px;font-size:14px;opacity:.75}" +
    ".inv-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:10px;padding:12px 14px;margin:10px 0}" +
    ".inv-row.off{opacity:.55}.inv-row p{margin:2px 0}.inv-row .s{font-size:13px;opacity:.75}" +
    ".inv-btn{border:1px solid var(--blue);background:var(--blue);color:#fff;border-radius:8px;padding:8px 12px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}" +
    ".inv-btn.ghost{background:transparent;color:var(--text)}.inv-btn.red{background:transparent;color:#c0392b;border-color:#c0392b}.inv-btn[disabled]{opacity:.6;cursor:wait}" +
    ".inv-new{margin-top:10px}.inv-act{display:flex;gap:8px;flex-wrap:wrap}.inv-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}" +
    ".inv-ov{position:fixed;inset:0;z-index:100;background:rgba(2,6,28,.7);display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow:auto}" +
    ".inv-md{width:100%;max-width:640px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px}" +
    ".inv-md h3{margin-top:0}.inv-md label{display:block;margin:12px 0 0;font-weight:600;font-size:14px}" +
    ".inv-md input,.inv-md textarea{display:block;width:100%;margin-top:5px;padding:9px 10px;font:inherit;font-weight:400;color:var(--text);background:var(--soft);border:1px solid var(--line);border-radius:8px}" +
    ".inv-md textarea{min-height:64px}.inv-ln,.inv-lh{display:grid;grid-template-columns:1fr 70px 110px 34px;gap:6px;margin-top:8px;align-items:center}" +
    ".inv-ln input{margin:0}.inv-ln button{border:0;background:none;color:#c0392b;font-size:18px;cursor:pointer}" +
    ".inv-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.inv-tot{margin:14px 0 0;font-weight:700;text-align:right}" +
    ".inv-msg{min-height:20px;margin:10px 0 0;font-size:14px;color:#c0392b}.inv-msg.ok{color:#1c8a4a}" +
    "@media (max-width:520px){.inv-ln,.inv-lh{grid-template-columns:1fr 56px 90px 30px}.inv-two{grid-template-columns:1fr}}";
  document.head.appendChild(st);

  var cache = null, settings = null, injecting = false;

  /* ----- données ----- */
  async function loadList() {
    var r = await sb.from("invoices").select("id,number,request_id,user_id,issued_at,lines,vat_percent,notes,status,subject,currency,client_ifu,client_city").order("id", { ascending: false });
    var list = r.data || [], profs = {};
    if (list.length) {
      var ids = []; list.forEach(function (x) { if (ids.indexOf(x.user_id) < 0) ids.push(x.user_id); });
      var p = await sb.from("profiles").select("id,full_name,contact_type,contact_value").in("id", ids);
      (p.data || []).forEach(function (x) { profs[x.id] = x; });
    }
    var s = await sb.from("invoice_settings").select("*").eq("id", 1).maybeSingle();
    settings = (s && s.data) || { company: "AFRIKA AKILI", address: "", phone: "", email: "", ifu: "", rccm: "", signer_title: "", signer_name: "", payment_text: "", legal_text: "", currency: "FCFA" };
    cache = { list: list, profs: profs };
    renderBox();
  }
  function isAdminView() { return !!document.querySelector("#esp-body .acc-adm-t"); }

  function renderBox() {
    var box = $("inv-box");
    if (!box || !cache) return;
    var adm = isAdminView();
    var html = '<div class="inv-head"><h3>' + t(adm ? "inv_t_admin" : "inv_t_client") + "</h3>" +
      (adm ? '<button class="inv-btn ghost" type="button" data-inv-settings="1">' + t("model") + "</button>" : "") + "</div>";
    if (!cache.list.length) html += "<p>" + t("none") + "</p>";
    cache.list.forEach(function (inv) {
      var tt = totals(inv), pr = cache.profs[inv.user_id] || {}, off = inv.status !== "emise";
      html += '<div class="inv-row' + (off ? " off" : "") + '"><div><p><strong>' + esc(inv.number) + "</strong> , " + dateFr(inv.issued_at) +
        (off ? " , " + t("cancelled") : "") + '</p><p class="s">' + money(tt.total, inv.currency) + (inv.subject ? " , " + esc(inv.subject) : "") +
        (adm ? " , " + t("client_l") + " : " + esc(pr.full_name || "?") : "") + '</p></div><div class="inv-act">' +
        '<button class="inv-btn" type="button" data-inv-pdf="' + inv.id + '">' + t("pdf") + "</button>" +
        (adm && !off ? '<button class="inv-btn red" type="button" data-inv-cancel="' + inv.id + '">' + t("cancel_inv") + "</button>" : "") + "</div></div>";
    });
    box.innerHTML = html;
  }

  /* ----- injection dans l'espace client (rechargé par account.js à chaque changement) ----- */
  function inject() {
    if (injecting) return;
    var body = $("esp-body");
    if (!body || !body.querySelector(".acc-head")) return;
    injecting = true;
    try {
      var added = false;
      if (!$("inv-box")) {
        var box = document.createElement("div");
        box.id = "inv-box"; box.className = "inv-box"; box.textContent = t("loading");
        body.appendChild(box); added = true;
        if (cache) renderBox();
      }
      body.querySelectorAll("select[data-st]").forEach(function (sel) {
        var card = sel.closest(".acc-req");
        if (card && !card.querySelector("[data-inv-new]")) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "inv-btn ghost inv-new"; b.setAttribute("data-inv-new", sel.getAttribute("data-st")); b.textContent = t("new_inv");
          card.appendChild(b);
        }
      });
      if (added) loadList().catch(function () { var bx = $("inv-box"); if (bx) bx.textContent = t("err_generic"); });
    } finally { injecting = false; }
  }
  var esp = $("esp-body");
  if (esp) new MutationObserver(function () { inject(); }).observe(esp, { childList: true, subtree: true });

  /* ----- fenêtre : nouvelle facture ----- */
  function overlay(html) {
    closeOv();
    var ov = document.createElement("div");
    ov.className = "inv-ov"; ov.id = "inv-ov"; ov.innerHTML = '<div class="inv-md">' + html + "</div>";
    ov.addEventListener("click", function (e) { if (e.target === ov) closeOv(); });
    document.body.appendChild(ov);
    return ov;
  }
  function closeOv() { var o = $("inv-ov"); if (o) o.remove(); }
  function lineRow(l) {
    return '<div class="inv-ln"><input type="text" data-f="desc" maxlength="200" value="' + esc(l.desc || "") + '"><input type="number" data-f="qty" min="0" step="any" value="' + esc(l.qty == null ? 1 : l.qty) +
      '"><input type="number" data-f="price" min="0" step="any" value="' + esc(l.price == null ? "" : l.price) + '"><button type="button" data-rm="1" aria-label="' + t("del") + '">&times;</button></div>';
  }
  function readLines(ov) {
    var out = [];
    ov.querySelectorAll(".inv-ln").forEach(function (row) {
      var d = row.querySelector("[data-f=desc]").value.trim(), q = Number(row.querySelector("[data-f=qty]").value), p = row.querySelector("[data-f=price]").value;
      out.push({ desc: d, qty: q, price: p === "" ? NaN : Number(p) });
    });
    return out;
  }
  function refreshTotal(ov) {
    var lines = readLines(ov), sub = 0;
    lines.forEach(function (l) { if (l.qty > 0 && l.price >= 0) sub += l.qty * l.price; });
    var vat = Number(ov.querySelector("#inv-vat").value) || 0, cur = ov.querySelector("#inv-cur").value;
    ov.querySelector("#inv-total").textContent = t("total_l") + " : " + money(sub * (1 + vat / 100), cur);
  }
  async function openForm(rid) {
    var r = await sb.from("requests").select("id,user_id,service").eq("id", rid).maybeSingle();
    var req = r && r.data; if (!req) return;
    var p = await sb.from("profiles").select("full_name,contact_value").eq("id", req.user_id).maybeSingle();
    var pr = (p && p.data) || {};
    var dc = settings && ["FCFA", "EUR", "USD"].indexOf(settings.currency) >= 0 ? settings.currency : "FCFA";
    var opts = ["FCFA", "EUR", "USD"].map(function (c) { return '<option value="' + c + '"' + (c === dc ? " selected" : "") + ">" + c + "</option>"; }).join("");
    var ov = overlay('<h3>' + t("form_t") + '</h3><p class="inv-sub">' + t("client_l") + " : " + esc(pr.full_name || "?") + " , " + esc(pr.contact_value || "") + "</p>" +
      '<label>' + t("f_subject") + '<input type="text" id="inv-subject" maxlength="200" value="' + esc(req.service) + '"></label>' +
      '<div class="inv-two"><label>' + t("f_ifu") + '<input type="text" id="inv-cifu" maxlength="40"></label><label>' + t("f_city") + '<input type="text" id="inv-ccity" maxlength="80"></label></div>' +
      '<div class="inv-two"><label>' + t("f_cur") + '<select id="inv-cur">' + opts + '</select></label><label>' + t("vat") + '<input type="number" id="inv-vat" min="0" max="100" step="any" value="0"></label></div>' +
      '<div class="inv-lh" style="font-size:12px;opacity:.7;margin-top:14px"><span>' + t("desc") + "</span><span>" + t("qty") + "</span><span>" + t("price") + '</span><span></span></div><div id="inv-lines">' + lineRow({ desc: req.service, qty: 1 }) + "</div>" +
      '<p><button type="button" class="inv-btn ghost" id="inv-add">' + t("add_line") + "</button></p>" +
      '<label>' + t("notes") + '<textarea id="inv-notes" maxlength="500"></textarea></label><p class="inv-tot" id="inv-total"></p><p class="inv-msg" id="inv-msg" role="alert"></p>' +
      '<div class="inv-act"><button type="button" class="inv-btn" id="inv-create">' + t("create") + '</button><button type="button" class="inv-btn ghost" id="inv-close">' + t("close") + "</button></div>");
        var pv = document.createElement("button");
    pv.type = "button"; pv.className = "inv-btn ghost"; pv.id = "inv-preview"; pv.textContent = L() === "en" ? "Preview" : "Prévisualiser";
    ov.querySelector("#inv-create").insertAdjacentElement("afterend", pv);
    refreshTotal(ov);
    ov.addEventListener("input", function () { refreshTotal(ov); });
    ov.addEventListener("change", function () { refreshTotal(ov); });
    ov.addEventListener("click", async function (e) {
      var el = e.target;
      if (el.id === "inv-close") return closeOv();
            if (el.id === "inv-preview") {
        var pl = readLines(ov), pm = ov.querySelector("#inv-msg");
        if (!pl.length || pl.some(function (l) { return !l.desc || !(l.qty > 0) || !(l.price >= 0); })) { pm.textContent = t("err_lines"); return; }
        pm.textContent = "";
        var win = window.open("", "_blank");
        if (!win) { pm.textContent = "Autorisez les fenêtres pop-up pour voir l'aperçu."; return; }
        var champ = function (id) { return ov.querySelector(id).value.trim(); };
        makePdf({
          apercu: win, number: "PROVISOIRE", issued_at: new Date().toISOString(), status: "emise", user_id: req.user_id, lines: pl,
          vat_percent: Number(champ("#inv-vat")) || 0, subject: champ("#inv-subject"), currency: champ("#inv-cur"),
          client_ifu: champ("#inv-cifu"), client_city: champ("#inv-ccity"), notes: champ("#inv-notes")
        }).catch(function () { win.close(); pm.textContent = t("err_pdf"); });
        return;
      }
      if (el.id === "inv-add") { ov.querySelector("#inv-lines").insertAdjacentHTML("beforeend", lineRow({ qty: 1 })); return; }
      if (el.hasAttribute && el.hasAttribute("data-rm")) { var rows = ov.querySelectorAll("#inv-lines .inv-ln"); if (rows.length > 1) el.parentNode.remove(); refreshTotal(ov); return; }
      if (el.id === "inv-create") {
        var lines = readLines(ov), msg = ov.querySelector("#inv-msg");
        var bad = lines.some(function (l) { return !l.desc || !(l.qty > 0) || !(l.price >= 0); });
        if (!lines.length || bad) { msg.textContent = t("err_lines"); return; }
        el.disabled = true; msg.textContent = "";
        var me = (await sb.auth.getSession()).data.session;
        var res = await sb.from("invoices").insert({
          request_id: req.id, user_id: req.user_id, lines: lines, vat_percent: Number(ov.querySelector("#inv-vat").value) || 0,
          subject: ov.querySelector("#inv-subject").value.trim(), currency: ov.querySelector("#inv-cur").value,
          client_ifu: ov.querySelector("#inv-cifu").value.trim(), client_city: ov.querySelector("#inv-ccity").value.trim(),
          notes: ov.querySelector("#inv-notes").value.trim(), created_by: me ? me.user.id : null
        }).select("id").single();
        if (res.error) { msg.textContent = t("err_generic") + " (" + res.error.message + ")"; el.disabled = false; return; }
        closeOv(); loadList();
                if (window.AA_INV_MAIL && res.data) {
          msg.className = "inv-msg ok"; msg.textContent = "Facture créée. Préparation de l'e-mail pour le client...";
          await window.AA_INV_MAIL.queue(res.data.id).catch(function () { alert("Facture créée, mais l'e-mail n'a pas pu être programmé. Utilise « Renvoyer l'e-mail » dans la liste."); });
        }
      }
    });
  }

  /* ----- fenêtre : modèle de facture ----- */
  function openSettings() {
    var s = settings || {};
    function f(id, label, val, area) { return "<label>" + label + (area ? '<textarea id="' + id + '" maxlength="400">' + esc(val) + "</textarea>" : '<input type="text" id="' + id + '" maxlength="200" value="' + esc(val) + '">') + "</label>"; }
    var curSel = '<label>' + t("s_cur") + '<select id="s-cur">' + ["FCFA", "EUR", "USD"].map(function (c) { return '<option value="' + c + '"' + (c === s.currency ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></label>";
    var ov = overlay("<h3>" + t("s_t") + "</h3>" + f("s-company", t("s_company"), s.company) + f("s-address", t("s_address"), s.address) + f("s-phone", t("s_phone"), s.phone) +
      f("s-email", t("s_email"), s.email) + f("s-ifu", t("s_ifu"), s.ifu) + f("s-rccm", t("s_rccm"), s.rccm) + curSel +
      f("s-signer", t("s_signer"), s.signer_title) + f("s-signer-name", t("s_signer_name"), s.signer_name) +
      f("s-payment", t("s_payment"), s.payment_text, true) + f("s-legal", t("s_legal"), s.legal_text, true) +
      '<p class="inv-msg" id="inv-msg" role="alert"></p><div class="inv-act"><button type="button" class="inv-btn" id="s-save">' + t("save") + '</button><button type="button" class="inv-btn ghost" id="inv-close">' + t("close") + "</button></div>");
    ov.addEventListener("click", async function (e) {
      if (e.target.id === "inv-close") return closeOv();
      if (e.target.id === "s-save") {
        var v = function (id) { return ov.querySelector("#" + id).value.trim(); }, msg = ov.querySelector("#inv-msg");
        var row = { company: v("s-company") || "AFRIKA AKILI", address: v("s-address"), phone: v("s-phone"), email: v("s-email"), ifu: v("s-ifu"), rccm: v("s-rccm"), currency: v("s-cur") || "FCFA",
          signer_title: v("s-signer"), signer_name: v("s-signer-name"), payment_text: v("s-payment"), legal_text: v("s-legal"), updated_at: new Date().toISOString() };
        e.target.disabled = true;
        var r = await sb.from("invoice_settings").update(row).eq("id", 1);
        e.target.disabled = false;
        if (r.error) { msg.className = "inv-msg"; msg.textContent = t("err_generic") + " (" + r.error.message + ")"; return; }
        settings = Object.assign({ id: 1 }, row); msg.className = "inv-msg ok"; msg.textContent = t("saved"); renderBox();
      }
    });
  }

  /* ----- PDF ----- */
  function loadPdf() {
    return new Promise(function (res, rej) {
      if (window.jspdf && window.jspdf.jsPDF) return res(window.jspdf.jsPDF);
      var s = document.createElement("script");
      s.src = PDF_URL; s.onload = function () { window.jspdf && window.jspdf.jsPDF ? res(window.jspdf.jsPDF) : rej(new Error("pdf")); };
      s.onerror = function () { rej(new Error("pdf")); };
      document.head.appendChild(s);
    });
  }
  function loadImg(src, size) {
    return new Promise(function (res) {
      setTimeout(function () { res(null); }, 2500);
      try {
        var img = new Image();
        img.onload = function () { try { var c = document.createElement("canvas"); c.width = size; c.height = size; c.getContext("2d").drawImage(img, 0, 0, size, size); res(c.toDataURL("image/png")); } catch (e) { res(null); } };
        img.onerror = function () { res(null); };
        img.src = src;
      } catch (e) { res(null); }
    });
  }
  async function makePdf(inv) {
    var JsPDF = await loadPdf(), imgs = await Promise.all([loadImg("logo.png", 160), loadImg("cachet.png", 300)]), logo = imgs[0], stamp = imgs[1];
    var p = await sb.from("profiles").select("full_name,contact_type,contact_value").eq("id", inv.user_id).maybeSingle();
    var pr = (p && p.data) || {}, s = settings || {}, cur = inv.currency || "FCFA", tt = totals(inv);
    var doc = new JsPDF({ unit: "mm", format: "a4" }), W = 210, M = 16, y, X0 = M + (logo ? 29 : 0);
    doc.setFillColor(10, 19, 48); doc.rect(0, 0, W, 44, "F");
    if (logo) doc.addImage(logo, "PNG", M, 8, 25, 25);
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(16);
    doc.text(s.company || "AFRIKA AKILI", X0, 16);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    var ids = [s.ifu ? "IFU : " + s.ifu : "", s.rccm ? "RCCM : " + s.rccm : ""].filter(Boolean).join("   ");
    [s.address, s.phone, s.email, ids].filter(Boolean).forEach(function (line, i) { doc.text(String(line), X0, 22 + i * 4.6); });
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(25, 211, 243);
    doc.text(t("p_title"), W - M, 17, { align: "right" });
    doc.setFontSize(10); doc.setTextColor(255, 255, 255);
    doc.text(t("p_no") + " " + inv.number, W - M, 24, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text(t("p_date") + " : " + dateFr(inv.issued_at), W - M, 29.5, { align: "right" });

    /* client à gauche, objet à droite */
    y = 56;
    doc.setTextColor(10, 19, 48); doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.text(t("p_client"), M, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(String(pr.full_name || ""), M, y + 6);
    var cl = [];
    if (inv.client_ifu) cl.push(t("p_ifu") + " : " + inv.client_ifu);
    if (pr.contact_value) cl.push(t("p_contact") + " : " + pr.contact_value);
    if (inv.client_city) cl.push(t("p_city") + " : " + inv.client_city);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(60, 70, 90);
    cl.forEach(function (line, i) { doc.text(String(line), M, y + 11.5 + i * 4.8); });
    var leftH = 11.5 + cl.length * 4.8;
    var subj = doc.splitTextToSize(String(inv.subject || ""), 74), bx = 110, bw = W - M - bx, boxH = Math.max(leftH, 8 + subj.length * 5 + 2);
    if (inv.subject) {
      doc.setFillColor(238, 241, 246); doc.roundedRect(bx, y - 5, bw, boxH + 4, 2, 2, "F");
      doc.setTextColor(10, 19, 48); doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.text(t("p_object"), bx + 4, y);
      doc.setFontSize(10.5); doc.text(subj, bx + 4, y + 6);
    }
    y += Math.max(leftH, inv.subject ? boxH : 0) + 12;

    var cx = [M, 118, 138, 166];
    doc.setFillColor(10, 19, 48); doc.rect(M, y, W - 2 * M, 8, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text(t("p_desc"), cx[0] + 2, y + 5.5); doc.text(t("p_qty"), cx[1] + 8, y + 5.5, { align: "right" });
    doc.text(t("p_price"), cx[2] + 24, y + 5.5, { align: "right" }); doc.text(t("p_line"), W - M - 2, y + 5.5, { align: "right" });
    y += 8; doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(10, 19, 48);
    (inv.lines || []).forEach(function (l) {
      var parts = doc.splitTextToSize(String(l.desc), 96), h = Math.max(8, parts.length * 4.8 + 3);
      if (y + h > 255) { doc.addPage(); y = 20; }
      doc.text(parts, cx[0] + 2, y + 5.5);
      doc.text(num(l.qty, "FCFA"), cx[1] + 8, y + 5.5, { align: "right" });
      doc.text(num(l.price, cur), cx[2] + 24, y + 5.5, { align: "right" });
      doc.text(num(l.qty * l.price, cur), W - M - 2, y + 5.5, { align: "right" });
      doc.setDrawColor(220, 226, 236); doc.line(M, y + h, W - M, y + h); y += h;
    });
    y += 6;
    function row(label, val, bold) { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(bold ? 12 : 10); doc.text(label, 118, y); doc.text(val, W - M - 2, y, { align: "right" }); y += bold ? 8 : 6; }
    row(t("p_sub"), money(tt.sub, cur));
    if (Number(inv.vat_percent) > 0) row(t("p_vat") + " " + inv.vat_percent + " %", money(tt.vat, cur));
    doc.setDrawColor(10, 19, 48); doc.line(118, y - 3, W - M, y - 3); y += 2;
    row(t("p_total"), money(tt.total, cur), true);
    y += 4; doc.setFontSize(9); doc.setTextColor(60, 70, 90);
    if (inv.notes) { doc.splitTextToSize(String(inv.notes), W - 2 * M).forEach(function (ln) { doc.text(ln, M, y); y += 4.5; }); y += 3; }
    if (s.payment_text) { doc.setFont("helvetica", "bold"); doc.text(t("p_pay"), M, y); y += 4.5; doc.setFont("helvetica", "normal"); doc.splitTextToSize(String(s.payment_text), W - 2 * M).forEach(function (ln) { doc.text(ln, M, y); y += 4.5; }); }

    /* signature et cachet, en bas à droite */
    var sy = y + 8;
    if (sy + 50 > 274) { doc.addPage(); sy = 24; }
    var scx = W - M - 38;
    doc.setTextColor(10, 19, 48); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5);
    doc.text(doc.splitTextToSize(String(s.signer_title || ""), 72), scx, sy, { align: "center" });
    var ty = sy + 3 + (doc.splitTextToSize(String(s.signer_title || ""), 72).length - 1) * 4.2;
    if (stamp) doc.addImage(stamp, "PNG", scx - 20, ty, 40, 40); else { doc.setDrawColor(150, 160, 180); doc.line(scx - 30, ty + 30, scx + 30, ty + 30); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.text(t("p_sign"), scx, ty + 34, { align: "center" }); }
    if (s.signer_name) { doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.text(String(s.signer_name), scx, ty + 44, { align: "center" }); }

    if (s.legal_text) { doc.setFontSize(8); doc.setFont("helvetica", "normal"); doc.setTextColor(120, 130, 150); doc.splitTextToSize(String(s.legal_text), W - 2 * M).forEach(function (ln, i) { doc.text(ln, M, 285 + i * 3.6); }); }
    if (inv.status !== "emise") { doc.setTextColor(192, 57, 43); doc.setFont("helvetica", "bold"); doc.setFontSize(40); doc.text(t("p_cancelled"), W / 2, 150, { align: "center", angle: 30 }); }
           if (inv.sortieBuffer) return doc.output("arraybuffer");
    if (inv.apercu) { inv.apercu.location.href = doc.output("bloburl"); return; }
    doc.save("Facture-" + inv.number + ".pdf");
  }

  /* ----- clics ----- */
  document.addEventListener("click", async function (ev) {
    var el = ev.target.closest ? ev.target.closest("button") : null;
    if (!el || !el.getAttribute || !esp || !esp.contains(el)) return;
    try {
      if (el.hasAttribute("data-inv-new")) { await openForm(Number(el.getAttribute("data-inv-new"))); return; }
      if (el.hasAttribute("data-inv-settings")) { openSettings(); return; }
      if (el.hasAttribute("data-inv-pdf")) {
        var inv = cache && cache.list.filter(function (x) { return x.id === Number(el.getAttribute("data-inv-pdf")); })[0];
        if (!inv) return;
        el.disabled = true;
        try { await makePdf(inv); } catch (e) { alert(t("err_pdf")); }
        el.disabled = false; return;
      }
      if (el.hasAttribute("data-inv-cancel")) {
        if (!window.confirm(t("cancel_ask"))) return;
        var r = await sb.from("invoices").update({ status: "annulee" }).eq("id", Number(el.getAttribute("data-inv-cancel")));
        if (r && r.error) alert(t("err_generic") + " (" + r.error.message + ")"); else loadList();
      }
    } catch (e) { alert(t("err_generic")); }
  });

  new MutationObserver(function () { renderBox(); var n = document.querySelectorAll("#esp-body [data-inv-new]"); n.forEach(function (b) { b.textContent = t("new_inv"); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    window.AA_INV = { makePdf: makePdf };
  inject();
})();
