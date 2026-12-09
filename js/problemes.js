// « Ma plante va mal » : liste des problèmes courants, avec une photo d'exemple, les causes
// possibles, quoi faire, et comment l'arrosage est adapté tant que le problème n'est pas réglé.
//
// arrosage.coef : le nombre de jours entre deux arrosages est multiplié par ce nombre
// tant que l'alerte est active (1,5 = arrosages espacés, 0,75 = arrosages rapprochés, 1 = rien ne change).
//
// Les photos sont dans images/problemes/ (copiées dans l'appli : elles s'affichent sans internet).
// Elles viennent de Wikimedia Commons, sous licence libre : auteur et licence sont indiqués
// ci-dessous et affichés sous chaque photo. Les deux dessins (.svg) ont été faits pour l'appli.
//
// Sources des conseils (consultées en décembre 2026) :
//   [RHS-malade]  Royal Horticultural Society, « How to help a poorly houseplant »
//                 https://www.rhs.org.uk/plants/types/houseplants/how-to-help-a-poorly-houseplant
//   [RHS-feuilles] RHS, « Leaf damage on houseplants »
//                 https://www.rhs.org.uk/prevention-protection/leaf-damage-on-houseplants
//   [RHS-insectes] RHS, « Indoor plants sap feeders »
//                 https://www.rhs.org.uk/biodiversity/indoor-plants-sap-feeding-insects
//   [RHS-oidium]  RHS, « Powdery mildews » https://www.rhs.org.uk/advice/profile?pid=253
//   [PSU]         Penn State Extension, « Pest and Disease Problems of Indoor Plants »
//                 https://extension.psu.edu/pest-and-disease-problems-of-indoor-plants
//   [Clemson]     Clemson Extension, « Houseplant Diseases & Disorders »
//                 https://hgic.clemson.edu/factsheet/houseplant-diseases-disorders/
//   [UMN]         University of Minnesota Extension, « Managing insects on indoor plants »
//                 https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const BY_SA_3 = { licence: "CC BY-SA 3.0", lienLicence: "https://creativecommons.org/licenses/by-sa/3.0/deed.fr" };
const BY_SA_4 = { licence: "CC BY-SA 4.0", lienLicence: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr" };

export const PROBLEMES = [
  {
    id: "trop-eau",
    titre: "Trop d'eau",
    emoji: "💦",
    signes: "Feuilles qui jaunissent et deviennent molles, souvent celles du bas. Terre toujours mouillée, parfois une odeur de moisi. La plante peut pencher même si la terre est humide.",
    image: "images/problemes/trop-eau.jpg",
    credit: { auteur: "Saurav9656", ...BY_SA_4, page: COMMONS + "Chinese_evergreen.jpg" },
    causes: [
      "Arrosages trop rapprochés : la terre n'a pas le temps de sécher.",
      "Pot sans trou, ou eau qui reste dans la soucoupe.",
      "Moins de lumière ou de chaleur (en hiver) : la plante boit moins.",
    ],
    conseils: [
      "Arrêtez d'arroser jusqu'à ce que le dessus de la terre soit sec (enfoncez un doigt sur 2 à 3 cm).",
      "Videz l'eau de la soucoupe ou du cache-pot 15 minutes après chaque arrosage.",
      "Si la terre sent mauvais ou que les racines sont brunes et molles : sortez la plante du pot, coupez les racines abîmées et rempotez dans de la terre neuve, dans un pot percé.",
    ],
    arrosage: { coef: 1.5, texte: "Arrosages espacés : moitié plus de jours entre deux arrosages, pour laisser sécher la terre." },
    sources: ["RHS-malade", "Clemson"],
  },
  {
    id: "manque-eau",
    titre: "Manque d'eau",
    emoji: "🏜️",
    signes: "La plante est molle et pend, les feuilles se fanent, se recroquevillent ou sèchent. La terre est sèche et dure, elle se décolle parfois du bord du pot.",
    image: "images/problemes/manque-eau.jpg",
    credit: { auteur: "Victor M. Vicente Selvas", licence: "domaine public", lienLicence: "", page: COMMONS + "Basil_marcida56-horz.jpg" },
    causes: [
      "Arrosages trop espacés, surtout quand il fait chaud.",
      "Petit pot ou pot en terre cuite : la terre sèche vite.",
      "Terre si sèche que l'eau coule sur les côtés sans la mouiller.",
    ],
    conseils: [
      "Arrosez tout de suite. Si la terre est très sèche, posez le pot 20 à 30 minutes dans une bassine d'eau, puis laissez bien égoutter.",
      "Une plante qui a eu soif se redresse en général en quelques heures.",
      "Retirez ensuite les feuilles complètement sèches.",
    ],
    arrosage: { coef: 0.75, texte: "Arrosages rapprochés : un quart de jours en moins entre deux arrosages." },
    sources: ["RHS-malade", "Clemson"],
  },
  {
    id: "pointes-seches",
    titre: "Bouts des feuilles bruns et secs",
    emoji: "🍂",
    signes: "Seules les pointes ou les bords des feuilles brunissent et deviennent secs et cassants. Le reste de la feuille est vert.",
    image: "images/problemes/pointes-seches.svg",
    credit: null,
    causes: [
      "Air trop sec, souvent à cause du chauffage en hiver.",
      "Eau du robinet très calcaire, ou trop d'engrais.",
      "Arrosages irréguliers (terre parfois très sèche).",
    ],
    conseils: [
      "Éloignez la plante des radiateurs.",
      "Augmentez l'humidité : posez le pot sur une soucoupe de billes d'argile mouillées (le fond du pot ne doit pas toucher l'eau), ou regroupez les plantes.",
      "Utilisez de l'eau de pluie ou de l'eau du robinet reposée une nuit.",
      "Vous pouvez couper la partie brune avec des ciseaux propres, en suivant la forme de la feuille.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : arrosez bien à chaque fois, sans laisser la terre sécher complètement." },
    sources: ["RHS-feuilles", "Clemson"],
  },
  {
    id: "chlorose",
    titre: "Feuilles jaunes, nervures vertes",
    emoji: "🟡",
    signes: "Les feuilles (souvent les plus jeunes) deviennent jaune pâle, mais les nervures restent bien vertes.",
    image: "images/problemes/chlorose.jpg",
    credit: { auteur: "Dacnoh", ...BY_SA_3, page: COMMONS + "Capsicum_annuum_clorosis.jpg" },
    causes: [
      "Manque d'engrais (la plante a épuisé sa terre).",
      "Eau trop calcaire : la plante n'arrive plus à prendre le fer de la terre.",
      "Racines abîmées par trop d'eau.",
    ],
    conseils: [
      "Au printemps et en été, donnez un engrais pour plantes vertes ou à fleurs, en suivant la dose de l'étiquette.",
      "Pour les plantes qui aiment les terres acides (agrumes, azalées, hortensias, camélias) : engrais « plantes de terre de bruyère » ou avec du fer, et eau de pluie.",
      "Si la plante est dans le même pot depuis plus de 2 ans, rempotez au printemps.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-feuilles", "PSU"],
  },
  {
    id: "coup-de-soleil",
    titre: "Coup de soleil",
    emoji: "☀️",
    signes: "Grandes taches pâles, beiges ou brunes et sèches, sur les feuilles les plus exposées au soleil (côté fenêtre).",
    image: "images/problemes/coup-de-soleil.jpg",
    credit: { auteur: "Secretlondon", ...BY_SA_4, page: COMMONS + "Sunburnt_rubber_plant_leaf_aug_21.jpg" },
    causes: [
      "Plante déplacée d'un coup au plein soleil (sortie au jardin, nouvelle fenêtre).",
      "Soleil direct derrière une vitre en été, surtout l'après-midi.",
      "Gouttes d'eau sur les feuilles en plein soleil.",
    ],
    conseils: [
      "Reculez la plante de la fenêtre, ou filtrez le soleil avec un voilage.",
      "Pour sortir une plante d'intérieur au jardin, habituez-la petit à petit (quelques jours à l'ombre d'abord).",
      "Les taches ne partent pas : coupez les feuilles très abîmées, les nouvelles pousseront saines.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas. Arrosez la terre, pas les feuilles." },
    sources: ["RHS-feuilles"],
  },
  {
    id: "manque-lumiere",
    titre: "Manque de lumière",
    emoji: "🌑",
    signes: "Tiges longues, fines et molles, avec beaucoup d'espace entre les feuilles. Feuilles petites et pâles. La plante penche vers la fenêtre.",
    image: "images/problemes/manque-lumiere.jpg",
    credit: { auteur: "சஞ்சீவி சிவகுமார்", ...BY_SA_4, page: COMMONS + "Etiolation_of_plants.JPG" },
    causes: [
      "Plante trop loin d'une fenêtre, ou pièce sombre.",
      "Jours courts en hiver.",
    ],
    conseils: [
      "Rapprochez la plante d'une fenêtre lumineuse (sans soleil brûlant pour les plantes d'ombre).",
      "Tournez le pot d'un quart de tour chaque semaine pour qu'elle pousse droit.",
      "Au printemps, vous pouvez couper les tiges trop longues : elles repousseront plus fournies.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas. Avec peu de lumière la plante boit moins : vérifiez que la terre a séché avant d'arroser." },
    sources: ["RHS-malade", "Clemson"],
  },
  {
    id: "chute-feuilles",
    titre: "Feuilles qui tombent d'un coup",
    emoji: "🍃",
    signes: "La plante perd beaucoup de feuilles en peu de jours, souvent encore vertes ou à peine jaunies. Fréquent chez le ficus.",
    image: "images/problemes/chute-feuilles.svg",
    credit: null,
    causes: [
      "Changement de place, de lumière ou de température (déménagement, plante qui vient d'être achetée).",
      "Courant d'air froid (porte, fenêtre ouverte en hiver) ou radiateur tout proche.",
      "Trop ou pas assez d'eau.",
    ],
    conseils: [
      "Ne bougez plus la plante : trouvez-lui une place lumineuse, sans courant d'air, et laissez-la s'habituer.",
      "Touchez la terre : trempée, voyez « Trop d'eau » ; sèche et dure, voyez « Manque d'eau ».",
      "En général, de nouvelles feuilles repoussent après quelques semaines.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : n'arrosez que si la terre a séché en surface." },
    sources: ["Clemson", "PSU"],
  },
  {
    id: "cochenilles",
    titre: "Petites boules blanches cotonneuses",
    emoji: "🐛",
    signes: "Petits amas blancs comme du coton à l'aisselle des feuilles, sous les feuilles ou sur les tiges. Les feuilles peuvent devenir collantes.",
    image: "images/problemes/cochenilles.jpg",
    credit: { auteur: "Alexlutor", ...BY_SA_3, page: COMMONS + "Mealybugs_feeding_on_hibiscus_plant.jpg" },
    causes: ["Cochenilles farineuses : petits insectes qui sucent la sève, souvent arrivés avec une nouvelle plante."],
    conseils: [
      "Isolez la plante pour protéger les autres.",
      "Retirez les cochenilles une à une avec un coton-tige imbibé d'alcool ménager ou d'alcool à 70°.",
      "Recommencez chaque semaine pendant un mois : il en reste souvent de cachées.",
      "Si la plante est très envahie, mieux vaut parfois s'en séparer.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-insectes", "UMN"],
  },
  {
    id: "araignees-rouges",
    titre: "Fines toiles, feuilles piquées de points clairs",
    emoji: "🕸️",
    signes: "Feuilles ternes, couvertes de minuscules points jaunâtres. De très fines toiles entre les feuilles et les tiges. Fréquent en air sec et chaud.",
    image: "images/problemes/araignees-rouges.jpg",
    credit: { auteur: "Rasbak", ...BY_SA_3, page: COMMONS + "Spint_(Tetranychus_urticae)_op_paprika.jpg" },
    causes: ["Araignées rouges (acariens minuscules), qui aiment l'air sec, notamment près du chauffage."],
    conseils: [
      "Isolez la plante.",
      "Douchez le feuillage (dessus et dessous des feuilles) à l'eau tiède, en protégeant la terre.",
      "Augmentez l'humidité autour de la plante et éloignez-la des radiateurs.",
      "Coupez les feuilles très abîmées. Recommencez la douche chaque semaine pendant quelques semaines.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-insectes", "UMN"],
  },
  {
    id: "pucerons",
    titre: "Petits insectes verts ou noirs sur les pousses",
    emoji: "🐜",
    signes: "Groupes de petits insectes (verts, noirs ou gris) sur les jeunes pousses et sous les feuilles. Feuilles collantes ou déformées.",
    image: "images/problemes/pucerons.jpg",
    credit: { auteur: "Lamiot", ...BY_SA_3, page: COMMONS + "Aphids_on_nasturtium_stem_1728.JPG" },
    causes: ["Pucerons, attirés par les pousses tendres, surtout au printemps."],
    conseils: [
      "Écrasez-les avec les doigts ou passez la plante sous un jet d'eau.",
      "Si besoin, pulvérisez de l'eau avec un peu de savon noir (une cuillère à café par litre), puis rincez quelques heures plus tard.",
      "Dehors, les coccinelles et les oiseaux en mangent beaucoup : évitez les insecticides.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-insectes", "UMN"],
  },
  {
    id: "moucherons",
    titre: "Petits moucherons noirs autour du pot",
    emoji: "🦟",
    signes: "Petites mouches noires qui volent autour de la plante ou marchent sur la terre, surtout quand on arrose.",
    image: "images/problemes/moucherons.jpg",
    credit: { auteur: "Python (Peter Rühr)", licence: "CC BY 3.0", lienLicence: "https://creativecommons.org/licenses/by/3.0/deed.fr", page: COMMONS + "Trauerfliege.JPG" },
    causes: ["Mouches des terreaux (sciarides) : leurs larves vivent dans une terre qui reste humide."],
    conseils: [
      "Laissez sécher le dessus de la terre entre deux arrosages : les larves ne supportent pas la terre sèche.",
      "Posez un piège jaune collant près du pot pour attraper les adultes.",
      "Vous pouvez couvrir la terre de 1 cm de sable ou de gravier fin.",
      "Ces moucherons sont gênants mais rarement dangereux pour une plante adulte.",
    ],
    arrosage: { coef: 1.25, texte: "Arrosages un peu espacés (un quart de jours en plus), pour que la terre sèche en surface." },
    sources: ["RHS-insectes", "UMN"],
  },
  {
    id: "oidium",
    titre: "Poudre blanche sur les feuilles",
    emoji: "🤍",
    signes: "Couche blanche ou grise, comme de la farine, sur le dessus des feuilles. Elle part en partie quand on la frotte.",
    image: "images/problemes/oidium.jpg",
    credit: { auteur: "Dmitry Brant", ...BY_SA_4, page: COMMONS + "Powdery_mildew_9.jpg" },
    causes: ["Oïdium : un champignon qui aime les plantes serrées, l'air qui ne circule pas et les racines au sec."],
    conseils: [
      "Coupez et jetez (pas au compost) les feuilles atteintes.",
      "Aérez : espacez les plantes, évitez les coins sans air.",
      "Arrosez au pied, sans mouiller les feuilles.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : arrosez la terre, jamais les feuilles." },
    sources: ["RHS-oidium", "PSU"],
  },
];

export const SOURCES = {
  "RHS-malade": { nom: "RHS : aider une plante d'intérieur malade (en anglais)", lien: "https://www.rhs.org.uk/plants/types/houseplants/how-to-help-a-poorly-houseplant" },
  "RHS-feuilles": { nom: "RHS : feuilles abîmées des plantes d'intérieur (en anglais)", lien: "https://www.rhs.org.uk/prevention-protection/leaf-damage-on-houseplants" },
  "RHS-insectes": { nom: "RHS : insectes suceurs des plantes d'intérieur (en anglais)", lien: "https://www.rhs.org.uk/biodiversity/indoor-plants-sap-feeding-insects" },
  "RHS-oidium": { nom: "RHS : oïdium (en anglais)", lien: "https://www.rhs.org.uk/advice/profile?pid=253" },
  PSU: { nom: "Penn State Extension : maladies et parasites des plantes d'intérieur (en anglais)", lien: "https://extension.psu.edu/pest-and-disease-problems-of-indoor-plants" },
  Clemson: { nom: "Clemson Extension : maladies des plantes d'intérieur (en anglais)", lien: "https://hgic.clemson.edu/factsheet/houseplant-diseases-disorders/" },
  UMN: { nom: "Université du Minnesota : insectes des plantes d'intérieur (en anglais)", lien: "https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants" },
};

export function problemeDe(id) {
  return PROBLEMES.find((p) => p.id === id) ?? null;
}
