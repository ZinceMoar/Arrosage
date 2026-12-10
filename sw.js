// « Service worker » : petit programme qui tourne en arrière-plan.
// 1) Il garde une copie de l'appli pour qu'elle s'ouvre même sans internet.
// 2) Quand le téléphone le réveille (Chrome sur Android, appli installée), il affiche un rappel.

const VERSION = "arrosage-v33";
const FICHIERS = [
  "./",
  "index.html",
  "style.css",
  "manifest.webmanifest",
  "js/app.js",
  "js/calcul.js",
  "js/plantes.js",
  "js/catalogue.js",
  "js/agenda.js",
  "js/sauvegarde.js",
  "js/meteo.js",
  "js/retour.js",
  "js/problemes.js",
  "js/soins.js",
  // Images de « Ma plante va mal » (copiés pour s'afficher sans internet)
  "images/problemes/trop-eau.jpg",
  "images/problemes/manque-eau.jpg",
  "images/problemes/pointes-seches.jpg",
  "images/problemes/chlorose.jpg",
  "images/problemes/coup-de-soleil.jpg",
  "images/problemes/manque-lumiere.jpg",
  "images/problemes/chute-feuilles.jpg",
  "images/problemes/cochenilles.jpg",
  "images/problemes/araignees-rouges.jpg",
  "images/problemes/pucerons.jpg",
  "images/problemes/moucherons.jpg",
  "images/problemes/oidium.jpg",
  "images/problemes/mildiou.jpg",
  "images/problemes/rouille.jpg",
  "images/problemes/taches-noires.jpg",
  "images/problemes/fumagine.jpg",
  "images/problemes/thrips.jpg",
  "images/problemes/aleurodes.jpg",
  "images/problemes/pourriture-grise.jpg",
  "icones/icone.svg",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-180.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c.startsWith("arrosage-v") && c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour avoir toujours la dernière version), copie locale si pas d'internet.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // Les demandes à d'autres sites (la météo) passent directement, sans copie locale.
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }) // « no-cache » : toujours demander la dernière version au site
      .then((reponse) => {
        if (reponse.ok && new URL(e.request.url).origin === location.origin) {
          const copie = reponse.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copie));
        }
        return reponse;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

function aujourdhui() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function rappel() {
  const cache = await caches.open("arrosage-rappels");
  const reponse = await cache.match("rappels.json");
  if (!reponse) return;
  const jours = await reponse.json();
  const jour = aujourdhui();
  // Plantes prévues aujourd'hui ou les jours précédents (au cas où le rappel aurait été manqué).
  const noms = new Set();
  for (const [date, liste] of Object.entries(jours)) if (date <= jour) liste.forEach((n) => noms.add(n));
  // Engrais et rempotage prévus aujourd'hui ou avant (« Monstera : engrais »).
  const soins = new Set();
  const reponseSoins = await cache.match("soins.json");
  if (reponseSoins) {
    for (const [date, liste] of Object.entries(await reponseSoins.json())) if (date <= jour) liste.forEach((n) => soins.add(n));
  }
  if (!noms.size && !soins.size) return;
  const deja = await cache.match("derniere-notif");
  if (deja && (await deja.text()) === jour) return;
  await cache.put("derniere-notif", new Response(jour));
  await self.registration.showNotification(noms.size ? "Vos plantes ont soif 💧" : "Vos plantes ont besoin de vous 🌱", {
    body: [[...noms].join(", "), ...soins].filter(Boolean).join("\n"),
    icon: "icones/icone-192.png",
    badge: "icones/icone-192.png",
    tag: "arrosage",
  });
}

self.addEventListener("periodicsync", (e) => {
  if (e.tag === "rappel-arrosage") e.waitUntil(rappel());
});

// Toucher la notification ouvre l'appli.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then((fenetres) =>
      fenetres.length ? fenetres[0].focus() : self.clients.openWindow("./")
    )
  );
});
