// Bouton « retour » du téléphone : il ferme la fenêtre ouverte (ajout d'une plante, menu,
// historique, report, confirmations…) ou replie les réglages, au lieu de quitter l'appli.
//
// Principe : à chaque fenêtre (ou étape) ouverte, on ajoute une fausse page dans l'historique
// du navigateur, au moment même où on touche l'écran. Le bouton retour enlève la dernière
// fausse page (événement « popstate ») : on ferme alors la fenêtre du dessus (ou on revient à
// l'étape précédente). Si une fenêtre est fermée autrement (Annuler, Enregistrer…), on retire
// nous-mêmes ses fausses pages.
//
// Important : Chrome (et Opera) sautent les pages ajoutées sans que l'utilisateur touche l'écran.
// On n'ajoute donc jamais de fausse page en réponse au bouton retour : sinon le retour suivant
// la sauterait et quitterait l'appli. Une fenêtre rouverte par le bouton retour (ex. retour au
// menu de la plante) reprend la fausse page de la fenêtre qui se ferme au même moment.
//
// Toucher à côté d'une fenêtre (sur la zone grisée) la ferme aussi, comme le bouton retour.
//
// Une fenêtre peut avoir des « étapes » (ex. « Ma plante va mal » : liste → fiche) :
// avec ajouterEtape(), le bouton retour revient à l'étape précédente au lieu de fermer la fenêtre.

const ouvertes = []; // fenêtres ouvertes (et étapes), la dernière est celle du dessus
let pages = 0; // nombre de fausses pages à nous dans l'historique
let retoursAttendus = 0; // retours en arrière demandés par nous (pas par le bouton)
let pendantRetour = false; // on traite un appui sur le bouton retour

const estOuverte = (el) => (el.revenir ? true : el instanceof HTMLDialogElement ? el.open : el.open === true);

function ajouterPage() {
  history.pushState({ fenetreArrosage: true }, "");
  pages++;
}

// Une fausse page par fenêtre ou étape ouverte : on retire celles en trop.
// On attend un instant avant d'appeler cette fonction : une fenêtre se ferme souvent juste
// avant qu'une autre s'ouvre (menu → formulaire) ; la page de la première sert alors à la suivante.
function ajusterPages() {
  const enTrop = pages - ouvertes.length;
  if (enTrop <= 0) return;
  pages -= enTrop;
  retoursAttendus++;
  history.go(-enTrop);
}

function ouverture(el) {
  if (ouvertes.includes(el)) return;
  ouvertes.push(el);
  if (!pendantRetour) ajouterPage();
}

function fermeture(el) {
  const i = ouvertes.indexOf(el);
  if (i >= 0) ouvertes.splice(i, 1);
  // Les étapes d'une fenêtre fermée n'ont plus de sens.
  for (let j = ouvertes.length - 1; j >= 0; j--) if (ouvertes[j].fenetre === el) ouvertes.splice(j, 1);
  setTimeout(ajusterPages, 0);
}

// Ajoute une étape à la fenêtre « fenetre » : le prochain appui sur retour appellera revenir()
// (au lieu de fermer la fenêtre). À appeler pendant un appui de l'utilisateur.
// Renvoie une fonction qui retire l'étape (si on revient en arrière autrement, par exemple
// avec un bouton « ← Retour »).
export function ajouterEtape(fenetre, revenir) {
  const etape = { fenetre, revenir };
  ouvertes.push(etape);
  ajouterPage();
  return () => {
    const i = ouvertes.indexOf(etape);
    if (i >= 0) {
      ouvertes.splice(i, 1);
      setTimeout(ajusterPages, 0);
    }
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
    if (retoursAttendus > 0) {
      // C'est notre propre retour en arrière : rien à fermer.
      retoursAttendus--;
      return;
    }
    if (pages <= 0) return;
    pages--; // le bouton retour vient d'enlever une de nos fausses pages
    const dessus = ouvertes.pop();
    pendantRetour = true;
    try {
      if (dessus?.revenir) dessus.revenir();
      else if (dessus && estOuverte(dessus)) {
        if (dessus instanceof HTMLDialogElement) dessus.close();
        else dessus.open = false;
      }
    } finally {
      pendantRetour = false;
    }
  });
}
