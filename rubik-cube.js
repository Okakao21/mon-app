// =====================================================
// LE MOTEUR DU CUBE (le "cerveau" de Rubik.exe)
// Un cube = 54 autocollants, face par face : U R F D L B
// (haut, droite, devant, bas, gauche, derrière)
// =====================================================
const FACES = "URFDLB";

// La position dans l'espace de chaque autocollant
const PLACES = [];
for (const face of FACES) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const [p, n] = {
        U: [[c - 1, 1, r - 1], [0, 1, 0]],  R: [[1, 1 - r, 1 - c], [1, 0, 0]],
        F: [[c - 1, 1 - r, 1], [0, 0, 1]],  D: [[c - 1, -1, 1 - r], [0, -1, 0]],
        L: [[-1, 1 - r, c - 1], [-1, 0, 0]], B: [[1 - c, 1 - r, -1], [0, 0, -1]]
      }[face];
      PLACES.push({ p, n, face });
    }
  }
}
const cle = (p, n) => `${p}|${n}`;
const INDEX = new Map(PLACES.map((s, i) => [cle(s.p, s.n), i]));

// Un quart de tour : quelle couche bouge, et comment
const TOURS = {
  U: [1, 1, ([x, y, z]) => [-z, y, x]],   D: [1, -1, ([x, y, z]) => [z, y, -x]],
  R: [0, 1, ([x, y, z]) => [x, z, -y]],   L: [0, -1, ([x, y, z]) => [x, -z, y]],
  F: [2, 1, ([x, y, z]) => [y, -x, z]],   B: [2, -1, ([x, y, z]) => [-y, x, z]]
};

// Pour chaque mouvement (R, R', R2...) : où part chaque autocollant
const MOUVEMENTS = {};
for (const [face, [axe, cote, tourner]] of Object.entries(TOURS)) {
  const quart = PLACES.map((s, i) => (s.p[axe] === cote ? INDEX.get(cle(tourner(s.p), tourner(s.n))) : i));
  MOUVEMENTS[face] = quart;
  MOUVEMENTS[face + "2"] = quart.map((d) => quart[d]);
  MOUVEMENTS[face + "'"] = quart.map((d) => quart[quart[d]]);
}

const CUBE_FINI = [...FACES].map((f) => f.repeat(9)).join("");
const lireAlgo = (texte) => texte.split(" ").filter(Boolean);

function tourner(cube, algo) {
  let etat = cube.split("");
  for (const m of lireAlgo(algo)) {
    const suivant = [];
    MOUVEMENTS[m].forEach((dest, i) => (suivant[dest] = etat[i]));
    etat = suivant;
  }
  return etat.join("");
}

// L'algorithme à l'envers (pour préparer les exercices)
const inverser = (algo) => lireAlgo(algo).reverse()
  .map((m) => (m.endsWith("'") ? m[0] : m.endsWith("2") ? m : m + "'")).join(" ");

// Le même algorithme vu depuis la face suivante
const pivoter = (algo, fois) => lireAlgo(algo)
  .map((m) => ("FRBL".includes(m[0]) ? "FRBL"["FRBL".indexOf(m[0]) + fois & 3] + m.slice(1) : m)).join(" ");

// ---------- Les pièces : 12 arêtes et 8 coins ----------
const PIECES = Object.values(PLACES.reduce((g, s, i) => {
  (g[s.p] = g[s.p] || []).push(i);
  return g;
}, {})).filter((p) => p.length > 1);
const aretes = PIECES.filter((p) => p.length === 2);
const coins = PIECES.filter((p) => p.length === 3);
const hauteur = (p) => PLACES[p[0]].p[1];       // -1 bas, 0 milieu, 1 haut

// ---------- Les 7 étapes de la méthode débutant ----------
const auBonEndroit = (cube, ids) => ids.every((i) => cube[i] === CUBE_FINI[i]);
const bas = aretes.filter((p) => hauteur(p) === -1).flat();
const coinsBas = coins.filter((p) => hauteur(p) === -1).flat();
const milieu = aretes.filter((p) => hauteur(p) === 0).flat();
const deuxCouronnes = [...bas, ...coinsBas, ...milieu];
const croixJaune = [1, 3, 5, 7], faceJaune = [0, 1, 2, 3, 5, 6, 7, 8];
const coinsHaut = coins.filter((p) => hauteur(p) === 1).flat();

const BUTS = [
  (c) => auBonEndroit(c, bas),
  (c) => auBonEndroit(c, [...bas, ...coinsBas]),
  (c) => auBonEndroit(c, deuxCouronnes),
  (c) => auBonEndroit(c, [...deuxCouronnes, ...croixJaune]),
  (c) => auBonEndroit(c, [...deuxCouronnes, ...faceJaune]),
  (c) => auBonEndroit(c, [...deuxCouronnes, ...faceJaune, ...coinsHaut]),
  (c) => c === CUBE_FINI
];

// ---------- La recherche ----------
// On essaie 1 bloc, puis 2, puis 3... jusqu'à atteindre le but
function chercher(depart, blocs, avancer, fini, maximum) {
  const chemin = [];
  function essayer(etat, reste, dernier) {
    if (reste === 0) return fini(etat);
    for (const bloc of blocs) {
      if (dernier && bloc.groupe === dernier) continue;
      chemin.push(bloc.algo);
      if (essayer(avancer(etat, bloc), reste - 1, bloc.groupe)) return true;
      chemin.pop();
    }
    return false;
  }
  for (let n = 0; n <= maximum; n++) if (essayer(depart, n, null)) return chemin.join(" ");
  return null;
}

// Un bloc = un algorithme + l'effet total sur les autocollants
function bloc(algo, groupe) {
  const dest = PLACES.map((_, i) => lireAlgo(algo).reduce((pos, m) => MOUVEMENTS[m][pos], i));
  return { algo, groupe, dest };
}
const HAUT = ["U", "U'", "U2"].map((a) => bloc(a, "U"));

// Étapes 1 à 3 : on place les pièces une par une, sans défaire les précédentes
function placer(cube, pieces, blocs, maximum) {
  let solution = [], placees = [];
  for (const piece of pieces) {
    placees = placees.concat(piece);
    // on suit seulement les autocollants qui nous intéressent
    const positions = placees.map((cible) => {
      const maison = PIECES.find((p) => p.includes(cible));
      const ici = PIECES.find((p) => p.length === maison.length &&
        maison.every((m) => p.some((i) => cube[i] === CUBE_FINI[m])));
      return ici.find((i) => cube[i] === CUBE_FINI[cible]);
    });
    const algo = chercher(positions, blocs, (pos, b) => pos.map((i) => b.dest[i]),
      (pos) => pos.every((i, k) => i === placees[k]), maximum);
    if (algo === null) return null;
    cube = tourner(cube, algo);
    solution.push(algo);
  }
  return { cube, algo: solution.join(" ") };
}

// Réunit "U U" en "U2", supprime "R R'"
function simplifier(algo) {
  const pile = [];
  for (const m of lireAlgo(algo)) {
    const valeur = (x) => (x.endsWith("'") ? 3 : x.endsWith("2") ? 2 : 1);
    const haut = pile.at(-1);
    if (haut && haut[0] === m[0]) {
      pile.pop();
      const total = (valeur(haut) + valeur(m)) % 4;
      if (total) pile.push(m[0] + ["", "", "2", "'"][total]);
    } else pile.push(m);
  }
  return pile.join(" ");
}

// La résolution complète : renvoie les 7 étapes avec leurs mouvements
function resoudre(cube) {
  const tousLesTours = Object.keys(MOUVEMENTS).map((m) => bloc(m, m[0]));
  const blocsCoins = [...HAUT], blocsMilieu = [...HAUT];
  for (let f = 0; f < 4; f++) {
    for (const a of ["R U R'", "R U' R'", "R U2 R'", "F' U F", "F' U' F"]) blocsCoins.push(bloc(pivoter(a, f)));
    for (const a of ["U R U' R' U' F' U F", "U' L' U L U F U' F'"]) blocsMilieu.push(bloc(pivoter(a, f)));
  }

  const etapes = [];
  const croix = placer(cube, aretes.filter((p) => hauteur(p) === -1), tousLesTours, 7);
  if (!croix) return null;
  const premiere = placer(croix.cube, coins.filter((p) => hauteur(p) === -1), blocsCoins, 6);
  if (!premiere) return null;
  // les pièces déjà finies restent suivies pendant la 2e couronne
  const deja = [...bas, ...coinsBas];
  let actuel = premiere.cube, algoMilieu = [], suivies = deja;
  for (const piece of aretes.filter((p) => hauteur(p) === 0)) {
    suivies = suivies.concat(piece);
    const cible = suivies;
    const algo = chercher(actuel, blocsMilieu,
      (c, b) => { const s = []; b.dest.forEach((d, i) => (s[d] = c[i])); return s.join(""); },
      (c) => auBonEndroit(c, cible), 5);
    if (algo === null) return null;
    actuel = tourner(actuel, algo);
    algoMilieu.push(algo);
  }
  etapes.push(croix.algo, premiere.algo, algoMilieu.join(" "));

  const dessus = ["F R U R' U' F'", "R U R' U R U2 R'", "R' F R' B2 R F' R' B2 R2", "R U' R U R U R U' R' U' R2"];
  for (let i = 0; i < 4; i++) {
    const blocs = [...HAUT, bloc(dessus[i])];
    const algo = chercher(actuel, blocs,
      (c, b) => { const s = []; b.dest.forEach((d, k) => (s[d] = c[k])); return s.join(""); },
      BUTS[3 + i], 9);
    if (algo === null) return null;
    actuel = tourner(actuel, algo);
    etapes.push(algo);
  }
  return etapes.map(simplifier);
}

// ---------- Vérifier les couleurs saisies ----------
function verifierCube(cube) {
  for (const f of FACES) {
    const n = [...cube].filter((x) => x === f).length;
    if (n !== 9) return "Il faut exactement 9 cases de chaque couleur.";
  }
  const nom = (p) => p.map((i) => cube[i]).sort().join("");
  const attendu = PIECES.map((p) => p.map((i) => CUBE_FINI[i]).sort().join("")).sort().join();
  if (PIECES.map(nom).sort().join() !== attendu) return "Une pièce est impossible ou en double : vérifie tes couleurs.";

  // Quelle pièce se trouve où, et dans quel sens ?
  const examiner = (liste) => {
    let sens = 0;
    const ordre = liste.map((ici) => {
      const couleurs = ici.map((i) => cube[i]).sort().join("");
      const maison = liste.findIndex((p) => p.map((i) => CUBE_FINI[i]).sort().join("") === couleurs);
      // l'autocollant de référence : haut/bas, sinon devant/derrière
      const ranger = (p) => {
        const principal = p.find((i) => "UD".includes(PLACES[i].face)) ?? p.find((i) => "FB".includes(PLACES[i].face));
        const autres = p.filter((i) => i !== principal);
        if (autres.length === 2) {          // coins : toujours dans le même sens de rotation
          const [a, b, c] = [principal, ...autres].map((i) => PLACES[i].n);
          const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
          if (det < 0) autres.reverse();
        }
        return [principal, ...autres];
      };
      const reference = CUBE_FINI[ranger(liste[maison])[0]];
      sens += ranger(ici).findIndex((i) => cube[i] === reference);
      return maison;
    });
    let echanges = 0;
    const o = [...ordre];
    for (let i = 0; i < o.length; i++) while (o[i] !== i) { const j = o[i]; [o[i], o[j]] = [o[j], o[i]]; echanges++; }
    return { sens, echanges };
  };
  const a = examiner(aretes), c = examiner(coins);
  if (c.sens % 3) return "Un coin est tourné sur lui-même : vérifie tes couleurs (ou le cube a été démonté).";
  if (a.sens % 2) return "Une arête est retournée : vérifie tes couleurs (ou le cube a été démonté).";
  if ((a.echanges + c.echanges) % 2) return "Deux pièces semblent échangées : vérifie tes couleurs.";
  return null;
}

// Un mélange au hasard
function melange(longueur = 20) {
  const tours = Object.keys(MOUVEMENTS), liste = [];
  while (liste.length < longueur) {
    const m = tours[Math.floor(Math.random() * tours.length)];
    if (liste.at(-1)?.[0] !== m[0]) liste.push(m);
  }
  return liste.join(" ");
}

if (typeof module !== "undefined") module.exports = { resoudre, verifierCube, tourner, melange, inverser, CUBE_FINI, BUTS };
