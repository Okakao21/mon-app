// =====================================================
// 1. LES DONNÉES
// =====================================================

// L'alphabet morse : "." est un point, "-" est un trait
const MORSE = {
  A: ".-",   B: "-...", C: "-.-.", D: "-..",  E: ".",    F: "..-.",
  G: "--.",  H: "....", I: "..",   J: ".---", K: "-.-",  L: ".-..",
  M: "--",   N: "-.",   O: "---",  P: ".--.", Q: "--.-", R: ".-.",
  S: "...",  T: "-",    U: "..-",  V: "...-", W: ".--",  X: "-..-",
  Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
  5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----."
};

// Chaque chapitre est découpé en petites leçons (2 ou 3 signes à la fois)
const CHAPITRES = [
  { nom: "1. Premiers signaux", lecons: ["ET", "IM", "AN"], defi: ["AMI"] },
  { nom: "2. Signaux simples", lecons: ["SO", "RK", "DU", "WG"], defi: ["SOS"] },
  { nom: "3. L'alphabet complet", lecons: ["BCF", "HJL", "PQV", "XYZ"], defi: ["BISOU", "CALIN", "FLEUR", "JOIE", "DOUX"] },
  { nom: "4. Les chiffres", lecons: ["12", "34", "56", "78", "90"], defi: ["2512"] },
  // À partir d'ici, chaque leçon est une liste de mots ou de phrases
  { nom: "5. Premiers mots", lecons: [["AMI", "MER", "SOL"], ["CHAT", "LUNE", "ROSE"], ["MIEL", "NUIT", "PAIN"], ["JOUR", "BLEU", "FEU"]], defi: ["SOLEIL", "NUAGE", "LAPIN"] },
  { nom: "6. Mots longs", lecons: [["BONJOUR", "BONSOIR", "BIENTOT"], ["ETOILE", "JARDIN", "MAISON"], ["MUSIQUE", "VOYAGE", "FRAISE"], ["PAPILLON", "CHOCOLAT", "PRINTEMPS"]], defi: ["CHAMPIGNON", "BIBLIOTHEQUE", "ANNIVERSAIRE"] },
  { nom: "7. Petites phrases", lecons: [["SALUT TOI", "CA VA"], ["BONNE NUIT", "A DEMAIN"], ["GROS BISOU", "MERCI BEAUCOUP"], ["JE PENSE A TOI", "TU ME MANQUES"]], defi: ["ON SE VOIT QUAND", "PRENDS SOIN DE TOI"] },
  { nom: "8. Grandes phrases", lecons: [["LE CHAT DORT AU SOLEIL", "LA LUNE BRILLE CE SOIR"], ["RENDEZ VOUS A 18 HEURES", "LE CODE DE LA PORTE EST 4721"], ["JE TE RETROUVE DANS LE JARDIN", "NOUS PARTONS DEMAIN MATIN"]], defi: ["SOS NOUS SOMMES PERDUS EN MER", "BRAVO TU PARLES MORSE"] }
];

// Les récompenses : "prix" = nombre d'étoiles nécessaires (1 leçon = 1 étoile)
const RECOMPENSES = {
  avatars: [ { nom: "🐰", prix: 0 }, { nom: "🐱", prix: 1 }, { nom: "🐻", prix: 3 },
             { nom: "🦊", prix: 6 }, { nom: "🐼", prix: 10 }, { nom: "🐸", prix: 15 } ],
  accessoires: [ { nom: "Aucun", prix: 0 }, { nom: "Nœud", prix: 2 }, { nom: "Casque", prix: 5 },
                 { nom: "Lunettes", prix: 9 }, { nom: "Couronne", prix: 18 } ],
  themes: [ { nom: "Bonbon", prix: 0, couleurs: ["#F9B8D4", "#D9C8F4", "#C7E4FF"] },
            { nom: "Menthe", prix: 4, couleurs: ["#B5E8CF", "#D5F2C8", "#CDEEF2"] },
            { nom: "Pêche", prix: 8, couleurs: ["#FFC9A8", "#FFE3B0", "#FFD9DE"] },
            { nom: "Océan", prix: 13, couleurs: ["#A9D4FF", "#BFC8FA", "#CDF0F5"] } ],
  stickers: [ { nom: "✨", prix: 0 }, { nom: "🍓", prix: 4 }, { nom: "🍄", prix: 6 },
              { nom: "🌸", prix: 11 }, { nom: "🌙", prix: 14 }, { nom: "🍒", prix: 20 } ],
  sons: [
    { nom: "Doux", prix: 0, onde: "sine", hauteur: 600 },
    { nom: "Game Boy", prix: 2, onde: "square", hauteur: 700 },
    { nom: "Carillon", prix: 7, onde: "sine", hauteur: 1050 },
    { nom: "Piano électrique", prix: 12, onde: "triangle", hauteur: 520 }
  ]
};

// Les mascottes en pixel art : chaque caractère est un petit carré
// o = contour, c = pelage, r = rose, y = yeux, n = noir, . = vide
const DESSINS = {
  "🦊": { pelage: "#F7A35C", lignes: [
    "..o........o..", ".ono......ono.", ".orro....orro.", ".occoooooocco.",
    ".occcccccccco.", "occcccccccccco", "occyccccccycco", "oWWWccccccWWWo",
    "oWrrWWnnWWrrWo", "oWWWWWWWWWWWo.", ".oWWWWWWWWWWo.", "..oooooooooo.."] },
  "🐰": { pelage: "#FFFFFF", lignes: [
    "...oo....oo...", "..orro..orro..", "..orro..orro..", "..orro..orro..",
    "..occoooocco..", ".occcccccccco.", "occcccccccccco", "occyccccccycco",
    "ocrrccrrccrrco", "occccccccccco.", ".occcccccccco.", "..oooooooooo.."] },
  "🐱": { pelage: "#FBD9B5", lignes: [
    "..o........o..", ".oro......oro.", ".orro....orro.", ".occoooooocco.",
    ".occcccccccco.", "occcccccccccco", "occyccccccycco", "occcccrrccccco",
    "ocrrccccccrrco", "occccccccccco.", ".occcccccccco.", "..oooooooooo.."] },
  "🐻": { pelage: "#D9B08C", lignes: [
    "..ooo....ooo..", ".orrro..orrro.", ".orcoooooocro.", "..occcccccco..",
    ".occcccccccco.", "occcccccccccco", "occyccccccycco", "occccrrrrcccco",
    "ocrrcrrrrcrrco", "occccccccccco.", ".occcccccccco.", "..oooooooooo.."] },
  "🐼": { pelage: "#FFFFFF", lignes: [
    ".nnn......nnn.", "nnnnn....nnnnn", "nnnoooooooonnn", "..occcccccco..",
    ".occcccccccco.", "occnnccccnncco", "ocnnynccnynnco", "occnnccccnncco",
    "ocrrcccnncrrco", "occcccccccccco", ".occcccccccco.", "..oooooooooo.."] },
  "🐸": { pelage: "#B7E39B", lignes: [
    "..oooo..oooo..", ".occcco.occco.", ".ocyycoocyyco.", ".occcccccccco.",
    "occcccccccccco", "occcccccccccco", "ocrrccccccrrco", "occoccccccocco",
    "occcooooooccco", "occcccccccccco", ".occcccccccco.", "..oooooooooo.."] }
};

// =====================================================
// 2. LA SAUVEGARDE (dans le navigateur)
// =====================================================

const sauvegarde = {
  etoiles: 0, avatar: "🐰", accessoire: "Aucun", theme: "Bonbon", sticker: "✨", son: "Doux",
  memoCache: false, defisReussis: [], lecons: [],
  ...JSON.parse(localStorage.getItem("morse"))   // ce qui était déjà enregistré
};

function sauvegarder() {
  localStorage.setItem("morse", JSON.stringify(sauvegarde));
}

// Les cœurs de l'ancienne version deviennent des étoiles
if (sauvegarde.coeurs) {
  sauvegarde.etoiles += sauvegarde.coeurs;
  delete sauvegarde.coeurs;
  sauvegarder();
}

// =====================================================
// 3. PETITS OUTILS
// =====================================================

// Raccourci : $("jouer") trouve l'élément qui a id="jouer"
const $ = (id) => document.getElementById(id);

// "SOS" devient "... --- ..."  (les mots sont séparés par "/")
function versMorse(texte) {
  return texte
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   // enlève les accents
    .toUpperCase().trim().split(/\s+/)
    .map((mot) => [...mot].map((l) => MORSE[l]).filter(Boolean).join(" "))
    .join(" / ");
}

// "... --- ..." redevient "SOS"
function versTexte(code) {
  return code.trim().split("/")
    .map((mot) => mot.trim().split(/\s+/)
      .map((signe) => Object.keys(MORSE).find((l) => MORSE[l] === signe) || (signe ? "?" : ""))
      .join(""))
    .join(" ");
}

// Rend le code plus joli à l'écran
const joli = (code) => code.replaceAll(".", "●").replaceAll("-", "▬").replaceAll(" ", "   ");

// Choisit un élément au hasard dans une liste
const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

// Crée un bouton et l'ajoute dans un parent
function creerBouton(parent, texte, action) {
  const bouton = document.createElement("button");
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  parent.appendChild(bouton);
  return bouton;
}

// =====================================================
// 4. LE SON
// =====================================================

let audio = null;          // le "moteur" audio du navigateur
let bipsEnCours = [];      // les bips programmés, pour pouvoir les couper

function preparerAudio() {
  // Le navigateur n'autorise le son qu'après un clic : on démarre ici
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
}

// Fabrique un bip qui démarre à l'instant "debut"
function creerBip(debut) {
  const son = RECOMPENSES.sons.find((s) => s.nom === sauvegarde.son);
  const note = audio.createOscillator();
  const volume = audio.createGain();
  note.type = son.onde;
  note.frequency.value = son.hauteur;
  volume.gain.value = 0.15;
  note.connect(volume).connect(audio.destination);
  note.start(debut);
  return note;
}

function jouerMorse(code) {
  preparerAudio();
  bipsEnCours.forEach((note) => note.stop());
  bipsEnCours = [];

  const unite = Number($("vitesse").value);   // durée d'un point, en secondes
  let moment = audio.currentTime + 0.1;

  for (const signe of code) {
    if (signe === "." || signe === "-") {
      const duree = signe === "." ? unite : unite * 3;
      const note = creerBip(moment);
      note.stop(moment + duree);
      bipsEnCours.push(note);
      moment += duree + unite;
    } else {
      moment += unite * 2;                    // pause entre lettres ou mots
    }
  }
}

// Une petite mélodie : une liste de notes jouées à la suite
function melodie(notes, onde) {
  preparerAudio();
  notes.forEach((hauteur, i) => {
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.type = onde;
    note.frequency.value = hauteur;
    volume.gain.value = 0.12;
    note.connect(volume).connect(audio.destination);
    note.start(audio.currentTime + i * 0.11);
    note.stop(audio.currentTime + i * 0.11 + 0.1);
  });
}
const sonJuste = () => melodie([660, 880, 1320], "sine");      // ça monte : bravo
const sonFaux = () => melodie([220, 160], "sawtooth");         // ça descend : raté
const sonVictoire = () => melodie([523, 659, 784, 1047, 784, 1047], "triangle");

// =====================================================
// 5. CONSTRUIRE UNE LEÇON
// =====================================================

let etapes = [];      // la liste des exercices de la leçon
let numero = 0;       // l'exercice en cours
let enCours = null;   // la leçon (ou le défi) en cours
let saisie = "";      // ce que tu as tapé
let choisi = null;    // la proposition sélectionnée
let repondu = false;
const VIES_MAX = 5;
let vies = VIES_MAX;
let perdu = false;

const melanger = (liste) => [...liste].sort(() => Math.random() - 0.5);

// Une leçon avance toujours dans le même ordre :
// découvrir, puis écouter, puis écrire, puis taper
function preparerLecon(chapitre, rang) {
  const lecon = CHAPITRES[chapitre].lecons[rang];

  // Leçon de mots ou de phrases : écouter, puis écrire, puis taper
  if (Array.isArray(lecon)) {
    const mots = melanger(lecon);
    return [
      ...mots.map((mot) => ({ type: "ecouter", mot })),
      { type: "ecrire", mot: mots[0] },
      { type: "ecrire", mot: mots[1] },
      { type: "taper", mot: mots[mots.length - 1] }
    ];
  }
  const nouvelles = [...lecon];

  const liste = [{ type: "decouvrir", mot: nouvelles.join("") }];
  for (const type of ["ecouter", "ecrire", "taper"]) {
    melanger(nouvelles).forEach((mot) => liste.push({ type, mot }));
  }

  // Petite révision des leçons précédentes du chapitre
  const anciennes = [...CHAPITRES[chapitre].lecons.slice(0, rang).join("")];
  melanger(anciennes).slice(0, 2).forEach((mot) => liste.push({ type: "ecouter", mot }));

  return liste;
}

// Le mini-défi mélange les trois exercices
function preparerDefi(chapitre) {
  let mots = CHAPITRES[chapitre].defi;
  if (chapitre === 3) mots = [String(Math.floor(Math.random() * 9000) + 1000)];

  if (mots.length === 1) {
    return ["ecouter", "ecrire", "taper"].map((type) => ({ type, mot: mots[0] }));
  }
  const types = ["ecouter", "ecrire", "ecouter", "taper", "ecouter"];
  return mots.map((mot, i) => ({ type: types[i % types.length], mot }));
}

function commencer(chapitre, rang) {
  enCours = { chapitre, rang };                     // rang = null pour un défi
  etapes = rang === null ? preparerDefi(chapitre) : preparerLecon(chapitre, rang);
  numero = 0;
  vies = VIES_MAX;
  perdu = false;
  afficherVies();
  afficherEtape();
  ouvrirPage("jeu");
}

// =====================================================
// 6. AFFICHER UN EXERCICE
// =====================================================

const CONSIGNES = {
  decouvrir: "Nouveaux signaux",
  ecouter: "🎧 Écoute",
  ecrire: "✏️ Écris",
  taper: "📡 Tape au rythme"
};

function afficherEtape() {
  const { type, mot } = etapes[numero];
  clearTimeout(pause);
  saisie = "";
  choisi = null;
  repondu = false;

  $("consigne").textContent = CONSIGNES[type];
  $("message").textContent = {
    decouvrir: "Touche chaque signe pour l'écouter.",
    ecouter: "Qu'est-ce que je viens de dire ?",
    ecrire: `Envoie-moi « ${mot} » avec les touches.`,
    taper: `À toi de télégraphier « ${mot} » !`
  }[type];
  $("remplissage").style.width = `${(numero / etapes.length) * 100}%`;
  $("reponse").textContent = "";

  // On n'affiche que ce qui sert à cet exercice
  $("grand-signe").classList.toggle("cache", type !== "decouvrir");
  $("lecteur").classList.toggle("cache", type !== "ecouter");
  $("choix").classList.toggle("cache", type !== "ecouter");
  $("composer").classList.toggle("cache", type !== "ecrire" && type !== "taper");
  $("touches-ecrire").classList.toggle("cache", type !== "ecrire");
  $("touches-taper").classList.toggle("cache", type !== "taper");
  $("espace").classList.toggle("cache", mot.length === 1);
  $("mot-suivant").classList.toggle("cache", !mot.includes(" "));

  $("valider").textContent = type === "decouvrir" ? "J'ai compris →" : "⭐ Vérifier !";
  $("valider").disabled = type === "ecouter";
  $("precedent-exo").classList.remove("cache");
  $("precedent-exo").disabled = numero === 0;

  $("grand-signe").textContent = "";
  if (type === "decouvrir") {
    [...mot].forEach((lettre) => {
      const b = creerBouton($("grand-signe"), lettre, () => jouerMorse(MORSE[lettre]));
      const code = document.createElement("small");
      code.textContent = joli(MORSE[lettre]);
      b.appendChild(code);
    });
  }
  afficherSaisie();
  if (type === "ecouter") {
    afficherChoix();
    if (audio) jouerMorse(versMorse(mot));
  }
}

function afficherChoix() {
  const { mot } = etapes[numero];
  const { chapitre, rang } = enCours;
  let autres;

  const estUnChapitreDeMots = Array.isArray(CHAPITRES[chapitre].lecons[0]);

  if (estUnChapitreDeMots) {
    autres = CHAPITRES[chapitre].lecons.flat();
  } else if (mot.length === 1) {
    // les lettres déjà vues dans ce chapitre
    autres = [...CHAPITRES[chapitre].lecons.slice(0, rang + 1).join("")];
  } else if (/^\d+$/.test(mot)) autres = ["1402", "3107", "0803"];
  else if (mot === "SOS") autres = ["SOIR", "OSE", "SUD"];
  else if (mot === "AMI") autres = ["ANE", "MAT", "EMMA"];
  else autres = [...CHAPITRES[chapitre].defi, "AMOUR", "REVE"];

  const propositions = melanger([mot, ...melanger(autres.filter((a) => a !== mot)).slice(0, 3)]);

  $("choix").textContent = "";
  $("choix").classList.toggle("long", propositions.some((p) => p.length > 10));
  propositions.forEach((p) => {
    const bouton = creerBouton($("choix"), p, () => {
      if (repondu) return;
      choisi = p;
      [...$("choix").children].forEach((b) => b.classList.toggle("actif", b === bouton));
      $("valider").disabled = false;
    });
  });
}

function afficherSaisie() {
  $("saisie").textContent = joli(saisie);
  $("traduction").textContent = versTexte(saisie);
}

// Un petit cœur en pixel art, aux couleurs du thème
const COEUR = [".oo.oo.", "orrorro", "orrrrro", ".orrro.", "..oro..", "...o..."];

function dessinerCoeur(plein) {
  let carres = "";
  COEUR.forEach((ligne, y) => [...ligne].forEach((p, x) => {
    if (p === ".") return;
    const couleur = p === "o" ? "#3A2335" : plein ? "#E8508C" : "#FFFFFF";
    carres += `<rect x="${x}" y="${y}" width="1.05" height="1.05" style="fill:${couleur}"/>`;
  }));
  return `<svg viewBox="0 0 7 6" shape-rendering="crispEdges">${carres}</svg>`;
}

function afficherVies() {
  $("vies").innerHTML = Array.from({ length: VIES_MAX }, (_, i) => dessinerCoeur(i < vies)).join("");
}

// Recommence la leçon (ou le défi) depuis le début
function recommencer() {
  commencer(enCours.chapitre, enCours.rang);
}

// Le gros bouton du bas : vérifier, puis continuer
function valider() {
  clearTimeout(pause);
  if (perdu) return recommencer();
  if (!etapes[numero]) return quitter();     // écran de fin
  const { type, mot } = etapes[numero];

  if (repondu || type === "decouvrir") return continuer();
  if (type !== "ecouter" && saisie === "") return;   // rien tapé : pas de vie perdue

  const juste = type === "ecouter" ? choisi === mot : saisie.trim() === versMorse(mot);
  if (!juste) return rater();

  repondu = true;
  sonJuste();
  $("reponse").textContent = `Bravo ! ${mot} = ${joli(versMorse(mot))}`;
  $("valider").textContent = "Continuer →";
}

function rater() {
  const { type, mot } = etapes[numero];
  vies--;
  afficherVies();
  sonFaux();
  $("jeu").classList.add("secoue");
  setTimeout(() => $("jeu").classList.remove("secoue"), 400);

  saisie = "";
  afficherSaisie();

  if (vies === 0) {
    perdu = true;
    repondu = true;
    $("reponse").textContent = "Plus de vies ! On reprend depuis le début 💪";
    $("valider").textContent = "↻ Recommencer";
    $("valider").disabled = false;
    return;
  }
  $("reponse").textContent = type === "ecouter"
    ? "Presque ! Réécoute bien."
    : `Presque ! Indice : ${joli(versMorse(mot))}`;
}

function continuer() {
  numero++;
  if (numero < etapes.length) return afficherEtape();
  terminer();
}

function terminer() {
  const { chapitre, rang } = enCours;
  const id = `${chapitre}-${rang}`;
  if (rang === null) {
    if (!sauvegarde.defisReussis.includes(chapitre)) sauvegarde.defisReussis.push(chapitre);
  } else if (!sauvegarde.lecons.includes(id)) sauvegarde.lecons.push(id);

  sauvegarde.etoiles++;
  sauvegarder();
  afficherParcours();
  afficherProfil();
  sonVictoire();
  feter();

  // Quels cadeaux viennent d'être débloqués ?
  const cadeaux = Object.values(RECOMPENSES).flat()
    .filter((r) => r.prix === sauvegarde.etoiles).map((r) => r.nom);

  $("consigne").textContent = "🎉 Terminé !";
  $("message").textContent = cadeaux.length
    ? `+1 ⭐ Nouveau cadeau : ${cadeaux.join(", ")} ! Va voir dans ton profil.`
    : "+1 ⭐ Bravo, tu progresses !";
  $("remplissage").style.width = "100%";
  $("reponse").textContent = "";
  ["grand-signe", "lecteur", "choix", "composer", "precedent-exo"].forEach((i) => $(i).classList.add("cache"));
  $("valider").textContent = "Retour au parcours";
}


function quitter() {
  clearTimeout(pause);
  ouvrirPage("parcours");
}

// =====================================================
// 7. COMPOSER EN MORSE (exercices Écrire et Taper)
// =====================================================

// Ajoute un signe dans le bac à sable
function ajouterBac(signe) {
  $("code").value += signe;
  $("texte").value = versTexte($("code").value);
}

function ajouter(signe) {
  if (document.body.dataset.page === "bac") return ajouterBac(signe);
  if (repondu) return;
  if (signe === " " && (saisie === "" || saisie.endsWith(" "))) return;
  saisie += signe;
  afficherSaisie();
}

let debutAppui = null;   // heure à laquelle on a commencé à appuyer
let noteTenue = null;
let pause = null;        // minuteur qui sépare les lettres

function appuyer() {
  if (debutAppui !== null || (repondu && document.body.dataset.page === "jeu")) return;
  preparerAudio();
  clearTimeout(pause);
  debutAppui = Date.now();
  noteTenue = creerBip(audio.currentTime);
}

function relacher() {
  if (debutAppui === null) return;
  const duree = Date.now() - debutAppui;
  debutAppui = null;
  noteTenue.stop();
  ajouter(duree < 220 ? "." : "-");            // court ou long ?
  pause = setTimeout(() => ajouter(" "), 900); // silence = lettre finie
}

// =====================================================
// 8. LES AUTRES PAGES
// =====================================================

// Dans un chapitre, une leçon se débloque quand la précédente est finie
function afficherParcours() {
  $("chapitres").textContent = "";

  CHAPITRES.forEach((c, chapitre) => {
    const bloc = document.createElement("div");
    bloc.className = "chapitre";
    bloc.innerHTML = `<h3>${c.nom}</h3><div class="chemin"></div>`;
    $("chapitres").appendChild(bloc);
    const chemin = bloc.querySelector(".chemin");
    const finie = (rang) => sauvegarde.lecons.includes(`${chapitre}-${rang}`);

    c.lecons.forEach((lettres, rang) => {
      const ouverte = rang === 0 || finie(rang - 1);
      const icone = finie(rang) ? "✔" : ouverte ? "★" : "🔒";
      const b = creerBouton(chemin, icone, () => commencer(chapitre, rang));
      b.className = finie(rang) ? "noeud fait" : "noeud";
      const etiquette = Array.isArray(lettres) ? `Niv. ${rang + 1}` : lettres.split("").join(" ");
      b.innerHTML += `<small>${etiquette}</small>`;
      b.disabled = !ouverte;
    });

    const pret = finie(c.lecons.length - 1);
    const b = creerBouton(chemin, sauvegarde.defisReussis.includes(chapitre) ? "🏆" : "🎁", () => commencer(chapitre, null));
    b.className = "noeud";
    b.innerHTML += "<small>Défi</small>";
    b.disabled = !pret;
  });
}

function ouvrirPage(nom) {
  clearTimeout(pause);
  document.body.dataset.page = nom;
  document.querySelectorAll("[data-aller]").forEach((b) =>
    b.classList.toggle("actif", b.dataset.aller === nom));
}

function afficherMemo() {
  [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].forEach((l) => {
    creerBouton($("tableau"), `${l} ${joli(MORSE[l])}`, () => jouerMorse(MORSE[l]));
  });
}

// Les accessoires : des rectangles [x, y, largeur, hauteur, couleur]
const ACCESSOIRES = {
  "Aucun": [],
  "Nœud": [[9,1,2,2,"#E8508C"], [12,1,2,2,"#E8508C"], [11,1.5,1,1,"#3A2335"]],
  "Casque": [[2,0,10,1,"#8C6FD1"], [1,1,1,4,"#8C6FD1"], [12,1,1,4,"#8C6FD1"], [0,4,2,4,"#8C6FD1"], [12,4,2,4,"#8C6FD1"]],
  "Lunettes": [[2,5,3,.5,"#3A2335"], [2,7.5,3,.5,"#3A2335"], [2,5,.5,3,"#3A2335"], [4.5,5,.5,3,"#3A2335"],
               [9,5,3,.5,"#3A2335"], [9,7.5,3,.5,"#3A2335"], [9,5,.5,3,"#3A2335"], [11.5,5,.5,3,"#3A2335"], [5,6,4,.5,"#3A2335"]],
  "Couronne": [[4,0,6,2,"#FFD24D"], [4,-1.5,1,2,"#FFD24D"], [6.5,-2,1,2,"#FFD24D"], [9,-1.5,1,2,"#FFD24D"]]
};

const carre = (x, y, l, h, couleur) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${couleur}"/>`;

// Transforme la grille de caractères en image
function dessinerMascotte(nom, accessoire) {
  const { pelage, lignes } = DESSINS[nom];
  const couleurs = { o: "#3A2335", c: pelage, r: "#F9B8D4", y: "#3A2335", n: "#3A2335", W: "#FFFFFF" };
  if (nom === "🐼") couleurs.y = "#FFFFFF";

  let dessin = "";
  lignes.forEach((ligne, y) => [...ligne].forEach((p, x) => {
    if (couleurs[p]) dessin += carre(x, y, 1.05, 1.05, couleurs[p]);
  }));
  ACCESSOIRES[accessoire].forEach((a) => (dessin += carre(...a)));
  return `<svg viewBox="0 -2 14 14" shape-rendering="crispEdges" role="img" aria-label="Mascotte">${dessin}</svg>`;
}

function afficherMemoOuNon() {
  document.body.classList.toggle("sans-memo", sauvegarde.memoCache);
  $("voir-memo").textContent = sauvegarde.memoCache ? "📖 Voir le mémo" : "📖 Cacher le mémo";
}

function afficherProfil() {
  document.querySelectorAll(".mascotte").forEach((m) =>
    (m.innerHTML = dessinerMascotte(sauvegarde.avatar, sauvegarde.accessoire)));
  $("compteur").textContent = `⭐ ${sauvegarde.etoiles}`;
  $("nom-app").textContent = `${sauvegarde.sticker} Morse.exe`;
  $("resume").textContent = `${sauvegarde.lecons.length} leçon(s) et ${sauvegarde.defisReussis.length} défi(s) terminés`;

  const prochain = Object.values(RECOMPENSES).flat()
    .map((r) => r.prix).filter((p) => p > sauvegarde.etoiles).sort((a, b) => a - b)[0];
  $("coeurs").textContent = prochain
    ? `⭐ ${sauvegarde.etoiles} — prochain cadeau à ${prochain}`
    : `⭐ ${sauvegarde.etoiles} — tout est débloqué !`;

  const rayons = { avatars: "avatar", accessoires: "accessoire", themes: "theme", stickers: "sticker", sons: "son" };
  for (const [rayon, choix] of Object.entries(rayons)) {
    $(rayon).textContent = "";
    RECOMPENSES[rayon].forEach((r) => {
      const debloque = sauvegarde.etoiles >= r.prix;
      const bouton = creerBouton($(rayon), debloque ? r.nom : `🔒 ${r.prix} ⭐`, () => {
        sauvegarde[choix] = r.nom;
        sauvegarder();
        afficherProfil();
      });
      if (rayon === "avatars" && debloque) bouton.innerHTML = dessinerMascotte(r.nom, "Aucun");
      bouton.disabled = !debloque;
      if (sauvegarde[choix] === r.nom) bouton.classList.add("actif");
    });
  }

  // Le thème change les couleurs, le sticker décore le fond d'écran
  const theme = RECOMPENSES.themes.find((t) => t.nom === sauvegarde.theme);
  ["--rose", "--lavande", "--bleu"].forEach((v, i) =>
    document.documentElement.style.setProperty(v, theme.couleurs[i]));
  const dessin = `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><text x='20' y='40' font-size='22'>${sauvegarde.sticker}</text></svg>`;
  document.body.style.setProperty("--sticker", `url("data:image/svg+xml,${encodeURIComponent(dessin)}")`);
}

// =====================================================
// 9. BRANCHER LES BOUTONS
// =====================================================

document.querySelectorAll("[data-aller]").forEach((b) =>
  b.addEventListener("click", () => ouvrirPage(b.dataset.aller)));

$("quitter").addEventListener("click", quitter);
$("valider").addEventListener("click", valider);
$("jouer").addEventListener("click", () => jouerMorse(versMorse(etapes[numero].mot)));
$("point").addEventListener("click", () => { jouerMorse("."); ajouter("."); });
$("trait").addEventListener("click", () => { jouerMorse("-"); ajouter("-"); });
$("espace").addEventListener("click", () => ajouter(" "));
$("effacer").addEventListener("click", () => {
  clearTimeout(pause);
  saisie = saisie.trimEnd().slice(0, -1);
  afficherSaisie();
});
// Le télégraphe : souris, doigt ou barre d'espace
$("telegraphe").addEventListener("pointerdown", appuyer);
window.addEventListener("pointerup", relacher);
window.addEventListener("pointercancel", relacher);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && ((document.body.dataset.page === "jeu" && etapes[numero]?.type === "taper") ||
      (document.body.dataset.page === "bac" && e.target.tagName !== "TEXTAREA"))) {
    e.preventDefault();
    if (!e.repeat) appuyer();
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space" && debutAppui !== null) {
    e.preventDefault();
    relacher();
  }
});

// Le traducteur fonctionne dans les deux sens
$("texte").addEventListener("input", () => { $("code").value = versMorse($("texte").value); });
$("code").addEventListener("input", () => { $("texte").value = versTexte($("code").value); });
$("lire").addEventListener("click", () => jouerMorse($("code").value));

$("recommencer").addEventListener("click", recommencer);
$("voir-memo").addEventListener("click", () => {
  sauvegarde.memoCache = !sauvegarde.memoCache;
  sauvegarder();
  if (sauvegarde.memoCache && document.body.dataset.page === "memo") ouvrirPage("parcours");
  afficherMemoOuNon();
});

// ---------- Les boutons du bac à sable ----------
$("bac-point").addEventListener("click", () => { jouerMorse("."); ajouterBac("."); });
$("bac-trait").addEventListener("click", () => { jouerMorse("-"); ajouterBac("-"); });
$("bac-telegraphe").addEventListener("pointerdown", appuyer);
$("bac-lettre").addEventListener("click", () => ajouter(" "));
$("bac-mot").addEventListener("click", () => ajouterBac(" / "));
$("bac-effacer").addEventListener("click", () => {
  clearTimeout(pause);
  $("code").value = $("code").value.trimEnd().slice(0, -1);
  $("texte").value = versTexte($("code").value);
});
$("bac-vider").addEventListener("click", () => {
  clearTimeout(pause);
  $("code").value = $("texte").value = "";
});

let mystere = null;   // le signe à deviner
$("mystere").addEventListener("click", () => {
  if (!mystere) mystere = auHasard(Object.keys(MORSE));
  $("solution").textContent = "";
  jouerMorse(MORSE[mystere]);
});
$("reveler").addEventListener("click", () => {
  if (!mystere) return;
  $("solution").textContent = `${mystere} = ${joli(MORSE[mystere])}`;
  mystere = null;
});

$("mot-suivant").addEventListener("click", () => {
  if (repondu || saisie.trim() === "" || saisie.trimEnd().endsWith("/")) return;
  clearTimeout(pause);
  saisie = saisie.trimEnd() + " / ";
  afficherSaisie();
});

// Efface la progression de CET appareil seulement
$("reinitialiser").addEventListener("click", () => {
  if (!confirm("Effacer toute ta progression sur cet appareil ?")) return;
  localStorage.removeItem("morse");
  localStorage.removeItem("synchro");   // sinon la synchro ramènerait tout
  location.reload();
});

// Demande au navigateur de garder la sauvegarde le plus longtemps possible
navigator.storage?.persist?.();

// Le clavier : Supprimer efface un signe, Entrée vérifie
window.addEventListener("keydown", (e) => {
  const page = document.body.dataset.page;
  if (e.target.tagName === "TEXTAREA") return;   // on écrit du texte : ne rien changer

  if (e.key === "Backspace" || e.key === "Delete") {
    if (page === "bac") { e.preventDefault(); $("bac-effacer").click(); }
    if (page === "jeu" && !repondu && ["ecrire", "taper"].includes(etapes[numero]?.type)) {
      e.preventDefault();
      $("effacer").click();
    }
  }

  if (e.key === "Enter" && page === "jeu") {
    // Sur ces boutons, Entrée garde son rôle habituel
    if (e.target.closest("#quitter, #recommencer, #precedent-exo, .onglets, .titre")) return;
    if (e.target.closest("#choix") && e.target.textContent !== choisi) return;
    e.preventDefault();
    if (!e.repeat && !$("valider").disabled) valider();
  }
});

// Revenir à l'exercice d'avant
function precedentExercice() {
  if (perdu || numero === 0 || numero >= etapes.length) return;
  numero--;
  afficherEtape();
}
$("precedent-exo").addEventListener("click", precedentExercice);
window.addEventListener("keydown", (e) => {
  if (document.body.dataset.page !== "jeu" || e.target.closest("textarea, select")) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); precedentExercice(); }
  if (e.key === "ArrowRight") { e.preventDefault(); if (!$("valider").disabled) valider(); }
});

// DÉMARRAGE
afficherMemo();
afficherParcours();
afficherProfil();
afficherMemoOuNon();
ouvrirPage("parcours");
