// Liste des types de plantes et du nombre de jours entre deux arrosages, selon la saison.
// Ces valeurs sont des repères moyens pour des plantes en pot : on peut les modifier ici,
// ou choisir « Tous les X jours » pour une plante en particulier.
//
// Pour ajouter un type : copier une ligne et changer les valeurs.
// « dehors: true » = la plante est proposée « dehors » par défaut (on peut changer pour chaque plante).

export const TYPES_DE_PLANTES = [
  { id: "verte",      nom: "Plante verte d'intérieur (monstera, pothos, ficus…)", emoji: "🪴", jours: { printemps: 7,  ete: 5,  automne: 10, hiver: 14 } },
  { id: "tropicale",  nom: "Plante tropicale (calathea, fougère…)",               emoji: "🌿", jours: { printemps: 4,  ete: 3,  automne: 5,  hiver: 7 } },
  { id: "cactus",     nom: "Cactus",                                               emoji: "🌵", jours: { printemps: 14, ete: 10, automne: 21, hiver: 35 } },
  { id: "succulente", nom: "Plante grasse / succulente (aloe vera, echeveria…)",   emoji: "🪨", jours: { printemps: 10, ete: 7,  automne: 14, hiver: 21 } },
  { id: "resistante", nom: "Plante très résistante (sansevieria, plante ZZ…)",     emoji: "🗡️", jours: { printemps: 14, ete: 10, automne: 21, hiver: 30 } },
  { id: "orchidee",   nom: "Orchidée",                                             emoji: "🌸", jours: { printemps: 7,  ete: 6,  automne: 10, hiver: 14 } },
  { id: "aromatique", nom: "Aromatique en pot (basilic, persil, menthe…)",         emoji: "🌱", jours: { printemps: 3,  ete: 1,  automne: 4,  hiver: 7 } },
  { id: "fleurie",    nom: "Fleurs de balcon (géranium, pétunia…)",                emoji: "🌺", jours: { printemps: 3,  ete: 1,  automne: 4,  hiver: 14 }, dehors: true },
  { id: "agrume",     nom: "Agrume en pot (citronnier, oranger…)",                 emoji: "🍋", jours: { printemps: 5,  ete: 3,  automne: 7,  hiver: 14 } },
  { id: "bonsai",     nom: "Bonsaï",                                               emoji: "🌳", jours: { printemps: 3,  ete: 2,  automne: 4,  hiver: 7 } },
  { id: "potager",    nom: "Légume du potager (tomate, courgette…)",               emoji: "🍅", jours: { printemps: 3,  ete: 2,  automne: 5,  hiver: 14 }, dehors: true },
  { id: "exterieur",  nom: "Arbuste ou plante en pleine terre",                    emoji: "🌲", jours: { printemps: 10, ete: 5,  automne: 14, hiver: 30 }, dehors: true },
];

export const SAISONS = {
  printemps: { nom: "Printemps", emoji: "🌷" },
  ete:       { nom: "Été",       emoji: "☀️" },
  automne:   { nom: "Automne",   emoji: "🍂" },
  hiver:     { nom: "Hiver",     emoji: "❄️" },
};

// Réglages météo (utilisés seulement si une ville est choisie dans les réglages).
export const METEO = {
  chaleur: 30,   // °C : à partir de là, on arrose un jour plus tôt les plantes du dehors
  canicule: 35,  // °C : à partir de là, on arrose aussi un jour plus tôt les plantes d'intérieur
  pluie: 5,      // mm de pluie dans la journée : compte comme un arrosage pour les plantes du dehors
  joursAvance: 3, // on n'avance un arrosage que s'il était prévu dans les 3 prochains jours
  // Le soleil change le seuil de chaleur : en plein soleil, la plante a soif plus tôt.
  soleil: { soleil: -3, "mi-ombre": 0, ombre: 3 }, // °C ajoutés au seuil (ex. plein soleil dehors : 27 °C)
};

// Où est la plante ? « abrite » = dehors mais protégée de la pluie (balcon couvert, sous un auvent…).
export const LIEUX = ["interieur", "abrite", "exterieur"];
export const EXPOSITIONS = {
  soleil:     "plein soleil",
  "mi-ombre": "mi-ombre",
  ombre:      "ombre",
};
