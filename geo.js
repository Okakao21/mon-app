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
  let carte = CARTES.classique;       // la représentation affichée
  let zoneVue = "Monde";
  let vue = [...carte.vues.Monde];
  const formes = {};                   // code du pays -> ses morceaux à colorier

  const ajouter = (balise, attributs, parent = svg) => {
    const e = document.createElementNS(NS, balise);
    for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };

  const herite = "fill:inherit;stroke:inherit;vector-effect:non-scaling-stroke";
  const dessins = [], points = [];
  // chaque élément se souvient d'où lire sa forme, pour changer de représentation
  carte.autres.forEach((d, i) => dessins.push([ajouter("path", { d, class: "autre" }), (k) => k.autres[i]]));

  const pieces = [];       // les pays et leurs territoires lointains
  for (const [code, p] of Object.entries(carte.pays)) {
    pieces.push({ code, lire: (k) => k.pays[code], p });
    p.territoires.forEach((t, i) => pieces.push({ code, territoire: t.nom, lire: (k) => k.pays[code].territoires[i], p: t }));
    formes[code] = [];
  }
  const groupe = (code, territoire) => {
    const g = ajouter("g", { class: "pays", "data-code": code });
    if (territoire) g.dataset.territoire = territoire;
    formes[code].push(g);
    return g;
  };
  pieces.forEach(({ code, territoire, lire, p }) => {
    if (p.d) dessins.push([ajouter("path", { d: p.d, style: herite }, groupe(code, territoire)), (k) => lire(k).d]);
  });
  // les tout petits morceaux reçoivent un rond, dessiné par-dessus
  pieces.forEach(({ code, territoire, lire, p }) => {
    if (p.petit) points.push([ajouter("circle", { cx: p.x, cy: p.y, style: herite }, groupe(code, territoire)), lire]);
  });

  function appliquer() {
    svg.setAttribute("viewBox", vue.join(" "));
    const rayon = Math.max(vue[2] / 220, 0.8);
    points.forEach(([c]) => c.setAttribute("r", rayon));
    svg.querySelectorAll(".etiquette").forEach((t) => {
      t.style.fontSize = `${vue[2] / 75}px`;
      t.style.strokeWidth = `${vue[2] / 300}px`;
    });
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
    const touche = document.elementFromPoint(e.clientX, e.clientY)?.closest("g[data-code]");
    if (touche) auToucher(touche.dataset.code, touche.dataset.territoire);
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
    montrer(continent) { zoneVue = continent; vue = [...carte.vues[continent]]; appliquer(); },
    // "classique" ou "egale" (Equal Earth)
    projeter(nom) {
      carte = CARTES[nom];
      dessins.forEach(([e, lire]) => e.setAttribute("d", lire(carte)));
      points.forEach(([e, lire]) => { e.setAttribute("cx", lire(carte).x); e.setAttribute("cy", lire(carte).y); });
      svg.querySelectorAll(".etiquette").forEach((t) => {
        t.setAttribute("x", carte.pays[t.dataset.code].x);
        t.setAttribute("y", carte.pays[t.dataset.code].y);
      });
      this.montrer(zoneVue);
    },
    centrer(code) {
      const p = carte.pays[code];
      zoneVue = INFOS[code].continent;
      const [, , l, h] = carte.vues[zoneVue];
      vue = [p.x - l / 4, p.y - h / 4, l / 2, h / 2];
      appliquer();
    },
    colorier(code, classe) {
      formes[code].forEach((f) => f.classList.add(classe));
    },
    etiqueter(code, texte) {
      const p = carte.pays[code];
      const t = ajouter("text", { x: p.x, y: p.y, class: "etiquette", "data-code": code });
      t.textContent = texte;
      t.style.fontSize = `${vue[2] / 75}px`;
      t.style.strokeWidth = `${vue[2] / 300}px`;
    },
    effacer() {
      svg.querySelectorAll(".choisi, .juste, .rate").forEach((f) => f.classList.remove("choisi", "juste", "rate"));
      svg.querySelectorAll(".etiquette").forEach((t) => t.remove());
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
  $("precedent-exo").classList.remove("cache");
  $("precedent-exo").disabled = numero === 0;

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
  feter();

  $("consigne").textContent = "🎉 Terminé !";
  $("message").textContent = "+1 ⭐ De nouveaux tampons dans ton passeport !";
  $("remplissage").style.width = "100%";
  $("reponse").textContent = "";
  ["drapeau", "carte-jeu", "choix", "precedent-exo"].forEach((i) => $(i).classList.add("cache"));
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
  afficherSouvenirs();
  Object.keys(PAYS).forEach((continent) => {
    const connus = PAYS[continent].filter((p) => sauvegarde.connus.includes(p[0]));
    const bloc = document.createElement("div");
    bloc.className = "carte";
    bloc.innerHTML = `<h3>${continent} : ${connus.length} / ${PAYS[continent].length}</h3><div class="tampons">` +
      connus.map(([code, nom]) => `<div class="tampon">${DRAPEAUX[code]}<br>${nom}</div>`).join("") + "</div>";
    $("tampons").appendChild(bloc);
  });
}

// Un continent complet débloque sa pluie de victoire, pour tous les jeux
function afficherSouvenirs() {
  $("souvenirs").textContent = "";
  ["Étoiles", ...Object.keys(PAYS)].forEach((nom) => {
    const ouvert = nom === "Étoiles" || PAYS[nom].every((p) => sauvegarde.connus.includes(p[0]));
    const emojis = { "Étoiles": "⭐✨", Europe: "🎈🥐", Afrique: "🦒🌴", "Amérique": "🌵🦙", Asie: "🌸🏮", "Océanie": "🐠🐚" }[nom];
    const b = creerBouton($("souvenirs"), ouvert ? `${emojis} ${nom}` : `🔒 ${nom} à compléter`, () => {
      sauvegarde.pluie = nom;
      sauvegarder();
      afficherSouvenirs();
      feter();
    });
    b.disabled = !ouvert;
    if ((sauvegarde.pluie || "Étoiles") === nom) b.classList.add("actif");
  });
}

// Revenir à l'exercice d'avant
function precedentExercice() {
  if (perdu || numero === 0 || numero >= etapes.length) return;
  numero--;
  afficherEtape();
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
// 5. LE DÉFI CONTRE LE MINUTEUR
// =====================================================
const NIVEAUX = {
  facile: { secondes: 25, essais: 3 },   // secondes par pays
  normal: { secondes: 12, essais: 2 },
  expert: { secondes: 6, essais: 1 }
};
// Autres façons d'écrire certains noms
const SURNOMS = {
  US: ["USA", "Etats Unis d'Amérique"], GB: ["UK", "Angleterre"], CD: ["RDC", "République démocratique du Congo"],
  CZ: ["République tchèque"], CF: ["République centrafricaine"], MM: ["Myanmar"], SZ: ["Swaziland"], BA: ["Bosnie"],
  MK: ["Macédoine"], AE: ["Emirats"], BY: ["Bélarus"], TL: ["Timor"], VA: ["Saint Siège"], ST: ["Sao Tomé"],
  KN: ["Saint Kitts et Nevis"], VC: ["Saint Vincent"], PG: ["Papouasie"], TT: ["Trinité"], AG: ["Antigua"]
};
// "Côte d'Ivoire" et "cote divoire" deviennent pareils
const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const nomsAcceptes = (code) => [INFOS[code].nom, ...(SURNOMS[code] || [])].map(simplifier);

let partie = null;      // la partie en cours
let horloge = null;

function reglagesChoisis() {
  const zone = $("zone").value;
  const codes = Object.keys(INFOS).filter((c) => zone === "Monde" || INFOS[c].continent === zone);
  return { zone, codes, genre: $("genre").value, niveau: $("niveau").value };
}

const minutes = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function afficherRegle() {
  const { zone, codes, genre, niveau } = reglagesChoisis();
  const { secondes, essais } = NIVEAUX[niveau];
  const record = sauvegarde.records?.[`${zone}-${genre}-${niveau}`];
  $("regle").textContent = `${codes.length} pays en ${minutes(codes.length * secondes)}.` +
    (genre === "ecrire" ? "" : ` ${essais} essai(s) par pays.`) +
    (record === undefined ? "" : ` Ton record : ${record} / ${codes.length}.`);
}

function lancer() {
  const reglages = reglagesChoisis();
  partie = {
    ...reglages,
    restants: melanger(reglages.codes),
    trouves: [],
    essais: 0,
    fin: Date.now() + reglages.codes.length * NIVEAUX[reglages.niveau].secondes * 1000
  };
  const ecrire = partie.genre === "ecrire";
  $("reglages").classList.add("cache");
  $("bilan").classList.add("cache");
  $("partie").classList.remove("cache");
  $("nom-pays").classList.toggle("cache", !ecrire);
  $("passer").classList.toggle("cache", ecrire);
  $("nom-pays").value = "";
  $("retour").textContent = "";
  carteChrono.effacer();
  carteChrono.montrer(partie.zone);
  demander();
  clearInterval(horloge);
  horloge = setInterval(tic, 250);
  tic();
  if (ecrire) $("nom-pays").focus();
}

function tic() {
  const reste = Math.max(0, Math.ceil((partie.fin - Date.now()) / 1000));
  $("temps").textContent = minutes(reste);
  if (reste === 0) terminerPartie();
}

function demander() {
  $("score").textContent = `${partie.trouves.length} / ${partie.codes.length}`;
  const p = INFOS[partie.restants[0]];
  if (!p) return;
  $("demande").textContent = partie.genre === "ecrire" ? "Liste tous les pays !"
    : partie.genre === "placer" ? `📍 ${p.nom}` : `🏛️ ${p.capitale}`;
}

function reussir(code) {
  partie.trouves.push(code);
  partie.restants = partie.restants.filter((c) => c !== code);
  partie.essais = 0;
  carteChrono.colorier(code, "juste");
  carteChrono.etiqueter(code, partie.genre === "capitales" ? INFOS[code].capitale : INFOS[code].nom);
  melodie([660, 880], "sine");
  demander();
  if (partie.trouves.length === partie.codes.length) terminerPartie();
}

// Mode "écrire" : on valide tout seul, sauf si un autre nom commence pareil (Niger / Nigeria)
function essayerNom(entree) {
  if (!partie) return;
  const texte = simplifier($("nom-pays").value);
  if (!texte) return;
  const code = partie.restants.find((c) => nomsAcceptes(c).includes(texte));
  const ambigu = partie.restants.some((c) => c !== code && nomsAcceptes(c).some((n) => n.startsWith(texte)));

  if (code && (entree || !ambigu)) {
    $("nom-pays").value = "";
    $("retour").textContent = `✔ ${INFOS[code].nom}`;
    reussir(code);
  } else if (entree) {
    const deja = partie.trouves.some((c) => nomsAcceptes(c).includes(texte));
    $("retour").textContent = deja ? "Déjà trouvé !" : "Je ne le trouve pas dans cette zone.";
  }
}

// Modes "placer" : on touche la carte
function toucherChrono(code) {
  if (!partie || partie.genre === "ecrire") return;
  if (!partie.codes.includes(code) || partie.trouves.includes(code)) return;
  const cible = partie.restants[0];
  if (code === cible) {
    $("retour").textContent = "Bravo !";
    return reussir(code);
  }
  partie.essais++;
  melodie([220, 160], "sawtooth");
  $("retour").textContent = `Non, là c'est : ${INFOS[code].nom}.`;
  if (partie.essais >= NIVEAUX[partie.niveau].essais) passer();
}

// Le pays passé revient à la fin de la liste
function passer() {
  partie.restants.push(partie.restants.shift());
  partie.essais = 0;
  demander();
}

function terminerPartie() {
  clearInterval(horloge);
  const { zone, genre, niveau, codes, trouves, restants } = partie;
  partie = null;

  const cle = `${zone}-${genre}-${niveau}`;
  sauvegarde.records = sauvegarde.records || {};
  sauvegarde.records[cle] = Math.max(trouves.length, sauvegarde.records[cle] || 0);
  sauvegarder();

  restants.forEach((c) => carteChrono.colorier(c, "rate"));
  $("nom-pays").classList.add("cache");
  $("passer").classList.add("cache");
  $("abandonner").classList.add("cache");
  $("demande").textContent = `Terminé : ${trouves.length} / ${codes.length}`;
  $("retour").textContent = "Vert : trouvé. Rouge : oublié.";

  const oublies = [...restants].sort((a, b) => INFOS[a].nom.localeCompare(INFOS[b].nom, "fr"));
  $("bilan").classList.remove("cache");
  $("bilan").innerHTML = (oublies.length
    ? `<h3>Les ${oublies.length} pays oubliés</h3><div class="tampons">` +
      oublies.map((c) => `<div class="tampon">${DRAPEAUX[c]}<br><b>${INFOS[c].nom}</b><br>${INFOS[c].capitale}</div>`).join("") + "</div>"
    : "<h3>🏆 Aucun oubli, bravo !</h3>") +
    '<button id="rejouer" class="principal large">↻ Nouvelle partie</button>';
  $("rejouer").addEventListener("click", () => {
    $("partie").classList.add("cache");
    $("bilan").classList.add("cache");
    $("abandonner").classList.remove("cache");
    $("reglages").classList.remove("cache");
    afficherRegle();
  });
}

// =====================================================
// 6. DÉMARRAGE
// =====================================================
const carteJeu = creerCarte($("carte-jeu"), choisirSurCarte);
const carteAtlas = creerCarte($("carte-atlas"), (code, territoire) => {
  const p = INFOS[code];
  carteAtlas.effacer();
  carteAtlas.colorier(code, "choisi");
  $("fiche").innerHTML = `${DRAPEAUX[code]}<div><h3>${p.nom}</h3>Capitale : ${p.capitale}<br>${p.continent}` +
    (territoire ? `<p class="escale">📮 Carte postale : <b>${territoire}</b></p>` : "") + "</div>";
});

const carteChrono = creerCarte($("carte-chrono"), toucherChrono);
["Europe", "Afrique", "Amérique", "Asie", "Océanie", "Monde"].forEach((z) =>
  $("zone").add(new Option(z === "Monde" ? "🌍 Tous les pays" : z, z)));
["zone", "genre", "niveau"].forEach((i) => $(i).addEventListener("change", afficherRegle));
$("lancer").addEventListener("click", lancer);
$("abandonner").addEventListener("click", terminerPartie);
$("passer").addEventListener("click", passer);
$("nom-pays").addEventListener("input", () => essayerNom(false));
$("nom-pays").addEventListener("keydown", (e) => { if (e.key === "Enter") essayerNom(true); });
afficherRegle();

// Le choix de la représentation vaut pour l'atlas et le minuteur
function choisirProjection(nom) {
  sauvegarde.projection = nom;
  sauvegarder();
  carteAtlas.projeter(nom);
  carteChrono.projeter(nom);
  document.querySelectorAll(".projection").forEach((s) => (s.value = nom));
}
document.querySelectorAll(".projection").forEach((s) =>
  s.addEventListener("change", () => choisirProjection(s.value)));
choisirProjection(sauvegarde.projection || "classique");

document.querySelectorAll(".mascotte").forEach((m) => (m.innerHTML = dessinerMascotte()));
document.querySelectorAll("[data-aller]").forEach((b) => b.addEventListener("click", () => ouvrirPage(b.dataset.aller)));
$("quitter").addEventListener("click", () => ouvrirPage("parcours"));
$("recommencer").addEventListener("click", () => commencer(enCours.continent, enCours.rang));
$("valider").addEventListener("click", valider);
$("precedent-exo").addEventListener("click", precedentExercice);
window.addEventListener("keydown", (e) => {
  if (document.body.dataset.page !== "jeu") return;
  if (e.key === "ArrowLeft") { e.preventDefault(); precedentExercice(); }
  if (e.key === "ArrowRight") { e.preventDefault(); if (!$("valider").disabled) valider(); }
});

// La touche Entrée vérifie
window.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || document.body.dataset.page !== "jeu") return;
  if (e.target.closest("#quitter, #recommencer, #precedent-exo, .onglets, .titre, .zoom")) return;
  if (e.target.closest("#choix") && e.target.dataset.reponse !== choisi) return;
  e.preventDefault();
  if (!e.repeat && !$("valider").disabled) valider();
});

$("reinitialiser").addEventListener("click", () => {
  if (!confirm("Effacer ta progression de géographie sur cet appareil ?")) return;
  localStorage.removeItem("geo");
  localStorage.removeItem("synchro");   // sinon la synchro ramènerait tout
  location.reload();
});

afficherParcours();
afficherPasseport();
ouvrirPage("parcours");
