/* ===== Academy : mélange des questions et des choix à chaque essai (module ajouté, academy.js reste intact) =====
   Seul l'affichage change : chaque case garde sa valeur d'origine, donc la correction reste juste. */
(function () {
  var vCours = document.querySelector("#v-cours .wrap");
  if (!vCours) return;

  function mix(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }

  function shuffle() {
    var form = vCours.querySelector("#ac-test");
    if (!form || form.getAttribute("data-mixed")) return;
    form.setAttribute("data-mixed", "1");
    var end = form.querySelector("#ac-tmsg");
    mix(Array.prototype.slice.call(form.querySelectorAll(".ac-q"))).forEach(function (q, i) {
      var title = q.querySelector("strong");
      if (title) title.textContent = title.textContent.replace(/^\d+\.\s*/, i + 1 + ". ");
      mix(Array.prototype.slice.call(q.querySelectorAll("label.o"))).forEach(function (o) { q.appendChild(o); });
      form.insertBefore(q, end);
    });
  }

  new MutationObserver(shuffle).observe(vCours, { childList: true });
  shuffle();
})();
