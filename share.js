/* ===== Academy : bouton Partager sur tout le site ===== */
(function () {
  var vAcad = document.querySelector("#v-academy .wrap"), vCours = document.querySelector("#v-cours .wrap");

  function open(hash, title, text) {
    var url = location.origin + location.pathname + hash;
    if (navigator.share) { navigator.share({ title: title, text: text, url: url }).catch(function () {}); return; }
    var u = encodeURIComponent(url), t = encodeURIComponent(text);
    var links = [["WhatsApp", "https://wa.me/?text=" + t + "%20" + u], ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u],
      ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + u], ["X", "https://twitter.com/intent/tweet?text=" + t + "&url=" + u],
      ["Telegram", "https://t.me/share/url?url=" + u + "&text=" + t], ["E-mail", "mailto:?subject=" + t + "&body=" + u]];
    var old = document.getElementById("acs-ov"); if (old) old.remove();
    var ov = document.createElement("div"); ov.className = "ac-ov"; ov.id = "acs-ov";
    ov.innerHTML = '<div class="ac-md" style="max-width:420px"><h3>Partager</h3><div class="ac-act">' +
      links.map(function (l) { return '<a class="ac-btn" target="_blank" rel="noopener" href="' + l[1] + '">' + l[0] + "</a>"; }).join("") +
      '</div><label>Lien (pour Instagram, TikTok et les autres)<input class="ac-in" readonly></label><div class="ac-act"><button class="ac-btn" type="button" data-copy="1">Copier le lien</button><button class="ac-btn ghost" type="button" data-close="1">Fermer</button></div></div>';
    var input = ov.querySelector("input"); input.value = url;
    ov.addEventListener("click", function (e) {
      if (e.target === ov || e.target.hasAttribute("data-close")) ov.remove();
      else if (e.target.hasAttribute("data-copy")) {
        var done = function () { e.target.textContent = "Lien copié"; };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { input.select(); });
        else { input.select(); document.execCommand("copy"); done(); }
      }
    });
    document.body.appendChild(ov);
  }
  function button(id, title) {
    var b = document.createElement("button"); b.type = "button"; b.className = "ac-btn ghost acs-btn"; b.textContent = "Partager";
    b.addEventListener("click", function () { open("#cours-" + id, title, "Découvre la formation « " + title + " » sur AFRIKA AKILI Academy"); });
    return b;
  }
  function cards() {
    vAcad.querySelectorAll(".ac-card").forEach(function (c) {
      var act = c.querySelector(".ac-act");
      if (!act || act.querySelector(".acs-btn") || c.querySelector(".ac-badge.brouillon,.ac-badge.archivee")) return;
      var el = c.querySelector("[data-enroll],[data-id],a[href^='#cours-']"); if (!el) return;
      var id = el.getAttribute("data-enroll") || el.getAttribute("data-id") || el.getAttribute("href").split("-")[1];
      act.appendChild(button(id, c.querySelector("h3").textContent));
    });
  }
  function page() {
    var m = location.hash.match(/^#cours-(\d+)$/), title = vCours.querySelector("h2");
    if (!m || !title || vCours.querySelector(".acs-btn")) return;
    var p = document.createElement("p"); p.appendChild(button(m[1], title.textContent));
    title.insertAdjacentElement("afterend", p);
  }
  /* bouton flottant : partage la page ouverte, dans toutes les rubriques */
  var st = document.createElement("style");
  st.textContent = ".acs-float{position:fixed;left:16px;bottom:16px;z-index:90;box-shadow:0 4px 14px rgba(0,0,0,.25)}.acs-float[hidden]{display:none}";
  document.head.appendChild(st);
  var float = document.createElement("button"); float.type = "button"; float.className = "ac-btn acs-float"; float.textContent = "Partager";
  float.addEventListener("click", function () {
    var head = Array.prototype.filter.call(document.querySelectorAll("main h1, main h2"), function (h) { return h.offsetParent; })[0];
    var title = (head && head.textContent.trim()) || document.title;
    open(location.hash, title, title + " , AFRIKA AKILI");
  });
  document.body.appendChild(float);
  function visibility() { float.hidden = /^#(connexion|inscription|compte|espace|profil|admin|facture|verification-|cours-)/.test(location.hash); }
  addEventListener("hashchange", visibility); visibility();

  if (vAcad) { new MutationObserver(cards).observe(vAcad, { childList: true, subtree: true }); cards(); }
  if (vCours) { new MutationObserver(page).observe(vCours, { childList: true }); page(); }
  addEventListener("hashchange", function () { var o = document.getElementById("acs-ov"); if (o) o.remove(); });
})();
