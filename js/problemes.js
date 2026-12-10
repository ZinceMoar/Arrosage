// « Ma plante va mal » : liste des problèmes courants, avec une photo d'exemple, les causes
// possibles, quoi faire, et comment l'arrosage est adapté tant que le problème n'est pas réglé.
//
// arrosage.coef : le nombre de jours entre deux arrosages est multiplié par ce nombre
// tant que l'alerte est active (1,5 = arrosages espacés, 0,75 = arrosages rapprochés, 1 = rien ne change).
//
// Sans image (image: null), la liste affiche l'emoji du problème à la place.
// Les images sont dans images/problemes/ (copiées dans l'appli : elles s'affichent sans internet).
// La plupart ont été créées avec l'IA Gemini et choisies par Zamora ; les autres viennent de
// Wikimedia Commons, sous licence libre (auteur et licence indiqués ci-dessous et affichés sous la photo).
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
//   [RHS-mildiou] RHS, « Downy mildews » https://www.rhs.org.uk/disease/downy-mildews
//   [RHS-rouille] RHS, « Rust diseases » https://www.rhs.org.uk/disease/rust-diseases
//   [RHS-botrytis] RHS, « Grey mould » https://www.rhs.org.uk/disease/grey-mould
//   [RHS-fumagine] RHS, « Sooty moulds » https://www.rhs.org.uk/biodiversity/sooty-moulds
//   [RHS-thrips]  RHS, « Glasshouse thrips » https://www.rhs.org.uk/biodiversity/glasshouse-thrips
//   [RHS-aleurodes] RHS, « Glasshouse whitefly » https://www.rhs.org.uk/advice/profile?pid=193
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    image: "images/problemes/pointes-seches.jpg",
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    image: "images/problemes/chute-feuilles.jpg",
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
    credit: { texte: "Image créée avec l'IA Gemini (Google)" },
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
  {
    id: "pourriture-racines",
    titre: "Pourriture des racines",
    emoji: "🥀",
    signes: "La plante s'affaisse et fane alors que la terre est humide. Le pied de la tige devient noir ou brun et mou. Les racines sont brunes, molles et sentent mauvais (des racines saines sont blanches ou claires et fermes).",
    image: null,
    credit: null,
    causes: [
      "Terre gorgée d'eau trop longtemps : les racines manquent d'air et des champignons les attaquent.",
      "Pot sans trou, soucoupe jamais vidée, terre trop lourde.",
    ],
    conseils: [
      "Arrêtez d'arroser.",
      "Sortez la plante du pot et coupez toutes les racines brunes et molles avec des ciseaux propres.",
      "Rempotez dans de la terre neuve, dans un pot propre percé. N'arrosez que lorsque le dessus de la terre a séché.",
      "Si le pied de la tige est pourri, la plante est souvent perdue : vous pouvez essayer de bouturer une tige saine.",
    ],
    arrosage: { coef: 1.5, texte: "Arrosages espacés : moitié plus de jours entre deux arrosages, pour que la terre sèche bien." },
    sources: ["RHS-malade", "Clemson"],
  },
  {
    id: "mildiou",
    titre: "Taches jaunes dessus, duvet gris dessous",
    emoji: "🌫️",
    signes: "Taches jaunes ou brunes sur le dessus des feuilles, avec un léger duvet gris ou violacé juste en dessous. Fréquent sur les tomates, la vigne, les pensées, la laitue, surtout par temps humide.",
    image: "images/problemes/mildiou.jpg",
    credit: { auteur: "Agroscope", ...BY_SA_4, page: COMMONS + "Brokkoli_Falscher_Mehltau_am_Blatt-Foto_Agroscope.jpg" },
    causes: ["Mildiou : un organisme proche des champignons qui se développe quand les feuilles restent mouillées et que l'air est humide."],
    conseils: [
      "Coupez et jetez (pas au compost) les feuilles atteintes.",
      "Arrosez au pied, le matin, sans mouiller les feuilles.",
      "Espacez les plantes pour que l'air circule ; pour les tomates, abritez-les de la pluie si possible.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : arrosez au pied, de préférence le matin." },
    sources: ["RHS-mildiou"],
  },
  {
    id: "rouille",
    titre: "Petites pustules orange sous les feuilles",
    emoji: "🟠",
    signes: "Petits points en relief orange, rouille ou bruns sous les feuilles (ils laissent une poudre colorée sur le doigt), avec des taches pâles sur le dessus. Fréquent sur géraniums, rosiers, fuchsias.",
    image: "images/problemes/rouille.jpg",
    credit: { auteur: "Plantpathfinder", ...BY_SA_3, page: COMMONS + "Geranium_Rust_(abaxial_side).jpg" },
    causes: ["Rouille : un champignon favorisé par l'humidité sur les feuilles."],
    conseils: [
      "Retirez les feuilles atteintes dès que vous les voyez, et jetez-les (pas au compost).",
      "Arrosez au pied sans mouiller les feuilles, et aérez.",
      "Ramassez les feuilles tombées en automne.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : arrosez la terre, jamais les feuilles." },
    sources: ["RHS-rouille"],
  },
  {
    id: "taches-noires",
    titre: "Taches noires ou brunes sur les feuilles",
    emoji: "⚫",
    signes: "Taches rondes ou irrégulières, brunes ou noires, parfois entourées d'un halo jaune. Les feuilles très tachées jaunissent et tombent.",
    image: "images/problemes/taches-noires.jpg",
    credit: { auteur: "giantcicada", licence: "CC BY 4.0", lienLicence: "https://creativecommons.org/licenses/by/4.0/deed.fr", page: COMMONS + "Diplocarpon_rosae_123701039.jpg" },
    causes: [
      "Champignons ou bactéries, favorisés par l'eau qui reste sur les feuilles.",
      "Parfois un coup de froid, ou trop d'eau au pied.",
    ],
    conseils: [
      "Coupez les feuilles tachées et jetez-les (pas au compost).",
      "Arrosez au pied, sans mouiller les feuilles, et laissez la plante dans un endroit aéré.",
      "Évitez de brumiser une plante qui a ce problème.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas : arrosez au pied, sans mouiller les feuilles." },
    sources: ["Clemson", "PSU"],
  },
  {
    id: "pourriture-grise",
    titre: "Moisissure grise duveteuse",
    emoji: "🍄",
    signes: "Une moisissure grise et duveteuse couvre des fleurs fanées, des feuilles ou des tiges, qui deviennent brunes et molles. Un petit nuage de poussière s'envole quand on la touche.",
    image: "images/problemes/pourriture-grise.jpg",
    credit: { auteur: "Josef Schlaghecken", licence: "CC BY 4.0", lienLicence: "https://creativecommons.org/licenses/by/4.0/deed.fr", page: COMMONS + "Himbeere_(Rubus_idaeus)_mit_Grauschimmel_(Botrytis_cinerea)-Josef_Schlaghecken.jpg" },
    causes: ["Pourriture grise (botrytis) : un champignon qui aime l'air humide et frais, et les fleurs ou feuilles mortes laissées sur la plante."],
    conseils: [
      "Retirez les parties atteintes, les fleurs fanées et les feuilles mortes, et jetez-les.",
      "Aérez : espacez les plantes, ouvrez un peu la fenêtre.",
      "Évitez de mouiller les feuilles et les fleurs.",
    ],
    arrosage: { coef: 1.25, texte: "Arrosages un peu espacés (un quart de jours en plus) : ce champignon aime l'humidité." },
    sources: ["RHS-botrytis"],
  },
  {
    id: "fumagine",
    titre: "Dépôt noir comme de la suie",
    emoji: "🖤",
    signes: "Une couche noire, comme de la suie, sur le dessus des feuilles. Elle s'enlève en frottant. Les feuilles sont souvent collantes.",
    image: "images/problemes/fumagine.jpg",
    credit: { auteur: "Amnon Shavit", ...BY_SA_3, page: COMMONS + "Sooty_mold_Schefflera_1.JPG" },
    causes: ["Fumagine : un champignon noir qui pousse sur le miellat (liquide collant) laissé par des insectes : pucerons, cochenilles, aleurodes."],
    conseils: [
      "Cherchez et éliminez les insectes responsables (voir pucerons, cochenilles, aleurodes) : sans eux, la fumagine ne revient pas.",
      "Nettoyez les feuilles avec une éponge douce et de l'eau tiède savonneuse, puis rincez.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-fumagine"],
  },
  {
    id: "thrips",
    titre: "Feuilles argentées, piquées de points noirs",
    emoji: "🔍",
    signes: "Taches argentées ou grises sur les feuilles, avec de minuscules points noirs. Les fleurs peuvent être tachées ou déformées. Les insectes sont très fins et allongés (1 à 2 mm).",
    image: "images/problemes/thrips.jpg",
    credit: { auteur: "Josef Schlaghecken", ...BY_SA_4, page: COMMONS + "Basilikum_Thripsbefall-Schlaghecken.jpg" },
    causes: ["Thrips : minuscules insectes qui grattent les feuilles pour se nourrir, surtout par temps chaud et sec."],
    conseils: [
      "Isolez la plante.",
      "Douchez le feuillage à l'eau tiède, dessus et dessous.",
      "Posez un piège bleu ou jaune collant près de la plante.",
      "Coupez les fleurs et feuilles très abîmées. Recommencez chaque semaine pendant quelques semaines.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-thrips", "UMN"],
  },
  {
    id: "aleurodes",
    titre: "Petites mouches blanches sous les feuilles",
    emoji: "🪰",
    signes: "De minuscules mouches blanches s'envolent quand on secoue la plante. Elles vivent sous les feuilles, qui deviennent collantes, puis parfois noires (fumagine).",
    image: "images/problemes/aleurodes.jpg",
    credit: { auteur: "Josef Schlaghecken", ...BY_SA_4, page: COMMONS + "Grünkohl_Kohlmottenschildlaus-Aleyrodes_proletella-JS-1.jpg" },
    causes: ["Aleurodes (« mouches blanches ») : insectes suceurs de sève, fréquents en intérieur, en véranda et sur les tomates."],
    conseils: [
      "Posez un piège jaune collant près de la plante.",
      "Passez l'aspirateur doucement au-dessus des feuilles pour attraper les adultes, ou douchez le dessous des feuilles.",
      "Recommencez chaque semaine pendant un mois : les œufs éclosent par vagues.",
    ],
    arrosage: { coef: 1, texte: "Le rythme d'arrosage ne change pas." },
    sources: ["RHS-aleurodes", "UMN"],
  },
];

export const SOURCES = {
  "RHS-malade": { nom: "RHS : aider une plante d'intérieur malade (en anglais)", lien: "https://www.rhs.org.uk/plants/types/houseplants/how-to-help-a-poorly-houseplant" },
  "RHS-feuilles": { nom: "RHS : feuilles abîmées des plantes d'intérieur (en anglais)", lien: "https://www.rhs.org.uk/prevention-protection/leaf-damage-on-houseplants" },
  "RHS-insectes": { nom: "RHS : insectes suceurs des plantes d'intérieur (en anglais)", lien: "https://www.rhs.org.uk/biodiversity/indoor-plants-sap-feeding-insects" },
  "RHS-oidium": { nom: "RHS : oïdium (en anglais)", lien: "https://www.rhs.org.uk/advice/profile?pid=253" },
  PSU: { nom: "Penn State Extension : maladies et parasites des plantes d'intérieur (en anglais)", lien: "https://extension.psu.edu/pest-and-disease-problems-of-indoor-plants" },
  Clemson: { nom: "Clemson Extension : maladies des plantes d'intérieur (en anglais)", lien: "https://hgic.clemson.edu/factsheet/houseplant-diseases-disorders/" },
  "RHS-mildiou": { nom: "RHS : mildiou (en anglais)", lien: "https://www.rhs.org.uk/disease/downy-mildews" },
  "RHS-rouille": { nom: "RHS : rouilles (en anglais)", lien: "https://www.rhs.org.uk/disease/rust-diseases" },
  "RHS-botrytis": { nom: "RHS : pourriture grise (en anglais)", lien: "https://www.rhs.org.uk/disease/grey-mould" },
  "RHS-fumagine": { nom: "RHS : fumagine (en anglais)", lien: "https://www.rhs.org.uk/biodiversity/sooty-moulds" },
  "RHS-thrips": { nom: "RHS : thrips des serres (en anglais)", lien: "https://www.rhs.org.uk/biodiversity/glasshouse-thrips" },
  "RHS-aleurodes": { nom: "RHS : aleurodes (en anglais)", lien: "https://www.rhs.org.uk/advice/profile?pid=193" },
  UMN: { nom: "Université du Minnesota : insectes des plantes d'intérieur (en anglais)", lien: "https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants" },
};

export function problemeDe(id) {
  return PROBLEMES.find((p) => p.id === id) ?? null;
}
