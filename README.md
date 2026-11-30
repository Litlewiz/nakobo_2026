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
  modele_nakobo.png   affiche modèle (1024 × 1536 px)
  nakobo-logo.png     logo d'en-tête de la page
```

## Fonctionnalités
- Import de photos JPG, PNG, WEBP (15 Mo max.)
- Recadrage circulaire : glisser pour déplacer, curseur ou molette pour zoomer
- Nom et prénom dans un bandeau au bas du portrait
- Export PNG ou JPG (1024 × 1536 px)
- Téléchargement adapté au téléphone : menu de partage, ou fenêtre « appui long »
- Traitement local : aucune photo n'est envoyée à un serveur

## Publier sur GitHub Pages
1. Créer un dépôt **public**, par exemple `nakobo`.
2. Envoyer **tous** les fichiers, y compris `.nojekyll` et le dossier `assets/`.
3. Settings > Pages > Deploy from a branch > `main` / `(root)` > Save.
4. Le site est servi à `https://TON-PSEUDO.github.io/nakobo/` après 1 à 2 minutes.

Ne pas ouvrir `index.html` par double-clic : le navigateur bloque alors
l'export. Pour tester en local : `python -m http.server 8000`, puis
`http://localhost:8000`.

## Réglages (début de `app.js`, objet `EVENTS.nakobo`)
| Paramètre | Rôle |
|---|---|
| `photo {x, y, r}` | centre et rayon du cercle de la photo |
| `nameplate {x, y, w, h}` | bandeau du nom |
| `theme` | couleurs de l'interface |
| `text` | titres et textes de la page |

Si un bord du damier de transparence reste visible : augmenter `photo.r` de 1 à 2.
Si la photo mord sur le cadre doré : le diminuer de 1 à 2.

## Autre évènement
Copier le bloc `nakobo` dans `EVENTS`, changer son identifiant, le modèle,
la position du cercle et les textes, puis mettre l'identifiant dans
`DEFAULT_EVENT`. Un lien `?event=identifiant` force aussi un évènement.
