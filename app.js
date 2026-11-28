const T = {
  fr: {
    nav_home:"Accueil", nav_agency:"Agence", nav_services:"Services",
    nav_projects:"Projets & Réalisations", nav_resources:"Ressources",
    nav_academy:"Academy", nav_games:"Games & LAB", nav_blog:"Blog & Actualités",
    nav_contact:"Contact",
    hero_kicker:"Agence digitale africaine",
    hero_title:"Ton idée mérite un vrai savoir-faire.",
    hero_sub:"Sites, communication, audiovisuel, formations et produits personnalisés, pensés depuis l'Afrique pour le monde.",
    cta_quote:"Demander un devis", cta_services:"Voir les services",
    soon:"Cette rubrique arrive bientôt.",
    services_intro:"Chaque service se fait sur devis : tu écris ce que tu veux, je te réponds.",
    contact_p:"Écris-nous sur WhatsApp avec le bouton en bas à droite.",
    wa_label:"Écrire sur WhatsApp",
    theme:{light:"Clair",dim:"Tamisé",dark:"Sombre"},
    services:["Développement web","Jeux","Communication","Audiovisuel","Intelligence artificielle","Rédaction","Formation sur mesure","Sérigraphie et impression","Calligraphie","Produits personnalisés","Noms de domaine","Traduction","Transcription","Assistance de réunion"]
  },
  en: {
    nav_home:"Home", nav_agency:"Agency", nav_services:"Services",
    nav_projects:"Projects & Work", nav_resources:"Resources",
    nav_academy:"Academy", nav_games:"Games & LAB", nav_blog:"Blog & News",
    nav_contact:"Contact",
    hero_kicker:"African digital agency",
    hero_title:"Your idea deserves real craft.",
    hero_sub:"Websites, communication, audiovisual, training and custom products, made in Africa for the world.",
    cta_quote:"Request a quote", cta_services:"See services",
    soon:"This section is coming soon.",
    services_intro:"Every service is quote-based: tell us what you need and we reply.",
    contact_p:"Message us on WhatsApp with the button at the bottom right.",
    wa_label:"Chat on WhatsApp",
    theme:{light:"Light",dim:"Dim",dark:"Dark"},
    services:["Web development","Games","Communication","Audiovisual","Artificial intelligence","Writing","Custom training","Screen printing and printing","Calligraphy","Custom products","Domain names","Translation","Transcription","Meeting assistance"]
  }
};

const root = document.documentElement;
const themes = ["light","dim","dark"];
const get = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const set = (k,v) => { try { localStorage.setItem(k,v); } catch(e){} };

let lang = get("aa_lang") || (navigator.language||"fr").slice(0,2) === "en" ? "en" : "fr";
if (get("aa_lang")) lang = get("aa_lang");
let theme = get("aa_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

function render(){
  const t = T[lang];
  root.lang = lang;
  root.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t[el.dataset.i18n]);
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t[el.dataset.i18nAria]));
  document.getElementById("serviceList").innerHTML = t.services.map(s => "<li>"+s+"</li>").join("");
  document.getElementById("themeBtn").textContent = t.theme[theme];
  document.getElementById("langBtn").textContent = lang === "fr" ? "EN" : "FR";
}

document.getElementById("themeBtn").onclick = () => {
  theme = themes[(themes.indexOf(theme)+1) % themes.length];
  set("aa_theme", theme); render();
};
document.getElementById("langBtn").onclick = () => {
  lang = lang === "fr" ? "en" : "fr";
  set("aa_lang", lang); render();
};
const burger = document.getElementById("burger"), menu = document.getElementById("menu");
burger.onclick = () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
};
menu.addEventListener("click", e => { if (e.target.tagName === "A") menu.classList.remove("open"); });

render();
