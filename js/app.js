// Fonctionnement de l'écran : affichage des plantes, formulaire, réglages.

import { TYPES_DE_PLANTES, SAISONS, BESOIN_EN_EAU, SOINS } from "./plantes.js";
import { chercher, reconnaitre, trouverDansTexte } from "./catalogue.js";
import { PROBLEMES, SOURCES, problemeDe } from "./problemes.js";
import { versTexte, saisonDe, typeDe, intervalle, planning, previsions, depuisTexte, lieuDe, expositionDe, cultureDe, ajouterJours, ecartEnJours, historiqueDe, apresArrosage, sansDate, avecDateChangee, dateRepoussee, reportDe, facteurAppris, alerteDe, rythmeRecent, intervalleSansAlerte } from "./calcul.js";
import { chercherVille, chargerMeteo, villeValide } from "./meteo.js";
import { creerFichierAgenda } from "./agenda.js";
import { creerExport, lireFichier, FichierInvalide } from "./sauvegarde.js";
import { activerBoutonRetour, ajouterEtape } from "./retour.js";
import { LISTE_SOINS, soinsAFaire, prochainSoin, soinPrevu, etatSoin, apresSoin, soinRepousse, previsionsSoins, rythmeEngrais, anneesRempotage, texteRythme } from "./soins.js";

activerBoutonRetour();

const CLE = "arrosage-donnees";
const $ = (id) => document.getElementById(id);

// ---------- Données (enregistrées dans le navigateur de l'appareil) ----------

function charger() {
  try {
    const d = JSON.parse(localStorage.getItem(CLE));
    if (d && Array.isArray(d.plantes)) return { hemisphere: "nord", ...d, ville: villeValide(d.ville) };
  } catch {}
  return { plantes: [], hemisphere: "nord", ville: null };
}

let donnees = charger();

function enregistrer() {
  localStorage.setItem(CLE, JSON.stringify(donnees));
  preparerNotifications();
  afficher();
}

const aujourdhui = () => versTexte(new Date());

// ---------- Météo ----------
// La dernière météo reçue est gardée sur le téléphone. On la redemande toutes les 30 minutes au plus.
// Si elle a plus d'un jour (pas d'internet), on l'ignore : les rappels suivent le calendrier normal.

const CLE_METEO = "arrosage-meteo";
const RAFRAICHIR = 30 * 60 * 1000;
const PERIMEE = 24 * 60 * 60 * 1000;
const cleVille = (v) => (v ? `${v.latitude},${v.longitude}` : "");

function meteoEnregistree() {
  try {
    const m = JSON.parse(localStorage.getItem(CLE_METEO));
    if (m && m.ville === cleVille(donnees.ville) && typeof m.majLe === "number" && m.jours && typeof m.jours === "object") return m;
  } catch {}
  return null;
}

// Météo à utiliser pour les calculs, ou null (pas de ville, ou météo trop ancienne).
function meteo() {
  if (!donnees.ville) return null;
  const m = meteoEnregistree();
  return m && Date.now() - m.majLe < PERIMEE ? m : null;
}

let meteoEnCours = false;
async function majMeteo(forcer = false) {
  const ville = donnees.ville;
  if (!ville || meteoEnCours || !navigator.onLine) return;
  const m = meteoEnregistree();
  if (!forcer && m && Date.now() - m.majLe < RAFRAICHIR) return;
  meteoEnCours = true;
  try {
    const nouvelle = await chargerMeteo(ville);
    if (cleVille(donnees.ville) !== cleVille(ville)) return; // la ville a changé entre-temps
    localStorage.setItem(CLE_METEO, JSON.stringify({ ville: cleVille(ville), ...nouvelle }));
    preparerNotifications();
    afficher();
  } catch {
    // Pas grave : on garde la dernière météo connue, ou le calendrier normal.
  } finally {
    meteoEnCours = false;
  }
}

function resumeMeteo() {
  const m = meteo();
  if (!m) return donnees.ville ? `📍 ${donnees.ville.nom} · météo indisponible, calendrier habituel` : "";
  const j = m.jours[aujourdhui()];
  if (!j) return "";
  const morceaux = [`📍 ${donnees.ville.nom}`];
  // Température du moment (si elle date de moins de 2 h), puis le mini/maxi prévu pour la journée.
  const n = m.maintenant;
  const recente = n && typeof n.temp === "number" && Date.now() - m.majLe < 2 * 60 * 60 * 1000;
  const minMax = typeof j.tmin === "number" && j.tmax !== null
    ? `${Math.round(j.tmin)} à ${Math.round(j.tmax)} °C aujourd'hui`
    : j.tmax !== null ? `max ${Math.round(j.tmax)} °C aujourd'hui` : "";
  if (recente) morceaux.push(`🌡️ ${Math.round(n.temp)} °C à ${n.heure.replace(":", " h ").replace(/^0/, "")}` + (minMax ? ` (${minMax})` : ""));
  else if (minMax) morceaux.push(`🌡️ ${minMax}`);
  if (j.pluie !== null) morceaux.push(j.pluie >= 1 ? `🌧️ ${Math.round(j.pluie)} mm de pluie` : "☀️ pas de pluie");
  return morceaux.join(" · ");
}

// Explique en une phrase pourquoi la météo a changé la date d'arrosage.
function texteRaisons(raisons) {
  if (raisons.some((r) => r.type === "report")) return "⏳ repoussé par vous";
  const pluie = raisons.find((r) => r.type === "pluie");
  const chaleur = raisons.find((r) => r.type === "chaleur");
  let textePluie = "";
  if (pluie) {
    const quand = pluie.jour === aujourdhui() ? "aujourd'hui" : pluie.jour === ajouterJours(aujourdhui(), -1) ? "hier" : texteDate(pluie.jour);
    textePluie = `🌧️ il a plu ${quand} (${pluie.mm} mm)`;
  }
  const texteChaleur = chaleur ? `🌡️ chaleur (${chaleur.tmax} °C${chaleur.soleil ? ", plein soleil" : ""}${chaleur.pot ? ", en pot" : ""})` : "";
  if (pluie && chaleur) return `${textePluie}, mais ${texteChaleur} : on arrose un jour plus tôt que prévu après la pluie`;
  if (pluie) return `${textePluie} : arrosage repoussé`;
  if (chaleur) return `${texteChaleur} : arrosage avancé d'un jour`;
  return "";
}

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
  const n = intervalle(plante, saison, donnees.hemisphere);
  return n === 1 ? "tous les jours" : `tous les ${n} jours`;
}

function carte({ plante, prochaine, joursRestants, raisons }, saison) {
  const li = document.createElement("li");
  const alerte = alerteDe(plante);
  li.className = "carte" + (joursRestants < 0 ? " retard" : "") + (alerte ? " malade" : "");

  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = typeDe(plante).emoji;

  const infos = document.createElement("button");
  infos.className = "infos";
  infos.title = "Modifier ou voir l'historique";
  // Le nom a toute la largeur de la carte (au-dessus des boutons) pour tenir sur une seule ligne
  const nom = document.createElement("button");
  nom.className = "nom-carte";
  nom.title = "Modifier ou voir l'historique";
  const nomTexte = document.createElement("strong");
  nomTexte.textContent = plante.nom;
  nom.append(nomTexte);
  nom.addEventListener("click", () => ouvrirMenu(plante));
  const detail = document.createElement("small");
  detail.textContent = `${texteEcheance(joursRestants)} · ${frequence(plante, saison)}`;
  if (joursRestants > 1) detail.textContent += ` (${texteDate(prochaine)})`;
  infos.append(detail);
  const { culture, trouPot } = cultureDe(plante);
  if (culture === "pot" && !trouPot) {
    const conseil = document.createElement("small");
    conseil.textContent = "💧 Pot sans trou : arrosez peu à la fois";
    infos.append(conseil);
  }
  if (alerte) {
    const ligne = document.createElement("small");
    ligne.className = "alerte-carte";
    ligne.textContent = texteAlerte(plante, alerte);
    infos.append(ligne);
  }
  if (raisons.length) {
    const pourquoi = document.createElement("small");
    pourquoi.className = "meteo-raison";
    pourquoi.textContent = texteRaisons(raisons);
    infos.append(pourquoi);
  }
  infos.addEventListener("click", () => ouvrirMenu(plante));

  const arroser = document.createElement("button");
  arroser.className = "bouton arroser";
  arroser.textContent = "💧 Arrosée";
  arroser.addEventListener("click", () => marquerArrosee(plante));

  const plusTard = document.createElement("button");
  plusTard.className = "bouton plus-tard";
  plusTard.textContent = "⏳";
  plusTard.title = "Terre encore humide ? Repousser l'arrosage";
  plusTard.setAttribute("aria-label", `Repousser l'arrosage de ${plante.nom}`);
  plusTard.addEventListener("click", () => ouvrirReport(plante));

  const boutons = document.createElement("div");
  boutons.className = "boutons-carte";
  boutons.append(arroser, plusTard);

  li.append(emoji, nom, infos, boutons);
  activerGlissement(li, plante);
  return li;
}

// Ligne affichée sur la carte d'une plante qui a une alerte : le problème, depuis quand, l'effet sur l'arrosage.
function texteAlerte(plante, alerte) {
  const jours = alerte.depuis ? ecartEnJours(alerte.depuis, aujourdhui()) : 0;
  const depuis = jours >= 1 ? ` depuis ${jours === 1 ? "1 jour" : `${jours} jours`}` : "";
  const coef = alerte.probleme.arrosage.coef;
  const effet = coef > 1 ? " · arrosage espacé" : coef < 1 ? " · arrosage rapproché" : "";
  // Au bout de 2 semaines, on demande si ça va mieux.
  const question = jours >= 14 ? " · Ça va mieux ?" : "";
  return `🩺 ${alerte.probleme.titre}${depuis}${effet}${question}`;
}

// ---------- Glisser une plante vers la gauche ou la droite pour la supprimer ----------
// Le glissement doit dépasser un tiers de la largeur ; une fenêtre demande ensuite confirmation.
// Faire défiler la liste de haut en bas reste possible (seuls les gestes horizontaux comptent).

function activerGlissement(li, plante) {
  let depart = null;
  let dx = 0;
  let glisse = false;
  const remettre = () => {
    li.classList.remove("glisse", "vers-gauche", "vers-droite");
    li.style.removeProperty("--dx");
    depart = null;
  };
  li.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    depart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dx = 0;
    glisse = false;
  });
  li.addEventListener("pointermove", (e) => {
    if (!depart || e.pointerId !== depart.id) return;
    const ddx = e.clientX - depart.x;
    const ddy = e.clientY - depart.y;
    if (!glisse) {
      if (Math.abs(ddy) > 12 && Math.abs(ddy) > Math.abs(ddx)) { depart = null; return; } // défilement
      if (Math.abs(ddx) < 12) return;
      glisse = true;
      li.setPointerCapture(e.pointerId);
      li.classList.add("glisse");
    }
    dx = ddx;
    li.style.setProperty("--dx", `${dx}px`);
    li.classList.toggle("vers-gauche", dx < 0);
    li.classList.toggle("vers-droite", dx > 0);
  });
  const fin = () => {
    if (!depart) return;
    const assez = glisse && Math.abs(dx) > li.offsetWidth / 3;
    if (glisse) {
      // Empêche le « clic » qui suit le relâchement d'ouvrir le menu de la plante.
      const bloquer = (e) => { e.stopPropagation(); e.preventDefault(); };
      li.addEventListener("click", bloquer, { capture: true, once: true });
      setTimeout(() => li.removeEventListener("click", bloquer, { capture: true }), 300);
    }
    if (assez) {
      demanderSuppression(plante).then((oui) => { if (oui) supprimerPlante(plante); else remettre(); });
      depart = null;
    } else {
      remettre();
    }
  };
  li.addEventListener("pointerup", fin);
  li.addEventListener("pointercancel", remettre);
}

function demanderSuppression(plante) {
  const f = $("fenetre-supprimer");
  $("texte-supprimer").textContent = `Supprimer « ${plante.nom} » de la liste ?`;
  f.returnValue = "";
  f.showModal();
  return new Promise((ok) => f.addEventListener("close", () => ok(f.returnValue === "oui"), { once: true }));
}

function supprimerPlante(plante) {
  const position = donnees.plantes.indexOf(plante);
  if (position < 0) return;
  donnees.plantes.splice(position, 1);
  enregistrer();
  message(`${plante.nom} : supprimée`, () => { donnees.plantes.splice(position, 0, plante); enregistrer(); });
}

function afficher() {
  const jour = aujourdhui();
  const saison = saisonDe(jour, donnees.hemisphere);
  $("saison").textContent = `${SAISONS[saison].emoji} ${SAISONS[saison].nom} · ${texteDate(jour)}`;

  const resume = resumeMeteo();
  $("meteo-resume").textContent = resume;
  $("meteo-resume").hidden = !resume;
  afficherVille();

  const liste = planning(donnees.plantes, jour, donnees.hemisphere, meteo());
  const aFaire = liste.filter((e) => e.joursRestants <= 0);
  const plusTard = liste.filter((e) => e.joursRestants > 0);

  $("liste-aujourdhui").replaceChildren(...aFaire.map((e) => carte(e, saison)));
  $("liste-plus-tard").replaceChildren(...plusTard.map((e) => carte(e, saison)));
  $("rien-aujourdhui").hidden = aFaire.length > 0 || donnees.plantes.length === 0;

  const soins = rappelsSoins() ? soinsAFaire(donnees.plantes, jour, donnees.hemisphere) : [];
  $("liste-soins").replaceChildren(...soins.map(carteSoin));
  $("zone-soins").hidden = soins.length === 0;
  $("case-soins").checked = rappelsSoins();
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

// ---------- Autres soins : engrais et rempotage ----------

const rappelsSoins = () => donnees.rappelsSoins !== false;

function texteSoinEcheance(jours) {
  if (jours < -1) return `depuis ${-jours} jours`;
  if (jours === -1) return "depuis hier";
  return "aujourd'hui";
}

// Carte d'un soin à faire sur l'accueil : « Fait » l'enregistre, ⏳ le rappelle dans une semaine.
function carteSoin({ plante, soin, joursRestants }) {
  const li = document.createElement("li");
  li.className = "carte soin";
  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = SOINS[soin].emoji;

  const nom = document.createElement("button");
  nom.className = "nom-carte";
  const nomTexte = document.createElement("strong");
  nomTexte.textContent = plante.nom;
  nom.append(nomTexte);
  const infos = document.createElement("button");
  infos.className = "infos";
  const detail = document.createElement("small");
  detail.textContent = `${SOINS[soin].aFaire} ${texteSoinEcheance(joursRestants)}`;
  infos.append(detail);
  for (const b of [nom, infos]) {
    b.title = "Voir les conseils";
    b.addEventListener("click", () => ouvrirSoins(plante));
  }

  const fait = document.createElement("button");
  fait.className = "bouton arroser";
  fait.textContent = "✓ Fait";
  fait.addEventListener("click", () => marquerSoin(plante, soin));
  const plusTard = document.createElement("button");
  plusTard.className = "bouton plus-tard";
  plusTard.textContent = "⏳";
  plusTard.title = "Me le rappeler dans une semaine";
  plusTard.setAttribute("aria-label", `${SOINS[soin].nom} de ${plante.nom} : me le rappeler dans une semaine`);
  plusTard.addEventListener("click", () => repousserSoin(plante, soin));
  const boutons = document.createElement("div");
  boutons.className = "boutons-carte";
  boutons.append(fait, plusTard);

  li.append(emoji, nom, infos, boutons);
  return li;
}

function marquerSoin(plante, soin, date = aujourdhui()) {
  const avant = { [soin]: plante[soin] ?? null };
  Object.assign(plante, apresSoin(plante, soin, date));
  enregistrer();
  const prochain = prochainSoin(plante, soin, aujourdhui(), donnees.hemisphere);
  const suite = prochain ? ` Prochain : ${texteDateCourte(prochain)}.` : "";
  message(`${plante.nom} : ${SOINS[soin].nom.toLowerCase()} noté ✓${suite}`, () => { Object.assign(plante, avant); enregistrer(); if ($("fenetre-soins").open) ouvrirSoins(plante); });
  if ($("fenetre-soins").open) ouvrirSoins(plante);
}

function repousserSoin(plante, soin) {
  const avant = { [soin]: plante[soin] ?? null };
  Object.assign(plante, soinRepousse(plante, soin, aujourdhui()));
  enregistrer();
  message(`${plante.nom} : ${SOINS[soin].nom.toLowerCase()} rappelé dans une semaine ⏳`, () => { Object.assign(plante, avant); enregistrer(); });
}

function texteDateCourte(texte) {
  const d = depuisTexte(texte);
  const options = { day: "numeric", month: "long" };
  if (d.getFullYear() !== new Date().getFullYear()) options.year = "numeric";
  return d.toLocaleDateString("fr-FR", options);
}

// Fenêtre « Engrais et rempotage » d'une plante : rythme conseillé, dernière fois, prochaine fois.
const fenetreSoins = $("fenetre-soins");

function ouvrirSoins(plante) {
  $("titre-soins").textContent = `${typeDe(plante).emoji} ${plante.nom}`;
  $("blocs-soins").replaceChildren(...LISTE_SOINS.map((soin) => blocSoin(plante, soin)));
  if (!fenetreSoins.open) fenetreSoins.showModal();
}

function texteConseilSoin(plante, soin) {
  if (soin === "engrais") {
    const rythme = rythmeEngrais(plante);
    const en = { printemps: "au printemps", ete: "en été", automne: "en automne", hiver: "en hiver" };
    const morceaux = Object.keys(en).filter((s) => rythme[s]).map((s) => `${en[s]} ${texteRythme(rythme[s])}`);
    const pauses = Object.keys(en).filter((s) => !rythme[s]).map((s) => en[s]);
    let texte = `Conseillé : ${morceaux.join(", ")}.`;
    if (pauses.length) texte += ` Pause ${pauses.join(" et ")}.`;
    return texte;
  }
  const annees = anneesRempotage(plante);
  return `Conseillé : au printemps, tous les ${annees} ans.`;
}

function blocSoin(plante, soin) {
  const bloc = document.createElement("div");
  bloc.className = "bloc-soin";
  const titre = document.createElement("h3");
  titre.textContent = `${SOINS[soin].emoji} ${SOINS[soin].nom}`;
  bloc.append(titre);

  if (!soinPrevu(plante, soin)) {
    const p = document.createElement("p");
    p.className = "aide";
    p.textContent = soin === "rempotage"
      ? (typeDe(plante).rempotage ? "Pas besoin : elle est en pleine terre." : "Pas de rappel pour ce type de plante (on la garde en général une seule saison).")
      : "Pas de rappel pour ce type de plante.";
    bloc.append(p);
    return bloc;
  }

  const conseil = document.createElement("p");
  conseil.className = "aide";
  conseil.textContent = texteConseilSoin(plante, soin);
  const { dernier } = etatSoin(plante, soin);
  const derniere = document.createElement("p");
  derniere.textContent = dernier ? `Dernière fois : ${texteDateCourte(dernier)}` : "Dernière fois : pas encore noté";
  const prochain = prochainSoin(plante, soin, aujourdhui(), donnees.hemisphere);
  const suivant = document.createElement("p");
  const jour = aujourdhui();
  suivant.append("Prochaine fois : ");
  const quand = document.createElement("strong");
  quand.textContent = prochain <= jour ? "maintenant" : texteDateCourte(prochain);
  suivant.append(quand);
  const astuce = document.createElement("p");
  astuce.className = "conseil";
  astuce.textContent = SOINS[soin].conseil;

  const boutons = document.createElement("div");
  boutons.className = "boutons-soin";
  const fait = document.createElement("button");
  fait.type = "button";
  fait.className = "bouton principal";
  fait.textContent = "✓ Fait aujourd'hui";
  fait.addEventListener("click", () => marquerSoin(plante, soin));
  const autre = document.createElement("button");
  autre.type = "button";
  autre.className = "bouton";
  autre.textContent = "📅 Une autre date";
  autre.addEventListener("click", () => {
    const zone = document.createElement("div");
    zone.className = "confirmer-date";
    const champ = document.createElement("input");
    champ.type = "date";
    champ.className = "champ-date";
    champ.max = jour;
    champ.value = dernier ?? jour;
    champ.setAttribute("aria-label", `Date du dernier ${SOINS[soin].nom.toLowerCase()}`);
    const ok = document.createElement("button");
    ok.type = "button";
    ok.className = "bouton principal";
    ok.textContent = "OK";
    ok.addEventListener("click", () => {
      if (!champ.value || champ.value > jour) return champ.reportValidity();
      marquerSoin(plante, soin, champ.value);
    });
    zone.append(champ, ok);
    boutons.replaceWith(zone);
    champ.focus();
  });
  boutons.append(fait, autre);
  bloc.append(conseil, derniere, suivant, astuce, boutons);
  return bloc;
}

$("case-soins").addEventListener("change", (e) => {
  donnees.rappelsSoins = e.target.checked;
  enregistrer();
});

// ---------- Actions ----------

function etatArrosage(plante) {
  return { dernierArrosage: plante.dernierArrosage, historique: plante.historique, report: plante.report, repousses: plante.repousses };
}

function marquerArrosee(plante) {
  const avant = etatArrosage(plante);
  const saison = saisonDe(aujourdhui(), donnees.hemisphere);
  const ancienne = intervalle(plante, saison, donnees.hemisphere);
  Object.assign(plante, apresArrosage(plante, aujourdhui()));
  const nouvelle = intervalle(plante, saison, donnees.hemisphere);
  enregistrer();
  const appris = nouvelle > ancienne ? ` L'appli a noté qu'elle peut attendre plus longtemps : ${frequence(plante, saison)} 📈` : "";
  message(`${plante.nom} : arrosée ✓${appris}`, () => { Object.assign(plante, avant); enregistrer(); });
}

// ---------- Repousser l'arrosage (terre encore humide) ----------

const fenetreReport = $("fenetre-report");
let planteDuReport = null;

function ouvrirReport(plante) {
  planteDuReport = plante;
  $("titre-report").textContent = `⏳ ${plante.nom}`;
  const jour = aujourdhui();
  for (const b of fenetreReport.querySelectorAll("[data-jours]")) {
    const nouvelle = dateRepoussee(plante, Number(b.dataset.jours), jour, donnees.hemisphere, meteo());
    b.querySelector("small").textContent = texteDate(nouvelle);
  }
  fenetreReport.showModal();
}

for (const b of fenetreReport.querySelectorAll("[data-jours]")) {
  b.addEventListener("click", () => {
    const plante = planteDuReport;
    const jours = Number(b.dataset.jours);
    const avant = etatArrosage(plante);
    plante.report = { de: plante.dernierArrosage, au: dateRepoussee(plante, jours, aujourdhui(), donnees.hemisphere, meteo()) };
    fenetreReport.close();
    enregistrer();
    message(`${plante.nom} : arrosage repoussé au ${texteDate(plante.report.au)} ⏳`, () => { Object.assign(plante, avant); enregistrer(); });
  });
}

// ---------- Menu d'une plante : modifier ou voir l'historique ----------

const fenetreMenu = $("fenetre-menu");
let planteDuMenu = null;

function ouvrirMenu(plante) {
  planteDuMenu = plante;
  $("titre-menu").textContent = `${typeDe(plante).emoji} ${plante.nom}`;
  const alerte = alerteDe(plante);
  $("bouton-menu-probleme").textContent = alerte ? `🩺 Problème en cours : ${alerte.probleme.titre}` : "🩺 Ma plante va mal";
  fenetreMenu.showModal();
}

// Fenêtre ouverte depuis le menu : le bouton retour du téléphone ramène au menu de la plante.
function retourAuMenu(fenetreOuverte, plante) {
  ajouterEtape(fenetreOuverte, () => { fenetreOuverte.close(); ouvrirMenu(plante); });
}

$("bouton-menu-modifier").addEventListener("click", () => {
  const plante = planteDuMenu;
  fenetreMenu.close();
  ouvrirFormulaire(plante);
  retourAuMenu(fenetre, plante);
});
$("bouton-menu-historique").addEventListener("click", () => {
  const plante = planteDuMenu;
  fenetreMenu.close();
  ouvrirHistorique(plante);
  retourAuMenu($("fenetre-historique"), plante);
});
$("bouton-menu-soins").addEventListener("click", () => {
  const plante = planteDuMenu;
  fenetreMenu.close();
  ouvrirSoins(plante);
  retourAuMenu(fenetreSoins, plante);
});
$("bouton-menu-probleme").addEventListener("click", () => {
  fenetreMenu.close();
  // Alerte en cours : on montre directement sa fiche (avec « C'est réglé ») ; sinon la liste des problèmes.
  const plante = planteDuMenu;
  const alerte = alerteDe(plante);
  ouvrirProblemes(plante, alerte?.probleme.id);
  retourAuMenu(fenetreProbleme, plante);
});

function texteIlYA(jours) {
  if (jours === 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  return `il y a ${jours} jours`;
}

function ouvrirHistorique(plante, garderInfo = false) {
  const dates = historiqueDe(plante);
  const jour = aujourdhui();
  $("titre-historique").textContent = `📜 ${plante.nom}`;
  if (!garderInfo) $("info-historique").hidden = true;
  $("resume-historique").textContent = dates.length > 1
    ? `${dates.length} arrosages enregistrés.`
    : "Un seul arrosage enregistré pour l'instant.";
  // Ce que l'appli a appris de cette plante (arrosages repoussés).
  const saison = saisonDe(jour, donnees.hemisphere);
  const avec = intervalleSansAlerte(plante, saison, donnees.hemisphere);
  const sans = intervalleSansAlerte({ ...plante, repousses: [] }, saison, donnees.hemisphere);
  const appris = !plante.joursPerso && avec !== sans;
  $("zone-appris").hidden = !appris;
  if (appris) {
    $("texte-appris").textContent = `📈 D'après vos arrosages repoussés, cette plante peut attendre plus longtemps : ` +
      `en ${SAISONS[saison].nom.toLowerCase()}, tous les ${avec} jours au lieu de ${sans}.`;
  }
  const reperes = new Set(plante.repousses ?? []);
  $("liste-historique").replaceChildren(...dates.map((d, i) => {
    const li = document.createElement("li");
    const date = document.createElement("strong");
    date.textContent = depuisTexte(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const detail = document.createElement("small");
    detail.textContent = texteIlYA(ecartEnJours(d, jour));
    if (reperes.has(d)) detail.textContent += " · ⏳ repoussé";
    const precedente = dates[i + 1];
    if (precedente) {
      const ecart = ecartEnJours(precedente, d);
      detail.textContent += ` · ${ecart === 1 ? "1 jour" : `${ecart} jours`} après le précédent`;
    }
    const texte = document.createElement("div");
    texte.className = "texte";
    texte.append(date, detail);
    li.append(texte, boutonModifierDate(plante, d, li));
    // On ne peut pas retirer la seule date : il faut toujours un dernier arrosage.
    if (dates.length > 1) li.append(boutonSupprimerDate(plante, d, li));
    return li;
  }));
  if (!$("fenetre-historique").open) $("fenetre-historique").showModal();
}

// Bouton 🗑️ à côté d'une date. Un premier appui demande confirmation sur la ligne même.
function boutonSupprimerDate(plante, date, li) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton supprimer-date";
  b.textContent = "🗑️";
  b.title = b.ariaLabel = "Supprimer cette date";
  b.addEventListener("click", () => {
    const zone = document.createElement("div");
    zone.className = "confirmer-date";
    const question = document.createElement("span");
    question.textContent = "Supprimer cette date ?";
    const oui = Object.assign(document.createElement("button"), { type: "button", className: "bouton danger", textContent: "Supprimer" });
    const non = Object.assign(document.createElement("button"), { type: "button", className: "bouton", textContent: "Non" });
    non.addEventListener("click", () => zone.replaceWith(b));
    oui.addEventListener("click", () => supprimerDate(plante, date));
    zone.append(question, oui, non);
    b.replaceWith(zone);
    li.classList.add("a-confirmer");
  });
  return b;
}

// Bouton ✏️ à côté d'une date : la ligne affiche un champ date pour la corriger.
function boutonModifierDate(plante, date, li) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton supprimer-date";
  b.textContent = "✏️";
  b.title = b.ariaLabel = "Modifier cette date";
  b.addEventListener("click", () => {
    const zone = document.createElement("div");
    zone.className = "confirmer-date";
    const champ = Object.assign(document.createElement("input"), { type: "date", value: date, max: aujourdhui(), required: true });
    champ.className = "champ-date";
    champ.ariaLabel = "Nouvelle date";
    const ok = Object.assign(document.createElement("button"), { type: "button", className: "bouton principal", textContent: "Enregistrer" });
    const non = Object.assign(document.createElement("button"), { type: "button", className: "bouton", textContent: "Annuler" });
    non.addEventListener("click", () => ouvrirHistorique(plante, true));
    ok.addEventListener("click", () => {
      const nouvelle = champ.value;
      if (!nouvelle) return champ.reportValidity();
      if (nouvelle > aujourdhui()) { champ.setCustomValidity("La date ne peut pas être dans le futur."); return champ.reportValidity(); }
      if (nouvelle === date) return ouvrirHistorique(plante, true);
      changerHistorique(plante, avecDateChangee(plante, date, nouvelle), `✏️ Arrosage du ${texteDate(date)} déplacé au ${texteDate(nouvelle)}. `);
    });
    champ.addEventListener("input", () => champ.setCustomValidity(""));
    zone.append(champ, ok, non);
    li.querySelectorAll(".supprimer-date, .confirmer-date").forEach((e) => e.remove());
    li.append(zone);
    champ.focus();
  });
  return b;
}

function supprimerDate(plante, date) {
  const changement = sansDate(plante, date);
  if (!changement) return;
  changerHistorique(plante, changement, `🗑️ Arrosage du ${texteDate(date)} supprimé. `);
}

// Applique un changement à l'historique et propose « Annuler » dans la fenêtre.
function changerHistorique(plante, changement, texte) {
  const avant = etatArrosage(plante);
  Object.assign(plante, changement);
  enregistrer();
  ouvrirHistorique(plante);
  // La fenêtre d'historique cache le bandeau du bas : on confirme (avec « Annuler ») dans la fenêtre.
  const info = $("info-historique");
  const annuler = Object.assign(document.createElement("button"), { type: "button", className: "lien-simple", textContent: "Annuler" });
  annuler.addEventListener("click", () => {
    Object.assign(plante, avant);
    enregistrer();
    ouvrirHistorique(plante);
  });
  info.replaceChildren(texte, annuler);
  info.hidden = false;
}

$("bouton-oublier").addEventListener("click", () => {
  const plante = planteDuMenu;
  const avant = plante.repousses;
  plante.repousses = [];
  $("fenetre-historique").close();
  enregistrer();
  message(`${plante.nom} : retour aux jours conseillés ✓`, () => { plante.repousses = avant; enregistrer(); });
});

// ---------- Ma plante va mal ----------
// 1) liste illustrée des problèmes courants (js/problemes.js) ; 2) fiche du problème choisi :
// causes, quoi faire, et effet sur l'arrosage. « C'est ce problème » active l'alerte sur la plante
// (l'arrosage est adapté) jusqu'à « C'est réglé ».

const fenetreProbleme = $("fenetre-probleme");
let planteDuProbleme = null;
let problemeAffiche = null;
let retirerEtapeFiche = null; // retour depuis la fiche = revenir à la liste

const joursTexte = (n) => (n === 1 ? "tous les jours" : `tous les ${n} jours`);

function ouvrirProblemes(plante, idFiche = null) {
  planteDuProbleme = plante;
  $("titre-probleme").textContent = `🩺 ${plante.nom} : quel est le problème ?`;
  const alerte = alerteDe(plante);

  // Indice tiré de l'historique : arrosée bien plus souvent (ou plus rarement) que conseillé ?
  const rythme = rythmeRecent(plante, aujourdhui(), donnees.hemisphere);
  const zone = $("rythme-probleme");
  zone.hidden = !rythme || rythme.tendance === "normal";
  if (rythme && rythme.tendance !== "normal") {
    const moyenne = String(rythme.moyenne).replace(".", ",");
    zone.textContent = `📜 Ces dernières semaines, vous l'avez arrosée en moyenne tous les ${moyenne} jours, alors que l'appli conseille ${joursTexte(rythme.conseille)} en ce moment. ` +
      (rythme.tendance === "souvent" ? "C'est plus souvent que conseillé : le problème vient peut-être d'un excès d'eau." : "C'est moins souvent que conseillé : le problème vient peut-être d'un manque d'eau.");
  }
  const indice = rythme?.tendance === "souvent" ? "trop-eau" : rythme?.tendance === "rarement" ? "manque-eau" : null;

  $("liste-problemes").replaceChildren(...PROBLEMES.map((p) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    if (alerte?.probleme.id === p.id) b.classList.add("actif");
    else if (indice === p.id) b.classList.add("indice");
    // Pas encore d'image pour ce problème : on montre son emoji en grand.
    const img = p.image
      ? Object.assign(document.createElement("img"), { src: p.image, alt: "", loading: "lazy", width: 320, height: 240 })
      : Object.assign(document.createElement("div"), { className: "sans-image", textContent: p.emoji });
    const titre = document.createElement("span");
    titre.textContent = `${p.emoji} ${p.titre}`;
    if (alerte?.probleme.id === p.id) titre.append(Object.assign(document.createElement("small"), { textContent: "En cours" }));
    else if (indice === p.id) titre.append(Object.assign(document.createElement("small"), { textContent: "👉 Possible d'après vos arrosages" }));
    b.append(img, titre);
    b.addEventListener("click", () => afficherFiche(p.id));
    li.append(b);
    return li;
  }));
  const dejaOuverte = fenetreProbleme.open;
  if (!dejaOuverte) fenetreProbleme.showModal();
  if (idFiche) afficherFiche(idFiche, false);
  else afficherListe();
}

function afficherListe() {
  retirerEtapeFiche?.();
  retirerEtapeFiche = null;
  problemeAffiche = null;
  $("etape-liste").hidden = false;
  $("etape-fiche").hidden = true;
  $("bouton-fiche-retour").hidden = true;
  $("bouton-fiche-choisir").hidden = true;
  $("bouton-fiche-regle").hidden = true;
  fenetreProbleme.scrollTop = 0;
}

function lienExterne(texte, href) {
  return Object.assign(document.createElement("a"), { textContent: texte, href, target: "_blank", rel: "noopener noreferrer" });
}

// depuisListe : la fiche a été choisie dans la liste, le bouton retour y ramène.
function afficherFiche(id, depuisListe = true) {
  const p = problemeDe(id);
  const plante = planteDuProbleme;
  if (!p || !plante) return;
  if (depuisListe && !retirerEtapeFiche) retirerEtapeFiche = ajouterEtape(fenetreProbleme, afficherListe);
  problemeAffiche = p;
  const enCours = alerteDe(plante)?.probleme.id === p.id;
  $("etape-liste").hidden = true;
  $("etape-fiche").hidden = false;
  $("titre-fiche").textContent = `${p.emoji} ${p.titre}`;
  $("image-fiche").closest("figure").hidden = !p.image;
  if (p.image) {
    $("image-fiche").src = p.image;
    $("image-fiche").alt = `Exemple : ${p.titre}`;
  }
  const credit = $("credit-fiche");
  if (p.credit?.texte) {
    credit.replaceChildren(p.credit.texte);
  } else if (p.credit) {
    const licence = p.credit.lienLicence ? lienExterne(p.credit.licence, p.credit.lienLicence) : p.credit.licence;
    credit.replaceChildren("Photo : ", lienExterne(p.credit.auteur, p.credit.page), ", ", licence, ", Wikimedia Commons");
  } else {
    credit.replaceChildren("Dessin fait pour l'appli");
  }
  $("signes-fiche").textContent = `À quoi ça ressemble : ${p.signes}`;
  const puces = (liste) => liste.map((t) => Object.assign(document.createElement("li"), { textContent: t }));
  $("causes-fiche").replaceChildren(...puces(p.causes));
  $("conseils-fiche").replaceChildren(...puces(p.conseils));

  // Effet sur l'arrosage de cette plante, avec le nombre de jours avant / après.
  const saison = saisonDe(aujourdhui(), donnees.hemisphere);
  const sans = intervalleSansAlerte(plante, saison, donnees.hemisphere);
  const avec = intervalle({ ...plante, alerte: { probleme: p.id } }, saison, donnees.hemisphere);
  let texte = p.arrosage.texte;
  if (avec !== sans) texte += ` Pour ${plante.nom} : ${joursTexte(avec)} au lieu de ${joursTexte(sans).replace("tous les ", "")}, jusqu'à ce que vous indiquiez que c'est réglé.`;
  $("arrosage-fiche").textContent = texte;

  const sources = $("sources-fiche");
  sources.replaceChildren();
  p.sources.forEach((cle, i) => {
    if (i) sources.append(" · ");
    sources.append(lienExterne(SOURCES[cle].nom, SOURCES[cle].lien));
  });

  $("bouton-fiche-retour").hidden = false;
  $("bouton-fiche-choisir").hidden = enCours;
  $("bouton-fiche-choisir").textContent = alerteDe(plante) ? "C'est plutôt ce problème" : "C'est ce problème";
  $("bouton-fiche-regle").hidden = !enCours;
  fenetreProbleme.scrollTop = 0;
}

$("bouton-fiche-retour").addEventListener("click", afficherListe);
// Fenêtre fermée : ses étapes sont oubliées (voir js/retour.js).
fenetreProbleme.addEventListener("close", () => { retirerEtapeFiche = null; });

$("bouton-fiche-choisir").addEventListener("click", () => {
  const plante = planteDuProbleme;
  const p = problemeAffiche;
  const avant = plante.alerte ?? null;
  const saison = saisonDe(aujourdhui(), donnees.hemisphere);
  const ancienne = intervalle(plante, saison, donnees.hemisphere);
  plante.alerte = { probleme: p.id, depuis: aujourdhui() };
  const nouvelle = intervalle(plante, saison, donnees.hemisphere);
  fenetreProbleme.close();
  enregistrer();
  const effet = nouvelle !== ancienne ? ` Arrosage ${nouvelle > ancienne ? "espacé" : "rapproché"} : ${joursTexte(nouvelle)}.` : "";
  message(`🩺 ${plante.nom} : « ${p.titre} » noté.${effet}`, () => { plante.alerte = avant; enregistrer(); });
});

$("bouton-fiche-regle").addEventListener("click", () => {
  const plante = planteDuProbleme;
  const avant = plante.alerte;
  plante.alerte = null;
  fenetreProbleme.close();
  enregistrer();
  message(`✅ ${plante.nom} va mieux : arrosage normal, ${frequence(plante, saisonDe(aujourdhui(), donnees.hemisphere))}.`, () => { plante.alerte = avant; enregistrer(); });
});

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
  majCulture();
}

// Plante telle qu'elle est remplie dans le formulaire (pour calculer la fréquence avant d'enregistrer).
function planteDuFormulaire() {
  return {
    nom: formulaire.nom.value.trim(),
    type: formulaire.type.value,
    joursPerso: formulaire.perso.checked ? Number(formulaire.joursPerso.value) || null : null,
    lieu: lieuDe({ type: formulaire.type.value, lieu: formulaire.lieu.value }),
    culture: formulaire.culture.value,
    taillePot: formulaire.taillePot.value,
    matierePot: formulaire.matierePot.value,
    trouPot: formulaire.trouPot.checked,
    // Pour une plante déjà enregistrée, on garde ce que l'appli a appris d'elle.
    dernierArrosage: planteEnCours?.dernierArrosage,
    historique: planteEnCours?.historique,
    repousses: planteEnCours?.repousses,
  };
}

// Pot / pleine terre : une plante dedans est forcément en pot ; on montre la fréquence ajustée.
function majCulture() {
  const p = planteDuFormulaire();
  const dedans = p.lieu === "interieur";
  $("zone-culture").hidden = dedans;
  const { culture } = cultureDe(p);
  $("zone-pot").hidden = culture !== "pot";
  $("conseil-trou").hidden = culture !== "pot" || formulaire.trouPot.checked;
  $("aide-culture").hidden = dedans;
  const saison = saisonDe(aujourdhui(), donnees.hemisphere);
  const n = intervalle(p, saison, donnees.hemisphere);
  const base = typeDe(p).jours[saison];
  const zone = $("frequence-ajustee");
  zone.hidden = Boolean(p.joursPerso) || n === base;
  zone.textContent = `Pour cette plante, en ${SAISONS[saison].nom.toLowerCase()} : ${n === 1 ? "tous les jours" : `tous les ${n} jours`} (au lieu de ${base}).`;
}
for (const champ of ["lieu", "culture", "taillePot", "matierePot", "trouPot"]) {
  const el = formulaire[champ];
  (el instanceof RadioNodeList ? [...el] : [el]).forEach((e) => e.addEventListener("change", majCulture));
}
formulaire.type.addEventListener("change", () => {
  // Pour une nouvelle plante, on propose dedans/dehors selon le type choisi.
  if (!planteEnCours) {
    formulaire.lieu.value = lieuDe({ type: formulaire.type.value });
    formulaire.culture.value = cultureDe({ type: formulaire.type.value, lieu: "exterieur" }).culture;
  }
  majDetailType();
});
formulaire.perso.addEventListener("change", majDetailType);
formulaire.joursPerso.addEventListener("input", majCulture);

// ---------- Liste de plantes courantes sous le champ « Nom » ----------
// Quand le nom correspond à une plante de la liste, le type est choisi tout seul
// et la liste des types est cachée (bouton « Changer » pour la réafficher).

const suggestions = $("suggestions");
let typeChoisiAMain = false;

function majTypeAuto() {
  const plante = typeChoisiAMain ? null : reconnaitre(formulaire.nom.value);
  if (plante) {
    formulaire.type.value = plante.type;
    // Pour une nouvelle plante, on propose dedans/dehors selon le type trouvé.
    if (!planteEnCours) {
      formulaire.lieu.value = lieuDe({ type: plante.type });
      formulaire.culture.value = cultureDe({ type: plante.type, lieu: "exterieur" }).culture;
    }
    const t = TYPES_DE_PLANTES.find((x) => x.id === plante.type);
    const besoin = BESOIN_EN_EAU[plante.besoin].texte;
    $("texte-type-auto").textContent = `${t.emoji} Type : ${t.nom}` +
      (besoin ? `. ${plante.nom.replace(/\s*\(.*\)$/, "")} : ${besoin}.` : "");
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
  // Nouvelle plante : une plante de la liste choisie, on passe tout de suite à la suite.
  if (!planteEnCours) etapeDetails();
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

// ---------- Identifier une plante avec Google Lens ----------
// L'appli n'envoie aucune photo : Google Lens fait la reconnaissance de son côté,
// puis on récupère seulement le nom (copié-collé, ou partagé vers l'appli).

const infoLens = $("info-lens");
function direLens(texte) {
  infoLens.textContent = texte; // textContent : le texte reçu n'est jamais lu comme du HTML
  infoLens.hidden = !texte;
}

// Sur Android, le bouton lance l'appli « Google Lens ». Certains navigateurs (Opera) passent
// par sa page du Play Store : il suffit alors de toucher « Ouvrir » (testé par Zamora).
const surAndroid = /Android/i.test(navigator.userAgent);
if (surAndroid) {
  const bouton = $("bouton-lens");
  bouton.href = "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;" +
    "package=com.google.ar.lens;end";
  bouton.removeAttribute("target");
}
$("bouton-lens").addEventListener("click", () =>
  direLens((surAndroid ? "Si le Play Store s'ouvre, touchez « Ouvrir ». " : "") +
    "Copiez le nom trouvé par Lens, puis revenez ici et touchez « 📋 Coller »."));

// Met dans le formulaire la plante trouvée dans un texte (collé ou partagé).
function utiliserTexteRecu(brut) {
  const { plante, texte } = trouverDansTexte(brut);
  if (plante) {
    choisirSuggestion(plante);
    direLens(`🔍 Reconnue : ${plante.nom}${texte && simplifierPourComparer(texte) !== simplifierPourComparer(plante.nom) ? ` (d'après « ${texte} »)` : ""}`);
  } else if (texte) {
    formulaire.nom.value = texte;
    typeChoisiAMain = false;
    majTypeAuto();
    afficherSuggestions();
    formulaire.nom.focus();
    direLens(`« ${texte} » n'est pas dans la liste` + (suggestions.hidden
      ? " : gardez ce nom (ou mettez un nom plus simple) et choisissez le type ci-dessous."
      : " : touchez une plante proche ci-dessous, ou gardez ce nom et choisissez le type."));
  } else {
    direLens("Aucun nom de plante reçu. Dans Lens, sélectionnez le nom de la plante (pas la photo), copiez-le, puis touchez « 📋 Coller ».");
  }
}
const simplifierPourComparer = (t) => t.toLowerCase().replace(/\s*\(.*\)$/, "").trim();

$("bouton-coller").addEventListener("click", async () => {
  try {
    const texte = await navigator.clipboard.readText();
    utiliserTexteRecu(texte);
  } catch {
    // Le navigateur refuse de lire le presse-papiers : on laisse coller à la main.
    formulaire.nom.focus();
    direLens("Ce navigateur ne permet pas de coller avec ce bouton : appuyez longuement dans le champ « Nom », puis « Coller ».");
  }
});

// ---------- Nouvelle plante en 2 étapes : 1) le nom, 2) le reste ----------
// Pour modifier une plante, tout est affiché d'un coup.

let retirerEtapeNom = null; // bouton retour à l'étape 2 = revenir à l'étape 1

function etapeNom() {
  retirerEtapeNom?.();
  retirerEtapeNom = null;
  $("etape-nom").hidden = false;
  $("etape-details").hidden = true;
  formulaire.nom.focus();
}

function etapeDetails() {
  if (!planteEnCours) {
    formulaire.nom.value = formulaire.nom.value.trim();
    if (!formulaire.nom.reportValidity()) return; // nom vide : on reste sur l'étape 1
    cacherSuggestions();
    majTypeAuto();
    const connue = reconnaitre(formulaire.nom.value);
    const t = TYPES_DE_PLANTES.find((x) => x.id === connue?.type);
    $("texte-nom-choisi").textContent = `${t ? t.emoji + " " : ""}${formulaire.nom.value}`;
    $("etape-nom").hidden = true;
    if (!retirerEtapeNom) retirerEtapeNom = ajouterEtape(fenetre, etapeNom);
  }
  $("etape-details").hidden = false;
  fenetre.scrollTop = 0;
}

$("bouton-suivant").addEventListener("click", etapeDetails);
// Fenêtre fermée : ses étapes sont oubliées (voir js/retour.js).
fenetre.addEventListener("close", () => { retirerEtapeNom = null; });
$("bouton-changer-nom").addEventListener("click", () => { direLens(""); etapeNom(); });
$("bouton-annuler-nom").addEventListener("click", () => fenetre.close());

function ouvrirFormulaire(plante = null) {
  planteEnCours = plante;
  formulaire.reset();
  $("titre-formulaire").textContent = plante ? "Modifier la plante" : "Nouvelle plante";
  $("bouton-supprimer").hidden = !plante;
  formulaire.nom.value = plante?.nom ?? "";
  formulaire.type.value = plante?.type ?? TYPES_DE_PLANTES[0].id;
  formulaire.perso.checked = Boolean(plante?.joursPerso);
  formulaire.joursPerso.value = plante?.joursPerso ?? "";
  formulaire.lieu.value = lieuDe(plante ?? { type: formulaire.type.value });
  formulaire.soleil.value = expositionDe(plante ?? {});
  // Pour une plante dedans, on propose quand même « pot » ou « pleine terre » selon le type si elle passe dehors.
  const culture = cultureDe({ ...(plante ?? { type: formulaire.type.value }), lieu: "exterieur" });
  formulaire.culture.value = culture.culture;
  formulaire.taillePot.value = culture.taillePot;
  formulaire.matierePot.value = culture.matierePot;
  formulaire.trouPot.checked = culture.trouPot;
  formulaire.dernierArrosage.value = plante?.dernierArrosage ?? aujourdhui();
  formulaire.dernierArrosage.max = aujourdhui();
  // Plante déjà enregistrée avec un autre type que celui de la liste : on garde son choix.
  const connue = plante && reconnaitre(plante.nom);
  typeChoisiAMain = Boolean(connue && connue.type !== plante.type);
  cacherSuggestions();
  majTypeAuto();
  direLens("");
  // Nouvelle plante : d'abord le nom. Modifier : tout d'un coup (sans Lens ni « Suivant »).
  $("zone-lens").hidden = Boolean(plante);
  $("actions-nom").hidden = Boolean(plante);
  $("nom-choisi").hidden = Boolean(plante);
  $("etape-nom").hidden = false;
  $("etape-details").hidden = !plante;
  fenetre.showModal();
}

formulaire.addEventListener("submit", (e) => {
  // « Entrée » sur le nom (étape 1) : on passe à l'étape 2 au lieu d'enregistrer.
  if ($("etape-details").hidden) {
    e.preventDefault();
    etapeDetails();
    return;
  }
  const dernierArrosage = formulaire.dernierArrosage.value || aujourdhui();
  const valeurs = {
    nom: formulaire.nom.value.trim(),
    type: formulaire.type.value,
    joursPerso: formulaire.perso.checked ? Number(formulaire.joursPerso.value) : null,
    lieu: lieuDe({ type: formulaire.type.value, lieu: formulaire.lieu.value }),
    soleil: expositionDe({ soleil: formulaire.soleil.value }),
    ...cultureDe(planteDuFormulaire()),
    // Date du dernier arrosage changée : comme un arrosage (ou une correction) ; sinon rien ne change.
    ...(planteEnCours?.dernierArrosage === dernierArrosage ? {} : apresArrosage(planteEnCours ?? { dernierArrosage }, dernierArrosage)),
  };
  if (planteEnCours) {
    Object.assign(planteEnCours, valeurs);
    message(`${valeurs.nom} : modifiée ✓`);
  } else {
    donnees.plantes.push({ id: crypto.randomUUID?.() ?? String(Date.now()), ajouteeLe: aujourdhui(), ...valeurs });
    message(`${valeurs.nom} : ajoutée ✓`);
  }
  enregistrer();
});

$("bouton-annuler").addEventListener("click", () => fenetre.close());
$("bouton-ajouter").addEventListener("click", () => ouvrirFormulaire());
$("bouton-supprimer").addEventListener("click", () => {
  fenetre.close();
  supprimerPlante(planteEnCours);
});

// ---------- Réglages ----------

document.querySelectorAll('input[name="hemisphere"]').forEach((r) =>
  r.addEventListener("change", () => { donnees.hemisphere = r.value; enregistrer(); })
);

// Choix de la ville (tapée par l'utilisateur ; aucune position GPS n'est demandée).
function afficherVille() {
  const v = donnees.ville;
  $("ville-actuelle").hidden = !v;
  $("ville-actuelle").textContent = v ? `Ville choisie : ${v.nom}${v.detail ? ` (${v.detail})` : ""} ✓` : "";
  $("bouton-retirer-ville").hidden = !v;
}

$("formulaire-ville").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nom = $("champ-ville").value.trim();
  const zone = $("resultats-ville");
  if (nom.length < 2) return message("Tapez le nom de votre ville.");
  if (!navigator.onLine) return message("Pas de connexion internet : réessayez plus tard.");
  zone.replaceChildren(Object.assign(document.createElement("li"), { className: "aide", textContent: "Recherche…" }));
  let villes;
  try {
    villes = await chercherVille(nom);
  } catch {
    zone.replaceChildren();
    return message("Le service météo ne répond pas : réessayez plus tard.");
  }
  if (!villes.length) {
    zone.replaceChildren(Object.assign(document.createElement("li"), { className: "aide", textContent: "Aucune ville trouvée. Vérifiez l'orthographe." }));
    return;
  }
  zone.replaceChildren(...villes.map((v) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bouton";
    const detail = document.createElement("small");
    detail.textContent = v.detail ? ` · ${v.detail}` : "";
    b.append(v.nom, detail);
    b.addEventListener("click", () => {
      donnees.ville = v;
      zone.replaceChildren();
      $("champ-ville").value = "";
      enregistrer();
      message(`Météo de ${v.nom} activée ✓`);
      majMeteo(true);
    });
    li.append(b);
    return li;
  }));
});

$("bouton-retirer-ville").addEventListener("click", () => {
  donnees.ville = null;
  localStorage.removeItem(CLE_METEO);
  enregistrer();
  message("Météo désactivée : les rappels suivent le calendrier habituel.");
});

function telecharger(contenu, nomFichier, type) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(new Blob([contenu], { type }));
  lien.download = nomFichier;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
}

$("bouton-agenda").addEventListener("click", () => {
  if (!donnees.plantes.length) return message("Ajoutez d'abord une plante.");
  const jours = previsions(donnees.plantes, aujourdhui(), donnees.hemisphere, 90, meteo());
  const soins = rappelsSoins() ? previsionsSoins(donnees.plantes, aujourdhui(), donnees.hemisphere, 90) : [];
  telecharger(creerFichierAgenda(jours, soins), "rappels-arrosage.ics", "text/calendar");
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
  donnees = { ...donnees, hemisphere: lu.hemisphere, plantes: lu.plantes, ville: lu.ville ?? donnees.ville, rappelsSoins: lu.rappelsSoins ?? donnees.rappelsSoins };
  enregistrer();
  majMeteo();
  message(`${pluriel(lu.plantes.length)} importée${lu.plantes.length > 1 ? "s" : ""} ✓`, () => { donnees = avant; enregistrer(); });
});

// ---------- Notifications ----------
// Le « service worker » (sw.js) tourne en arrière-plan. On lui laisse la liste des jours
// d'arrosage prévus : quand le téléphone le réveille, il regarde s'il y a des plantes à arroser.

let enregistrementSW = null;

async function preparerNotifications() {
  if (!("caches" in window)) return;
  const jours = previsions(donnees.plantes, aujourdhui(), donnees.hemisphere, 60, meteo());
  const cache = await caches.open("arrosage-rappels");
  await cache.put("rappels.json", new Response(JSON.stringify(Object.fromEntries(jours))));
  // Engrais et rempotage, dans un fichier à part (le titre de la notification n'est pas le même).
  const soins = rappelsSoins() ? previsionsSoins(donnees.plantes, aujourdhui(), donnees.hemisphere, 60) : [];
  await cache.put("soins.json", new Response(JSON.stringify(Object.fromEntries(soins))));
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
  const aFaire = planning(donnees.plantes, jour, donnees.hemisphere, meteo()).filter((e) => e.joursRestants <= 0);
  const soins = rappelsSoins() ? soinsAFaire(donnees.plantes, jour, donnees.hemisphere) : [];
  if ((!aFaire.length && !soins.length) || document.visibilityState === "visible") return;
  localStorage.setItem("arrosage-derniere-notif", jour);
  const lignes = [aFaire.map((e) => e.plante.nom).join(", "), ...soins.map((e) => `${SOINS[e.soin].emoji} ${e.plante.nom} : ${SOINS[e.soin].nom.toLowerCase()}`)];
  enregistrementSW.showNotification(aFaire.length ? "Vos plantes ont soif 💧" : "Vos plantes ont besoin de vous 🌱", {
    body: lignes.filter(Boolean).join("\n"),
    icon: "icones/icone-192.png",
    tag: "arrosage",
  });
}

// ---------- Démarrage ----------

afficher();
majEtatNotifications();

// Nom partagé vers l'appli depuis une autre (Google Lens → « Partager » → « Arrosage ») :
// il arrive dans l'adresse de la page. On l'enlève de l'adresse, puis on ouvre l'ajout d'une plante.
{
  const recu = new URLSearchParams(location.search);
  if (["titre", "texte", "lien"].some((cle) => recu.has(cle))) {
    const brut = ["titre", "texte", "lien"].map((cle) => recu.get(cle) ?? "").join("\n");
    history.replaceState(null, "", location.pathname);
    ouvrirFormulaire();
    utiliserTexteRecu(brut);
  }
}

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
  majMeteo();
  notifierSiBesoin();
}, 60 * 1000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { afficher(); majMeteo(); } });
window.addEventListener("online", () => majMeteo());
majMeteo();
