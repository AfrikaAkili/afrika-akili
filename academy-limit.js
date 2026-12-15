/* ===== Academy : 2 essais par 24 heures, message avant le test (la vraie limite est dans Supabase) ===== */
(function () {
  var sb = window.AA_SB, vCours = document.querySelector("#v-cours .wrap");
  if (!sb || !vCours) return;
  var DAY = 24 * 3600 * 1000;

  function when(ms) {
    var d = new Date(ms + 3600000), two = function (n) { return ("0" + n).slice(-2); }; /* heure du Bénin */
    return two(d.getUTCDate()) + "/" + two(d.getUTCMonth() + 1) + "/" + d.getUTCFullYear() + " à " + two(d.getUTCHours()) + "h" + two(d.getUTCMinutes());
  }

  async function check() {
    var form = vCours.querySelector("#ac-test"), m = location.hash.match(/^#cours-(\d+)$/);
    if (!form || !m || form.getAttribute("data-limit")) return;
    form.setAttribute("data-limit", "1");
    form.hidden = true;
    try {
      var uid = (await sb.auth.getSession()).data.session.user.id;
      var r = await sb.from("attempts").select("created_at").eq("course_id", +m[1]).eq("user_id", uid).order("created_at", { ascending: false }).limit(2);
      var recent = (r.data || []).filter(function (a) { return Date.now() - new Date(a.created_at).getTime() < DAY; });
      if (recent.length >= 2) {
        var box = document.createElement("div"); box.className = "ac-box";
        var next = when(new Date(recent[1].created_at).getTime() + DAY);
        box.textContent = document.documentElement.lang === "en"
          ? "You have used your 2 attempts. Next attempt: " + next.replace(" à ", " at ").replace("h", ":") + " (Benin time)."
          : "Tu as utilisé tes 2 essais. Prochain essai le " + next + " (heure du Bénin).";
        form.replaceWith(box);
        return;
      }
    } catch (e) { /* en cas de panne, Supabase bloque quand même */ }
    form.hidden = false;
  }

  new MutationObserver(check).observe(vCours, { childList: true });
  check();
})();
