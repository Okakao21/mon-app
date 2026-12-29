// ==============================================
// MES APPLICATIONS
// Pour en ajouter une : copie une ligne et change
// le nom, le fichier à ouvrir et l'icône.
// ==============================================
const APPLICATIONS = [
  { nom: "Morse.exe", page: "morse.html", icone: "morse" },
  { nom: "Nouvelle app", page: "modele.html", icone: "page" },
];

// Les icônes en pixel art (16 x 16)
const ICONES = {
  // une bulle de discussion avec un point et un trait
  morse: `<path fill="#3A2335" d="M2 2h12v1h1v8h-1v1H8v1H6v1H4v-2H2v-1H1V3h1z"/>
          <path fill="#F9B8D4" d="M2 3h12v8H2z"/>
          <path fill="#3A2335" d="M4 6h2v2H4zM8 6h5v2H8z"/>`,
  // une feuille de papier
  page: `<path fill="#3A2335" d="M3 1h7v1h1v1h1v1h1v11H3z"/>
         <path fill="#FFF8FC" d="M4 2h5v3h3v9H4z"/>
         <path fill="#D9C8F4" d="M5 7h6v1H5zM5 9h6v1H5zM5 11h4v1H5z"/>`
};

const zone = document.getElementById("icones");

APPLICATIONS.forEach((app) => {
  const lien = document.createElement("a");
  lien.href = app.page;
  lien.innerHTML = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">${ICONES[app.icone]}</svg><span>${app.nom}</span>`;
  zone.appendChild(lien);
});

// L'horloge en bas à droite
function afficherHeure() {
  document.getElementById("heure").textContent =
    new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}
afficherHeure();
setInterval(afficherHeure, 10000);
