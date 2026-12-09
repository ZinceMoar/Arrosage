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

// Besoin en eau de certaines plantes, comparé aux autres plantes de LEUR type (voir BESOIN_EN_EAU dans plantes.js) :
// « plus » = un peu plus souvent (−20 % de jours), « moins » = un peu moins souvent (+25 % de jours).
// Les plantes absentes de cette liste sont « normales » : elles suivent leur type sans changement.
//
// Sources :
//   - MBG = Plant Finder du jardin botanique du Missouri (missouribotanicalgarden.org/PlantFinder),
//     rubrique « Water » (dry / medium / wet) et conseils de culture. « MBG ✓ » = fiche relue le 9 déc. 2026.
//   - Conseil courant = ce que disent la plupart des fiches de jardineries et sites horticoles français,
//     pour les plantes que le MBG ne décrit pas ou dont la fiche n'a pas pu être relue.
// Pour changer une plante : modifier "plus" / "moins", ou supprimer sa ligne pour la remettre « normale ».
const BESOINS = {
  // Plantes vertes (repère : monstera, pothos, ficus, qui sèchent un peu entre deux arrosages)
  "Spathiphyllum (fleur de lune)": "plus", // MBG ✓ « Medium », terre régulièrement humide ; fane vite si elle a soif (conseil courant)
  "Yucca": "moins",                        // conseil courant : supporte la sécheresse, craint l'excès d'eau

  // Plantes tropicales (repère : calathea, fougères, terre toujours un peu humide)
  "Plante carnivore": "plus",              // MBG ✓ Sarracenia « Wet » : terre détrempée en permanence
  "Capillaire": "plus",                    // conseil courant : ne supporte pas de sécher, même un peu
  "Peperomia": "moins",                    // MBG ✓ « Medium », laisser presque sécher en surface, pourrit si trop humide
  "Broméliacée": "moins",                  // conseil courant : eau dans le cœur de la plante, terre à peine humide
  "Asparagus (fougère asperge)": "moins",  // conseil courant : racines charnues qui gardent l'eau

  // Cactus (repère : terre sèche longtemps)
  "Cactus de Noël": "plus",                // MBG ✓ Schlumbergera « Dry to medium », « ne pas laisser la terre sécher complètement »

  // Plantes grasses (repère : aloe vera, echeveria)
  "Rhipsalis": "plus",                     // conseil courant : cactus des forêts, comme le cactus de Noël
  "Lithops (plante caillou)": "moins",     // conseil courant : très peu d'eau, presque rien en hiver

  // Plantes très résistantes (repère : sansevieria, ZZ, qui supportent l'oubli)
  "Cycas": "plus",                         // MBG ✓ « Medium », « humidité régulière, la surface sèche presque entre deux arrosages »

  // Orchidées (repère : phalaenopsis)
  "Vanda": "plus",                         // conseil courant : racines à l'air, qui sèchent très vite

  // Aromatiques (repère : basilic, persil, qui aiment une terre fraîche)
  "Menthe": "plus",                        // conseil courant : aime une terre toujours humide
  "Thym": "moins",                         // conseil courant : plante méditerranéenne, craint l'excès d'eau
  "Romarin": "moins",                      // MBG ✓ « Dry to medium », résiste bien à la sécheresse
  "Sauge": "moins",                        // conseil courant : plante méditerranéenne
  "Origan": "moins",                       // conseil courant : plante méditerranéenne
  "Sarriette": "moins",                    // conseil courant : plante méditerranéenne
  "Laurier-sauce": "moins",                // conseil courant : arbuste méditerranéen

  // Fleurs de balcon (repère : géranium, pétunia)
  "Hortensia": "plus",                     // MBG ✓ « Medium » ; grand besoin d'eau, fane au soleil (conseil courant)
  "Lavande": "moins",                      // conseil courant : plante méditerranéenne, craint l'excès d'eau
  "Rose du désert": "moins",               // conseil courant : plante grasse (Adenium), tronc qui garde l'eau
  "Bougainvillier": "moins",               // conseil courant : fleurit mieux un peu au sec
  "Gazania": "moins",                      // conseil courant : supporte la sécheresse

  // Bonsaïs (repère : bonsaï ficus, orme)
  "Bonsaï genévrier": "moins",             // conseil courant : conifère, laisser sécher un peu la surface

  // Potager (repère : tomate, courgette)
  "Salade": "plus",                        // conseil courant : racines courtes, monte en graines si elle a soif
  "Radis": "plus",                         // conseil courant : devient creux et piquant s'il manque d'eau
  "Oignon": "moins",                       // conseil courant : peu d'eau, surtout en fin de culture

  // Arbustes et pleine terre (repère : arbustes de jardin)
  "Bambou": "plus",                        // MBG ✓ Phyllostachys : sol « moist » ; conseil courant : très gourmand en eau
  "Myrtillier": "plus",                    // conseil courant : racines courtes, terre toujours fraîche
  "Olivier": "moins",                      // MBG ✓ « résiste à la sécheresse une fois installé »
  "Laurier-rose": "moins",                 // conseil courant : arbuste méditerranéen
  "Mimosa": "moins",                       // conseil courant : supporte la sécheresse
  "Céanothe": "moins",                     // conseil courant : craint l'humidité, supporte la sécheresse
  "Éléagnus": "moins",                     // conseil courant : très résistant à la sécheresse
};

export const CATALOGUE = Object.entries(PAR_TYPE)
  .flatMap(([type, noms]) => noms.map((nom) => ({ nom, type, besoin: BESOINS[nom] ?? "normal" })))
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
// Le résultat est gardé en mémoire : cette fonction sert aussi à chaque calcul de date.
const dejaReconnues = new Map();
export function reconnaitre(nom) {
  if (typeof nom !== "string") return null;
  if (!dejaReconnues.has(nom)) dejaReconnues.set(nom, chercherNomConnu(nom));
  return dejaReconnues.get(nom);
}

function chercherNomConnu(nom) {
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
  return meilleure && { nom: meilleure.nom, type: meilleure.type, besoin: meilleure.besoin };
}

// Noms latins souvent donnés par Google Lens → nom de la liste (seulement ceux qui diffèrent du nom de la liste).
const NOMS_LATINS = {
  "epipremnum": "Pothos", "scindapsus": "Pothos", "hedera": "Lierre", "zamioculcas": "Plante ZZ (Zamioculcas)",
  "dracaena trifasciata": "Sansevieria (langue de belle-mère)", "schlumbergera": "Cactus de Noël",
  "strelitzia": "Strelitzia (oiseau de paradis)", "crassula ovata": "Crassula (arbre de jade)",
  "chamaedorea": "Palmier d'intérieur", "howea": "Kentia", "dypsis": "Areca", "nephrolepis": "Fougère de Boston",
  "adiantum": "Capillaire", "ocimum": "Basilic", "mentha": "Menthe", "rosmarinus": "Romarin",
  "salvia rosmarinus": "Romarin", "thymus": "Thym", "petroselinum": "Persil", "lavandula": "Lavande",
  "rosa": "Rosier", "hydrangea": "Hortensia", "olea": "Olivier", "solanum lycopersicum": "Tomate",
  "citrus limon": "Citronnier", "citrus sinensis": "Oranger", "pelargonium": "Géranium",
  "phalaenopsis": "Phalaenopsis", "euphorbia pulcherrima": "Poinsettia (étoile de Noël)",
  "adenium": "Rose du désert", "hippeastrum": "Amaryllis", "aspidistra": "Aspidistra",
  "beaucarnea": "Beaucarnea (pied d'éléphant)", "senecio rowleyanus": "Senecio (collier de perles)",
  "curio rowleyanus": "Senecio (collier de perles)", "lithops": "Lithops (plante caillou)",
  "camellia": "Camélia", "nerium": "Laurier-rose", "laurus": "Laurier-sauce", "buxus": "Buis",
  "acer palmatum": "Érable du Japon", "fragaria": "Fraisier", "ficus benjamina": "Ficus",
};

// Retrouve une plante de la liste dans un texte reçu d'une autre appli (Google Lens…),
// par exemple « Monstera deliciosa », « Lierre commun – Wikipédia » ou un lien de recherche Google.
// Le texte est seulement comparé aux noms de la liste : il n'est jamais affiché tel quel.
// Renvoie { plante, texte } : plante = celle de la liste (ou null), texte = le nom lisible trouvé.
export function trouverDansTexte(brut) {
  if (typeof brut !== "string") return { plante: null, texte: "" };
  const morceaux = [];
  // Liens : on garde ce qui a été cherché (« ?q=monstera+deliciosa »), pas l'adresse elle-même.
  const sansLiens = brut.replace(/https?:\/\/\S+/g, (lien) => {
    try {
      const u = new URL(lien);
      for (const cle of ["q", "text", "query"]) if (u.searchParams.get(cle)) morceaux.push(u.searchParams.get(cle));
    } catch {}
    return "\n";
  });
  const lignes = sansLiens.split(/[\n\r]+/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  morceaux.unshift(...lignes);

  let meilleure = null;
  for (const morceau of morceaux) {
    const t = ` ${simplifier(morceau).replace(/[^a-z0-9]+/g, " ")} `;
    for (const p of CATALOGUE) {
      const n = simplifier(p.nom);
      const formes = [n, n.replace(/\s*\(.*\)$/, ""), (n.match(/\((.*)\)/) ?? [])[1]];
      for (const forme of formes) {
        const f = forme && forme.replace(/[^a-z0-9]+/g, " ").trim();
        if (f && t.includes(` ${f} `) && (!meilleure || f.length > meilleure.longueur)) {
          meilleure = { plante: p, longueur: f.length };
        }
      }
    }
  }
  // Noms latins (un nom latin plus précis l'emporte : « Dracaena trifasciata » = Sansevieria).
  {
    for (const morceau of morceaux) {
      const t = ` ${simplifier(morceau).replace(/[^a-z0-9]+/g, " ")} `;
      for (const [latin, nom] of Object.entries(NOMS_LATINS)) {
        const p = CATALOGUE.find((x) => x.nom === nom);
        if (p && t.includes(` ${latin} `) && (!meilleure || latin.length > meilleure.longueur)) {
          meilleure = { plante: p, longueur: latin.length };
        }
      }
    }
  }
  // Rien trouvé : on propose la première ligne (raccourcie), pour chercher à partir de là.
  const texte = (morceaux[0] ?? "").replace(/\s*[–—|-]\s.*$/, "").slice(0, 60).trim();
  return { plante: meilleure?.plante ?? null, texte };
}
