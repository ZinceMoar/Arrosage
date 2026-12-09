// Liste des types de plantes et du nombre de jours entre deux arrosages, selon la saison.
// Ces valeurs sont des repères moyens pour des plantes en pot de taille moyenne (sauf « Arbuste ou
// plante en pleine terre », pensé pour la pleine terre) : on peut les modifier ici,
// ou choisir « Tous les X jours » pour une plante en particulier.
//
// Pour ajouter un type : copier une ligne et changer les valeurs.
// « dehors: true » = la plante est proposée « dehors » par défaut (on peut changer pour chaque plante).
// « pleineTerre: true » = les jours indiqués sont pour la pleine terre (et non pour un pot).

export const TYPES_DE_PLANTES = [
  { id: "verte",      nom: "Plante verte d'intérieur (monstera, pothos, ficus…)", emoji: "🪴", jours: { printemps: 7,  ete: 5,  automne: 10, hiver: 14 } },
  { id: "tropicale",  nom: "Plante tropicale (calathea, fougère…)",               emoji: "🌿", jours: { printemps: 4,  ete: 3,  automne: 5,  hiver: 7 } },
  { id: "cactus",     nom: "Cactus",                                               emoji: "🌵", jours: { printemps: 14, ete: 10, automne: 21, hiver: 35 } },
  { id: "succulente", nom: "Plante grasse / succulente (aloe vera, echeveria…)",   emoji: "🪷", jours: { printemps: 10, ete: 7,  automne: 14, hiver: 21 } },
  { id: "resistante", nom: "Plante très résistante (sansevieria, plante ZZ…)",     emoji: "💪", jours: { printemps: 14, ete: 10, automne: 21, hiver: 30 } },
  { id: "orchidee",   nom: "Orchidée",                                             emoji: "🌸", jours: { printemps: 7,  ete: 6,  automne: 10, hiver: 14 } },
  { id: "aromatique", nom: "Aromatique en pot (basilic, persil, menthe…)",         emoji: "🌱", jours: { printemps: 3,  ete: 1,  automne: 4,  hiver: 7 } },
  { id: "fleurie",    nom: "Fleurs de balcon (géranium, pétunia…)",                emoji: "🌺", jours: { printemps: 3,  ete: 1,  automne: 4,  hiver: 14 }, dehors: true },
  { id: "agrume",     nom: "Agrume en pot (citronnier, oranger…)",                 emoji: "🍋", jours: { printemps: 5,  ete: 3,  automne: 7,  hiver: 14 } },
  { id: "bonsai",     nom: "Bonsaï",                                               emoji: "🎍", jours: { printemps: 3,  ete: 2,  automne: 4,  hiver: 7 } },
  { id: "potager",    nom: "Légume du potager (tomate, courgette…)",               emoji: "🍅", jours: { printemps: 3,  ete: 2,  automne: 5,  hiver: 14 }, dehors: true },
  { id: "exterieur",  nom: "Arbuste ou plante en pleine terre",                    emoji: "🌳", jours: { printemps: 10, ete: 5,  automne: 14, hiver: 30 }, dehors: true, pleineTerre: true },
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
  // Dehors, un pot chauffe vite au soleil ; la pleine terre reste plus fraîche.
  pot: -2,          // °C ajoutés au seuil pour une plante en pot dehors
  pleineTerre: 3,   // °C ajoutés au seuil pour une plante en pleine terre
};

// En pot ou en pleine terre : le nombre de jours entre deux arrosages est multiplié par ces valeurs.
// Moins de terre = elle sèche plus vite = on arrose plus souvent (valeur plus petite que 1).
export const CULTURE = {
  pleineTerre: 1.5, // en pleine terre, la terre garde l'eau plus longtemps qu'en pot
  taille: { petit: 0.7, moyen: 1, grand: 1.3 },  // taille du pot
  terreCuite: 0.8,  // la terre cuite laisse s'évaporer l'eau par les côtés
  sansTrou: 1.25,   // pas de trou au fond : l'eau reste au fond, on attend un peu plus (et on arrose moins à la fois)
};
export const CULTURES = ["pot", "pleine-terre"];
export const TAILLES_POT = {
  petit: "petit pot (moins de 15 cm)",
  moyen: "pot moyen (15 à 30 cm)",
  grand: "grand pot ou bac (plus de 30 cm)",
};
export const MATIERES_POT = {
  autre: "plastique, céramique émaillée ou autre",
  "terre-cuite": "terre cuite",
};

// Où est la plante ? « abrite » = dehors mais protégée de la pluie (balcon couvert, sous un auvent…).
export const LIEUX = ["interieur", "abrite", "exterieur"];
export const EXPOSITIONS = {
  soleil:     "plein soleil",
  "mi-ombre": "mi-ombre",
  ombre:      "ombre",
};

// Besoin en eau propre à une plante de la liste (js/catalogue.js), comparé aux autres plantes de son type.
// Le nombre de jours entre deux arrosages est multiplié par ces valeurs, avant le pot, la météo et les reports.
// Exemple : plante tropicale tous les 10 jours → « plus souvent » tous les 8 jours, « moins souvent » tous les 12 ou 13 jours.
export const BESOIN_EN_EAU = {
  plus:   { coef: 0.8,  texte: "arrosée un peu plus souvent que les autres plantes de ce type" },
  normal: { coef: 1,    texte: "" },
  moins:  { coef: 1.25, texte: "arrosée un peu moins souvent que les autres plantes de ce type" },
};

// Apprentissage par plante : quand on repousse un arrosage (terre encore humide), l'appli apprend
// que cette plante peut attendre plus longtemps. Le nombre de jours conseillé est multiplié par
// un coefficient appris, entre « min » et « max ».
export const APPRENTISSAGE = {
  poids: 0.5, // à chaque arrosage repoussé, on fait la moitié du chemin vers ce qui a été observé
  min: 1,     // jamais plus souvent que conseillé (trop d'eau est le premier danger pour une plante)
  max: 2,     // au plus deux fois plus de jours entre deux arrosages
};
