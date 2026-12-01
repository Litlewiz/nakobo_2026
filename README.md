# TECH SIG STUDIO — Affiche personnalisée Nakobo de Koupéla

Application web statique : chaque participant ajoute son portrait et son nom
sur l'affiche « Je célèbre le Nakobo ! », puis télécharge l'affiche complète.

## Contenu du projet

```
index.html
style.css
app.js
.nojekyll
assets/
  modele_nakobo.jpg     affiche modèle corrigée « NAKOBO » (1024 × 1536 px, JPEG allégé)
  nakobo-logo.png       logo d'en-tête de la page
  apercu-nakobo.jpg     image d'aperçu du lien (1200 × 630 px)
outils/
  preparer_modele.py    mesure le cercle d'un nouveau modèle et l'allège (facultatif)
```

## Fonctionnalités
- Import de photos JPG, PNG, WEBP (15 Mo max.), réduites automatiquement si elles sont très grandes
- Recadrage circulaire : glisser pour déplacer, curseur ou molette pour zoomer
- Nom et prénom dans un bandeau au bas du portrait
- Export PNG ou JPG (1024 × 1536 px)
- Téléchargement adapté au téléphone : menu de partage, ou fenêtre « appui long »
- Aperçu du lien (image, titre, date) dans WhatsApp, Facebook, Telegram
- Traitement local : aucune photo n'est envoyée à un serveur

## Publier sur GitHub Pages
1. Dépôt **public** (ex. `nakobo`), tous les fichiers à la racine, avec `assets/`.
2. Settings > Pages > Deploy from a branch > `main` / `(root)` > Save.
3. Site : `https://TON-PSEUDO.github.io/nakobo/`

Ne pas ouvrir `index.html` par double-clic. Test local :
`python -m http.server 8000`, puis `http://localhost:8000`.

## Compteur de visites (GoatCounter, facultatif)
1. Créer un compte gratuit sur https://www.goatcounter.com et choisir un « code » (ex. `nakobo`).
2. Dans `app.js`, renseigner `const GOATCOUNTER_CODE = 'nakobo';`
3. Les visites, les photos importées (`photo-importee`) et les affiches
   téléchargées (`affiche-png`, `affiche-jpg`) apparaissent dans le tableau de bord.
Pas de cookie, aucune photo transmise. Vide = aucun script chargé.

## Aperçu du lien (WhatsApp, Facebook)
Les balises sont dans `<head>` de `index.html`. Si l'adresse du site change,
modifier les 3 URL `https://litlewiz.github.io/nakobo/...` (`og:url`, `og:image`, `twitter:image`).
WhatsApp garde les aperçus en cache : après un changement, tester avec un lien
terminé par `?v=2`. Outil de vérification : https://developers.facebook.com/tools/debug/

## Remplacer l'affiche modèle (ex. version corrigée)
```
pip install pillow numpy
python outils/preparer_modele.py NOUVELLE_AFFICHE.png --centre X Y
```
`X Y` = un point à l'intérieur du cercle de la photo. L'outil affiche les valeurs
`W`, `H` et `photo { x, y, r }` à recopier dans `app.js` et crée
`assets/modele_nakobo.jpg`.

## Réglages (début de `app.js`, objet `EVENTS.nakobo`)
| Paramètre | Rôle |
|---|---|
| `photo {x, y, r}` | centre et rayon du cercle de la photo |
| `nameplate {x, y, w, h}` | bandeau du nom |
| `theme` | couleurs de l'interface |
| `text` | titres et textes de la page |

Si un bord du damier reste visible : augmenter `photo.r` de 1 à 2.
Si la photo mord sur le cadre doré : le diminuer de 1 à 2.

## Autre évènement
Copier le bloc `nakobo` dans `EVENTS`, changer l'identifiant, le modèle, la
position du cercle et les textes, puis mettre l'identifiant dans `DEFAULT_EVENT`.
`?event=identifiant` force aussi un évènement.
