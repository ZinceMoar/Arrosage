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

// Nombre de « fautes » (lettre en trop, en moins, changée ou deux lettres inversées)
// pour passer de a à b.
function ecart(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

// Fautes acceptées selon la longueur de ce qu'on a tapé.
const fautesPermises = (longueur) => (longueur < 3 ? 0 : longueur < 6 ? 1 : longueur < 9 ? 2 : 3);

// Plus petit nombre de fautes entre ce qu'on a tapé et le nom de la plante
// (ou un de ses mots, ou leur début si on n'a pas fini de taper).
function fautes(t, nom) {
  const formes = [nom, nom.replace(/\s*\(.*\)$/, ""), ...nom.split(/[\s()'-]+/)].filter(Boolean);
  let mini = Infinity;
  for (const forme of formes) {
    for (const k of [t.length - 1, t.length, t.length + 1, forme.length]) {
      if (k > 0 && k <= forme.length) mini = Math.min(mini, ecart(t, forme.slice(0, k)));
    }
  }
  return mini;
}

// Vrai si un mot du nom commence par la même lettre que le texte et contient ensuite
// les autres lettres dans l'ordre, avec une ou deux lettres sautées au début (« ro » → Rhododendron, « mostera » → Monstera).
function lettresDansLOrdre(t, nom) {
  return nom.split(/[\s()'-]+/).some((mot) => {
    if (mot[0] !== t[0]) return false;
    const debut = mot.slice(0, t.length + (t.length < 4 ? 1 : 2));
    let i = 1;
    for (const lettre of debut.slice(1)) if (lettre === t[i]) i++;
    return i >= t.length;
  });
}

// Plantes proposées pour ce qu'on a tapé, des plus sûres aux moins sûres :
// 1) le nom ou un de ses mots commence par le texte ; 2) le texte est ailleurs dans le nom (dès 3 lettres) ;
// 3) le nom ressemble au texte malgré des fautes d'orthographe (« rodhodendron » → Rhododendron),
//    ou contient ses lettres dans l'ordre avec une lettre sautée (« ro » → Rhododendron).
export function chercher(texte) {
  const t = simplifier(texte);
  if (!t) return CATALOGUE;
  const permises = fautesPermises(t.length);
  const notees = [];
  for (const p of CATALOGUE) {
    const nom = simplifier(p.nom);
    let note;
    if (nom.startsWith(t)) note = 0;
    else if (nom.split(/[\s(-]+/).some((mot) => mot.startsWith(t))) note = 1;
    else if (t.length >= 3 && nom.includes(t)) note = 2;
    else {
      const f = permises > 0 ? fautes(t, nom) : Infinity;
      // À fautes égales, les noms dont le début ressemble au texte passent en premier.
      const auDebut = permises > 0 && [t.length - 1, t.length, t.length + 1]
        .some((k) => k > 0 && ecart(t, nom.slice(0, k)) <= f);
      if (f <= permises) note = 2 + f + (auDebut ? 0 : 0.6);
      else if (t.length >= 2 && lettresDansLOrdre(t, nom)) note = 2.5;
    }
    if (note !== undefined) notees.push({ p, note });
  }
  // Le tri garde l'ordre alphabétique à note égale.
  notees.sort((a, b) => a.note - b.note);
  // S'il y a des plantes bien écrites, on n'ajoute que quelques ressemblances.
  const exactes = notees.filter((x) => x.note <= 2);
  const proches = notees.filter((x) => x.note > 2).slice(0, exactes.length ? 5 : 8);
  return [...exactes, ...proches].map((x) => x.p);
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
