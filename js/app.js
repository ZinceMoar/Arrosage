// Fonctionnement de l'écran : affichage des plantes, formulaire, réglages.

import { TYPES_DE_PLANTES, SAISONS } from "./plantes.js";
import { chercher, reconnaitre } from "./catalogue.js";
import { versTexte, saisonDe, typeDe, intervalle, planning, previsions, depuisTexte } from "./calcul.js";
import { creerFichierAgenda } from "./agenda.js";
import { creerExport, lireFichier, FichierInvalide } from "./sauvegarde.js";

const CLE = "arrosage-donnees";
const $ = (id) => document.getElementById(id);

// ---------- Données (enregistrées dans le navigateur de l'appareil) ----------

function charger() {
  try {
    const d = JSON.parse(localStorage.getItem(CLE));
    if (d && Array.isArray(d.plantes)) return { hemisphere: "nord", ...d };
  } catch {}
  return { plantes: [], hemisphere: "nord" };
}

let donnees = charger();

function enregistrer() {
  localStorage.setItem(CLE, JSON.stringify(donnees));
  preparerNotifications();
  afficher();
}

const aujourdhui = () => versTexte(new Date());

// ---------- Affichage ----------

function texteDate(texte) {
  return depuisTexte(texte).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function texteEcheance(jours) {
  if (jours < -1) return `En retard de ${-jours} jours`;
  if (jours === -1) return "En retard d'un jour";
  if (jours === 0) return "Aujourd'hui";
  if (jours === 1) return "Demain";
  return `Dans ${jours} jours`;
}

function frequence(plante, saison) {
  const n = intervalle(plante, saison);
  return n === 1 ? "tous les jours" : `tous les ${n} jours`;
}

function carte({ plante, prochaine, joursRestants }, saison) {
  const li = document.createElement("li");
  li.className = "carte" + (joursRestants < 0 ? " retard" : "");

  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = typeDe(plante).emoji;

  const infos = document.createElement("button");
  infos.className = "infos";
  infos.title = "Modifier";
  const nom = document.createElement("strong");
  nom.textContent = plante.nom;
  const detail = document.createElement("small");
  detail.textContent = `${texteEcheance(joursRestants)} · ${frequence(plante, saison)}`;
  if (joursRestants > 1) detail.textContent += ` (${texteDate(prochaine)})`;
  infos.append(nom, detail);
  infos.addEventListener("click", () => ouvrirFormulaire(plante));

  const arroser = document.createElement("button");
  arroser.className = "bouton arroser";
  arroser.textContent = "💧 Arrosée";
  arroser.addEventListener("click", () => marquerArrosee(plante));

  li.append(emoji, infos, arroser);
  return li;
}

function afficher() {
  const jour = aujourdhui();
  const saison = saisonDe(jour, donnees.hemisphere);
  $("saison").textContent = `${SAISONS[saison].emoji} ${SAISONS[saison].nom} · ${texteDate(jour)}`;

  const liste = planning(donnees.plantes, jour, donnees.hemisphere);
  const aFaire = liste.filter((e) => e.joursRestants <= 0);
  const plusTard = liste.filter((e) => e.joursRestants > 0);

  $("liste-aujourdhui").replaceChildren(...aFaire.map((e) => carte(e, saison)));
  $("liste-plus-tard").replaceChildren(...plusTard.map((e) => carte(e, saison)));
  $("rien-aujourdhui").hidden = aFaire.length > 0 || donnees.plantes.length === 0;
  $("aucune-plante").hidden = donnees.plantes.length > 0;

  document.querySelectorAll('input[name="hemisphere"]').forEach((r) => (r.checked = r.value === donnees.hemisphere));
  document.title = aFaire.length ? `(${aFaire.length}) Arrosage` : "Arrosage";
  if ("setAppBadge" in navigator) {
    (aFaire.length ? navigator.setAppBadge(aFaire.length) : navigator.clearAppBadge()).catch(() => {});
  }
}

let dernierMessage;
function message(texte, annuler) {
  const zone = $("message");
  zone.replaceChildren(texte);
  if (annuler) {
    const b = document.createElement("button");
    b.className = "lien";
    b.textContent = "Annuler";
    b.addEventListener("click", () => { annuler(); zone.hidden = true; });
    zone.append(" ", b);
  }
  zone.hidden = false;
  clearTimeout(dernierMessage);
  dernierMessage = setTimeout(() => (zone.hidden = true), 6000);
}

// ---------- Actions ----------

function marquerArrosee(plante) {
  const avant = plante.dernierArrosage;
  plante.dernierArrosage = aujourdhui();
  enregistrer();
  message(`${plante.nom} : arrosée ✓`, () => { plante.dernierArrosage = avant; enregistrer(); });
}

// ---------- Formulaire d'ajout / modification ----------

const formulaire = $("formulaire-plante");
const fenetre = $("fenetre-plante");
let planteEnCours = null;

for (const t of TYPES_DE_PLANTES) {
  const option = document.createElement("option");
  option.value = t.id;
  option.textContent = `${t.emoji} ${t.nom}`;
  $("choix-type").append(option);
}

function majDetailType() {
  const t = TYPES_DE_PLANTES.find((x) => x.id === formulaire.type.value);
  const j = t.jours;
  $("detail-type").textContent =
    `Arrosage conseillé : printemps tous les ${j.printemps} j, été ${j.ete} j, automne ${j.automne} j, hiver ${j.hiver} j.`;
  $("zone-perso").hidden = !formulaire.perso.checked;
  formulaire.joursPerso.required = formulaire.perso.checked;
}
formulaire.type.addEventListener("change", majDetailType);
formulaire.perso.addEventListener("change", majDetailType);

// ---------- Liste de plantes courantes sous le champ « Nom » ----------
// Quand le nom correspond à une plante de la liste, le type est choisi tout seul
// et la liste des types est cachée (bouton « Changer » pour la réafficher).

const suggestions = $("suggestions");
let typeChoisiAMain = false;

function majTypeAuto() {
  const plante = typeChoisiAMain ? null : reconnaitre(formulaire.nom.value);
  if (plante) {
    formulaire.type.value = plante.type;
    const t = TYPES_DE_PLANTES.find((x) => x.id === plante.type);
    $("texte-type-auto").textContent = `${t.emoji} Type : ${t.nom} (choisi automatiquement)`;
  }
  $("type-auto").hidden = !plante;
  $("zone-type").hidden = Boolean(plante);
  majDetailType();
}

function afficherSuggestions() {
  const trouvees = chercher(formulaire.nom.value);
  suggestions.replaceChildren(...trouvees.map((p) => {
    const t = TYPES_DE_PLANTES.find((x) => x.id === p.type);
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.append(`${t.emoji} ${p.nom} `);
    li.addEventListener("click", () => choisirSuggestion(p));
    return li;
  }));
  suggestions.hidden = trouvees.length === 0;
  formulaire.nom.setAttribute("aria-expanded", String(!suggestions.hidden));
}

function cacherSuggestions() {
  suggestions.hidden = true;
  formulaire.nom.setAttribute("aria-expanded", "false");
}

function choisirSuggestion(p) {
  formulaire.nom.value = p.nom;
  typeChoisiAMain = false;
  cacherSuggestions();
  majTypeAuto();
}

formulaire.nom.addEventListener("input", () => { afficherSuggestions(); majTypeAuto(); });
formulaire.nom.addEventListener("click", afficherSuggestions);
formulaire.nom.addEventListener("blur", cacherSuggestions);
// Empêche le champ de perdre la main (et la liste de disparaître) avant le clic sur une plante.
suggestions.addEventListener("pointerdown", (e) => e.preventDefault());
suggestions.addEventListener("mousedown", (e) => e.preventDefault());
$("bouton-changer-type").addEventListener("click", () => {
  typeChoisiAMain = true;
  majTypeAuto();
  formulaire.type.focus();
});

function ouvrirFormulaire(plante = null) {
  planteEnCours = plante;
  formulaire.reset();
  $("titre-formulaire").textContent = plante ? "Modifier la plante" : "Nouvelle plante";
  $("bouton-supprimer").hidden = !plante;
  formulaire.nom.value = plante?.nom ?? "";
  formulaire.type.value = plante?.type ?? TYPES_DE_PLANTES[0].id;
  formulaire.perso.checked = Boolean(plante?.joursPerso);
  formulaire.joursPerso.value = plante?.joursPerso ?? "";
  formulaire.dernierArrosage.value = plante?.dernierArrosage ?? aujourdhui();
  formulaire.dernierArrosage.max = aujourdhui();
  // Plante déjà enregistrée avec un autre type que celui de la liste : on garde son choix.
  const connue = plante && reconnaitre(plante.nom);
  typeChoisiAMain = Boolean(connue && connue.type !== plante.type);
  cacherSuggestions();
  majTypeAuto();
  fenetre.showModal();
}

formulaire.addEventListener("submit", () => {
  const valeurs = {
    nom: formulaire.nom.value.trim(),
    type: formulaire.type.value,
    joursPerso: formulaire.perso.checked ? Number(formulaire.joursPerso.value) : null,
    dernierArrosage: formulaire.dernierArrosage.value || aujourdhui(),
  };
  if (planteEnCours) {
    Object.assign(planteEnCours, valeurs);
    message(`${valeurs.nom} : modifiée ✓`);
  } else {
    donnees.plantes.push({ id: crypto.randomUUID?.() ?? String(Date.now()), ...valeurs });
    message(`${valeurs.nom} : ajoutée ✓`);
  }
  enregistrer();
});

$("bouton-annuler").addEventListener("click", () => fenetre.close());
$("bouton-ajouter").addEventListener("click", () => ouvrirFormulaire());
$("bouton-supprimer").addEventListener("click", () => {
  const plante = planteEnCours;
  const position = donnees.plantes.indexOf(plante);
  donnees.plantes.splice(position, 1);
  fenetre.close();
  enregistrer();
  message(`${plante.nom} : supprimée`, () => { donnees.plantes.splice(position, 0, plante); enregistrer(); });
});

// ---------- Réglages ----------

document.querySelectorAll('input[name="hemisphere"]').forEach((r) =>
  r.addEventListener("change", () => { donnees.hemisphere = r.value; enregistrer(); })
);

function telecharger(contenu, nomFichier, type) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(new Blob([contenu], { type }));
  lien.download = nomFichier;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
}

$("bouton-agenda").addEventListener("click", () => {
  if (!donnees.plantes.length) return message("Ajoutez d'abord une plante.");
  const jours = previsions(donnees.plantes, aujourdhui(), donnees.hemisphere, 90);
  telecharger(creerFichierAgenda(jours), "rappels-arrosage.ics", "text/calendar");
  message("Fichier téléchargé : ouvrez-le pour l'ajouter à votre agenda.");
});

// ---------- Export / import de la liste des plantes ----------

const nomExport = () => `mes-plantes-${aujourdhui()}.json`;
const pluriel = (n) => (n > 1 ? `${n} plantes` : `${n} plante`);

$("bouton-exporter").addEventListener("click", () => {
  if (!donnees.plantes.length) return message("Aucune plante à exporter pour l'instant.");
  telecharger(creerExport(donnees), nomExport(), "application/json");
  message(`Fichier « ${nomExport()} » enregistré dans vos téléchargements ✓`);
});

// Sur Android, on peut envoyer le fichier directement vers Drive, Gmail, WhatsApp…
function fichierExport() {
  return new File([creerExport(donnees)], nomExport(), { type: "application/json" });
}
try {
  $("bouton-partager").hidden = !(navigator.canShare && navigator.canShare({ files: [fichierExport()] }));
} catch {}
$("bouton-partager").addEventListener("click", async () => {
  if (!donnees.plantes.length) return message("Aucune plante à exporter pour l'instant.");
  try {
    await navigator.share({ files: [fichierExport()], title: "Mes plantes (Arrosage)" });
  } catch (erreur) {
    if (erreur.name !== "AbortError") message("L'envoi n'a pas marché : utilisez plutôt « Exporter mes plantes ».");
  }
});

// Affiche la fenêtre de confirmation et attend la réponse (true = remplacer).
function confirmerImport(nouvelles) {
  const fenetreImport = $("fenetre-import");
  const actuelles = donnees.plantes.length;
  $("texte-import").textContent = `Le fichier contient ${pluriel(nouvelles.length)}` +
    (actuelles ? `. Elles vont remplacer vos ${pluriel(actuelles)} actuelle${actuelles > 1 ? "s" : ""}.` : ".");
  $("liste-import").replaceChildren(...nouvelles.map((p) => {
    const li = document.createElement("li");
    li.textContent = p.nom;
    return li;
  }));
  $("aide-import").hidden = actuelles === 0;
  fenetreImport.returnValue = "";
  fenetreImport.showModal();
  return new Promise((ok) => fenetreImport.addEventListener("close", () => ok(fenetreImport.returnValue === "oui"), { once: true }));
}

$("fichier-importer").addEventListener("change", async (e) => {
  const fichier = e.target.files[0];
  e.target.value = "";
  if (!fichier) return;
  let lu;
  try {
    lu = await lireFichier(fichier, aujourdhui());
  } catch (erreur) {
    return message((erreur instanceof FichierInvalide ? erreur.message : "Impossible de lire ce fichier.") + " Vos plantes n'ont pas changé.");
  }
  if (!lu.plantes.length) return message("Ce fichier ne contient aucune plante : rien n'a été changé.");
  if (!(await confirmerImport(lu.plantes))) return message("Import annulé : vos plantes n'ont pas changé.");

  const avant = donnees;
  donnees = { ...donnees, hemisphere: lu.hemisphere, plantes: lu.plantes };
  enregistrer();
  message(`${pluriel(lu.plantes.length)} importée${lu.plantes.length > 1 ? "s" : ""} ✓`, () => { donnees = avant; enregistrer(); });
});

// ---------- Notifications ----------
// Le « service worker » (sw.js) tourne en arrière-plan. On lui laisse la liste des jours
// d'arrosage prévus : quand le téléphone le réveille, il regarde s'il y a des plantes à arroser.

let enregistrementSW = null;

async function preparerNotifications() {
  if (!("caches" in window)) return;
  const jours = previsions(donnees.plantes, aujourdhui(), donnees.hemisphere, 60);
  const cache = await caches.open("arrosage-rappels");
  await cache.put("rappels.json", new Response(JSON.stringify(Object.fromEntries(jours))));
}

function majEtatNotifications(texte) {
  const ok = "Notification" in window && Notification.permission === "granted";
  $("bouton-notifications").hidden = ok || !("Notification" in window);
  $("etat-notifications").textContent = texte ??
    (!("Notification" in window)
      ? "Ce navigateur ne gère pas les notifications. Sur iPhone, ajoutez d'abord l'appli à l'écran d'accueil."
      : ok ? "Notifications activées ✓" : Notification.permission === "denied"
        ? "Notifications bloquées : autorisez-les dans les réglages du navigateur." : "");
}

async function activerRappelsArrierePlan() {
  if (!enregistrementSW || !("periodicSync" in enregistrementSW)) return false;
  try {
    await enregistrementSW.periodicSync.register("rappel-arrosage", { minInterval: 12 * 60 * 60 * 1000 });
    return true;
  } catch {
    return false;
  }
}

$("bouton-notifications").addEventListener("click", async () => {
  const reponse = await Notification.requestPermission();
  majEtatNotifications();
  if (reponse === "granted") {
    await preparerNotifications();
    const arrierePlan = await activerRappelsArrierePlan();
    enregistrementSW?.showNotification("Arrosage 💧", {
      body: "Les notifications sont activées.",
      icon: "icones/icone-192.png",
    });
    if (!arrierePlan) {
      majEtatNotifications("Notifications activées ✓ Sur cet appareil, elles s'afficheront surtout à l'ouverture de l'appli : ajoutez aussi les rappels à votre agenda.");
    }
  }
});

// Quand on ouvre l'appli (ou qu'on y revient), on prévient s'il y a des plantes en retard non signalées.
async function notifierSiBesoin() {
  if (!enregistrementSW || !("Notification" in window) || Notification.permission !== "granted") return;
  const jour = aujourdhui();
  if (localStorage.getItem("arrosage-derniere-notif") === jour) return;
  const aFaire = planning(donnees.plantes, jour, donnees.hemisphere).filter((e) => e.joursRestants <= 0);
  if (!aFaire.length || document.visibilityState === "visible") return;
  localStorage.setItem("arrosage-derniere-notif", jour);
  enregistrementSW.showNotification("Vos plantes ont soif 💧", {
    body: aFaire.map((e) => e.plante.nom).join(", "),
    icon: "icones/icone-192.png",
    tag: "arrosage",
  });
}

// ---------- Démarrage ----------

afficher();
majEtatNotifications();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(async () => {
    enregistrementSW = await navigator.serviceWorker.ready;
    preparerNotifications();
    if ("Notification" in window && Notification.permission === "granted") activerRappelsArrierePlan();
  }).catch(() => {});
}

// Si l'appli reste ouverte, on met l'écran à jour au changement de jour.
let jourAffiche = aujourdhui();
setInterval(() => {
  if (aujourdhui() !== jourAffiche) { jourAffiche = aujourdhui(); afficher(); preparerNotifications(); }
  notifierSiBesoin();
}, 60 * 1000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") afficher(); });
