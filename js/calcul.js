// Calculs de dates : saison du jour, prochain arrosage, plantes à arroser.
// Les dates sont gérées au format « AAAA-MM-JJ » (ex. 2026-12-07) pour éviter les soucis d'heure.

import { TYPES_DE_PLANTES } from "./plantes.js";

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
export function intervalle(plante, saison) {
  if (plante.joursPerso) return plante.joursPerso;
  return typeDe(plante).jours[saison];
}

// Date du prochain arrosage : dernier arrosage + nombre de jours de la saison actuelle.
export function prochainArrosage(plante, aujourdhui, hemisphere) {
  const saison = saisonDe(aujourdhui, hemisphere);
  return ajouterJours(plante.dernierArrosage, intervalle(plante, saison));
}

// Renvoie les plantes avec leur prochaine date et le nombre de jours restants
// (0 = aujourd'hui, négatif = en retard), triées de la plus urgente à la moins urgente.
export function planning(plantes, aujourdhui, hemisphere) {
  return plantes
    .map((p) => {
      const prochaine = prochainArrosage(p, aujourdhui, hemisphere);
      return { plante: p, prochaine, joursRestants: ecartEnJours(aujourdhui, prochaine) };
    })
    .sort((a, b) => a.joursRestants - b.joursRestants || a.plante.nom.localeCompare(b.plante.nom));
}

// Prévoit les arrosages des prochains jours (en supposant qu'on arrose à chaque fois à la bonne date).
// Sert à créer les rappels dans l'agenda du téléphone.
export function previsions(plantes, aujourdhui, hemisphere, nombreDeJours = 365) {
  const fin = ajouterJours(aujourdhui, nombreDeJours);
  const parJour = new Map();
  for (const p of plantes) {
    let date = prochainArrosage(p, aujourdhui, hemisphere);
    if (date < aujourdhui) date = aujourdhui;
    while (date <= fin) {
      if (!parJour.has(date)) parJour.set(date, []);
      parJour.get(date).push(p.nom);
      date = ajouterJours(date, intervalle(p, saisonDe(date, hemisphere)));
    }
  }
  return [...parJour.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}
