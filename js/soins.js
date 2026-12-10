// Autres soins que l'arrosage : engrais et rempotage.
//
// Chaque plante peut avoir :
//   plante.engrais   = { dernier: « AAAA-MM-JJ » ou null, report: { de, au } ou null }
//   plante.rempotage = { dernier: « AAAA-MM-JJ » ou null, report: { de, au } ou null }
//   plante.ajouteeLe = date d'ajout dans l'appli (plantes ajoutées depuis cette version)
// Les plantes enregistrées avant n'ont rien de tout ça : on part alors de leur plus ancien arrosage connu.
//
// Engrais : rythme par type et par saison (js/plantes.js). Pendant une saison « en pause »
// (l'hiver le plus souvent), le rappel attend le début de la saison suivante.
// Rempotage : tous les 1 à 3 ans selon le type, au printemps, seulement pour une plante en pot.

import { SOINS, SOINS_REGLAGES } from "./plantes.js";
import { ajouterJours, saisonDe, typeDe, cultureDe, historiqueDe, depuisTexte, versTexte, ecartEnJours } from "./calcul.js";

export const LISTE_SOINS = ["engrais", "rempotage"];

// Premier jour de la saison suivante. Les saisons commencent le 1er mars, juin, septembre et décembre
// (dans les deux hémisphères : seuls leurs noms changent).
function debutSaisonSuivante(texte) {
  const d = depuisTexte(texte);
  const mois = d.getMonth();
  const suivant = [2, 5, 8, 11].find((m) => m > mois);
  return versTexte(suivant === undefined ? new Date(d.getFullYear() + 1, 2, 1, 12) : new Date(d.getFullYear(), suivant, 1, 12));
}

// Ramène une date au premier jour où la saison permet ce soin (la date elle-même si c'est déjà le cas).
function premierJourPermis(texte, hemisphere, permis) {
  let date = texte;
  for (let i = 0; i < 5; i++) {
    if (permis(saisonDe(date, hemisphere))) return date;
    date = debutSaisonSuivante(date);
  }
  return null;
}

function ajouterAnnees(texte, annees) {
  const d = depuisTexte(texte);
  d.setFullYear(d.getFullYear() + annees);
  return versTexte(d);
}

export function etatSoin(plante, soin) {
  const e = plante[soin];
  return {
    dernier: e && typeof e.dernier === "string" ? e.dernier : null,
    report: e && e.report && typeof e.report === "object" ? e.report : null,
  };
}

// Date de départ quand le soin n'a jamais été noté : l'ajout de la plante, ou son plus ancien arrosage.
function depart(plante) {
  return plante.ajouteeLe || historiqueDe(plante).at(-1) || plante.dernierArrosage;
}

// Report « plus tard » encore valable (on n'a pas refait le soin depuis).
function reportValable(plante, soin) {
  const { dernier, report } = etatSoin(plante, soin);
  return report && report.de === dernier && typeof report.au === "string" ? report.au : null;
}

// Rythme de l'engrais pour cette plante : { printemps: jours, ete: jours, … } (saison absente = pause).
export function rythmeEngrais(plante) {
  return typeDe(plante).engrais ?? {};
}

// Tous les combien d'années rempoter cette plante (null = pas de rappel : pleine terre ou plante d'une saison).
export function anneesRempotage(plante) {
  const annees = typeDe(plante).rempotage;
  if (!annees || cultureDe(plante).culture !== "pot") return null;
  return annees;
}

export function soinPrevu(plante, soin) {
  return soin === "engrais" ? Object.keys(rythmeEngrais(plante)).length > 0 : anneesRempotage(plante) !== null;
}

// Date du prochain apport d'engrais (null si ce type n'en a pas besoin).
// « aujourdhui » sert seulement aux plantes plus anciennes dont l'engrais n'a jamais été noté.
export function prochainEngrais(plante, aujourdhui, hemisphere = "nord") {
  const rythme = rythmeEngrais(plante);
  const permis = (saison) => Boolean(rythme[saison]);
  if (!Object.keys(rythme).length) return null;
  // Plante ajoutée récemment sans engrais noté : comme si elle en avait eu le jour de son ajout
  // (une plante achetée en jardinerie est déjà nourrie).
  const base = etatSoin(plante, "engrais").dernier || plante.ajouteeLe;
  let date;
  if (base) {
    const n = rythme[saisonDe(base, hemisphere)];
    date = n ? ajouterJours(base, n) : debutSaisonSuivante(base);
  } else {
    // Plante plus ancienne, engrais jamais noté : on le propose dès que la saison le permet.
    date = aujourdhui;
  }
  // Pas d'engrais juste après un rempotage.
  const rempote = etatSoin(plante, "rempotage").dernier;
  if (rempote) {
    const apres = ajouterJours(rempote, SOINS_REGLAGES.pauseApresRempotage);
    if (apres > date) date = apres;
  }
  const report = reportValable(plante, "engrais");
  if (report) date = report;
  return premierJourPermis(date, hemisphere, permis);
}

// Date du prochain rempotage (null si pas de rappel pour cette plante).
export function prochainRempotage(plante, aujourdhui, hemisphere = "nord") {
  const annees = anneesRempotage(plante);
  if (!annees) return null;
  const { dernier } = etatSoin(plante, "rempotage");
  let date = ajouterAnnees(dernier || depart(plante), annees);
  const report = reportValable(plante, "rempotage");
  if (report) date = report;
  return premierJourPermis(date, hemisphere, (saison) => saison === "printemps");
}

export function prochainSoin(plante, soin, aujourdhui, hemisphere = "nord") {
  return soin === "engrais" ? prochainEngrais(plante, aujourdhui, hemisphere) : prochainRempotage(plante, aujourdhui, hemisphere);
}

// Soins à faire aujourd'hui (ou en retard), du plus en retard au plus récent.
export function soinsAFaire(plantes, aujourdhui, hemisphere = "nord") {
  const liste = [];
  for (const plante of plantes) {
    for (const soin of LISTE_SOINS) {
      const date = prochainSoin(plante, soin, aujourdhui, hemisphere);
      if (date && date <= aujourdhui) liste.push({ plante, soin, date, joursRestants: ecartEnJours(aujourdhui, date) });
    }
  }
  return liste.sort((a, b) => a.joursRestants - b.joursRestants || a.plante.nom.localeCompare(b.plante.nom));
}

// Ce qui change dans la plante quand le soin est fait ce jour-là.
export function apresSoin(plante, soin, date) {
  return { [soin]: { dernier: date, report: null } };
}

// Ce qui change quand on repousse le rappel (bouton ⏳).
export function soinRepousse(plante, soin, aujourdhui) {
  const { dernier } = etatSoin(plante, soin);
  return { [soin]: { dernier, report: { de: dernier, au: ajouterJours(aujourdhui, SOINS_REGLAGES.plusTard) } } };
}

// Prévoit les soins des prochains jours (en supposant qu'ils sont faits à la bonne date),
// pour l'agenda et les notifications. Renvoie [[date, ["Monstera : engrais", …]], …].
export function previsionsSoins(plantes, aujourdhui, hemisphere, nombreDeJours) {
  const fin = ajouterJours(aujourdhui, nombreDeJours);
  const parJour = new Map();
  const noter = (date, texte) => {
    if (!parJour.has(date)) parJour.set(date, []);
    parJour.get(date).push(texte);
  };
  for (const p of plantes) {
    let date = prochainEngrais(p, aujourdhui, hemisphere);
    let simulee = p;
    for (let i = 0; date && i < 100; i++) {
      if (date < aujourdhui) date = aujourdhui;
      if (date > fin) break;
      noter(date, `${p.nom} : ${SOINS.engrais.nom.toLowerCase()}`);
      simulee = { ...simulee, ...apresSoin(simulee, "engrais", date) };
      date = prochainEngrais(simulee, aujourdhui, hemisphere);
    }
    const r = prochainRempotage(p, aujourdhui, hemisphere);
    if (r) {
      const jour = r < aujourdhui ? aujourdhui : r;
      if (jour <= fin) noter(jour, `${p.nom} : ${SOINS.rempotage.nom.toLowerCase()}`);
    }
  }
  return [...parJour.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}

// Rythme de l'engrais en mots, pour l'écran. Ex. « printemps : toutes les 3 semaines · été : … ».
export function texteRythme(n) {
  if (n >= 365) return "une fois par an";
  if (n === 7) return "chaque semaine";
  if (n % 7 === 0) return `toutes les ${n / 7} semaines`;
  if (n === 30) return "tous les mois";
  if (n % 30 === 0) return `tous les ${n / 30} mois`;
  return `tous les ${n} jours`;
}
