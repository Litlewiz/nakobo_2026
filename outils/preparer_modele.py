#!/usr/bin/env python3
"""
Prépare une nouvelle affiche modèle pour l'application.

  1. mesure le cercle de la photo (zone transparente, blanche ou en damier)
     et affiche les valeurs à recopier dans app.js (photo: { x, y, r })
  2. enregistre une version JPEG allégée dans assets/

Utilisation (Python 3 avec Pillow et numpy : pip install pillow numpy) :

  python preparer_modele.py MON_AFFICHE.png --centre 285 547

--centre X Y : un point quelconque à l'intérieur du cercle, en pixels
               (lisible dans n'importe quel visualiseur d'images).
--sortie     : fichier JPEG à créer (défaut : ../assets/modele_nakobo.jpg)
--qualite    : qualité JPEG, 1 à 100 (défaut : 90)
"""
import argparse
import os
import sys
from collections import deque

import numpy as np
from PIL import Image


def mesurer_cercle(im, centre):
    rgba = np.array(im.convert("RGBA")).astype(int)
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    sat = rgb.max(2) - rgb.min(2)
    # « vide » = transparent, ou gris/blanc clair (blanc uni ou damier de transparence)
    vide = (alpha < 10) | ((sat < 14) & (rgb.min(2) > 175))

    h, w = vide.shape
    cx, cy = centre
    if not (0 <= cx < w and 0 <= cy < h) or not vide[cy, cx]:
        sys.exit("Le point --centre n'est pas dans la zone vide du cercle. "
                 "Choisissez un point franchement à l'intérieur.")

    vu = np.zeros_like(vide)
    vu[cy, cx] = True
    file = deque([(cy, cx)])
    pts = []
    while file:
        y, x = file.popleft()
        pts.append((y, x))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and vide[ny, nx] and not vu[ny, nx]:
                vu[ny, nx] = True
                file.append((ny, nx))
    p = np.array(pts)
    x0, x1 = p[:, 1].min(), p[:, 1].max()
    y0, y1 = p[:, 0].min(), p[:, 0].max()
    if len(p) > 0.5 * w * h:
        sys.exit("La zone détectée est trop grande : le cercle est probablement "
                 "relié à un fond blanc. Vérifiez le modèle.")
    return (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, len(p)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("image")
    ap.add_argument("--centre", nargs=2, type=int, required=True, metavar=("X", "Y"))
    ap.add_argument("--sortie", default=os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                     "..", "assets", "modele_nakobo.jpg"))
    ap.add_argument("--qualite", type=int, default=90)
    args = ap.parse_args()

    im = Image.open(args.image)
    W, H = im.size
    cx, cy, rx, ry, n = mesurer_cercle(im, tuple(args.centre))
    r_aire = (n / np.pi) ** 0.5
    r_conseille = int(np.ceil(max(rx, ry)))

    print(f"Dimensions de l'affiche : W = {W}, H = {H}")
    print(f"Cercle mesuré : centre ({cx:.1f}, {cy:.1f}), rayon ≈ {r_aire:.1f} "
          f"(demi-largeur {rx:.1f}, demi-hauteur {ry:.1f})")
    print()
    print("À recopier dans app.js (objet de l'évènement) :")
    print(f"  W: {W}, H: {H},")
    print(f"  photo: {{ x: {round(cx)}, y: {round(cy)}, r: {r_conseille} }},")
    print(f"  nameplate: {{ x: {round(cx)}, y: {round(cy + r_aire * 0.72)}, "
          f"w: {round(r_aire * 1.2)}, h: 36 }},")
    print("(r = demi-largeur ou demi-hauteur la plus grande, arrondie au-dessus : couvre le bord du damier.)")

    sortie = os.path.normpath(args.sortie)
    im.convert("RGB").save(sortie, quality=args.qualite, subsampling=0, optimize=True, progressive=True)
    print(f"\nJPEG allégé enregistré : {sortie} ({os.path.getsize(sortie) // 1024} Ko)")


if __name__ == "__main__":
    main()
