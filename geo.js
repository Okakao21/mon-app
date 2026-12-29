// =====================================================
// 1. LA SAUVEGARDE ET LES PETITS OUTILS
// =====================================================
const sauvegarde = {
  etoiles: 0, lecons: [], defis: [], connus: [],
  ...JSON.parse(localStorage.getItem("geo"))
};
const sauvegarder = () => localStorage.setItem("geo", JSON.stringify(sauvegarde));

const $ = (id) => document.getElementById(id);
const melanger = (liste) => [...liste].sort(() => Math.random() - 0.5);

// On retrouve un pays à partir de son code ("FR", "JP"...)
const INFOS = {};
for (const [continent, liste] of Object.entries(PAYS)) {
  liste.forEach(([code, nom, capitale]) => (INFOS[code] = { code, nom, capitale, continent }));
}

function creerBouton(parent, texte, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.addEventListener("click", action);
  parent.appendChild(b);
  return b;
}

// Un son : une liste de notes jouées à la suite
let audio = null;
function melodie(notes, onde) {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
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

// =====================================================
// 2. LA CARTE (on peut la déplacer et zoomer)
// =====================================================
function creerCarte(zone, auToucher) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  let vue = [...CARTE.vues.Monde];
  const formes = {};

  const ajouter = (balise, attributs, parent = svg) => {
    const e = document.createElementNS(NS, balise);
    for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };

  CARTE.autres.forEach((d) => ajouter("path", { d, class: "autre" }));
  const points = [];
  for (const [code, p] of Object.entries(CARTE.pays)) {
    const groupe = ajouter("g", { class: "pays", "data-code": code });
    if (p.d) ajouter("path", { d: p.d, style: "fill:inherit;stroke:inherit;vector-effect:non-scaling-stroke" }, groupe);
    formes[code] = groupe;
  }
  // les tout petits pays reçoivent un rond, dessiné par-dessus
  for (const [code, p] of Object.entries(CARTE.pays)) {
    if (!p.petit) continue;
    const groupe = ajouter("g", { class: "pays", "data-code": code });
    points.push(ajouter("circle", { cx: p.x, cy: p.y, style: "fill:inherit;stroke:inherit;vector-effect:non-scaling-stroke" }, groupe));
    formes[code] = [formes[code], groupe];
  }

  function appliquer() {
    svg.setAttribute("viewBox", vue.join(" "));
    const rayon = Math.max(vue[2] / 220, 0.8);
    points.forEach((c) => c.setAttribute("r", rayon));
  }

  function zoomer(facteur) {
    const largeur = Math.min(2000, Math.max(60, vue[2] * facteur));
    const f = largeur / vue[2];
    vue = [vue[0] + (vue[2] * (1 - f)) / 2, vue[1] + (vue[3] * (1 - f)) / 2, vue[2] * f, vue[3] * f];
    appliquer();
  }

  // Glisser avec un doigt, zoomer avec deux, toucher pour choisir
  const doigts = new Map();
  let trajet = 0;
  svg.addEventListener("pointerdown", (e) => {
    if (doigts.size === 0) trajet = 0;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    const avant = doigts.get(e.pointerId);
    if (!avant) return;
    const dx = e.clientX - avant[0], dy = e.clientY - avant[1];
    if (doigts.size === 2) {
      const autre = [...doigts].find(([id]) => id !== e.pointerId)[1];
      const ancien = Math.hypot(avant[0] - autre[0], avant[1] - autre[1]);
      const nouveau = Math.hypot(e.clientX - autre[0], e.clientY - autre[1]);
      if (nouveau > 0) zoomer(ancien / nouveau);
      trajet = 100;
    } else {
      const echelle = Math.max(vue[2] / svg.clientWidth, vue[3] / svg.clientHeight);
      vue[0] -= dx * echelle;
      vue[1] -= dy * echelle;
      trajet += Math.abs(dx) + Math.abs(dy);
      appliquer();
    }
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  svg.addEventListener("pointerup", (e) => {
    doigts.delete(e.pointerId);
    if (trajet > 10) return;                     // c'était un glissement
    const touche = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-code]");
    if (touche) auToucher(touche.dataset.code);
  });
  svg.addEventListener("pointercancel", (e) => doigts.delete(e.pointerId));
  svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomer(e.deltaY > 0 ? 1.15 : 0.87); }, { passive: false });

  zone.appendChild(svg);
  const boutons = document.createElement("div");
  boutons.className = "zoom";
  zone.appendChild(boutons);
  creerBouton(boutons, "+", () => zoomer(0.65)).setAttribute("aria-label", "Zoomer");
  creerBouton(boutons, "−", () => zoomer(1.5)).setAttribute("aria-label", "Dézoomer");
  appliquer();

  return {
    montrer(continent) { vue = [...CARTE.vues[continent]]; appliquer(); },
    centrer(code) {
      const p = CARTE.pays[code];
      const [, , l, h] = CARTE.vues[INFOS[code].continent];
      vue = [p.x - l / 4, p.y - h / 4, l / 2, h / 2];
      appliquer();
    },
    colorier(code, classe) {
      [formes[code]].flat().forEach((f) => f.classList.add(classe));
    },
    effacer() {
      svg.querySelectorAll(".choisi, .juste").forEach((f) => f.classList.remove("choisi", "juste"));
    }
  };
}

// =====================================================
// 3. LES LEÇONS
// =====================================================
const VIES_MAX = 5;
let etapes = [], numero = 0, enCours = null, choisi = null;
let repondu = false, perdu = false, vies = VIES_MAX;

// Chaque continent est découpé en leçons de 4 pays
function lecons(continent) {
  const codes = PAYS[continent].map((p) => p[0]);
  const groupes = [];
  for (let i = 0; i < codes.length; i += 4) groupes.push(codes.slice(i, i + 4));
  if (groupes.at(-1).length < 3) groupes.at(-2).push(...groupes.pop());
  return groupes;
}

// Découvrir, puis drapeaux, puis capitales, puis placer sur la carte
function commencer(continent, rang) {
  enCours = { continent, rang };
  if (rang === null) {       // le défi : 12 pays au hasard, les trois exercices mélangés
    const types = ["drapeau", "capitale", "carte"];
    etapes = melanger(PAYS[continent]).slice(0, 12).map(([code], i) => ({ type: types[i % 3], code }));
  } else {
    const codes = lecons(continent)[rang];
    etapes = codes.map((code) => ({ type: "decouvrir", code }));
    for (const type of ["drapeau", "capitale", "carte"]) {
      melanger(codes).forEach((code) => etapes.push({ type, code }));
    }
  }
  numero = 0;
  vies = VIES_MAX;
  perdu = false;
  afficherVies();
  ouvrirPage("jeu");
  afficherEtape();
}

const CONSIGNES = { decouvrir: "Nouveau pays", drapeau: "🏳️ Le drapeau", capitale: "🏛️ La capitale", carte: "📍 Sur la carte" };

function afficherEtape() {
  const { type, code } = etapes[numero];
  const pays = INFOS[code];
  repondu = false;
  choisi = null;

  $("consigne").textContent = CONSIGNES[type];
  $("message").textContent = {
    decouvrir: `${pays.nom}, capitale : ${pays.capitale}.`,
    drapeau: "À quel pays est ce drapeau ?",
    capitale: `Quelle est la capitale de ce pays : ${pays.nom} ?`,
    carte: `Touche ce pays sur la carte : ${pays.nom}.`
  }[type];
  $("remplissage").style.width = `${(numero / etapes.length) * 100}%`;
  $("reponse").textContent = "";

  const avecCarte = type === "carte" || type === "decouvrir";
  $("carte-jeu").classList.toggle("cache", !avecCarte);
  $("choix").classList.toggle("cache", avecCarte);
  $("drapeau").classList.toggle("cache", type === "capitale" || type === "carte");
  $("drapeau").innerHTML = DRAPEAUX[code];

  $("valider").textContent = type === "decouvrir" ? "J'ai compris →" : "⭐ Vérifier !";
  $("valider").disabled = type !== "decouvrir";

  carteJeu.effacer();
  if (type === "decouvrir") { carteJeu.centrer(code); carteJeu.colorier(code, "juste"); }
  if (type === "carte") carteJeu.montrer(pays.continent);

  $("choix").textContent = "";
  if (!avecCarte) {
    const autres = melanger(PAYS[pays.continent].map((p) => p[0]).filter((c) => c !== code)).slice(0, 3);
    melanger([code, ...autres]).forEach((c) => {
      const b = creerBouton($("choix"), type === "drapeau" ? INFOS[c].nom : INFOS[c].capitale, () => {
        if (repondu) return;
        choisi = c;
        [...$("choix").children].forEach((x) => x.classList.toggle("actif", x === b));
        $("valider").disabled = false;
      });
      b.dataset.reponse = c;
    });
  }
}

// Quand on touche la carte pendant un exercice
function choisirSurCarte(code) {
  if (etapes[numero]?.type !== "carte" || repondu) return;
  choisi = code;
  carteJeu.effacer();
  carteJeu.colorier(code, "choisi");
  $("valider").disabled = false;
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
  if (perdu) return commencer(enCours.continent, enCours.rang);
  if (!etapes[numero]) return ouvrirPage("parcours");
  const { type, code } = etapes[numero];
  if (repondu || type === "decouvrir") return continuer();
  if (!choisi) return;

  if (choisi !== code) {
    vies--;
    afficherVies();
    melodie([220, 160], "sawtooth");
    $("jeu").classList.add("secoue");
    setTimeout(() => $("jeu").classList.remove("secoue"), 400);
    if (vies === 0) {
      perdu = repondu = true;
      $("reponse").textContent = "Plus de vies ! On reprend depuis le début.";
      $("valider").textContent = "↻ Recommencer";
    } else {
      // on apprend aussi de ses erreurs
      $("reponse").textContent = type === "carte"
        ? `Presque ! Là, c'est : ${INFOS[choisi].nom}.`
        : "Presque ! Essaie encore.";
    }
    return;
  }

  repondu = true;
  melodie([660, 880, 1320], "sine");
  carteJeu.effacer();
  carteJeu.colorier(code, "juste");
  $("reponse").textContent = `Bravo ! ${INFOS[code].nom} — ${INFOS[code].capitale}`;
  $("valider").textContent = "Continuer →";
}

function continuer() {
  numero++;
  if (numero < etapes.length) return afficherEtape();

  const { continent, rang } = enCours;
  if (rang === null) {
    if (!sauvegarde.defis.includes(continent)) sauvegarde.defis.push(continent);
  } else {
    const id = `${continent}-${rang}`;
    if (!sauvegarde.lecons.includes(id)) sauvegarde.lecons.push(id);
  }
  etapes.forEach(({ code }) => { if (!sauvegarde.connus.includes(code)) sauvegarde.connus.push(code); });
  sauvegarde.etoiles++;
  sauvegarder();
  afficherParcours();
  afficherPasseport();
  melodie([523, 659, 784, 1047, 784, 1047], "triangle");

  $("consigne").textContent = "🎉 Terminé !";
  $("message").textContent = "+1 ⭐ De nouveaux tampons dans ton passeport !";
  $("remplissage").style.width = "100%";
  $("reponse").textContent = "";
  ["drapeau", "carte-jeu", "choix"].forEach((i) => $(i).classList.add("cache"));
  $("valider").textContent = "Retour au parcours";
}

// =====================================================
// 4. LES PAGES
// =====================================================
function afficherParcours() {
  $("chapitres").textContent = "";
  Object.keys(PAYS).forEach((continent) => {
    const bloc = document.createElement("div");
    bloc.className = "chapitre";
    bloc.innerHTML = `<h3>${continent} (${PAYS[continent].length} pays)</h3><div class="chemin"></div>`;
    $("chapitres").appendChild(bloc);
    const chemin = bloc.querySelector(".chemin");
    const finie = (rang) => sauvegarde.lecons.includes(`${continent}-${rang}`);
    const total = lecons(continent).length;

    for (let rang = 0; rang < total; rang++) {
      const ouverte = rang === 0 || finie(rang - 1);
      const b = creerBouton(chemin, "", () => commencer(continent, rang));
      b.className = finie(rang) ? "noeud fait" : "noeud";
      b.innerHTML = `${finie(rang) ? "✔" : ouverte ? "★" : "🔒"}<small>Niv. ${rang + 1}</small>`;
      b.disabled = !ouverte;
    }
    const b = creerBouton(chemin, "", () => commencer(continent, null));
    b.className = "noeud";
    b.innerHTML = `${sauvegarde.defis.includes(continent) ? "🏆" : "🎁"}<small>Défi</small>`;
    b.disabled = !finie(total - 1);
  });
}

function afficherPasseport() {
  $("compteur").textContent = `⭐ ${sauvegarde.etoiles}`;
  $("resume").textContent = `${sauvegarde.connus.length} pays visités sur ${Object.keys(INFOS).length}`;
  $("tampons").textContent = "";
  Object.keys(PAYS).forEach((continent) => {
    const connus = PAYS[continent].filter((p) => sauvegarde.connus.includes(p[0]));
    const bloc = document.createElement("div");
    bloc.className = "carte";
    bloc.innerHTML = `<h3>${continent} : ${connus.length} / ${PAYS[continent].length}</h3><div class="tampons">` +
      connus.map(([code, nom]) => `<div class="tampon">${DRAPEAUX[code]}<br>${nom}</div>`).join("") + "</div>";
    $("tampons").appendChild(bloc);
  });
}

function ouvrirPage(nom) {
  document.body.dataset.page = nom;
  document.querySelectorAll("[data-aller]").forEach((b) => b.classList.toggle("actif", b.dataset.aller === nom));
}

// La mascotte exploratrice, en pixel art
function dessinerMascotte() {
  const grille = ["....oooooo....", "..ooccccccoo..", ".occvvccccvco.", ".ocvvvvccvvco.", "occvvvcccccvco",
    "occyccccccycco", "ocrrccooccrrco", "occcccccccvvco", ".ocvccccccvco.", ".ocvvccccccco.", "..ooccccccoo..", "....oooooo...."];
  const couleurs = { o: "#3A2335", y: "#3A2335", c: "#C7E4FF", v: "#B5E8CF", r: "#F9B8D4" };
  let carres = "";
  grille.forEach((ligne, y) => [...ligne].forEach((p, x) => {
    if (couleurs[p]) carres += `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${couleurs[p]}"/>`;
  }));
  return `<svg viewBox="0 0 14 12" shape-rendering="crispEdges">${carres}</svg>`;
}

// =====================================================
// 5. DÉMARRAGE
// =====================================================
const carteJeu = creerCarte($("carte-jeu"), choisirSurCarte);
const carteAtlas = creerCarte($("carte-atlas"), (code) => {
  const p = INFOS[code];
  carteAtlas.effacer();
  carteAtlas.colorier(code, "choisi");
  $("fiche").innerHTML = `${DRAPEAUX[code]}<div><h3>${p.nom}</h3>Capitale : ${p.capitale}<br>${p.continent}</div>`;
});

// Les couleurs choisies dans le profil de Morse.exe
const themes = { Menthe: ["#B5E8CF", "#D5F2C8", "#CDEEF2"], Pêche: ["#FFC9A8", "#FFE3B0", "#FFD9DE"], Océan: ["#A9D4FF", "#BFC8FA", "#CDF0F5"] };
const theme = themes[JSON.parse(localStorage.getItem("morse"))?.theme];
if (theme) ["--rose", "--lavande", "--bleu"].forEach((v, i) => document.documentElement.style.setProperty(v, theme[i]));

document.querySelectorAll(".mascotte").forEach((m) => (m.innerHTML = dessinerMascotte()));
document.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => ouvrirPage(b.dataset.aller)));
$("quitter").addEventListener("click", () => ouvrirPage("parcours"));
$("recommencer").addEventListener("click", () => commencer(enCours.continent, enCours.rang));
$("valider").addEventListener("click", valider);

// La touche Entrée vérifie
window.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || document.body.dataset.page !== "jeu") return;
  if (e.target.closest("#quitter, #recommencer, .onglets, .titre, .zoom")) return;
  if (e.target.closest("#choix") && e.target.dataset.reponse !== choisi) return;
  e.preventDefault();
  if (!e.repeat && !$("valider").disabled) valider();
});

$("reinitialiser").addEventListener("click", () => {
  if (!confirm("Effacer ta progression de géographie sur cet appareil ?")) return;
  localStorage.removeItem("geo");
  location.reload();
});

afficherParcours();
afficherPasseport();
ouvrirPage("parcours");
