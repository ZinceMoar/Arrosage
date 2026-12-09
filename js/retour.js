// Bouton « retour » du téléphone : il ferme la fenêtre ouverte (ajout d'une plante, menu,
// historique, report, confirmations…) ou replie les réglages, au lieu de quitter l'appli.
//
// Principe : tant qu'une fenêtre est ouverte, on ajoute une fausse page dans l'historique
// du navigateur. Le bouton retour enlève cette fausse page (événement « popstate ») :
// on en profite pour fermer la fenêtre du dessus. Si la fenêtre est fermée autrement
// (Annuler, Enregistrer…), on retire nous-mêmes la fausse page.
//
// Toucher à côté d'une fenêtre (sur la zone grisée) la ferme aussi, comme le bouton retour.
//
// Une fenêtre peut avoir des « étapes » (ex. « Ma plante va mal » : menu → liste → fiche) :
// avec ajouterEtape(), le bouton retour revient à l'étape précédente au lieu de fermer la fenêtre.

const ouvertes = []; // fenêtres ouvertes (et étapes), la dernière est celle du dessus
let pageAjoutee = false; // notre fausse page est-elle dans l'historique ?
let retourEnCours = false; // on a demandé history.back() et on attend sa fin

const estOuverte = (el) => (el.revenir ? true : el instanceof HTMLDialogElement ? el.open : el.open === true);

function ajouterPage() {
  if (pageAjoutee || retourEnCours || !ouvertes.length) return;
  history.pushState({ fenetreArrosage: true }, "");
  pageAjoutee = true;
}

function retirerPage() {
  if (!pageAjoutee || ouvertes.length) return;
  pageAjoutee = false;
  retourEnCours = true;
  history.back();
}

function ouverture(el) {
  if (!ouvertes.includes(el)) ouvertes.push(el);
  ajouterPage();
}

function fermeture(el) {
  const i = ouvertes.indexOf(el);
  if (i >= 0) ouvertes.splice(i, 1);
  // Les étapes d'une fenêtre fermée n'ont plus de sens.
  for (let j = ouvertes.length - 1; j >= 0; j--) if (ouvertes[j].fenetre === el) ouvertes.splice(j, 1);
  // On attend un instant : une fenêtre se ferme souvent juste avant qu'une autre s'ouvre
  // (menu → formulaire) ; dans ce cas la fausse page sert à la suivante.
  setTimeout(retirerPage, 0);
}

// Ajoute une étape à la fenêtre « fenetre » : le prochain appui sur retour appellera revenir()
// (au lieu de fermer la fenêtre). Renvoie une fonction qui retire l'étape (si on revient en arrière
// autrement, par exemple avec un bouton « ← Retour »).
export function ajouterEtape(fenetre, revenir) {
  const etape = { fenetre, revenir };
  ouvertes.push(etape);
  ajouterPage();
  return () => {
    const i = ouvertes.indexOf(etape);
    if (i >= 0) ouvertes.splice(i, 1);
  };
}

export function activerBoutonRetour() {
  // Fenêtres (<dialog>) : on repère leur ouverture et leur fermeture.
  for (const nom of ["showModal", "show"]) {
    const original = HTMLDialogElement.prototype[nom];
    HTMLDialogElement.prototype[nom] = function (...args) {
      const r = original.apply(this, args);
      ouverture(this);
      return r;
    };
  }
  document.addEventListener("close", (e) => {
    if (e.target instanceof HTMLDialogElement) fermeture(e.target);
  }, true);

  // Toucher la zone grisée autour d'une fenêtre = la fermer (sans rien enregistrer).
  // On vérifie que le doigt s'est posé ET relevé hors de la fenêtre : glisser depuis
  // l'intérieur (pour faire défiler ou sélectionner du texte) ne ferme rien.
  let posePasDedans = null;
  const horsFenetre = (e, d) => {
    if (e.target !== d) return false; // un élément de la fenêtre a été touché
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.addEventListener("pointerdown", (e) => {
    const d = e.target;
    posePasDedans = d instanceof HTMLDialogElement && d.open && horsFenetre(e, d) ? d : null;
  }, true);
  document.addEventListener("click", (e) => {
    const d = posePasDedans;
    posePasDedans = null;
    if (d && d.open && horsFenetre(e, d)) d.close();
  }, true);

  // Réglages repliables (<details>) : ouverts = à refermer avec retour.
  document.addEventListener("toggle", (e) => {
    if (!(e.target instanceof HTMLDetailsElement)) return;
    if (e.target.open) ouverture(e.target);
    else fermeture(e.target);
  }, true);

  window.addEventListener("popstate", () => {
    if (retourEnCours) {
      // C'est notre propre history.back() : rien à fermer.
      retourEnCours = false;
      ajouterPage(); // une fenêtre a pu s'ouvrir entre-temps
      return;
    }
    if (!pageAjoutee) return;
    pageAjoutee = false; // le bouton retour vient d'enlever notre fausse page
    const dessus = ouvertes.pop();
    if (dessus?.revenir) dessus.revenir();
    else if (dessus && estOuverte(dessus)) {
      if (dessus instanceof HTMLDialogElement) dessus.close();
      else dessus.open = false;
    }
    ajouterPage(); // s'il reste une fenêtre ouverte dessous
  });
}
