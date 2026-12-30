// =====================================================
// 1. LES DONNÉES DU COURS
// =====================================================
const ETAPES = [
  { nom: "La croix", but: "Forme une croix blanche en bas, chaque arête assortie au centre de côté.",
    algo: "F F", cas: "F2", astuce: "Trouve une arête blanche, amène-la au-dessus de sa couleur, puis fais un demi-tour de cette face.",
    mot: ["Arête", "Une pièce à deux couleurs"], mot2: ["Centre", "La pièce fixe au milieu d'une face"] },
  { nom: "Les coins de la première couronne", but: "Place les 4 coins blancs pour finir la couche du bas.",
    algo: "R U R' U'", cas: "R U R' U'", astuce: "Coin juste au-dessus de sa place, puis R U R' U' jusqu'à ce qu'il soit bien posé.",
    mot: ["Coin", "Une pièce à trois couleurs"], mot2: ["Couronne", "Une couche horizontale du cube"] },
  { nom: "La deuxième couronne", but: "Glisse les arêtes sans jaune à leur place, au milieu.",
    algo: "U R U' R' U' F' U F", cas: "U R U' R' U' F' U F", astuce: "Aligne l'arête avec son centre devant. Pour l'envoyer à droite : U R U' R' U' F' U F.",
    mot: ["Algorithme", "Une suite de mouvements à connaître"], mot2: ["Insertion", "Faire entrer une pièce à sa place"] },
  { nom: "La croix jaune", but: "Fais apparaître une croix jaune sur le dessus.",
    algo: "F R U R' U' F'", cas: "F R U R' U' F'", astuce: "Point, angle ou barre ? Répète F R U R' U' F'. L'angle se tient derrière à gauche, la barre à l'horizontale.",
    mot: ["Notation", "Les lettres qui désignent les faces à tourner"], mot2: ["Prime ( ' )", "Un quart de tour dans le sens inverse"] },
  { nom: "La face jaune", but: "Tout le dessus doit devenir jaune.",
    algo: "R U R' U R U2 R'", cas: "R U R' U R U2 R'", astuce: "C'est la « Sune » : R U R' U R U2 R'. Tourne le haut pour changer de cas, puis recommence.",
    mot: ["Sune", "L'algorithme qui oriente les coins jaunes"], mot2: ["Orientation", "Le sens dans lequel une pièce est tournée"] },
  { nom: "Placer les coins", but: "Mets les 4 coins jaunes à leur vraie place.",
    algo: "R' F R' B2 R F' R' B2 R2", cas: "R' F R' B2 R F' R' B2 R2", astuce: "Garde derrière les deux coins déjà assortis, puis fais l'algorithme.",
    mot: ["Permutation", "Le changement de place des pièces"], mot2: ["Mélange", "La suite de tours qui désordonne le cube"] },
  { nom: "Placer les dernières arêtes", but: "Fais tourner les 3 dernières arêtes et le cube est fini !",
    algo: "R U' R U R U R U' R' U' R2", cas: "R U' R U R U R U' R' U' R2", astuce: "Mets la face déjà terminée derrière, puis fais l'algorithme (une ou deux fois).",
    mot: ["Méthode couche par couche", "Résoudre le cube un étage après l'autre"], mot2: ["Cubing", "La pratique du Rubik's Cube"] }
];
const COULEURS = { U: "jaune", R: "rouge", F: "vert", D: "blanc", L: "orange", B: "bleu" };
const NOMS = { U: "du haut", R: "de droite", F: "de devant", D: "du bas", L: "de gauche", B: "de derrière" };

// =====================================================
// 2. SAUVEGARDE ET OUTILS
// =====================================================
const sauvegarde = { etoiles: 0, lecons: [], temps: [], supprimes: [], sansCours: false,
  ...JSON.parse(localStorage.getItem("rubik")) };
const sauvegarder = () => localStorage.setItem("rubik", JSON.stringify(sauvegarde));
const $ = (id) => document.getElementById(id);
const melanger = (l) => [...l].sort(() => Math.random() - 0.5);

function creerBouton(parent, texte, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.addEventListener("click", action);
  parent.appendChild(b);
  return b;
}

// Dessine le cube déplié. auToucher est facultatif.
function dessinerCube(zone, cube, faceActive, auToucher) {
  zone.textContent = "";
  [...FACES].forEach((face, f) => {
    const bloc = document.createElement("div");
    bloc.className = face === faceActive ? "face active" : "face";
    for (let i = f * 9; i < f * 9 + 9; i++) {
      const b = creerBouton(bloc, "", () => auToucher?.(i));
      b.className = `case c${cube[i]}`;
      b.disabled = !auToucher || i % 9 === 4;      // les centres ne changent jamais
      b.setAttribute("aria-label", `Face ${NOMS[face]}, case ${(i % 9) + 1} : ${COULEURS[cube[i]] || "vide"}`);
    }
    zone.appendChild(bloc);
  });
}

// "R'" devient une phrase en français
function expliquer(m) {
  const sens = m.endsWith("2") ? "d'un demi-tour (deux fois)"
    : m.endsWith("'") ? "d'un quart de tour dans le sens INVERSE des aiguilles d'une montre"
    : "d'un quart de tour dans le sens des aiguilles d'une montre";
  return `Tourne la face ${NOMS[m[0]]} (centre ${COULEURS[m[0]]}) ${sens}, en la regardant de face.`;
}

function ouvrirPage(nom) {
  document.body.dataset.page = nom;
  document.querySelectorAll("[data-aller]").forEach((b) => b.classList.toggle("actif", b.dataset.aller === nom));
}

// =====================================================
// 3. LES LEÇONS : 2 questions de vocabulaire, 1 exercice
// =====================================================
const VIES_MAX = 5;
let lecon = 0, numero = 0, vies = VIES_MAX, choisi = null, fini = false, repondu = false;
let cubeExo = CUBE_FINI, joues = [];

function commencer(n) {
  lecon = n;
  numero = 0;
  vies = VIES_MAX;
  fini = false;
  afficherVies();
  ouvrirPage("jeu");
  afficherExercice();
}

function afficherExercice() {
  const e = ETAPES[lecon];
  choisi = null;
  repondu = false;
  const quiz = numero < 2;
  $("remplissage").style.width = `${(numero / 3) * 100}%`;
  $("reponse").textContent = "";
  ["choix"].forEach((i) => $(i).classList.toggle("cache", !quiz));
  ["cube-exo", "touches", "joue", "aides"].forEach((i) => $(i).classList.toggle("cache", quiz));
  $("valider").textContent = "⭐ Vérifier !";
  $("valider").disabled = quiz;
  $("choix").textContent = "";

  if (quiz) {
    const [mot, sens] = numero === 0 ? e.mot : e.mot2;
    $("consigne").textContent = "📚 Vocabulaire";
    $("message").textContent = `Que veut dire « ${mot} » ?`;
    const autres = melanger(ETAPES.flatMap((x) => [x.mot[1], x.mot2[1]]).filter((s) => s !== sens)).slice(0, 2);
    melanger([sens, ...autres]).forEach((s) => {
      const b = creerBouton($("choix"), s, () => {
        if (repondu) return;
        choisi = s === sens;
        [...$("choix").children].forEach((x) => x.classList.toggle("actif", x === b));
        $("valider").disabled = false;
      });
      b.dataset.texte = s;
    });
  } else {
    $("consigne").textContent = `🧊 ${e.nom}`;
    $("message").textContent = `${e.but} ${e.astuce}`;
    remettre();
  }
}

// L'exercice part d'un cube fini auquel on applique l'algorithme à l'envers
function remettre() {
  cubeExo = tourner(CUBE_FINI, inverser(ETAPES[lecon].cas));
  joues = [];
  $("reponse").textContent = "";
  majExercice();
}

function majExercice() {
  dessinerCube($("cube-exo"), cubeExo);
  $("joue").textContent = joues.join(" ") || "Utilise les touches ci-dessus.";
}

function jouer(m) {
  if (repondu) return;
  cubeExo = tourner(cubeExo, m);
  joues.push(m);
  majExercice();
}

const COEUR = [".oo.oo.", "orrorro", "orrrrro", ".orrro.", "..oro..", "...o..."];
function afficherVies() {
  $("vies").innerHTML = Array.from({ length: VIES_MAX }, (_, i) => {
    let carres = "";
    COEUR.forEach((ligne, y) => [...ligne].forEach((p, x) => {
      const couleur = p === "o" ? "#3A2335" : i < vies ? "#E8508C" : "#FFFFFF";
      if (p !== ".") carres += `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${couleur}"/>`;
    }));
    return `<svg viewBox="0 0 7 6" shape-rendering="crispEdges">${carres}</svg>`;
  }).join("");
}

function valider() {
  if (vies === 0) return commencer(lecon);
  if (fini) return ouvrirPage("parcours");
  if (repondu) return continuer();
  const juste = numero < 2 ? choisi === true : cubeExo === CUBE_FINI;
  if (numero < 2 && choisi === null) return;
  if (!juste) {
    vies--;
    afficherVies();
    $("reponse").textContent = vies === 0 ? "Plus de vies ! On reprend depuis le début."
      : numero < 2 ? "Presque ! Essaie encore." : "Le cube n'est pas encore fini. Tu peux demander un indice.";
    if (vies === 0) { repondu = true; $("valider").textContent = "↻ Recommencer"; }
    return;
  }
  repondu = true;
  $("reponse").textContent = "Bravo !";
  $("valider").textContent = "Continuer →";
}

function continuer() {
  numero++;
  if (numero < 3) return afficherExercice();
  fini = true;
  if (!sauvegarde.lecons.includes(lecon)) sauvegarde.lecons.push(lecon);
  sauvegarde.etoiles++;
  sauvegarder();
  afficherParcours();
  $("consigne").textContent = "🎉 Étape réussie !";
  $("message").textContent = "+1 ⭐ Essaie maintenant sur ton vrai cube.";
  $("remplissage").style.width = "100%";
  $("reponse").textContent = "";
  ["choix", "cube-exo", "touches", "joue", "aides"].forEach((i) => $(i).classList.add("cache"));
  $("valider").textContent = "Retour aux étapes";
}

function afficherParcours() {
  $("compteur").textContent = `⭐ ${sauvegarde.etoiles}`;
  $("etapes").textContent = "";
  ETAPES.forEach((e, i) => {
    const b = creerBouton($("etapes"), `${sauvegarde.lecons.includes(i) ? "✅" : "🧩"}  Étape ${i + 1} : ${e.nom}`, () => commencer(i));
    if (sauvegarde.lecons.includes(i)) b.className = "actif";
  });
}

// =====================================================
// 4. LE COURS (affichable ou caché)
// =====================================================
function afficherCours() {
  const mots = ETAPES.flatMap((e) => [e.mot, e.mot2]).map(([m, s]) => `<dt>${m}</dt><dd>${s}</dd>`).join("");
  $("cours").innerHTML = `<h2>Le cours</h2>
    <h3>La notation</h3>
    <p><code>R</code> droite, <code>L</code> gauche, <code>U</code> haut, <code>D</code> bas, <code>F</code> devant, <code>B</code> derrière.</p>
    <p>Seule, la lettre = sens des aiguilles d'une montre, face regardée de face. <code>'</code> = sens inverse. <code>2</code> = deux fois.</p>
    <h3>Les 7 étapes</h3>` +
    ETAPES.map((e, i) => `<p><b>${i + 1}. ${e.nom}</b><br>${e.astuce}<br><code>${e.algo}</code></p>`).join("") +
    `<h3>Vocabulaire</h3><dl>${mots}</dl>`;
}

function afficherCoursOuNon() {
  document.body.classList.toggle("sans-cours", sauvegarde.sansCours);
  $("voir-cours").textContent = sauvegarde.sansCours ? "📖 Voir le cours" : "📖 Cacher le cours";
}

// =====================================================
// 5. LE SOLVEUR
// =====================================================
const VIDE = [...FACES].map((f) => "XXXX" + f + "XXXX").join("");
let saisi = VIDE, pinceau = "U";
let pas = [], position = 0, etatGuide = [];

function afficherSaisie() {
  dessinerCube($("cube-saisie"), saisi, null, (i) => {
    saisi = saisi.slice(0, i) + pinceau + saisi.slice(i + 1);
    $("erreur").textContent = "";
    afficherSaisie();
  });
  $("palette").textContent = "";
  for (const f of FACES) {
    const b = creerBouton($("palette"), "", () => { pinceau = f; afficherSaisie(); });
    b.className = `c${f}${f === pinceau ? " actif" : ""}`;
    b.setAttribute("aria-label", `${COULEURS[f]} : ${[...saisi].filter((x) => x === f).length} sur 9`);
    b.textContent = [...saisi].filter((x) => x === f).length;
  }
}

function lancerResolution() {
  const erreur = verifierCube(saisi);
  if (erreur) return ($("erreur").textContent = erreur);
  const solution = resoudre(saisi);
  if (!solution) return ($("erreur").textContent = "Je n'arrive pas à le résoudre : vérifie les couleurs.");
  pas = solution.flatMap((algo, etape) => algo.split(" ").filter(Boolean).map((m) => ({ m, etape })));
  etatGuide = [saisi];
  pas.forEach(({ m }) => etatGuide.push(tourner(etatGuide.at(-1), m)));
  position = 0;
  $("saisie").classList.add("cache");
  $("guide").classList.remove("cache");
  afficherGuide();
}

function afficherGuide() {
  const actuel = pas[position];
  const termine = !actuel;
  $("guide-etape").textContent = termine ? "🎉 Cube résolu !"
    : `Étape ${actuel.etape + 1}/7 : ${ETAPES[actuel.etape].nom}`;
  $("guide-tour").textContent = termine ? "✔" : actuel.m;
  $("guide-phrase").textContent = termine ? "Bravo, ton cube est terminé." : expliquer(actuel.m);
  dessinerCube($("cube-guide"), etatGuide[position], actuel?.m[0]);
  $("guide-suite").textContent = termine ? "" :
    `Mouvement ${position + 1} sur ${pas.length} · ensuite : ` +
    pas.slice(position + 1, position + 6).map((p) => p.m).join(" ");
  $("precedent").disabled = position === 0;
  $("suivant").disabled = termine;
}

// =====================================================
// 6. LE CHRONOMÈTRE
// =====================================================
let depart = null, minuterie = null, melangeActuel = "";
const format = (ms) => (ms < 60000 ? (ms / 1000).toFixed(2)
  : `${Math.floor(ms / 60000)}:${((ms % 60000) / 1000).toFixed(2).padStart(5, "0")}`);

function nouveauMelange() {
  melangeActuel = melange(20);
  $("melange").textContent = melangeActuel;
}

function demarrerArreter() {
  if (depart === null) {
    depart = performance.now();
    minuterie = setInterval(() => ($("temps").textContent = format(performance.now() - depart)), 30);
    return;
  }
  const ms = Math.round(performance.now() - depart);
  clearInterval(minuterie);
  depart = null;
  $("temps").textContent = format(ms);
  sauvegarde.temps.unshift({ id: Date.now(), ms, melange: melangeActuel });
  sauvegarder();
  nouveauMelange();
  afficherTemps();
}

// Moyenne des n derniers, sans le meilleur ni le pire
function moyenne(n) {
  if (sauvegarde.temps.length < n) return "–";
  const t = sauvegarde.temps.slice(0, n).map((x) => x.ms).sort((a, b) => a - b).slice(1, -1);
  return format(t.reduce((a, b) => a + b, 0) / t.length);
}

function afficherTemps() {
  const meilleurs = sauvegarde.temps.map((x) => x.ms);
  $("stats").innerHTML = `Record : <b>${meilleurs.length ? format(Math.min(...meilleurs)) : "–"}</b> ·
    Moyenne de 5 : <b>${moyenne(5)}</b> · de 12 : <b>${moyenne(12)}</b> · Essais : <b>${meilleurs.length}</b>`;
  $("liste-temps").textContent = "";
  sauvegarde.temps.forEach((t) => {
    const ligne = document.createElement("div");
    const texte = document.createElement("span");
    texte.textContent = `${format(t.ms)} — ${new Date(t.id).toLocaleDateString("fr-FR")}`;
    texte.title = t.melange;
    ligne.appendChild(texte);
    creerBouton(ligne, "✕", () => {
      if (!confirm("Effacer ce temps ?")) return;
      sauvegarde.temps = sauvegarde.temps.filter((x) => x !== t);
      sauvegarde.supprimes.push(t.id);       // pour que la synchro ne le ramène pas
      sauvegarder();
      afficherTemps();
    }).setAttribute("aria-label", "Effacer ce temps");
    $("liste-temps").appendChild(ligne);
  });
}

// =====================================================
// 7. DÉMARRAGE
// =====================================================
["U", "U'", "R", "R'", "F", "F'", "L", "L'", "D", "D'", "B", "B'", "U2", "R2", "F2", "L2", "D2", "B2"]
  .forEach((m) => creerBouton($("touches"), m, () => jouer(m)));

document.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => ouvrirPage(b.dataset.aller)));
$("quitter").addEventListener("click", () => ouvrirPage("parcours"));
$("recommencer").addEventListener("click", () => commencer(lecon));
$("valider").addEventListener("click", valider);
$("remettre").addEventListener("click", () => { if (!repondu) remettre(); });
$("indice").addEventListener("click", () => {
  $("reponse").textContent = `La solution, depuis le cube de départ : ${ETAPES[lecon].cas}`;
});
$("voir-cours").addEventListener("click", () => {
  // sur téléphone le cours est une page, sur ordinateur un panneau
  if (window.matchMedia("(max-width: 800px)").matches) {
    ouvrirPage(document.body.dataset.page === "cours" ? "parcours" : "cours");
    return;
  }
  sauvegarde.sansCours = !sauvegarde.sansCours;
  sauvegarder();
  afficherCoursOuNon();
});

$("effacer").addEventListener("click", () => { saisi = VIDE; $("erreur").textContent = ""; afficherSaisie(); });
$("exemple").addEventListener("click", () => { saisi = tourner(CUBE_FINI, melange()); $("erreur").textContent = ""; afficherSaisie(); });
$("resoudre").addEventListener("click", lancerResolution);
$("suivant").addEventListener("click", () => { position++; afficherGuide(); });
$("precedent").addEventListener("click", () => { position--; afficherGuide(); });
$("nouveau").addEventListener("click", () => {
  $("guide").classList.add("cache");
  $("saisie").classList.remove("cache");
});

$("temps").addEventListener("pointerdown", demarrerArreter);
window.addEventListener("keydown", (e) => {
  const page = document.body.dataset.page;
  if (e.code === "Space" && page === "chrono") {
    e.preventDefault();
    if (!e.repeat) demarrerArreter();
  }
  if (e.key === "Enter" && page === "jeu" && !e.target.closest(".titre, .onglets, #quitter, #recommencer, #aides, #touches")) {
    if (e.target.closest("#choix") && !e.target.classList.contains("actif")) return;
    e.preventDefault();
    if (!e.repeat && !$("valider").disabled) valider();
  }
});

afficherParcours();
afficherCours();
afficherCoursOuNon();
if (window.matchMedia("(max-width: 800px)").matches) $("voir-cours").textContent = "📖 Cours";
dessinerCube($("cube-exo"), CUBE_FINI);
afficherSaisie();
nouveauMelange();
afficherTemps();
ouvrirPage("parcours");
