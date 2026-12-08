# 💧 Arrosage

Une petite application pour me rappeler d'arroser mes plantes selon la saison et le type de plante.

## Ce qu'elle fait

- On ajoute ses plantes (nom, type, date du dernier arrosage).
- Chaque type de plante a une fréquence d'arrosage différente au printemps, en été, en automne et en hiver.
  On peut aussi choisir soi-même « tous les X jours ».
- L'écran d'accueil montre ce qu'il faut arroser aujourd'hui (et ce qui est en retard), puis les prochains arrosages.
- Un bouton « Arrosée » enregistre l'arrosage du jour.
- Rappels : notifications (surtout sur Android avec Chrome) et fichier d'agenda à importer dans son téléphone.
- Les données restent sur l'appareil (rien n'est envoyé sur internet). Dans « Rappels et réglages », on peut **exporter** sa liste de plantes dans un fichier (à garder sur Drive, dans un mail…) et l'**importer** plus tard, par exemple sur un nouveau téléphone.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `js/plantes.js` | La liste des types de plantes et leurs fréquences d'arrosage par saison |
| `js/calcul.js` | Les calculs de dates (saison, prochain arrosage) |
| `js/sauvegarde.js` | L'export et l'import de la liste des plantes (fichier .json) et la vérification du fichier importé |
| `js/app.js` | Le fonctionnement de l'écran |
| `index.html`, `style.css` | La page et son apparence |
| `sw.js` | Le fonctionnement hors ligne et les rappels en arrière-plan |

## Mettre l'appli en ligne (GitHub Pages)

1. Sur GitHub, ouvrir le dépôt, puis **Settings** → **Pages**.
2. Dans « Build and deployment », choisir **Deploy from a branch**, puis la branche **main** et le dossier **/ (root)**, et cliquer sur **Save**.
3. Après une minute, l'adresse de l'appli s'affiche en haut de la page (du type `https://<nom>.github.io/Arrosage/`).

## L'installer sur son téléphone

- **Android (Chrome)** : ouvrir l'adresse, menu ⋮ → **Ajouter à l'écran d'accueil** (ou « Installer l'application »).
- **iPhone (Safari)** : ouvrir l'adresse, bouton Partager → **Sur l'écran d'accueil**.
