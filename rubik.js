// =====================================================
// 1. LES DONNÉES DU COURS
// Pour chaque étape : les mots appris, l'algorithme, les indices
// =====================================================
const ETAPES = [
  { nom: "La croix",
    mots: [["Face", "Un des six côtés du cube"], ["Centre", "La pièce fixe au milieu d'une face"],
           ["Arête", "Une pièce à deux couleurs"], ["Coin", "Une pièce à trois couleurs"]],
    but: "Forme une croix blanche en bas.", algo: "U F2", cas: "U F2",
    detail: "Chaque arête blanche a une deuxième couleur : elle doit correspondre au centre du côté. Amène l'arête en haut, tourne le haut pour l'aligner avec son centre, puis fais un demi-tour de cette face pour la descendre.",
    indices: ["Cherche l'arête blanche qui n'est pas en bas. Est-elle au-dessus du bon centre ?", "Commence par la face du haut, puis occupe-toi de la face de devant."] },
  { nom: "Les coins de la première couronne",
    mots: [["Couronne", "Une couche horizontale du cube"], ["Algorithme", "Une suite de mouvements à connaître"]],
    but: "Place les coins blancs pour finir la couche du bas.", algo: "R U R' U'", cas: "R U R' U'",
    detail: "Place le coin dans la couche du haut, juste au-dessus de sa case. Fais R U R' U' et répète jusqu'à ce qu'il soit bien posé, blanc en bas.",
    indices: ["Regarde le coin en haut à droite devant : c'est la face de droite qui va l'emmener.", "On alterne droite et haut : deux mouvements, puis leurs inverses."] },
  { nom: "La deuxième couronne",
    mots: [["Insertion", "Faire entrer une pièce à sa place"], ["Mélange", "La suite de tours qui désordonne le cube"]],
    but: "Glisse les arêtes sans jaune au milieu.", algo: "U R U' R' U' F' U F", cas: "U R U' R' U' F' U F",
    detail: "Aligne la couleur de devant de l'arête avec le centre de devant. Pour l'envoyer à droite : on écarte avec le haut, on fait U R U' R', puis U' F' U F.",
    indices: ["La première moitié utilise le haut et la droite.", "La seconde moitié ressemble à la première, avec le haut et le devant."] },
  { nom: "La croix jaune",
    mots: [["Notation", "Les lettres qui désignent les faces à tourner"], ["Prime", "Un quart de tour dans le sens inverse"]],
    but: "Fais apparaître une croix jaune en haut.", algo: "F R U R' U' F'", cas: "F R U R' U' F'",
    detail: "Selon ce que tu vois en jaune (un point, un angle, une barre), on répète le même algorithme. L'angle se tient derrière à gauche, la barre à l'horizontale.",
    indices: ["On ouvre par la face de devant et on la referme à la fin.", "Au milieu, c'est le R U R' U' que tu connais."] },
  { nom: "La face jaune",
    mots: [["Sune", "L'algorithme qui oriente les coins jaunes"], ["Orientation", "Le sens dans lequel une pièce est tournée"]],
    but: "Tout le dessus doit devenir jaune.", algo: "R U R' U R U2 R'", cas: "R U R' U R U2 R'",
    detail: "Cet algorithme s'appelle la Sune. Tourne le haut pour changer de cas, puis recommence jusqu'à avoir toute la face jaune.",
    indices: ["Seules deux faces bougent : la droite et le haut.", "On commence comme R U R', et on finit par un demi-tour du haut avant de refermer."] },
  { nom: "Placer les coins",
    mots: [["Permutation", "Le changement de place des pièces"], ["A-perm", "L'algorithme qui échange trois coins"]],
    but: "Mets les coins jaunes à leur vraie place.", algo: "R' F R' B2 R F' R' B2 R2", cas: "R' F R' B2 R F' R' B2 R2",
    detail: "Cherche deux coins voisins qui ont la même couleur sur un côté, garde-les derrière, puis fais l'algorithme.",
    indices: ["Le premier mouvement descend la face de droite.", "La face de derrière fait deux demi-tours."] },
  { nom: "Les dernières arêtes",
    mots: [["Couche par couche", "Résoudre le cube un étage après l'autre"], ["Cubing", "La pratique du Rubik's Cube"]],
    but: "Fais tourner les trois dernières arêtes : le cube est fini !", algo: "R U' R U R U R U' R' U' R2", cas: "R U' R U R U R U' R' U' R2",
    detail: "Mets la face déjà terminée derrière, puis fais l'algorithme, une ou deux fois.",
    indices: ["Seules la droite et le haut bougent.", "Ça se termine par un demi-tour de la face de droite."] }
];
const NOTATION = [
  ["R", "La face de droite, un quart de tour dans le sens des aiguilles d'une montre"],
  ["R'", "La face de droite, un quart de tour dans le sens inverse"],
  ["R2", "La face de droite, un demi-tour"],
  ["U", "La face du haut, un quart de tour dans le sens des aiguilles d'une montre"]
];
const COULEURS = { U: "jaune", R: "rouge", F: "vert", D: "blanc", L: "orange", B: "bleu" };
const NOMS = { U: "du haut", R: "de droite", F: "de devant", D: "du bas", L: "de gauche", B: "de derrière" };
const OBJECTIFS = [
  { id: "croix", texte: "Faire la croix blanche sur mon vrai cube" },
  { id: "c1", texte: "Finir la première couronne" },
  { id: "c2", texte: "Finir la deuxième couronne" },
  { id: "croixj", texte: "Faire la croix jaune" },
  { id: "facej", texte: "Faire la face jaune" },
  { id: "premier", texte: "Finir mon premier Rubik's Cube" },
  { id: "t300", texte: "Finir en moins de 5 minutes", max: 300000 },
  { id: "t180", texte: "Finir en moins de 3 minutes", max: 180000 },
  { id: "t120", texte: "Finir en moins de 2 minutes", max: 120000 },
  { id: "t90", texte: "Finir en moins de 1 min 30", max: 90000 },
  { id: "t60", texte: "Finir en moins de 1 minute", max: 60000 },
  { id: "t45", texte: "Finir en moins de 45 secondes", max: 45000 }
];

// =====================================================
// 2. SAUVEGARDE ET OUTILS
// =====================================================
const sauvegarde = { etoiles: 0, lecons: [], temps: [], supprimes: [], objectifs: [],
  fond: "Lavande", vue: "patron", sansCours: false, ...JSON.parse(localStorage.getItem("rubik")) };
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

let audio = null;
function melodie(notes, onde) {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  notes.forEach((hauteur, i) => {
    const note = audio.createOscillator(), volume = audio.createGain();
    note.type = onde;
    note.frequency.value = hauteur;
    volume.gain.value = 0.12;
    note.connect(volume).connect(audio.destination);
    note.start(audio.currentTime + i * 0.11);
    note.stop(audio.currentTime + i * 0.11 + 0.1);
  });
}
const sonJuste = () => melodie([660, 880, 1320], "sine");
const sonFaux = () => melodie([220, 160], "sawtooth");
const sonVictoire = () => melodie([523, 659, 784, 1047, 784, 1047], "triangle");

function ouvrirPage(nom) {
  document.body.dataset.page = nom;
  document.querySelectorAll("[data-aller]").forEach((b) => b.classList.toggle("actif", b.dataset.aller === nom));
}

// =====================================================
// 3. LE CUBE : en patron ou en 3D
// =====================================================
const ANGLES = { U: [-50, -35], R: [-22, -55], F: [-25, -30], D: [50, -30], L: [-22, 55], B: [-22, 145] };
const dessins = {};        // ce que chaque zone affiche, pour pouvoir la redessiner

function dessinerCube(zone, cube, faceActive, auToucher) {
  dessins[zone.id] = [zone, cube, faceActive, auToucher];
  const en3d = sauvegarde.vue === "3d";
  // le cube 3D garde sa position, sauf quand une nouvelle face doit être montrée
  if (!zone.angle || (faceActive && zone.face !== faceActive)) zone.angle = [...(ANGLES[faceActive] || [-25, -35])];
  zone.face = faceActive;
  zone.textContent = "";

  const boite = document.createElement("div");
  boite.className = en3d ? "cube3d" : "patron";
  const tournerVue = () => (boite.style.transform = `rotateX(${zone.angle[0]}deg) rotateY(${zone.angle[1]}deg)`);

  [...FACES].forEach((face, f) => {
    const bloc = document.createElement("div");
    bloc.className = face === faceActive ? "face active" : "face";
    for (let i = f * 9; i < f * 9 + 9; i++) {
      const b = creerBouton(bloc, "", () => auToucher?.(i));
      b.className = `case c${cube[i]}`;
      b.disabled = !auToucher || i % 9 === 4;
      b.setAttribute("aria-label", `Face ${NOMS[face]}, case ${(i % 9) + 1} : ${COULEURS[cube[i]] || "vide"}`);
    }
    boite.appendChild(bloc);
  });

  if (!en3d) return zone.appendChild(boite);
  const scene = document.createElement("div");
  scene.className = "scene3d";
  scene.appendChild(boite);
  zone.appendChild(scene);
  tournerVue();

  // Glisser pour faire tourner le cube (un simple toucher colorie la case)
  scene.addEventListener("pointerdown", (e) => {
    let x = e.clientX, y = e.clientY;
    const glisser = (m) => {
      if (Math.hypot(m.clientX - x, m.clientY - y) < 4) return;
      boite.style.transition = "none";
      zone.angle[1] += (m.clientX - x) * 0.6;
      zone.angle[0] = Math.max(-85, Math.min(85, zone.angle[0] - (m.clientY - y) * 0.6));
      x = m.clientX;
      y = m.clientY;
      tournerVue();
    };
    const lacher = () => {
      window.removeEventListener("pointermove", glisser);
      window.removeEventListener("pointerup", lacher);
      window.removeEventListener("pointercancel", lacher);
    };
    window.addEventListener("pointermove", glisser);
    window.addEventListener("pointerup", lacher);
    window.addEventListener("pointercancel", lacher);
  });
}

function choisirVue(vue) {
  sauvegarde.vue = vue;
  sauvegarder();
  document.querySelectorAll("[data-vue]").forEach((b) => b.classList.toggle("actif", b.dataset.vue === vue));
  Object.values(dessins).forEach((d) => dessinerCube(...d));
}

function expliquer(m) {
  const sens = m.endsWith("2") ? "d'un demi-tour (deux fois)"
    : m.endsWith("'") ? "d'un quart de tour dans le sens INVERSE des aiguilles d'une montre"
    : "d'un quart de tour dans le sens des aiguilles d'une montre";
  return `Tourne la face ${NOMS[m[0]]} (centre ${COULEURS[m[0]]}) ${sens}, en la regardant de face.`;
}

// =====================================================
// 4. LES LEÇONS : on explique d'abord, on demande ensuite
// =====================================================
const VIES_MAX = 5;
let lecon = 0, numero = 0, ecrans = [], vies = VIES_MAX;
let choisi = null, repondu = false, perdu = false;
let cubeExo = CUBE_FINI, joues = [], indices = 0;

function preparerLecon(n) {
  const e = ETAPES[n];
  const liste = [{ type: "mots" }];
  if (n === 0) liste.push({ type: "notation" });

  // les mauvaises réponses viennent seulement de ce qui a déjà été expliqué
  const appris = ETAPES.slice(0, n + 1).flatMap((x) => x.mots);
  melanger(e.mots).slice(0, 3).forEach(([mot, sens]) => liste.push({
    type: "quiz", question: `Que veut dire « ${mot} » ?`, juste: sens,
    choix: melanger([sens, ...melanger(appris.map((m) => m[1]).filter((s) => s !== sens)).slice(0, 3)])
  }));
  if (n === 0) {
    const [signe, sens] = NOTATION[1 + Math.floor(Math.random() * 2)];
    liste.push({ type: "quiz", question: `Que veut dire « ${signe} » ?`, juste: sens, choix: melanger(NOTATION.map((x) => x[1])) });
  }
  liste.push({ type: "demo" }, { type: "pratique" });
  return liste;
}

function commencer(n) {
  lecon = n;
  ecrans = preparerLecon(n);
  numero = 0;
  vies = VIES_MAX;
  perdu = false;
  afficherVies();
  ouvrirPage("jeu");
  afficherExercice();
}

const TITRES = { mots: "📚 Les nouveaux mots", notation: "🔤 La notation", quiz: "❓ Question", demo: "👀 Regarde bien", pratique: "🧊 À toi !" };

function direDans(message, detail) {
  $("message").textContent = message;
  $("detail").textContent = detail || "";
  $("detail").classList.add("cache");
  $("plus").textContent = detail ? "ⓘ Touche la bulle pour plus de détails" : "";
}

function afficherExercice() {
  const e = ETAPES[lecon], ecran = ecrans[numero], t = ecran.type;
  choisi = null;
  repondu = false;
  $("consigne").textContent = TITRES[t];
  $("jeu").scrollTop = 0;
  $("remplissage").style.width = `${(numero / ecrans.length) * 100}%`;
  $("reponse").textContent = "";
  $("fiches").textContent = "";
  $("choix").textContent = "";
  $("fiches").classList.toggle("cache", t !== "mots" && t !== "notation");
  $("choix").classList.toggle("cache", t !== "quiz");
  $("zone-cube").classList.toggle("cache", !["notation", "demo", "pratique"].includes(t));
  $("demo").classList.toggle("cache", t !== "demo");
  $("supprimer").parentElement.classList.toggle("cache", t === "demo");
  $("indice").classList.toggle("cache", t !== "pratique");
  $("touches").classList.toggle("cache", t === "demo");
  $("precedent-exo").classList.remove("cache");
  $("precedent-exo").disabled = numero === 0;
  $("valider").textContent = t === "quiz" || t === "pratique" ? "⭐ Vérifier !" : "J'ai compris →";
  $("valider").disabled = t === "quiz";

  const fiche = (titre, texte) => {
    const d = document.createElement("div");
    d.className = "carte fiche-mot";
    d.innerHTML = `<b>${titre}</b>${texte}`;
    $("fiches").appendChild(d);
  };

  if (t === "mots") {
    direDans("Voici les mots de cette étape. Retiens-les bien !", "Je ne t'interrogerai que sur ce que je t'ai expliqué.");
    e.mots.forEach(([mot, sens]) => fiche(mot, sens));
  }
  if (t === "notation") {
    direDans("Chaque face a une lettre. Essaie les touches et regarde le cube !",
      "R droite, L gauche, U haut, D bas, F devant, B derrière (en anglais). Le sens se juge en regardant la face concernée en face.");
    NOTATION.forEach(([signe, sens]) => fiche(signe, sens));
    remettre(CUBE_FINI);
  }
  if (t === "quiz") {
    direDans(ecran.question);
    ecran.choix.forEach((s) => {
      const b = creerBouton($("choix"), s, () => {
        if (repondu) return;
        choisi = s;
        [...$("choix").children].forEach((x) => x.classList.toggle("actif", x === b));
        $("valider").disabled = false;
      });
      b.dataset.texte = s;
    });
  }
  if (t === "demo") {
    direDans(`${e.but} L'algorithme : ${e.algo}`, e.detail);
    remettre(tourner(CUBE_FINI, inverser(e.cas)));
  }
  if (t === "pratique") {
    direDans(`${e.but} Refais l'algorithme de mémoire.`, e.detail);
    remettre(tourner(CUBE_FINI, inverser(e.cas)));
  }
}

let cubeDepart = CUBE_FINI;
function remettre(depart = cubeDepart) {
  cubeDepart = depart;
  cubeExo = depart;
  joues = [];
  indices = 0;
  $("reponse").textContent = "";
  $("demo").disabled = false;
  majExercice();
}

function majExercice(faceActive) {
  dessinerCube($("cube-exo"), cubeExo, faceActive);
  $("joue").textContent = joues.join(" ") || "Aucun mouvement pour l'instant.";
}

function jouer(m) {
  if (repondu && ecrans[numero].type === "pratique") return;
  cubeExo = tourner(cubeExo, m);
  joues.push(m);
  majExercice();
}

// Enlève seulement le dernier mouvement
function supprimerDernier() {
  if (repondu || !joues.length) return;
  cubeExo = tourner(cubeExo, inverser(joues.pop()));
  majExercice();
}

function montrerSuivant() {
  const algo = ETAPES[lecon].cas.split(" ");
  if (joues.length >= algo.length) return remettre();
  const m = algo[joues.length];
  cubeExo = tourner(cubeExo, m);
  joues.push(m);
  majExercice(m[0]);
  $("reponse").textContent = expliquer(m);
}

// Les indices aident sans donner la réponse
function donnerIndice() {
  const liste = ETAPES[lecon].indices;
  $("reponse").textContent = `💡 ${liste[indices % liste.length]}`;
  indices++;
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
  if (perdu) return commencer(lecon);
  if (numero >= ecrans.length) return ouvrirPage("parcours");
  const ecran = ecrans[numero];
  if (repondu || !["quiz", "pratique"].includes(ecran.type)) return continuer();
  if (ecran.type === "quiz" && choisi === null) return;

  const juste = ecran.type === "quiz" ? choisi === ecran.juste : cubeExo === CUBE_FINI;
  if (!juste) {
    vies--;
    afficherVies();
    sonFaux();
    $("jeu").classList.add("secoue");
    setTimeout(() => $("jeu").classList.remove("secoue"), 400);
    $("reponse").textContent = ecran.type === "quiz" ? "Presque ! Essaie encore."
      : "Pas encore. Supprime ton dernier mouvement ou demande un indice.";
    if (vies === 0) {
      perdu = repondu = true;
      $("reponse").textContent = "Plus de vies ! On reprend depuis le début.";
      $("valider").textContent = "↻ Recommencer";
    }
    return;
  }
  repondu = true;
  sonJuste();
  $("reponse").textContent = "Bravo !";
  $("valider").textContent = "Continuer →";
}

function continuer() {
  numero++;
  if (numero < ecrans.length) return afficherExercice();
  if (!sauvegarde.lecons.includes(lecon)) sauvegarde.lecons.push(lecon);
  sauvegarde.etoiles++;
  sauvegarder();
  afficherParcours();
  sonVictoire();
  feter();
  $("consigne").textContent = "🎉 Étape réussie !";
  direDans("+1 ⭐ Essaie maintenant sur ton vrai cube, puis coche ton objectif.");
  $("remplissage").style.width = "100%";
  $("reponse").textContent = "";
  ["fiches", "choix", "zone-cube", "demo", "precedent-exo"].forEach((i) => $(i).classList.add("cache"));
  $("valider").textContent = "Retour aux étapes";
}

function precedentExercice() {
  if (perdu || numero === 0 || numero >= ecrans.length) return;
  numero--;
  afficherExercice();
}

// Les étapes en ronds, comme dans les autres jeux :
// une étape se débloque quand la précédente est finie
function afficherParcours() {
  $("compteur").textContent = `⭐ ${sauvegarde.etoiles}`;
  $("etapes").innerHTML = `<h3>La méthode couche par couche</h3><div class="chemin"></div>`;
  const chemin = $("etapes").querySelector(".chemin");
  const finie = (i) => sauvegarde.lecons.includes(i);

  ETAPES.forEach((e, i) => {
    const ouverte = i === 0 || finie(i) || finie(i - 1);
    const b = creerBouton(chemin, "", () => commencer(i));
    b.className = finie(i) ? "noeud fait" : "noeud";
    b.innerHTML = `${finie(i) ? "✔" : ouverte ? "★" : "🔒"}<small>Étape ${i + 1}</small>`;
    b.title = e.nom;
    b.setAttribute("aria-label", `Étape ${i + 1} : ${e.nom}`);
    b.disabled = !ouverte;
  });
}

function afficherCours() {
  const mots = ETAPES.flatMap((e) => e.mots).map(([m, s]) => `<dt>${m}</dt><dd>${s}</dd>`).join("");
  $("cours").innerHTML = `<h2>Le cours</h2><h3>La notation</h3>
    <p><code>R</code> droite, <code>L</code> gauche, <code>U</code> haut, <code>D</code> bas, <code>F</code> devant, <code>B</code> derrière.</p>
    <p>Seule, la lettre = sens des aiguilles d'une montre, face regardée de face. <code>'</code> = sens inverse. <code>2</code> = deux fois.</p>
    <h3>Les 7 étapes</h3>` +
    ETAPES.map((e, i) => `<p><b>${i + 1}. ${e.nom}</b><br>${e.detail}<br><code>${e.algo}</code></p>`).join("") +
    `<h3>Vocabulaire</h3><dl>${mots}</dl>`;
}

function afficherCoursOuNon() {
  document.body.classList.toggle("sans-cours", sauvegarde.sansCours);
  const tel = window.matchMedia("(max-width: 800px)").matches;
  $("voir-cours").textContent = tel ? "📖 Cours" : sauvegarde.sansCours ? "📖 Voir le cours" : "📖 Cacher le cours";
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
    const total = [...saisi].filter((x) => x === f).length;
    const b = creerBouton($("palette"), total, () => { pinceau = f; afficherSaisie(); });
    b.className = `c${f}${f === pinceau ? " actif" : ""}`;
    b.setAttribute("aria-label", `${COULEURS[f]} : ${total} sur 9`);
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
  $("guide-etape").textContent = termine ? "🎉 Cube résolu !" : `Étape ${actuel.etape + 1}/7 : ${ETAPES[actuel.etape].nom}`;
  $("guide-tour").textContent = termine ? "✔" : actuel.m;
  $("guide-phrase").textContent = termine ? "Bravo, ton cube est terminé." : expliquer(actuel.m);
  dessinerCube($("cube-guide"), etatGuide[position], actuel?.m[0]);
  $("guide-suite").textContent = termine ? "" :
    `Mouvement ${position + 1} sur ${pas.length} · ensuite : ` + pas.slice(position + 1, position + 6).map((p) => p.m).join(" ");
  $("precedent").disabled = position === 0;
  $("suivant").disabled = termine;
}

function avancerGuide(sens) {
  const nouvelle = position + sens;
  if (nouvelle < 0 || nouvelle > pas.length) return;
  position = nouvelle;
  afficherGuide();
  if (position === pas.length && sens > 0) { sonVictoire(); feter(); }
}

// =====================================================
// 6. LE CHRONOMÈTRE
// =====================================================
let depart = null, minuterie = null;
const format = (ms) => (ms < 60000 ? (ms / 1000).toFixed(2)
  : `${Math.floor(ms / 60000)}:${((ms % 60000) / 1000).toFixed(2).padStart(5, "0")}`);

function boutonsChrono() {
  $("demarrer").disabled = depart !== null;
  $("termine").disabled = depart === null;
}

function demarrer() {
  if (depart !== null) return;
  depart = performance.now();
  $("retour-chrono").textContent = "";
  minuterie = setInterval(() => ($("temps").textContent = format(performance.now() - depart)), 30);
  boutonsChrono();
}

function cubeFini() {
  if (depart === null) return;
  const ms = Math.round(performance.now() - depart);
  clearInterval(minuterie);
  depart = null;
  $("temps").textContent = format(ms);
  const record = sauvegarde.temps.every((t) => ms < t.ms);
  sauvegarde.temps.unshift({ id: Date.now(), ms });

  // les objectifs de temps se cochent tout seuls
  const gagnes = OBJECTIFS.filter((o) => (o.id === "premier" || (o.max && ms < o.max)) && !sauvegarde.objectifs.includes(o.id));
  gagnes.forEach((o) => sauvegarde.objectifs.push(o.id));
  sauvegarder();
  afficherObjectifs();
  $("retour-chrono").textContent = gagnes.length ? `🏆 ${gagnes.length} objectif(s) atteint(s) !` : record ? "⭐ Nouveau record !" : "Temps enregistré.";
  sonVictoire();
  feter();
  boutonsChrono();
}

function remiseAZero() {
  clearInterval(minuterie);
  depart = null;
  $("temps").textContent = "0.00";
  $("retour-chrono").textContent = "";
  boutonsChrono();
}

// =====================================================
// 7. SCORES, OBJECTIFS ET FONDS D'ÉCRAN
// =====================================================
function moyenne(n) {
  if (sauvegarde.temps.length < n) return "–";
  const t = sauvegarde.temps.slice(0, n).map((x) => x.ms).sort((a, b) => a - b).slice(1, -1);
  return format(t.reduce((a, b) => a + b, 0) / t.length);
}

function afficherObjectifs() {
  const temps = sauvegarde.temps.map((x) => x.ms);
  $("stats").innerHTML = `Record : <b>${temps.length ? format(Math.min(...temps)) : "–"}</b><br>
    Moyenne de 5 : <b>${moyenne(5)}</b> · de 12 : <b>${moyenne(12)}</b><br>Cubes chronométrés : <b>${temps.length}</b>`;

  $("liste-temps").textContent = "";
  sauvegarde.temps.forEach((t) => {
    const ligne = document.createElement("div");
    const texte = document.createElement("span");
    texte.textContent = `${format(t.ms)} — ${new Date(t.id).toLocaleDateString("fr-FR")}`;
    ligne.appendChild(texte);
    creerBouton(ligne, "✕", () => {
      if (!confirm("Effacer ce temps ?")) return;
      sauvegarde.temps = sauvegarde.temps.filter((x) => x !== t);
      sauvegarde.supprimes.push(t.id);
      sauvegarder();
      afficherObjectifs();
    }).setAttribute("aria-label", "Effacer ce temps");
    $("liste-temps").appendChild(ligne);
  });

  $("liste-objectifs").textContent = "";
  OBJECTIFS.forEach((o) => {
    const label = document.createElement("label");
    const coche = document.createElement("input");
    coche.type = "checkbox";
    coche.checked = sauvegarde.objectifs.includes(o.id);
    coche.addEventListener("change", () => {
      sauvegarde.objectifs = sauvegarde.objectifs.filter((x) => x !== o.id);
      if (coche.checked) { sauvegarde.objectifs.push(o.id); sonVictoire(); feter(); }
      sauvegarder();
      afficherObjectifs();
    });
    label.append(coche, o.texte);
    $("liste-objectifs").appendChild(label);
  });

  $("fonds").textContent = "";
  Object.entries(FONDS).forEach(([nom, degrade], i) => {
    const prix = i * 2;
    const ouvert = sauvegarde.objectifs.length >= prix;
    const b = creerBouton($("fonds"), ouvert ? nom : `🔒 ${prix} objectifs`, () => {
      sauvegarde.fond = nom;
      sauvegarder();
      decorerFond();        // change aussitôt le fond d'écran
      afficherObjectifs();
    });
    b.style.background = degrade;
    b.disabled = !ouvert;
    if (sauvegarde.fond === nom) b.classList.add("actif");
  });
}

// La mascotte : un petit cube souriant, tout en douceur.
// Une face avant de 3 x 3 cases, puis le dessus et le côté dessinés en biais.
function dessinerMascotte() {
  const trait = "#3A2335";
  let dessin = `<path d="M6 30 L26 10 H90 V74 L70 94 H6 Z" fill="${trait}" stroke="${trait}" stroke-width="8" stroke-linejoin="round"/>`;
  const forme = (points, couleur) =>
    (dessin += `<polygon points="${points}" fill="${couleur}" stroke="${couleur}" stroke-width="3" stroke-linejoin="round"/>`);

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      // devant : des carrés arrondis
      dessin += `<rect x="${8 + i * 21}" y="${32 + j * 21}" width="18" height="18" rx="5" fill="#BDEBD2"/>`;
    }
    // dessus et côté : une rangée de cases penchées
    const x = 8 + i * 21, y = 32 + i * 21;
    forme(`${x + 5},27 ${x + 16},16 ${x + 32},16 ${x + 21},27`, "#FFE9A0");
    forme(`73,${y + 1} 84,${y - 10} 84,${y + 6} 73,${y + 17}`, "#F6ABB6");
  }
  dessin += `<g fill="${trait}"><ellipse cx="17" cy="62" rx="4" ry="5.5"/><ellipse cx="59" cy="62" rx="4" ry="5.5"/></g>
    <g fill="#FFF"><circle cx="18.5" cy="60" r="1.6"/><circle cx="60.5" cy="60" r="1.6"/></g>
    <path d="M32 80 Q38 87 44 80" fill="none" stroke="${trait}" stroke-width="3.5" stroke-linecap="round"/>
    <g fill="#F590AE" opacity=".7"><ellipse cx="17" cy="77" rx="5.5" ry="3.5"/><ellipse cx="59" cy="77" rx="5.5" ry="3.5"/></g>`;
  return `<svg viewBox="0 4 96 96">${dessin}</svg>`;
}

// =====================================================
// 8. DÉMARRAGE
// =====================================================
["U", "U'", "R", "R'", "F", "F'", "L", "L'", "D", "D'", "B", "B'", "U2", "R2", "F2", "L2", "D2", "B2"]
  .forEach((m) => creerBouton($("touches"), m, () => jouer(m)));

document.querySelector(".mascotte").innerHTML = dessinerMascotte();
document.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => ouvrirPage(b.dataset.aller)));
document.querySelectorAll("[data-vue]").forEach((b) => b.addEventListener("click", () => choisirVue(b.dataset.vue)));
$("bulle").addEventListener("click", () => $("detail").textContent && $("detail").classList.toggle("cache"));
$("quitter").addEventListener("click", () => ouvrirPage("parcours"));
$("recommencer").addEventListener("click", () => commencer(lecon));
$("valider").addEventListener("click", valider);
$("precedent-exo").addEventListener("click", precedentExercice);
$("supprimer").addEventListener("click", supprimerDernier);
$("remettre").addEventListener("click", () => { if (!repondu) remettre(); });
$("indice").addEventListener("click", donnerIndice);
$("demo").addEventListener("click", montrerSuivant);
$("voir-cours").addEventListener("click", () => {
  if (window.matchMedia("(max-width: 800px)").matches) {
    return ouvrirPage(document.body.dataset.page === "cours" ? "parcours" : "cours");
  }
  sauvegarde.sansCours = !sauvegarde.sansCours;
  sauvegarder();
  afficherCoursOuNon();
});

$("effacer").addEventListener("click", () => { saisi = VIDE; $("erreur").textContent = ""; afficherSaisie(); });
$("exemple").addEventListener("click", () => { saisi = tourner(CUBE_FINI, melange()); $("erreur").textContent = ""; afficherSaisie(); });
$("resoudre").addEventListener("click", lancerResolution);
$("suivant").addEventListener("click", () => avancerGuide(1));
$("precedent").addEventListener("click", () => avancerGuide(-1));
$("nouveau").addEventListener("click", () => { $("guide").classList.add("cache"); $("saisie").classList.remove("cache"); });

$("demarrer").addEventListener("click", demarrer);
$("termine").addEventListener("click", cubeFini);
$("zero").addEventListener("click", remiseAZero);

$("reinitialiser").addEventListener("click", () => {
  if (!confirm("Effacer ta progression Rubik sur cet appareil ?")) return;
  localStorage.removeItem("rubik");
  localStorage.removeItem("synchro");   // sinon la synchro ramènerait tout
  location.reload();
});

// Le clavier : Entrée et → avancent, ← recule, Supprimer efface un mouvement
window.addEventListener("keydown", (e) => {
  const page = document.body.dataset.page;
  if (page === "chrono" && e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) depart === null ? demarrer() : cubeFini();
    return;
  }
  const surUnBouton = e.key === "Enter" && e.target.closest(".titre, .onglets, #quitter, #recommencer, #precedent-exo, #precedent, #nouveau, .vues, #palette");
  if (surUnBouton) return;

  if (page === "solveur" && !$("guide").classList.contains("cache")) {
    if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); avancerGuide(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); avancerGuide(-1); }
    return;
  }
  if (page !== "jeu") return;
  if ((e.key === "Backspace" || e.key === "Delete") && !$("zone-cube").classList.contains("cache")) {
    e.preventDefault();
    if (ecrans[numero]?.type !== "demo") supprimerDernier();
  }
  if (e.key === "ArrowLeft") { e.preventDefault(); precedentExercice(); }
  if (e.key === "ArrowRight" || e.key === "Enter") {
    if (e.key === "Enter" && e.target.closest("#zone-cube, #demo, #bulle")) return;
    if (e.key === "Enter" && e.target.closest("#choix") && e.target.dataset.texte !== choisi) return;
    e.preventDefault();
    if (!e.repeat && !$("valider").disabled) valider();
  }
});

afficherParcours();
afficherCours();
afficherCoursOuNon();
afficherSaisie();
dessinerCube($("cube-exo"), CUBE_FINI);
choisirVue(sauvegarde.vue);
boutonsChrono();
afficherObjectifs();
ouvrirPage("parcours");
