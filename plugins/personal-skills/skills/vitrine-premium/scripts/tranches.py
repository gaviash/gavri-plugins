"""Découpe un objet empilé détouré (pile de cookies, crêpes, livres…) en tranches pour une vue éclatée.

Usage : python tranches.py <detoure.png> <dossier_sortie> --coupes 345:45,585:55 [--nom pile]
--coupes : liste "y:creux" ; chaque coupe suit une courbe y(x) = y + creux * sin(pi * x / largeur)
           (plus basse au centre, comme le bord d'un objet rond vu de face).
Repère les y en traçant une grille : python planche.py --grille <detoure.png>
Sorties : <nom>-1.png … <nom>-N.png (+ .webp) et <nom>-parts.json (positions pour recomposer en CSS :
left = x / w, top = y / h, width = largeur / w, en pourcentages du conteneur).
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageFilter

p = argparse.ArgumentParser()
p.add_argument("source"); p.add_argument("sortie"); p.add_argument("--coupes", required=True); p.add_argument("--nom", default="tranche")
a = p.parse_args()
os.makedirs(a.sortie, exist_ok=True)
im = Image.open(a.source).convert("RGBA"); arr = np.asarray(im).copy(); h, w = arr.shape[:2]
xs = np.arange(w); s = np.sin(np.pi * xs / w); Y = np.arange(h)[:, None]
courbes = [float(c.split(":")[0]) + float(c.split(":")[1]) * s for c in a.coupes.split(",")]
bornes = [np.full(w, -1.0)] + courbes + [np.full(w, h + 1.0)]
parts = []
for i in range(len(bornes) - 1):
    m = (Y >= bornes[i][None, :]) & (Y < bornes[i + 1][None, :])
    mm = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))
    t = arr.copy(); t[..., 3] = (arr[..., 3].astype(np.float32) * mm / 255).astype(np.uint8)
    ti = Image.fromarray(t); bb = ti.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    ti = ti.crop(bb); base = os.path.join(a.sortie, f"{a.nom}-{i + 1}")
    ti.save(base + ".png"); ti.save(base + ".webp", quality=86, method=6)
    parts.append({"x": bb[0], "y": bb[1], "w": bb[2] - bb[0], "h": bb[3] - bb[1]})
json.dump({"w": w, "h": h, "parts": parts}, open(os.path.join(a.sortie, f"{a.nom}-parts.json"), "w"))
print(parts)
