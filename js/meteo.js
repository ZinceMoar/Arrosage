// Météo : on demande au service gratuit Open-Meteo (https://open-meteo.com), sans compte ni clé.
//
// Ce qui est envoyé sur internet :
//   - pour trouver la ville : uniquement le nom tapé par l'utilisateur ;
//   - pour la météo : uniquement la position approximative de cette ville (arrondie à ~1 km).
// Les plantes, elles, ne quittent jamais le téléphone. Aucune position GPS n'est utilisée.

const ADRESSE_VILLES = "https://geocoding-api.open-meteo.com/v1/search";
const ADRESSE_METEO = "https://api.open-meteo.com/v1/forecast";
const DELAI_MAX = 10000; // 10 secondes : au-delà, on abandonne (le calendrier normal reste utilisé)

// Fait une demande sur internet et renvoie la réponse lue, ou lève une erreur.
async function demander(adresse, parametres) {
  const url = new URL(adresse);
  for (const [cle, valeur] of Object.entries(parametres)) url.searchParams.set(cle, valeur);
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), DELAI_MAX);
  try {
    const reponse = await fetch(url, {
      signal: controle.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (!reponse.ok) throw new Error(`Réponse ${reponse.status}`);
    return await reponse.json();
  } finally {
    clearTimeout(minuteur);
  }
}

const nombre = (x, min, max) => typeof x === "number" && Number.isFinite(x) && x >= min && x <= max;
const texte = (x) => (typeof x === "string" ? x.trim().slice(0, 80) : "");
const arrondi = (x) => Math.round(x * 100) / 100;

// Vérifie (et remet au propre) une ville enregistrée ou lue dans un fichier. Renvoie null si invalide.
export function villeValide(v) {
  if (!v || typeof v !== "object") return null;
  const nom = texte(v.nom);
  if (!nom || !nombre(v.latitude, -90, 90) || !nombre(v.longitude, -180, 180)) return null;
  return { nom, detail: texte(v.detail), latitude: arrondi(v.latitude), longitude: arrondi(v.longitude) };
}

// Cherche les villes qui correspondent au nom tapé. Renvoie une liste (vide si rien trouvé).
export async function chercherVille(nom) {
  const recherche = nom.trim().slice(0, 80);
  if (recherche.length < 2) return [];
  const reponse = await demander(ADRESSE_VILLES, { name: recherche, count: 5, language: "fr", format: "json" });
  const resultats = Array.isArray(reponse?.results) ? reponse.results : [];
  return resultats
    .map((r) => villeValide({
      nom: r.name,
      // Ex. « Rhône, France » : aide à choisir entre deux villes du même nom.
      detail: [r.admin1, r.country].filter((x) => typeof x === "string" && x).join(", "),
      latitude: r.latitude,
      longitude: r.longitude,
    }))
    .filter(Boolean);
}

// Récupère la météo des 3 derniers jours et des 4 prochains.
// Renvoie { majLe, jours: { "AAAA-MM-JJ": { tmax, pluie } } } (températures en °C, pluie en mm).
export async function chargerMeteo(ville) {
  const reponse = await demander(ADRESSE_METEO, {
    latitude: ville.latitude,
    longitude: ville.longitude,
    daily: "temperature_2m_max,precipitation_sum",
    past_days: 3,
    forecast_days: 4,
    timezone: "auto",
  });
  const d = reponse?.daily;
  if (!d || !Array.isArray(d.time)) throw new Error("Réponse météo illisible");
  const jours = {};
  d.time.forEach((date, i) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const tmax = d.temperature_2m_max?.[i];
    const pluie = d.precipitation_sum?.[i];
    jours[date] = {
      tmax: nombre(tmax, -90, 70) ? tmax : null,
      pluie: nombre(pluie, 0, 2000) ? pluie : null,
    };
  });
  if (!Object.keys(jours).length) throw new Error("Réponse météo vide");
  return { majLe: Date.now(), jours };
}
