const T = {
  fr: {
    nav_home:"Accueil", nav_agency:"Agence", nav_services:"Services",
    nav_projects:"Projets & Réalisations", nav_resources:"Ressources",
    nav_academy:"Academy", nav_games:"Games & LAB", nav_blog:"Blog & Actualités",
    nav_contact:"Contact",
    hero_kicker:"Agence digitale africaine",
    hero_title:"Akili, c'est l'intelligence en swahili. On en met dans chaque projet.",
    hero_sub:"Communication, sites web, audiovisuel, intelligence artificielle, formations et produits personnalisés. Au même endroit.",
    cta_quote:"Demander un devis", cta_services:"Voir les services", all_services:"Tous les services",
    story_t:"Comment tout a commencé",
    story_p1:"Tout part de 2023 et d'une question : comment réunir au même endroit tout ce qu'on sait faire, et tout ce qu'on apprend en route ? Communication, sites web, image, intelligence artificielle, formation : chaque compétence servait déjà quelqu'un, séparément. Ensemble, elles servent mieux.",
    story_p2:"Il y a aussi un pari. Dans cinq ans, une grande partie de ce qui se fait encore à la main sera passée au numérique. Nous voulons faire partie de ceux qui construisent ce virage depuis l'Afrique, avec nos idées et nos propres outils.",
    mission_t:"Mission",
    mission_p:"Transformer des idées en solutions concrètes grâce à la créativité, à la communication et aux technologies, pour les particuliers, les entrepreneurs, les ONG, les entreprises et les institutions.",
    vision_t:"Vision",
    vision_p:"Des solutions conçues en Afrique, pour l'Afrique et pour le monde. Le Bénin est notre point de départ, l'Afrique et le monde sont notre terrain.",
    values:"Innovation, créativité, excellence, transmission, engagement, accessibilité.",
    verbs:[["Créer","Imaginer des solutions originales qui répondent à un vrai besoin."],["Connecter","Faire dialoguer les compétences, les idées et les technologies."],["Former","Transmettre ce qu'on sait pour que d'autres avancent."],["Innover","Tester les nouveaux outils, dont l'IA, sur les problèmes d'aujourd'hui."]],
    scene_soon:"La ville numérique arrive ici (étape 1B).",
    welcome:"Bienvenue chez AFRIKA AKILI. Dis-nous ce que tu veux construire, nous te répondons.",
    map_soon:"La carte d'Afrique arrive ici (étape 1C).",
    soon:"Cette rubrique arrive bientôt.",
    services_intro:"Chaque service se fait sur devis : tu écris ce que tu veux, nous te répondons.",
    contact_p:"Écris-nous sur WhatsApp, nous te répondons.",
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
    hero_title:"Akili means intelligence in Swahili. We put it into every project.",
    hero_sub:"Communication, websites, audiovisual, artificial intelligence, training and custom products. All in one place.",
    cta_quote:"Request a quote", cta_services:"See services", all_services:"All services",
    story_t:"How it started",
    story_p1:"It all starts in 2023 with one question: how do we bring together, in one place, everything we know how to do and everything we learn along the way? Communication, websites, imagery, artificial intelligence, training: each skill already served someone on its own. Together, they serve better.",
    story_p2:"There is also a bet. In five years, much of what is still done by hand will have gone digital. We want to be among those who build that shift from Africa, with our own ideas and our own tools.",
    mission_t:"Mission",
    mission_p:"Turn ideas into concrete solutions through creativity, communication and technology, for individuals, entrepreneurs, NGOs, companies and institutions.",
    vision_t:"Vision",
    vision_p:"Solutions designed in Africa, for Africa and for the world. Benin is our starting point, Africa and the world are our field.",
    values:"Innovation, creativity, excellence, transmission, commitment, accessibility.",
    verbs:[["Create","Imagine original solutions that answer a real need."],["Connect","Get skills, ideas and technologies talking to each other."],["Train","Pass on what we know so others can move forward."],["Innovate","Try new tools, AI included, on today's problems."]],
    scene_soon:"The digital city is coming here (step 1B).",
    welcome:"Welcome to AFRIKA AKILI. Tell us what you want to build and we will reply.",
    map_soon:"The map of Africa is coming here (step 1C).",
    soon:"This section is coming soon.",
    services_intro:"Every service is quote-based: tell us what you need and we reply.",
    contact_p:"Message us on WhatsApp and we will reply.",
    wa_label:"Chat on WhatsApp",
    theme:{light:"Light",dim:"Dim",dark:"Dark"},
    services:["Web development","Games","Communication","Audiovisual","Artificial intelligence","Writing","Custom training","Screen printing and printing","Calligraphy","Custom products","Domain names","Translation","Transcription","Meeting assistance"]
  }
};

const root = document.documentElement;
const themes = ["light","dim","dark"];
const views = ["accueil","agence","services","projets","ressources","academy","games","blog","contact"];
const $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const set = (k,v) => { try { localStorage.setItem(k,v); } catch(e){} };

let lang = get("aa_lang") || ((navigator.language||"fr").slice(0,2) === "en" ? "en" : "fr");
let theme = get("aa_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const li = arr => arr.map(s => "<li>"+s+"</li>").join("");

function render(){
  const t = T[lang];
  root.lang = lang;
  root.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t[el.dataset.i18n]);
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t[el.dataset.i18nAria]));
  $("serviceList").innerHTML = li(t.services);
  $("teaser").innerHTML = li([0,2,3,4,6,9].map(i => t.services[i]));
  $("verbs").innerHTML = li(t.verbs.map(v => "<strong>"+v[0]+"</strong><br>"+v[1]));
  $("values").textContent = t.values;
  $("themeBtn").textContent = t.theme[theme];
  $("langBtn").textContent = lang === "fr" ? "EN" : "FR";
}

function route(){
  let h = (location.hash || "#accueil").slice(1);
  if (!views.includes(h)) h = "accueil";
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== "v-"+h);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#"+h));
  window.scrollTo(0,0);
}

$("themeBtn").onclick = () => {
  theme = themes[(themes.indexOf(theme)+1) % themes.length];
  set("aa_theme", theme); render();
};
$("langBtn").onclick = () => {
  lang = lang === "fr" ? "en" : "fr";
  set("aa_lang", lang); render();
};
const burger = $("burger"), menu = $("menu");
burger.onclick = () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
};
menu.addEventListener("click", e => { if (e.target.tagName === "A") menu.classList.remove("open"); });
addEventListener("hashchange", route);

render();
route();
