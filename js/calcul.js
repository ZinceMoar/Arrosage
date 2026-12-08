// Calculs de dates : saison du jour, prochain arrosage, plantes à arroser.
// Les dates sont gérées au format « AAAA-MM-JJ » (ex. 2026-12-07) pour éviter les soucis d'heure.

import { TYPES_DE_PLANTES, METEO, LIEUX, EXPOSITIONS, CULTURE, CULTURES, TAILLES_POT, MATIERES_POT } from "./plantes.js";

const UN_JOUR = 24 * 60 * 60 * 1000;

// Transforme une date JavaScript en texte « AAAA-MM-JJ » (heure locale).
export function versTexte(date) {
  const a = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const j = String(date.getDate()).padStart(2, "0");
  return `${a}-${m}-${j}`;
}

// Transforme « AAAA-MM-JJ » en date JavaScript (à midi, pour éviter les changements d'heure).
export function depuisTexte(texte) {
  const [a, m, j] = texte.split("-").map(Number);
  return new Date(a, m - 1, j, 12);
}

export function ajouterJours(texte, nombre) {
  const d = depuisTexte(texte);
  d.setDate(d.getDate() + nombre);
  return versTexte(d);
}

export function ecartEnJours(texteDebut, texteFin) {
  return Math.round((depuisTexte(texteFin) - depuisTexte(texteDebut)) / UN_JOUR);
}

// Saisons « météo » : printemps = mars-mai, été = juin-août, automne = sept-nov, hiver = déc-fév.
// Dans l'hémisphère sud, tout est décalé de 6 mois.
export function saisonDe(texte, hemisphere = "nord") {
  let mois = depuisTexte(texte).getMonth(); // 0 = janvier
  if (hemisphere === "sud") mois = (mois + 6) % 12;
  if (mois >= 2 && mois <= 4) return "printemps";
  if (mois >= 5 && mois <= 7) return "ete";
  if (mois >= 8 && mois <= 10) return "automne";
  return "hiver";
}

export function typeDe(plante) {
  return TYPES_DE_PLANTES.find((t) => t.id === plante.type) || TYPES_DE_PLANTES[0];
}

// Nombre de jours entre deux arrosages pour cette plante, à cette saison.
// La fréquence choisie à la main est gardée telle quelle ; sinon on ajuste selon le pot ou la pleine terre.
export function intervalle(plante, saison) {
  if (plante.joursPerso) return plante.joursPerso;
  const jours = typeDe(plante).jours[saison];
  return Math.max(1, Math.round(jours * facteurCulture(plante)));
}

// Combien de fois plus (ou moins) de jours entre deux arrosages, par rapport aux repères du type.
export function facteurCulture(plante) {
  const t = typeDe(plante);
  const { culture, taillePot, matierePot, trouPot } = cultureDe(plante);
  let f = 1;
  if (culture === "pleine-terre") {
    if (!t.pleineTerre) f *= CULTURE.pleineTerre;
  } else {
    if (t.pleineTerre) f /= CULTURE.pleineTerre;
    f *= CULTURE.taille[taillePot];
    if (matierePot === "terre-cuite") f *= CULTURE.terreCuite;
    if (!trouPot) f *= CULTURE.sansTrou;
  }
  return f;
}

// En pot ou en pleine terre, et comment est le pot. Les plantes enregistrées avant ce choix
// prennent les valeurs par défaut (pot moyen en plastique avec un trou, ou pleine terre pour
// « Arbuste ou plante en pleine terre ») : leurs rappels ne changent donc pas.
// Une plante dedans est forcément en pot.
export function cultureDe(plante) {
  let culture = CULTURES.includes(plante.culture) ? plante.culture : typeDe(plante).pleineTerre ? "pleine-terre" : "pot";
  if (lieuDe(plante) === "interieur") culture = "pot";
  return {
    culture,
    taillePot: plante.taillePot in TAILLES_POT ? plante.taillePot : "moyen",
    matierePot: plante.matierePot in MATIERES_POT ? plante.matierePot : "autre",
    trouPot: plante.trouPot !== false,
  };
}

// « interieur », « abrite » (dehors, à l'abri de la pluie) ou « exterieur » (dehors, sous la pluie).
// Les plantes enregistrées avant ce choix prennent la valeur par défaut de leur type.
export function lieuDe(plante) {
  if (LIEUX.includes(plante.lieu)) return plante.lieu;
  return typeDe(plante).dehors ? "exterieur" : "interieur";
}

// « soleil », « mi-ombre » ou « ombre » (mi-ombre si pas encore choisi).
export function expositionDe(plante) {
  return plante.soleil in EXPOSITIONS ? plante.soleil : "mi-ombre";
}

// Date du prochain arrosage, avec la raison si la météo l'a changée.
// Sans météo : dernier arrosage + nombre de jours de la saison actuelle.
// Avec météo (seulement si elle est disponible, sinon calendrier normal) :
//   - plante dehors et non abritée : une bonne pluie depuis le dernier arrosage compte comme un arrosage ;
//   - forte chaleur prévue avant l'arrosage : on l'avance d'un jour (seuil plus bas en plein soleil
//     et pour un pot dehors, plus haut en pleine terre).
// Renvoie { date, raisons } où raisons est une liste de { type: "pluie" | "chaleur", ... }.
export function prochainDetaille(plante, aujourdhui, hemisphere, meteo) {
  const n = intervalle(plante, saisonDe(aujourdhui, hemisphere));
  let date = ajouterJours(plante.dernierArrosage, n);
  const raisons = [];
  const jours = meteo?.jours;
  if (!jours) return { date, raisons };
  const lieu = lieuDe(plante);
  const exposition = expositionDe(plante);

  // Pluie (plantes sous la pluie seulement) : on prend le jour de bonne pluie le plus récent
  // après le dernier arrosage.
  if (lieu === "exterieur") {
    const pluvieux = Object.keys(jours)
      .filter((j) => j > plante.dernierArrosage && j <= aujourdhui && jours[j].pluie >= METEO.pluie)
      .sort();
    const jourPluie = pluvieux.at(-1);
    if (jourPluie && ajouterJours(jourPluie, n) > date) {
      date = ajouterJours(jourPluie, n);
      raisons.push({ type: "pluie", jour: jourPluie, mm: Math.round(jours[jourPluie].pluie) });
    }
  }

  // Chaleur : si l'arrosage est prévu bientôt et qu'il fait très chaud d'ici là, on l'avance d'un jour
  // (jamais avant aujourd'hui, ni le jour même du dernier arrosage).
  const ecart = ecartEnJours(aujourdhui, date);
  if (ecart >= 1 && ecart <= METEO.joursAvance) {
    let seuil = (lieu === "interieur" ? METEO.canicule : METEO.chaleur) + METEO.soleil[exposition];
    const potDehors = lieu !== "interieur" && cultureDe(plante).culture === "pot";
    if (lieu !== "interieur") seuil += potDehors ? METEO.pot : METEO.pleineTerre;
    let tmax = null;
    for (let j = aujourdhui; j <= date; j = ajouterJours(j, 1)) {
      const t = jours[j]?.tmax;
      if (typeof t === "number" && (tmax === null || t > tmax)) tmax = t;
    }
    const auPlusTot = [aujourdhui, ajouterJours(plante.dernierArrosage, 1)].sort().at(-1);
    const avance = ajouterJours(date, -1);
    if (tmax !== null && tmax >= seuil && avance >= auPlusTot) {
      date = avance;
      raisons.push({ type: "chaleur", tmax: Math.round(tmax), soleil: exposition === "soleil", pot: potDehors });
    }
  }
  return { date, raisons };
}

export function prochainArrosage(plante, aujourdhui, hemisphere, meteo) {
  return prochainDetaille(plante, aujourdhui, hemisphere, meteo).date;
}

// Renvoie les plantes avec leur prochaine date et le nombre de jours restants
// (0 = aujourd'hui, négatif = en retard), triées de la plus urgente à la moins urgente.
export function planning(plantes, aujourdhui, hemisphere, meteo) {
  return plantes
    .map((p) => {
      const { date: prochaine, raisons } = prochainDetaille(p, aujourdhui, hemisphere, meteo);
      return { plante: p, prochaine, raisons, joursRestants: ecartEnJours(aujourdhui, prochaine) };
    })
    .sort((a, b) => a.joursRestants - b.joursRestants || a.plante.nom.localeCompare(b.plante.nom));
}

// Prévoit les arrosages des prochains jours (en supposant qu'on arrose à chaque fois à la bonne date).
// Sert à créer les rappels dans l'agenda du téléphone.
// Seul le prochain arrosage tient compte de la météo (on ne la connaît que pour quelques jours).
export function previsions(plantes, aujourdhui, hemisphere, nombreDeJours = 365, meteo = null) {
  const fin = ajouterJours(aujourdhui, nombreDeJours);
  const parJour = new Map();
  for (const p of plantes) {
    let date = prochainArrosage(p, aujourdhui, hemisphere, meteo);
    if (date < aujourdhui) date = aujourdhui;
    while (date <= fin) {
      if (!parJour.has(date)) parJour.set(date, []);
      parJour.get(date).push(p.nom);
      date = ajouterJours(date, intervalle(p, saisonDe(date, hemisphere)));
    }
  }
  return [...parJour.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}

// ---------- Historique des arrosages ----------
// Chaque plante garde la liste des jours où elle a été arrosée (du plus récent au plus ancien),
// limitée aux HISTORIQUE_MAX derniers. Les plantes ajoutées avant cette fonction n'ont pas
// d'historique : on y met au moins leur dernier arrosage connu.

export const HISTORIQUE_MAX = 50;

function trierHistorique(dates) {
  return [...new Set(dates.filter(Boolean))].sort().reverse().slice(0, HISTORIQUE_MAX);
}

export function historiqueDe(plante) {
  const dates = Array.isArray(plante.historique) ? plante.historique : [];
  return trierHistorique([...dates, plante.dernierArrosage]);
}

// Historique après avoir changé la date du dernier arrosage.
// Date plus récente : c'est un nouvel arrosage, on l'ajoute.
// Date plus ancienne (correction d'une erreur) : on remplace l'ancienne date du dernier arrosage.
export function historiqueApres(plante, nouvelleDate) {
  const dates = historiqueDe(plante);
  const ancienne = plante.dernierArrosage;
  if (ancienne && nouvelleDate < ancienne) return trierHistorique([...dates.filter((d) => d !== ancienne), nouvelleDate]);
  return trierHistorique([...dates, nouvelleDate]);
}
