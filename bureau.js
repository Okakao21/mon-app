// ==============================================
// MES APPLICATIONS
// Pour en ajouter une : copie une ligne et change
// le nom, le fichier à ouvrir et l'icône.
// ==============================================
const APPLICATIONS = [
  { nom: "Morse.exe", page: "morse.html", icone: "morse" },
  { nom: "Géo.exe", page: "geo.html", icone: "globe" },
  { nom: "Rubik.exe", page: "rubik.html", icone: "cube" },
  { nom: "Notes.exe", page: "notes.html", icone: "page" },
];

// Les icônes en pixel art (16 x 16)
const ICONES = {
  // une bulle de discussion avec un point et un trait
  morse: `<path fill="#3A2335" d="M2 2h12v1h1v8h-1v1H8v1H6v1H4v-2H2v-1H1V3h1z"/>
          <path fill="#F9B8D4" d="M2 3h12v8H2z"/>
          <path fill="#3A2335" d="M4 6h2v2H4zM8 6h5v2H8z"/>`,
  // un globe
  globe: `<path fill="#3A2335" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z"/>
          <path fill="#C7E4FF" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z"/>
          <path fill="#B5E8CF" d="M5 3h3v2H7v2H4V5h1zM9 7h4v3h-2v3H9z"/>`,
  // un cube 3 x 3 aux couleurs douces
  cube: `<g transform="translate(.5 .5)"><path fill="#3A2335" d="M1 1h13v13H1z"/><path fill="#FFE9A8" d="M2 2h3v3h-3z"/><path fill="#F4B4B6" d="M6 2h3v3h-3z"/><path fill="#B7E3C4" d="M10 2h3v3h-3z"/><path fill="#BDD3F4" d="M2 6h3v3h-3z"/><path fill="#FFFFFF" d="M6 6h3v3h-3z"/><path fill="#FFD3AE" d="M10 6h3v3h-3z"/><path fill="#B7E3C4" d="M2 10h3v3h-3z"/><path fill="#FFE9A8" d="M6 10h3v3h-3z"/><path fill="#F4B4B6" d="M10 10h3v3h-3z"/></g>`,
  // un bloc-notes jaune
  page: `<path fill="#3A2335" d="M2 2h12v13H2z"/>
         <path fill="#FFE38A" d="M3 3h10v11H3z"/>
         <path fill="#3A2335" d="M4 1h1v3H4zM7 1h1v3H7zM10 1h1v3h-1zM5 7h6v1H5zM5 9h6v1H5zM5 11h4v1H5z"/>`
};

const zone = document.getElementById("icones");   // présent sur le bureau et derrière les jeux

APPLICATIONS.forEach((app) => {
  const lien = document.createElement("a");
  lien.href = app.page;
  lien.innerHTML = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">${ICONES[app.icone]}</svg><span>${app.nom}</span>`;
  zone.appendChild(lien);
});

// L'horloge en bas à droite
function afficherHeure() {
  const horloge = document.getElementById("heure");
  if (horloge) horloge.textContent =
    new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}
afficherHeure();
setInterval(afficherHeure, 10000);

// Le bouton "carré" des fenêtres : grande fenêtre ou fenêtre posée sur le bureau
const agrandir = document.querySelector(".agrandir");
if (agrandir) {
  const petitEcran = window.matchMedia("(max-width: 800px)").matches;
  const choix = localStorage.getItem("fenetre");
  // par défaut : grande sur téléphone, posée sur le bureau sur ordinateur
  document.body.classList.toggle("plein", choix ? choix === "plein" : petitEcran);

  agrandir.addEventListener("click", () => {
    const plein = document.body.classList.toggle("plein");
    localStorage.setItem("fenetre", plein ? "plein" : "bureau");
  });
}

// ---------- Le décor et le fond d'écran, partout pareils ----------
if (!document.querySelector(".decor")) {
  const decor = document.createElement("div");
  decor.className = "decor";
  decor.setAttribute("aria-hidden", "true");
  decor.innerHTML = "<span>☁</span><span>✦</span><span>★</span><span>☁</span><span>✧</span>";
  document.body.prepend(decor);
}
// Les fonds d'écran (débloqués dans Rubik.exe)
const FONDS = {
  "Lavande": "linear-gradient(#D9C8F4, #FBD3E5)",
  "Menthe": "linear-gradient(#C4ECD6, #EAF7C9)",
  "Pêche": "linear-gradient(#FFD2B8, #FFF0C2)",
  "Océan": "linear-gradient(#B4D8FF, #C9F1EE)",
  "Crépuscule": "linear-gradient(#B9AEE8, #FFC3B0)",
  "Cerise": "linear-gradient(#FFB9CC, #FFE3EA)",
  "Arc-en-ciel": "linear-gradient(135deg, #FFC9D2, #FFE9B0, #CDEFC8, #C4E0FF, #DCCBF7)"
};
// le sticker (Morse.exe) et le fond (Rubik.exe) décorent toutes les pages
function decorerFond() {
  const sticker = JSON.parse(localStorage.getItem("morse"))?.sticker || "✨";
  const dessin = `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><text x='20' y='40' font-size='22'>${sticker}</text></svg>`;
  document.body.style.setProperty("--sticker", `url("data:image/svg+xml,${encodeURIComponent(dessin)}")`);
  const fond = JSON.parse(localStorage.getItem("rubik"))?.fond;
  document.body.style.setProperty("--papier", FONDS[fond] || FONDS["Lavande"]);
}
decorerFond();

// La pluie de victoire (débloquée dans le passeport de Géo.exe)
const PLUIES = {
  "Étoiles": ["⭐", "✨"], "Europe": ["🎈", "🥐"], "Afrique": ["🦒", "🌴"],
  "Amérique": ["🌵", "🦙"], "Asie": ["🌸", "🏮"], "Océanie": ["🐠", "🐚"]
};
function feter() {
  const choix = JSON.parse(localStorage.getItem("geo"))?.pluie;
  const sticker = JSON.parse(localStorage.getItem("morse"))?.sticker || "✨";
  const emojis = choix && choix !== "Étoiles" ? PLUIES[choix] : [sticker, "⭐", "✨"];
  for (let i = 0; i < 30; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.textContent = emojis[i % emojis.length];
    c.style.left = `${Math.random() * 100}vw`;
    c.style.animationDelay = `${Math.random()}s`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3500);
  }
}

// ---------- Ouvrir et fermer les applications sans quitter le bureau ----------
// (changer de page ferait sortir du plein écran : on garde le bureau ouvert)
const cadre = document.getElementById("app");

if (cadre) {
  zone.addEventListener("click", (e) => {
    const lien = e.target.closest("a");
    if (!lien) return;
    e.preventDefault();
    cadre.contentWindow.location.replace(lien.href);
    cadre.classList.remove("cache");
    cadre.focus();
  });
  window.addEventListener("message", (e) => {
    if (e.source !== cadre.contentWindow || e.data !== "bureau") return;
    cadre.classList.add("cache");
    cadre.contentWindow.location.replace("about:blank");
    decorerFond();
  });
} else if (window.parent !== window) {
  // on est dans une application : la croix demande au bureau de la fermer
  document.querySelectorAll('a[href="index.html"]').forEach((lien) =>
    lien.addEventListener("click", (e) => {
      e.preventDefault();
      window.parent.postMessage("bureau", "*");
    }));
}

// ---------- Le bouton plein écran du bureau ----------
const boutonEcran = document.getElementById("ecran");
if (boutonEcran) {
  boutonEcran.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    else alert("Sur iPhone : menu Partager, puis « Sur l'écran d'accueil ». Ouvre ensuite le bureau avec cette icône.");
  });
  document.addEventListener("fullscreenchange", () => {
    boutonEcran.textContent = document.fullscreenElement ? "Quitter le plein écran" : "⛶ Plein écran";
  });
}
