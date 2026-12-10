// Export et import de la liste des plantes dans un fichier (.json).
// Le fichier reste chez vous : on peut le garder dans ses téléchargements,
// l'envoyer par mail ou le mettre sur Drive, puis le réimporter sur un autre téléphone.

import { TYPES_DE_PLANTES } from "./plantes.js";
import { versTexte, depuisTexte, ajouterJours, lieuDe, expositionDe, cultureDe, historiqueDe, HISTORIQUE_MAX, reportDe, alerteDe } from "./calcul.js";
import { villeValide } from "./meteo.js";

const FORMAT = "arrosage";
const VERSION_FORMAT = 1;
const TAILLE_MAX = 1024 * 1024; // 1 Mo : bien plus que nécessaire pour des centaines de plantes
const PLANTES_MAX = 1000;

// Prépare le contenu du fichier à exporter.
export function creerExport(donnees) {
  return JSON.stringify(
    {
      format: FORMAT,
      version: VERSION_FORMAT,
      exporteLe: new Date().toISOString(),
      hemisphere: donnees.hemisphere,
      ville: donnees.ville ?? null,
      rappelsSoins: donnees.rappelsSoins !== false,
      plantes: donnees.plantes.map((p) => ({
        id: p.id, nom: p.nom, type: p.type, joursPerso: p.joursPerso ?? null, lieu: lieuDe(p), soleil: expositionDe(p),
        ...cultureDe(p), dernierArrosage: p.dernierArrosage, historique: historiqueDe(p),
        report: reportDe(p) ? p.report : null, repousses: Array.isArray(p.repousses) ? p.repousses : [],
        alerte: alerteDe(p) ? p.alerte : null,
        ajouteeLe: p.ajouteeLe ?? null, engrais: p.engrais ?? null, rempotage: p.rempotage ?? null,
      })),
    },
    null,
    2
  );
}

// Une erreur avec un message clair, affiché tel quel à l'écran.
class FichierInvalide extends Error {}

function dateValide(texte) {
  if (typeof texte !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  return versTexte(depuisTexte(texte)) === texte; // refuse par ex. le 31 février
}

// Vérifie une plante du fichier et la remet au propre. Lève une erreur si elle est inutilisable.
function verifierPlante(p, numero, aujourdhui) {
  const ou = `Plante n° ${numero}`;
  if (!p || typeof p !== "object" || Array.isArray(p)) throw new FichierInvalide(`${ou} : contenu illisible.`);

  // Caractères invisibles (retours à la ligne, etc.) remplacés par des espaces : un nom tient sur une ligne.
  const nom = typeof p.nom === "string" ? p.nom.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").trim().slice(0, 60) : "";
  if (!nom) throw new FichierInvalide(`${ou} : le nom est manquant.`);

  if (!TYPES_DE_PLANTES.some((t) => t.id === p.type)) {
    throw new FichierInvalide(`« ${nom} » : type de plante inconnu (${String(p.type)}).`);
  }

  let joursPerso = null;
  if (p.joursPerso !== null && p.joursPerso !== undefined && p.joursPerso !== "") {
    joursPerso = Number(p.joursPerso);
    if (!Number.isInteger(joursPerso) || joursPerso < 1 || joursPerso > 365) {
      throw new FichierInvalide(`« ${nom} » : la fréquence doit être un nombre de jours entre 1 et 365.`);
    }
  }

  if (!dateValide(p.dernierArrosage)) {
    throw new FichierInvalide(`« ${nom} » : la date du dernier arrosage est invalide.`);
  }
  // Une date dans le futur n'a pas de sens : on la ramène à aujourd'hui.
  const dernierArrosage = p.dernierArrosage > aujourdhui ? aujourdhui : p.dernierArrosage;

  // Lieu et soleil : absents des anciennes sauvegardes, on prend alors les valeurs par défaut.
  const lieu = lieuDe({ type: p.type, lieu: p.lieu });
  const soleil = expositionDe({ soleil: p.soleil });
  // Pot ou pleine terre : absents des anciennes sauvegardes, valeurs par défaut (rappels inchangés).
  const culture = cultureDe({ type: p.type, lieu, culture: p.culture, taillePot: p.taillePot, matierePot: p.matierePot, trouPot: p.trouPot });

  // Historique des arrosages : absent des anciennes sauvegardes. Les dates illisibles ou futures sont ignorées.
  const historique = historiqueDe({
    dernierArrosage,
    historique: Array.isArray(p.historique) ? p.historique.slice(0, HISTORIQUE_MAX * 2).filter((d) => dateValide(d) && d <= aujourdhui) : [],
  });

  // Arrosage repoussé et arrosages repoussés (pour l'apprentissage) : absents des anciennes sauvegardes.
  // Un report ne compte que s'il suit bien le dernier arrosage (et pas plus de 2 mois après).
  let report = null;
  const r = p.report;
  if (r && typeof r === "object" && r.de === dernierArrosage && dateValide(r.au) && r.au > dernierArrosage && r.au <= ajouterJours(aujourdhui, 60)) {
    report = { de: r.de, au: r.au };
  }
  const repousses = Array.isArray(p.repousses) ? p.repousses.filter((d) => typeof d === "string" && historique.includes(d)) : [];

  // Alerte « Ma plante va mal » : absente des anciennes sauvegardes. Problème inconnu = ignorée.
  let alerte = null;
  const a = p.alerte;
  if (a && typeof a === "object" && alerteDe({ alerte: a })) {
    alerte = { probleme: a.probleme, depuis: dateValide(a.depuis) && a.depuis <= aujourdhui ? a.depuis : aujourdhui };
  }

  // Engrais et rempotage : absents des anciennes sauvegardes (on part alors du plus ancien arrosage).
  // Dates illisibles ou futures ignorées ; un « plus tard » ne vaut que pour le dernier soin noté.
  const soin = (s) => {
    if (!s || typeof s !== "object") return null;
    const dernier = dateValide(s.dernier) && s.dernier <= aujourdhui ? s.dernier : null;
    const r = s.report;
    const report = r && typeof r === "object" && (r.de ?? null) === dernier && dateValide(r.au) && r.au <= ajouterJours(aujourdhui, 60)
      ? { de: dernier, au: r.au } : null;
    return dernier || report ? { dernier, report } : null;
  };
  const ajouteeLe = dateValide(p.ajouteeLe) && p.ajouteeLe <= aujourdhui ? p.ajouteeLe : null;

  const id = typeof p.id === "string" && p.id ? p.id : null;
  return { id, nom, type: p.type, joursPerso, lieu, soleil, ...culture, dernierArrosage, historique, report, repousses: [...new Set(repousses)], alerte,
    ...(ajouteeLe ? { ajouteeLe } : {}), engrais: soin(p.engrais), rempotage: soin(p.rempotage) };
}

// Lit un fichier choisi par l'utilisateur. Renvoie { hemisphere, ville, plantes, rappelsSoins } ou lève une erreur
// dont le message explique le problème en français.
export async function lireFichier(fichier, aujourdhui) {
  if (fichier.size > TAILLE_MAX) throw new FichierInvalide("Ce fichier est trop gros pour être une sauvegarde de plantes.");

  let contenu;
  try {
    contenu = JSON.parse(await fichier.text());
  } catch {
    throw new FichierInvalide("Ce fichier n'est pas une sauvegarde de l'appli Arrosage.");
  }

  // Les sauvegardes faites avant cette version n'ont pas de « format » : on les accepte aussi.
  if (!contenu || typeof contenu !== "object" || !Array.isArray(contenu.plantes) ||
      (contenu.format !== undefined && contenu.format !== FORMAT)) {
    throw new FichierInvalide("Ce fichier n'est pas une sauvegarde de l'appli Arrosage.");
  }
  if (typeof contenu.version === "number" && contenu.version > VERSION_FORMAT) {
    throw new FichierInvalide("Ce fichier vient d'une version plus récente de l'appli : rechargez la page puis réessayez.");
  }
  if (contenu.plantes.length > PLANTES_MAX) throw new FichierInvalide("Ce fichier contient trop de plantes.");

  const plantes = contenu.plantes.map((p, i) => verifierPlante(p, i + 1, aujourdhui));

  // Chaque plante doit avoir un identifiant unique (sert à les distinguer dans l'appli).
  const vus = new Set();
  for (const p of plantes) {
    if (!p.id || vus.has(p.id)) p.id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    vus.add(p.id);
  }

  const hemisphere = contenu.hemisphere === "sud" ? "sud" : "nord";
  // Ville pour la météo (absente des anciennes sauvegardes : on garde alors celle du téléphone).
  const ville = villeValide(contenu.ville);
  // Rappels d'engrais et de rempotage (absent des anciennes sauvegardes : on garde le réglage du téléphone).
  const rappelsSoins = typeof contenu.rappelsSoins === "boolean" ? contenu.rappelsSoins : null;
  return { hemisphere, ville, plantes, rappelsSoins };
}

export { FichierInvalide };
