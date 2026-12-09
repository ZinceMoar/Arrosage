// Calculs de dates : saison du jour, prochain arrosage, plantes à arroser.
// Les dates sont gérées au format « AAAA-MM-JJ » (ex. 2026-12-07) pour éviter les soucis d'heure.

import { TYPES_DE_PLANTES, METEO, LIEUX, EXPOSITIONS, CULTURE, CULTURES, TAILLES_POT, MATIERES_POT, APPRENTISSAGE, BESOIN_EN_EAU } from "./plantes.js";
import { reconnaitre } from "./catalogue.js";
import { problemeDe } from "./problemes.js";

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
// La fréquence choisie à la main est gardée telle quelle ; sinon on ajuste selon le pot ou la pleine terre,
// puis selon ce que l'appli a appris de cette plante (voir « Apprentissage » plus bas).
// Si une alerte « Ma plante va mal » est active, le résultat est ensuite multiplié par son coefficient
// (arrosages espacés pour trop d'eau, rapprochés pour un manque d'eau), même pour « Tous les X jours ».
export function intervalle(plante, saison, hemisphere = "nord") {
  return Math.max(1, Math.round(intervalleSansAlerte(plante, saison, hemisphere) * facteurAlerte(plante)));
}

// Nombre de jours conseillé sans tenir compte d'une alerte en cours.
export function intervalleSansAlerte(plante, saison, hemisphere = "nord") {
  if (plante.joursPerso) return plante.joursPerso;
  return Math.max(1, Math.round(intervalleDeBase(plante, saison) * facteurAppris(plante, hemisphere)));
}

// Nombre de jours (non arrondi) selon le type, la saison, le besoin en eau de la plante et le pot,
// sans l'apprentissage.
function intervalleDeBase(plante, saison) {
  return typeDe(plante).jours[saison] * BESOIN_EN_EAU[besoinDe(plante)].coef * facteurCulture(plante);
}

// « plus », « normal » ou « moins » : besoin en eau de la plante comparé aux autres plantes de son type.
// On le trouve grâce au nom (liste de js/catalogue.js). Il ne compte que si la plante a gardé le type
// proposé par la liste : si on a choisi un autre type à la main, on suit ce type sans changement.
export function besoinDe(plante) {
  const connue = reconnaitre(plante.nom);
  return connue && connue.type === plante.type ? connue.besoin : "normal";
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
// « Arbuste ou plante ») : leurs rappels ne changent donc pas.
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
  const n = intervalle(plante, saisonDe(aujourdhui, hemisphere), hemisphere);
  let date = ajouterJours(plante.dernierArrosage, n);
  const raisons = [];
  // Arrosage repoussé à la main (terre encore humide) : la date choisie l'emporte sur tout le reste.
  const report = reportDe(plante);
  if (report) return { date: report, raisons: [{ type: "report" }] };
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
      date = ajouterJours(date, intervalle(p, saisonDe(date, hemisphere), hemisphere));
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

// Ce qui change dans une plante quand on retire une date de son historique (erreur de saisie).
// Le dernier arrosage devient la date la plus récente qui reste ; un report fait après la date
// retirée n'a plus de sens et est effacé. On ne peut pas retirer la seule date restante.
export function sansDate(plante, date) {
  const historique = historiqueDe(plante).filter((d) => d !== date);
  if (!historique.length) return null;
  const dernierArrosage = historique[0];
  return {
    dernierArrosage,
    historique,
    report: dernierArrosage === plante.dernierArrosage ? plante.report ?? null : null,
    repousses: (Array.isArray(plante.repousses) ? plante.repousses : []).filter((d) => historique.includes(d)),
  };
}

// Ce qui change quand on corrige une date de l'historique (ancienne → nouvelle).
// L'historique est retrié ; le dernier arrosage devient la date la plus récente. Si c'était
// un arrosage repoussé, la marque suit la date. Un report en cours ne reste que si le dernier
// arrosage n'a pas changé.
export function avecDateChangee(plante, ancienne, nouvelle) {
  const historique = trierHistorique([...historiqueDe(plante).filter((d) => d !== ancienne), nouvelle]);
  const dernierArrosage = historique[0];
  const repousses = (Array.isArray(plante.repousses) ? plante.repousses : []).map((d) => (d === ancienne ? nouvelle : d));
  return {
    dernierArrosage,
    historique,
    report: dernierArrosage === plante.dernierArrosage ? plante.report ?? null : null,
    repousses: [...new Set(repousses)].filter((d) => historique.includes(d)).sort().reverse(),
  };
}

// ---------- Repousser un arrosage (terre encore humide) ----------
// plante.report = { de: date du dernier arrosage, au: nouvelle date prévue }.
// Il ne vaut que tant qu'on n'a pas arrosé de nouveau (sinon il est ignoré).

export function reportDe(plante) {
  const r = plante.report;
  if (r && typeof r === "object" && r.de === plante.dernierArrosage && typeof r.au === "string" && r.au > plante.dernierArrosage) return r.au;
  return null;
}

// Nouvelle date après avoir repoussé de « jours » jours : à partir de la date prévue
// (ou d'aujourd'hui si la plante est déjà en retard).
export function dateRepoussee(plante, jours, aujourdhui, hemisphere, meteo) {
  const prevue = prochainArrosage(plante, aujourdhui, hemisphere, meteo);
  return ajouterJours(prevue > aujourdhui ? prevue : aujourdhui, jours);
}

// Ce qui change dans une plante quand on l'arrose ce jour-là : historique mis à jour,
// report effacé, et si l'arrosage avait été repoussé, on le note pour l'apprentissage.
export function apresArrosage(plante, date) {
  const historique = historiqueApres(plante, date);
  const repousse = reportDe(plante) !== null && date > plante.dernierArrosage;
  const repousses = new Set(Array.isArray(plante.repousses) ? plante.repousses : []);
  if (repousse) repousses.add(date);
  return {
    dernierArrosage: date,
    historique,
    report: null,
    repousses: [...repousses].filter((d) => historique.includes(d)).sort().reverse(),
  };
}

// ---------- Apprentissage ----------
// L'appli regarde l'historique de la plante, du plus ancien au plus récent arrosage,
// et compare chaque écart au nombre de jours conseillé pour son type, sa saison et son pot :
//   - arrosage repoussé à la main : la plante a pu attendre plus longtemps, on en tient compte ;
//   - arrosage fait en avance (2 jours ou plus) : la plante avait peut-être soif plus tôt, on revient
//     un peu vers la normale ;
//   - arrosage à l'heure ou en retard sans avoir repoussé : on considère que c'est un oubli,
//     ça ne change rien.
// Le résultat est un coefficient (1 = comme conseillé, 1,5 = moitié plus de jours), compris entre
// APPRENTISSAGE.min et APPRENTISSAGE.max. Il ne s'applique pas si on a choisi « Tous les X jours ».

export function facteurAppris(plante, hemisphere = "nord") {
  const repousses = Array.isArray(plante.repousses) ? plante.repousses : [];
  if (!repousses.length) return 1;
  const dates = historiqueDe(plante).slice().reverse(); // du plus ancien au plus récent
  let f = 1;
  for (let i = 1; i < dates.length; i++) {
    const avant = dates[i - 1];
    const base = intervalleDeBase(plante, saisonDe(avant, hemisphere));
    const prevu = Math.max(1, Math.round(base * f));
    const ecart = ecartEnJours(avant, dates[i]);
    // Un arrosage en avance compte moitié moins (on arrose parfois tout le monde le même jour).
    let poids;
    if (repousses.includes(dates[i])) poids = APPRENTISSAGE.poids;
    else if (ecart <= prevu - 2) poids = APPRENTISSAGE.poids / 2;
    else continue;
    f = f * (1 - poids) + (ecart / base) * poids;
    f = Math.min(APPRENTISSAGE.max, Math.max(APPRENTISSAGE.min, f));
  }
  return f;
}

// ---------- Alerte « Ma plante va mal » ----------
// plante.alerte = { probleme: identifiant (voir js/problemes.js), depuis: date « AAAA-MM-JJ » }.
// Elle reste active jusqu'à ce qu'on indique que c'est réglé.

export function alerteDe(plante) {
  const a = plante.alerte;
  if (!a || typeof a !== "object") return null;
  const probleme = problemeDe(a.probleme);
  return probleme ? { probleme, depuis: typeof a.depuis === "string" ? a.depuis : null } : null;
}

export function facteurAlerte(plante) {
  return alerteDe(plante)?.probleme.arrosage.coef ?? 1;
}

// Rythme des derniers arrosages comparé au conseil, pour aider à trouver le problème.
// On regarde les arrosages des 60 derniers jours (au moins 3, donc 2 écarts).
// Renvoie { moyenne, conseille, tendance: "souvent" | "rarement" | "normal" } ou null.
export function rythmeRecent(plante, aujourdhui, hemisphere = "nord") {
  const debut = ajouterJours(aujourdhui, -60);
  const dates = historiqueDe(plante).filter((d) => d >= debut && d <= aujourdhui);
  if (dates.length < 3) return null;
  const moyenne = ecartEnJours(dates.at(-1), dates[0]) / (dates.length - 1);
  const conseille = intervalleSansAlerte(plante, saisonDe(aujourdhui, hemisphere), hemisphere);
  // Arroser chaque jour une plante qui en a besoin tous les 1 ou 2 jours n'est pas « trop souvent ».
  const tendance = moyenne <= conseille * 0.7 && conseille - moyenne >= 1.5 ? "souvent"
    : moyenne >= conseille * 1.5 && moyenne - conseille >= 2 ? "rarement" : "normal";
  return { moyenne: Math.round(moyenne * 10) / 10, conseille, tendance };
}
