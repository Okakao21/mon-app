// Tout est enregistré dans le navigateur de cet appareil
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let ouverte = null;      // la conversation affichée
let enModification = null;

const $ = (id) => document.getElementById(id);
const sauvegarder = () => localStorage.setItem("notes", JSON.stringify(notes));

function element(balise, texte, parent) {
  const e = document.createElement(balise);
  e.textContent = texte;       // textContent : le texte reste du texte, jamais du code
  parent.appendChild(e);
  return e;
}

// Pour que la synchro ne ramène pas ce qui a été effacé
function retenirSuppression(id) {
  const liste = JSON.parse(localStorage.getItem("notes-supprimes")) || [];
  localStorage.setItem("notes-supprimes", JSON.stringify([...liste, id]));
}

function nouvelle() {
  const conversation = { id: Date.now(), titre: "Nouvelle note", messages: [] };
  notes.unshift(conversation);
  sauvegarder();
  ouvrir(conversation);
  $("titre-note").select();
}

function ouvrir(conversation) {
  ouverte = conversation;
  enModification = null;
  $("texte").value = "";
  document.body.dataset.page = "fil";
  afficher();
}

function afficher() {
  $("conversations").textContent = "";
  notes.forEach((c) => {
    const b = element("button", c.titre || "Sans titre", $("conversations"));
    if (c === ouverte) b.className = "actif";
    b.addEventListener("click", () => ouvrir(c));
  });

  $("fil").style.visibility = ouverte ? "visible" : "hidden";
  if (!ouverte) return;
  $("titre-note").value = ouverte.titre;
  $("messages").textContent = "";

  ouverte.messages.forEach((m) => {
    const bulle = element("div", "", $("messages"));
    bulle.className = "note";
    element("p", m.texte, bulle);
    const pied = element("footer", "", bulle);
    element("span", new Date(m.date).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), pied);
    element("button", "Modifier", pied).addEventListener("click", () => {
      enModification = m;
      $("texte").value = m.texte;
      $("texte").focus();
    });
    element("button", "Effacer", pied).addEventListener("click", () => {
      if (!confirm("Effacer cette note ?")) return;
      ouverte.messages = ouverte.messages.filter((x) => x !== m);
      retenirSuppression(m.date);
      sauvegarder();
      afficher();
    });
  });
  $("messages").scrollTop = $("messages").scrollHeight;
}

$("ecrire").addEventListener("submit", (e) => {
  e.preventDefault();
  const texte = $("texte").value.trim();
  if (!texte || !ouverte) return;
  if (enModification) Object.assign(enModification, { texte, modif: Date.now() });
  else ouverte.messages.push({ texte, date: Date.now() });
  enModification = null;
  $("texte").value = "";
  sauvegarder();
  afficher();
});

// Entrée ajoute la note, Maj + Entrée va à la ligne
$("texte").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $("ecrire").requestSubmit();
  }
});

$("titre-note").addEventListener("change", () => {
  ouverte.titre = $("titre-note").value.trim() || "Sans titre";
  ouverte.modif = Date.now();
  sauvegarder();
  afficher();
});

$("supprimer").addEventListener("click", () => {
  if (!confirm("Supprimer toute cette conversation ?")) return;
  retenirSuppression(ouverte.id);
  notes = notes.filter((c) => c !== ouverte);
  ouverte = null;
  sauvegarder();
  document.body.dataset.page = "liste";
  afficher();
});

$("nouvelle").addEventListener("click", nouvelle);
$("retour").addEventListener("click", () => (document.body.dataset.page = "liste"));

ouverte = notes[0] || null;
afficher();
