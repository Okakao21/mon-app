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

// Les chapitres. "lettres" = ce qu'on apprend, "defi" = le mini-défi final
const CHAPITRES = [
  { nom: "1. Premiers signaux", lettres: "ETIMAN", defi: ["AMI"], modeDefi: "ecrire" },
  { nom: "2. Signaux simples", lettres: "SORKDUWG", defi: ["SOS"], modeDefi: "ecouter" },
  { nom: "3. L'alphabet complet", lettres: "BCFHJLPQVXYZ", defi: ["BISOU", "CALIN", "FLEUR", "JOIE", "DOUX"], modeDefi: "ecouter" },
  { nom: "4. Les chiffres", lettres: "0123456789", defi: ["2512"], modeDefi: "ecouter" },
  { nom: "5. Bac à sable", lettres: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", defi: [] }
];

// Les récompenses : "prix" = nombre de cœurs nécessaires
const RECOMPENSES = {
  avatars: [ { nom: "🐰", prix: 0 }, { nom: "🐱", prix: 1 }, { nom: "🐻", prix: 3 } ],
  stickers: [ { nom: "✨", prix: 0 }, { nom: "🍓", prix: 4 }, { nom: "🍄", prix: 6 } ],
  sons: [
    { nom: "Doux", prix: 0, onde: "sine", hauteur: 600 },
    { nom: "Game Boy", prix: 2, onde: "square", hauteur: 700 },
    { nom: "Carillon", prix: 5, onde: "sine", hauteur: 1050 },
    { nom: "Piano électrique", prix: 8, onde: "triangle", hauteur: 520 }
  ]
};

// =====================================================
// 2. LA SAUVEGARDE (dans le navigateur)
// =====================================================

const sauvegarde = JSON.parse(localStorage.getItem("morse")) || {
  coeurs: 0, avatar: "🐰", sticker: "✨", son: "Doux", defisReussis: []
};

function sauvegarder() {
  localStorage.setItem("morse", JSON.stringify(sauvegarde));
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

// =====================================================
// 5. LE JEU
// =====================================================

let chapitre = 0;        // numéro du chapitre (0 = le premier)
let mode = "ecouter";
let mot = "";            // ce qu'il faut deviner ou écrire
let saisie = "";         // ce que tu as tapé
let reussites = 0;       // bonnes réponses dans la leçon en cours
let defi = null;         // liste des mots restants pendant un défi
let repondu = false;

function nouvelleQuestion() {
  const lettres = [...CHAPITRES[chapitre].lettres];

  if (defi) mot = defi[0];
  else {
    const ancien = mot;
    do { mot = auHasard(lettres); } while (mot === ancien);
  }

  repondu = false;
  saisie = "";
  $("reponse").textContent = "";
  afficherQuestion();
}

function afficherQuestion() {
  const debut = defi ? "🏆 Défi : " : "";
  $("message").textContent = debut + (mode === "ecouter"
    ? "Écoute mon message secret. Qu'est-ce que j'ai dit ?"
    : `Envoie-moi en morse : « ${mot} »`);

  // On montre ou on cache ce qui sert au mode choisi
  $("zone-ecouter").classList.toggle("cache", mode !== "ecouter");
  $("zone-composer").classList.toggle("cache", mode === "ecouter");
  $("touches-ecrire").classList.toggle("cache", mode !== "ecrire");
  $("touches-taper").classList.toggle("cache", mode !== "taper");
  $("espace").classList.toggle("cache", mode === "ecouter");
  $("jouer").parentElement.classList.toggle("cache", mode !== "ecouter");

  afficherSignaux();
  afficherSaisie();
  if (mode === "ecouter") afficherChoix();
}

function afficherSignaux() {
  const visible = mode === "ecouter" && $("voir").checked;
  $("signaux").textContent = visible ? joli(versMorse(mot)) : "";
}

// Propose la bonne réponse et jusqu'à trois autres
function afficherChoix() {
  let autres;
  if (mot.length === 1) autres = [...CHAPITRES[chapitre].lettres];
  else if (/^\d+$/.test(mot)) autres = ["1402", "3107", "0803"];
  else if (mot === "SOS") autres = ["SOIR", "OSE", "SUD"];
  else autres = CHAPITRES[chapitre].defi.concat("AMOUR", "REVE");

  autres = autres.filter((a) => a !== mot).sort(() => Math.random() - 0.5);
  const propositions = [mot, ...autres.slice(0, 3)].sort(() => Math.random() - 0.5);

  $("choix").textContent = "";
  propositions.forEach((p) => creerBouton($("choix"), p, () => corriger(p === mot)));
}

function afficherSaisie() {
  $("saisie").textContent = joli(saisie);
  $("traduction").textContent = versTexte(saisie);
}

function corriger(juste) {
  if (repondu) return;

  if (!juste) {   // aucune pénalité : on peut recommencer
    $("reponse").textContent = "Presque ! Essaie encore, rien n'est perdu 💗";
    return;
  }

  repondu = true;
  $("reponse").textContent = `Bravo ! ${mot} = ${joli(versMorse(mot))}`;

  if (defi) {
    defi.shift();                       // ce mot est fait
    if (defi.length === 0) {
      defi = null;
      if (!sauvegarde.defisReussis.includes(chapitre)) sauvegarde.defisReussis.push(chapitre);
      gagnerCoeur("Défi réussi ! +1 cœur 💗");
    }
  } else {
    reussites++;
    if (reussites === 5) {              // 5 bonnes réponses = 1 leçon
      reussites = 0;
      gagnerCoeur("Leçon terminée ! +1 cœur 💗");
    }
  }
  afficherProgression();
}

function gagnerCoeur(message) {
  sauvegarde.coeurs++;
  sauvegarder();
  $("reponse").textContent = message;
  afficherParcours();
  afficherProfil();
}

// =====================================================
// 6. COMPOSER EN MORSE (modes Écrire et Taper)
// =====================================================

function ajouter(signe) {
  if (repondu) return;
  if (signe === " " && (saisie === "" || saisie.endsWith(" "))) return;
  saisie += signe;
  afficherSaisie();
}

let debutAppui = null;   // heure à laquelle on a commencé à appuyer
let noteTenue = null;
let pause = null;        // minuteur qui sépare les lettres

function appuyer() {
  if (debutAppui !== null) return;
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
// 7. L'AFFICHAGE DES AUTRES PAGES
// =====================================================

function afficherParcours() {
  $("chapitres").textContent = "";

  CHAPITRES.forEach((c, numero) => {
    const coche = sauvegarde.defisReussis.includes(numero) ? " ✅" : "";
    const apercu = numero === 4 ? "Traducteur libre" : [...c.lettres].join(" ");
    const bouton = creerBouton($("chapitres"), `${c.nom}${coche}\n${apercu}`, () => choisirChapitre(numero));
    bouton.style.whiteSpace = "pre-line";
    if (numero === chapitre) bouton.classList.add("actif");
  });

  if (CHAPITRES[chapitre].defi.length > 0) {
    creerBouton($("chapitres"), "🏆 Lancer le mini-défi", lancerDefi).classList.add("principal");
  }
}

function choisirChapitre(numero) {
  chapitre = numero;
  reussites = 0;
  defi = null;
  $("bac").classList.toggle("cache", numero !== 4);
  afficherParcours();
  afficherProgression();
  nouvelleQuestion();
  ouvrirPage("jeu");
}

function lancerDefi() {
  defi = [...CHAPITRES[chapitre].defi];
  // Le code secret du chapitre 4 change à chaque fois
  if (chapitre === 3) defi = [String(Math.floor(Math.random() * 9000) + 1000)];
  choisirMode(CHAPITRES[chapitre].modeDefi);
  ouvrirPage("jeu");
}

function choisirMode(nouveau) {
  mode = nouveau;
  clearTimeout(pause);
  document.querySelectorAll("[data-mode]").forEach((b) =>
    b.classList.toggle("actif", b.dataset.mode === mode));
  nouvelleQuestion();
}

// Sert surtout sur téléphone, où l'on voit une page à la fois
function ouvrirPage(nom) {
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("visible", p.id === nom));
  document.querySelectorAll("[data-page]").forEach((b) =>
    b.classList.toggle("actif", b.dataset.page === nom));
}

function afficherProgression() {
  $("progression").textContent = defi
    ? `Mini-défi : encore ${defi.length} mot(s)`
    : `Leçon en cours : ${"💗".repeat(reussites)}${"🤍".repeat(5 - reussites)}`;
}

function afficherMemo() {
  for (const [lettre, code] of [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].map((l) => [l, MORSE[l]])) {
    creerBouton($("tableau"), `${lettre} ${joli(code)}`, () => jouerMorse(code));
  }
}

function afficherProfil() {
  $("coeurs").textContent = sauvegarde.coeurs ? "💗".repeat(sauvegarde.coeurs) : "Pas encore, à toi de jouer !";
  $("mascotte").textContent = sauvegarde.avatar;
  $("progression").style.backgroundColor = "var(--bleu)";
  document.querySelector(".titre span").textContent = `${sauvegarde.sticker} Morse.exe`;

  const rayons = { avatars: "avatar", stickers: "sticker", sons: "son" };
  for (const [rayon, choix] of Object.entries(rayons)) {
    $(rayon).textContent = "";
    RECOMPENSES[rayon].forEach((r) => {
      const debloque = sauvegarde.coeurs >= r.prix;
      const bouton = creerBouton($(rayon), debloque ? r.nom : `🔒 ${r.prix} 💗`, () => {
        sauvegarde[choix] = r.nom;
        sauvegarder();
        afficherProfil();
      });
      bouton.disabled = !debloque;
      if (sauvegarde[choix] === r.nom) bouton.classList.add("actif");
    });
  }

  // Le sticker choisi décore le fond d'écran
  const dessin = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><text x='20' y='40' font-size='22'>${sauvegarde.sticker}</text></svg>`;
  // (le damier reste par-dessus : voir style.css)
  document.body.style.setProperty("--sticker", `url("data:image/svg+xml,${encodeURIComponent(dessin)}")`);
}

// =====================================================
// 8. BRANCHER LES BOUTONS
// =====================================================

document.querySelectorAll("[data-page]").forEach((b) =>
  b.addEventListener("click", () => ouvrirPage(b.dataset.page)));
document.querySelectorAll("[data-mode]").forEach((b) =>
  b.addEventListener("click", () => choisirMode(b.dataset.mode)));

$("jouer").addEventListener("click", () => jouerMorse(versMorse(mot)));
$("voir").addEventListener("change", afficherSignaux);
$("point").addEventListener("click", () => { jouerMorse("."); ajouter("."); });
$("trait").addEventListener("click", () => { jouerMorse("-"); ajouter("-"); });
$("espace").addEventListener("click", () => ajouter(" "));
$("effacer").addEventListener("click", () => {
  clearTimeout(pause);
  saisie = saisie.trimEnd().slice(0, -1);
  afficherSaisie();
});
$("verifier").addEventListener("click", () => {
  clearTimeout(pause);
  corriger(saisie.trim() === versMorse(mot));
});
$("suivant").addEventListener("click", () => {
  nouvelleQuestion();
  afficherProgression();
});

// Le télégraphe : souris, doigt ou barre d'espace
$("telegraphe").addEventListener("pointerdown", appuyer);
window.addEventListener("pointerup", relacher);
window.addEventListener("pointercancel", relacher);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && mode === "taper" && e.target.tagName !== "TEXTAREA") {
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

// =====================================================
// 9. DÉMARRAGE
// =====================================================

afficherMemo();
afficherProfil();
choisirChapitre(0);
