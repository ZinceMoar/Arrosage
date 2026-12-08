// Liste de plantes courantes proposée quand on tape le nom d'une plante.
// Chaque plante est rangée dans un des types de plantes.js : quand on la choisit,
// le type est rempli tout seul.
//
// Pour ajouter une plante : ajouter son nom dans la liste du bon type.

const PAR_TYPE = {
  verte: [
    "Monstera", "Pothos", "Ficus", "Ficus lyrata", "Ficus elastica (caoutchouc)", "Philodendron",
    "Yucca", "Dracaena", "Chlorophytum (plante araignée)", "Kentia", "Areca", "Pilea",
    "Schefflera", "Croton", "Alocasia", "Dieffenbachia", "Aglaonema", "Syngonium",
    "Bégonia", "Hoya", "Lierre", "Tradescantia", "Strelitzia (oiseau de paradis)",
    "Palmier d'intérieur", "Anthurium", "Spathiphyllum (fleur de lune)",
    "Poinsettia (étoile de Noël)", "Saintpaulia (violette africaine)", "Amaryllis", "Oxalis",
  ],
  tropicale: [
    "Calathea", "Maranta", "Fougère", "Fougère de Boston", "Capillaire", "Fittonia",
    "Broméliacée", "Ctenanthe", "Peperomia", "Plante carnivore",
    "Asparagus (fougère asperge)",
  ],
  cactus: [
    "Cactus", "Cactus de Noël", "Opuntia (figuier de Barbarie)", "Echinocactus (coussin de belle-mère)",
    "Mammillaria", "Cierge",
  ],
  succulente: [
    "Aloe vera", "Echeveria", "Crassula (arbre de jade)", "Kalanchoe", "Haworthia",
    "Sedum", "Sempervivum (joubarbe)", "Euphorbe", "Agave", "Lithops (plante caillou)",
    "Graptopetalum", "Senecio (collier de perles)", "Pachypodium",
    "Rhipsalis",
  ],
  resistante: [
    "Sansevieria (langue de belle-mère)", "Plante ZZ (Zamioculcas)", "Aspidistra",
    "Beaucarnea (pied d'éléphant)", "Cycas",
  ],
  orchidee: [
    "Orchidée", "Phalaenopsis", "Cymbidium", "Dendrobium", "Vanda", "Oncidium",
  ],
  aromatique: [
    "Basilic", "Persil", "Menthe", "Ciboulette", "Coriandre", "Thym", "Romarin",
    "Sauge", "Origan", "Aneth", "Estragon", "Mélisse", "Laurier-sauce", "Verveine citronnelle",
    "Cerfeuil", "Sarriette", "Citronnelle",
  ],
  fleurie: [
    "Géranium", "Pétunia", "Surfinia", "Bégonia de balcon", "Impatiens", "Lavande",
    "Hortensia", "Rosier en pot", "Chrysanthème", "Cyclamen", "Pensée", "Primevère",
    "Dipladenia", "Bougainvillier", "Fuchsia", "Œillet", "Verveine", "Capucine",
    "Lobélia", "Bacopa", "Jasmin", "Hibiscus", "Azalée", "Rose du désert",
    "Dahlia", "Marguerite", "Gazania", "Œillet d'Inde (tagète)", "Zinnia", "Cosmos", "Gerbera",
    "Calibrachoa", "Hellébore (rose de Noël)", "Bruyère", "Agapanthe", "Pivoine",
  ],
  agrume: [
    "Citronnier", "Oranger", "Mandarinier", "Kumquat", "Calamondin", "Pamplemoussier", "Combava",
    "Limettier (citron vert)",
  ],
  bonsai: [
    "Bonsaï", "Bonsaï ficus", "Bonsaï orme de Chine", "Bonsaï érable du Japon", "Bonsaï genévrier",
  ],
  potager: [
    "Tomate", "Tomate cerise", "Courgette", "Concombre", "Poivron", "Piment", "Aubergine",
    "Salade", "Radis", "Fraisier", "Haricot", "Petits pois", "Carotte", "Épinard",
    "Potiron", "Melon", "Framboisier",
    "Oignon", "Poireau", "Chou", "Betterave", "Blette", "Mâche", "Roquette", "Pomme de terre",
    "Groseillier", "Cassissier",
  ],
  exterieur: [
    "Olivier", "Laurier-rose", "Buis", "Bambou", "Rosier", "Photinia", "Pittosporum",
    "Thuya", "Lilas", "Camélia", "Palmier d'extérieur", "Glycine", "Vigne", "Figuier",
    "Pommier", "Érable du Japon", "Graminée",
    "Rhododendron", "Pieris", "Skimmia", "Myrtillier", "Laurier-cerise (laurier-palme)",
    "Forsythia", "Seringat", "Weigela", "Spirée", "Fusain", "Houx", "Troène", "Éléagnus",
    "Céanothe", "Abélia", "Cornouiller", "Magnolia", "Mimosa", "Cerisier", "Poirier", "Prunier",
    "Abricotier", "Pêcher", "Noisetier", "Clématite", "Chèvrefeuille", "Jasmin étoilé",
  ],
};

export const CATALOGUE = Object.entries(PAR_TYPE)
  .flatMap(([type, noms]) => noms.map((nom) => ({ nom, type })))
  .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

// Met en minuscules et enlève les accents, pour que « begonia » trouve « Bégonia ».
export const simplifier = (texte) =>
  texte.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").toLowerCase().trim();

// Plantes de la liste dont un mot commence par ce qu'on a tapé.
export function chercher(texte) {
  const t = simplifier(texte);
  if (!t) return CATALOGUE;
  return CATALOGUE.filter((p) => {
    const nom = simplifier(p.nom);
    return nom.startsWith(t) || nom.split(/[\s(-]+/).some((mot) => mot.startsWith(t));
  }).sort((a, b) => simplifier(b.nom).startsWith(t) - simplifier(a.nom).startsWith(t));
}

// Retrouve la plante de la liste qui correspond au nom donné,
// même si on a ajouté quelque chose après (« Monstera du salon » → Monstera).
export function reconnaitre(nom) {
  const t = simplifier(nom);
  if (!t) return null;
  let meilleure = null;
  for (const p of CATALOGUE) {
    const n = simplifier(p.nom);
    const court = simplifier(p.nom.replace(/\s*\(.*\)$/, ""));
    for (const forme of [n, court]) {
      if ((t === forme || t.startsWith(forme + " ")) && (!meilleure || forme.length > meilleure.longueur)) {
        meilleure = { ...p, longueur: forme.length };
      }
    }
  }
  return meilleure && { nom: meilleure.nom, type: meilleure.type };
}
