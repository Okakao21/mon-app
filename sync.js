// =====================================================
// LA SYNCHRONISATION entre tes appareils
// La progression est rangée dans un fichier d'un dépôt
// GitHub PRIVÉ. Il est chargé par le bureau seulement.
// =====================================================
const CLES = ["morse", "geo", "notes", "notes-supprimes", "rubik"];
const lire = (cle) => JSON.parse(localStorage.getItem(cle));
const reglages = () => lire("synchro");     // { depot, jeton, base }

// ---------- Réunir deux versions ----------
const union = (a = [], b = []) => [...new Set([...a, ...b])];

// Pour un réglage simple : si je l'ai changé ici, je garde le mien
function reunirJeu(ici, loin, base) {
  if (!ici) return loin;
  if (!loin) return ici;
  const r = { ...loin, ...ici };
  for (const k of Object.keys(r)) {
    if (JSON.stringify(ici[k]) === JSON.stringify(base?.[k]) && k in loin) r[k] = loin[k];
  }
  if ("etoiles" in r) r.etoiles = Math.max(ici.etoiles || 0, loin.etoiles || 0);
  for (const k of ["lecons", "defisReussis", "defis", "connus", "supprimes"]) {
    if (k in r) r[k] = union(ici[k], loin[k]);
  }
  if (r.records) {
    for (const k of union(Object.keys(ici.records || {}), Object.keys(loin.records || {}))) {
      r.records[k] = Math.max(ici.records?.[k] || 0, loin.records?.[k] || 0);
    }
  }
  if (r.temps) {
    const tous = new Map([...(loin.temps || []), ...(ici.temps || [])].map((t) => [t.id, t]));
    r.temps = [...tous.values()].filter((t) => !r.supprimes.includes(t.id)).sort((a, b) => b.id - a.id);
  }
  return r;
}

// Les notes : on garde toutes les bulles, la plus récente version de chacune
function reunirNotes(ici = [], loin = [], supprimes) {
  const conversations = new Map();
  for (const c of [...(loin || []), ...(ici || [])]) {
    const deja = conversations.get(c.id);
    if (!deja) { conversations.set(c.id, { ...c, messages: [...c.messages] }); continue; }
    const messages = new Map(deja.messages.map((m) => [m.date, m]));
    c.messages.forEach((m) => {
      const autre = messages.get(m.date);
      if (!autre || (m.modif || 0) >= (autre.modif || 0)) messages.set(m.date, m);
    });
    const recent = (c.modif || 0) >= (deja.modif || 0) ? c : deja;
    conversations.set(c.id, { ...recent, messages: [...messages.values()].sort((a, b) => a.date - b.date) });
  }
  return [...conversations.values()]
    .filter((c) => !supprimes.includes(c.id))
    .map((c) => ({ ...c, messages: c.messages.filter((m) => !supprimes.includes(m.date)) }))
    .sort((a, b) => b.id - a.id);
}

function reunir(ici, loin, base) {
  const supprimes = union(ici["notes-supprimes"], loin["notes-supprimes"]);
  return {
    morse: reunirJeu(ici.morse, loin.morse, base.morse),
    geo: reunirJeu(ici.geo, loin.geo, base.geo),
    rubik: reunirJeu(ici.rubik, loin.rubik, base.rubik),
    notes: reunirNotes(ici.notes, loin.notes, supprimes),
    "notes-supprimes": supprimes
  };
}

// ---------- Parler à GitHub ----------
const versBase64 = (t) => btoa(Array.from(new TextEncoder().encode(t), (o) => String.fromCharCode(o)).join(""));
const deBase64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

async function github(depot, jeton, chemin, options = {}) {
  return fetch(`https://api.github.com/repos/${depot}${chemin}`, {
    ...options,
    cache: "no-store",
    headers: { Authorization: `Bearer ${jeton}`, Accept: "application/vnd.github+json" }
  });
}

let enCours = false;
async function synchroniser(essai = 1) {
  const r = reglages();
  if (!r || (enCours && essai === 1)) return;
  enCours = true;
  afficherEtat("☁ Synchro…");
  try {
    const reponse = await github(r.depot, r.jeton, "/contents/progression.json");
    if (!reponse.ok && reponse.status !== 404) throw new Error(reponse.status);
    const fichier = reponse.ok ? await reponse.json() : null;
    const loin = fichier ? JSON.parse(deBase64(fichier.content)) : {};
    const ici = Object.fromEntries(CLES.map((c) => [c, lire(c) ?? undefined]));
    const tout = reunir(ici, loin, r.base || {});

    if (!fichier || JSON.stringify(tout) !== JSON.stringify(loin)) {
      const envoi = await github(r.depot, r.jeton, "/contents/progression.json", {
        method: "PUT",
        body: JSON.stringify({ message: "Sauvegarde", content: versBase64(JSON.stringify(tout)), sha: fichier?.sha })
      });
      // un autre appareil a écrit entre-temps : on recommence
      if (envoi.status === 409 && essai < 3) return await synchroniser(essai + 1);
      if (!envoi.ok) throw new Error(envoi.status);
    }
    if (!reglages()) return;            // déconnecté pendant l'envoi
    // Si une application est ouverte, on envoie seulement : on recevra à sa fermeture
    if (document.getElementById("app").classList.contains("cache")) {
      CLES.forEach((c) => tout[c] !== undefined && localStorage.setItem(c, JSON.stringify(tout[c])));
      localStorage.setItem("synchro", JSON.stringify({ ...r, base: tout }));
    }
    afficherEtat("☁ À jour");
    decorerFond();
  } catch (e) {
    const code = e.message;
    afficherEtat(code === "401" ? "☁ Jeton refusé" : code === "403" || code === "404" ? "☁ Accès refusé" : "☁ Hors ligne");
  } finally {
    enCours = false;
  }
}

// ---------- La petite fenêtre de réglage, sur le bureau ----------
const boutonSynchro = document.getElementById("synchro");
const boite = document.getElementById("reglages-synchro");
function afficherEtat(texte) { boutonSynchro.textContent = texte; }

boutonSynchro.addEventListener("click", () => {
  document.getElementById("depot").value = reglages()?.depot || "";
  boite.showModal();
  synchroniser();
});
document.getElementById("connecter").addEventListener("click", async () => {
  const depot = document.getElementById("depot").value.trim().replace("https://github.com/", "").replace(/\/$/, "");
  const jeton = document.getElementById("jeton").value.trim() || reglages()?.jeton;
  const info = document.getElementById("info-synchro");
  if (!depot.includes("/") || !jeton) return (info.textContent = "Il faut « pseudo/depot » et le jeton.");
  try {
    const reponse = await github(depot, jeton, "");
    if (!reponse.ok) return (info.textContent = "GitHub refuse : vérifie le nom du dépôt et le jeton.");
    if (!(await reponse.json()).private) return (info.textContent = "Ce dépôt est public. Choisis un dépôt privé.");
  } catch {
    return (info.textContent = "Pas de connexion internet.");
  }
  localStorage.setItem("synchro", JSON.stringify({ depot, jeton }));
  document.getElementById("jeton").value = "";
  info.textContent = "Connecté !";
  synchroniser();
});
document.getElementById("deconnecter").addEventListener("click", () => {
  localStorage.removeItem("synchro");
  afficherEtat("☁ Synchro");
  document.getElementById("info-synchro").textContent = "Cet appareil n'est plus synchronisé.";
});

// On synchronise à l'ouverture, au retour, et quand on ferme une application
document.addEventListener("visibilitychange", () => synchroniser());
window.addEventListener("message", (e) => { if (e.data === "bureau") synchroniser(); });
setInterval(synchroniser, 120000);
if (reglages()) synchroniser();
