# 💧 Arrosage

Une petite application pour me rappeler d'arroser mes plantes selon la saison et le type de plante.

## Ce qu'elle fait

- On ajoute ses plantes en 2 étapes : d'abord le nom (tapé, choisi dans la liste ou trouvé avec Google Lens), puis le reste (type, lieu, pot, soleil, dernier arrosage). Choisir une plante de la liste passe tout de suite à l'étape 2, avec le type déjà rempli. Pour modifier une plante, tout s'affiche d'un coup.
- **Identifier une plante avec Google Lens** : dans l'ajout d'une plante, le bouton « 🔍 Google Lens » ouvre l'appli Google Lens sur Android (avec Opera, le Play Store s'ouvre d'abord : toucher « Ouvrir »). On copie le nom trouvé et on touche « 📋 Coller » : l'appli retrouve la plante dans sa liste (noms français, noms latins courants comme *Epipremnum* → Pothos, petites fautes). Autre façon : dans Lens, sélectionner le nom, « Partager » → « Arrosage » ; l'ajout s'ouvre avec la plante déjà choisie (il faut que l'appli soit installée sur l'écran d'accueil ; sûr avec Chrome, moins avec d'autres navigateurs). La photo reste chez Google et ne passe jamais par l'appli. Les noms latins reconnus sont dans `NOMS_LATINS` (fichier `js/catalogue.js`).
- Chaque type de plante a une fréquence d'arrosage différente au printemps, en été, en automne et en hiver.
  On peut aussi choisir soi-même « tous les X jours ».
- L'écran d'accueil montre ce qu'il faut arroser aujourd'hui (et ce qui est en retard), puis les prochains arrosages.
- Un bouton « Arrosée » enregistre l'arrosage du jour.
- Pour **supprimer une plante**, on la fait glisser vers la gauche ou la droite ; une fenêtre demande de confirmer (et « Annuler » en bas de l'écran la remet).
- À côté, le bouton ⏳ permet de **repousser l'arrosage de 1, 2 ou 3 jours** si la terre est encore humide. L'appli **apprend** de ces reports : pour cette plante, elle espace ensuite un peu plus les arrosages (jusqu'à deux fois plus de jours au plus, jamais plus souvent que conseillé). Un retard sans avoir repoussé est vu comme un oubli et ne change rien. Si on a choisi « Tous les X jours », rien n'est appris. Dans l'historique de la plante, on voit ce qui a été appris et on peut revenir aux jours conseillés. Les réglages sont dans `APPRENTISSAGE` (fichier `js/plantes.js`).
- En appuyant sur une plante, on choisit entre **la modifier** et **voir son historique** : la liste de ses derniers arrosages (les 50 derniers) avec leurs dates. Le bouton ✏️ à côté d'une date permet de la corriger, et le bouton 🗑️ de la supprimer (après confirmation) : le dernier arrosage et le prochain rappel sont recalculés.
- **Ma plante va mal** : dans le menu d'une plante, le bouton 🩺 ouvre une liste de problèmes courants avec une image d'exemple (trop d'eau, manque d'eau, pourriture des racines, mildiou, rouille, cochenilles, thrips, aleurodes, oïdium…). On touche celui qui ressemble à sa plante : l'appli explique les causes possibles et quoi faire. Si l'historique montre qu'on arrose bien plus (ou moins) souvent que conseillé, elle le signale. En choisissant le problème, l'arrosage est adapté (par exemple espacé pour trop d'eau, rapproché pour un manque d'eau) jusqu'à ce qu'on appuie sur « C'est réglé ». Tout fonctionne sans internet : les images sont dans l'appli (`images/problemes/`, origine dans `CREDITS.md`). Les problèmes, conseils et sources sont dans `js/problemes.js`.
- **Engrais et rempotage** : l'appli rappelle aussi de donner de l'engrais (surtout au printemps et en été, pause en hiver) et de rempoter les plantes en pot (au printemps, tous les 2 ou 3 ans selon le type). Les rappels du jour s'affichent dans « Autres soins » sur l'accueil, avec « ✓ Fait » et ⏳ (rappel dans une semaine). Dans le menu d'une plante, « 🧪 Engrais et rempotage » montre le rythme conseillé, la dernière et la prochaine fois, et permet de noter une autre date. Pas d'engrais pendant un mois après un rempotage. On peut couper ces rappels dans les réglages. Les rythmes sont dans `TYPES_DE_PLANTES` (`engrais`, `rempotage`) et les conseils dans `SOINS` (fichier `js/plantes.js`) ; les calculs dans `js/soins.js`.
- Rappels : notifications (surtout sur Android avec Chrome) et fichier d'agenda à importer dans son téléphone.
- **Météo (facultatif)** : dans les réglages, on tape le nom de sa ville. Pour chaque plante, on indique si elle est dedans, dehors à l'abri de la pluie (balcon couvert) ou dehors sous la pluie, et combien de soleil elle reçoit. S'il a bien plu (5 mm ou plus), les plantes dehors non abritées attendent un peu ; s'il fait très chaud (30 °C dehors, 35 °C dedans ; 3 °C de moins en plein soleil, 3 °C de plus à l'ombre ; 2 °C de moins pour un pot dehors, 3 °C de plus en pleine terre), l'arrosage est avancé d'un jour. Sans internet, le calendrier habituel s'applique. Seul le nom de la ville, puis sa position approximative, sont envoyés au service gratuit [Open-Meteo](https://open-meteo.com/) ; aucune position GPS n'est utilisée.
- **En pot ou en pleine terre** : pour chaque plante dehors, on indique si elle est en pot ou en pleine terre, et pour un pot sa taille, sa matière et s'il a un trou au fond. Un pot sèche plus vite que la pleine terre (surtout petit ou en terre cuite) : les rappels sont plus rapprochés. Sans trou au fond, l'appli conseille d'arroser peu à la fois. Les réglages sont dans `CULTURE` (fichier `js/plantes.js`).
- Les plantes restent sur l'appareil (elles ne sont jamais envoyées sur internet). Dans « Rappels et réglages », on peut **exporter** sa liste de plantes dans un fichier (à garder sur Drive, dans un mail…) et l'**importer** plus tard, par exemple sur un nouveau téléphone.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `js/plantes.js` | La liste des types de plantes, leurs fréquences d'arrosage par saison et les seuils météo (chaleur, pluie) |
| `js/problemes.js` | « Ma plante va mal » : les problèmes, leurs photos, les conseils, l'effet sur l'arrosage et les sources |
| `js/meteo.js` | La recherche de la ville et la récupération de la météo (Open-Meteo) |
| `js/soins.js` | Les calculs des rappels d'engrais et de rempotage |
| `js/calcul.js` | Les calculs de dates (saison, prochain arrosage, ajustement selon la météo) |
| `js/sauvegarde.js` | L'export et l'import de la liste des plantes (fichier .json) et la vérification du fichier importé |
| `js/app.js` | Le fonctionnement de l'écran |
| `index.html`, `style.css` | La page et son apparence |
| `sw.js` | Le fonctionnement hors ligne et les rappels en arrière-plan |

## L'installer sur son téléphone

- **Android (Chrome)** : ouvrir l'adresse, menu ⋮ → **Ajouter à l'écran d'accueil** (ou « Installer l'application »).
- **iPhone (Safari)** : ouvrir l'adresse, bouton Partager → **Sur l'écran d'accueil**.
