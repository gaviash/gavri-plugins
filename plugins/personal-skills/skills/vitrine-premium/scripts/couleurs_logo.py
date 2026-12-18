"""Mesure les couleurs dominantes d'une image (logo, packaging) pour fixer une palette vraie.

Usage : python couleurs_logo.py <image> [--n 8] [--ignorer-sombre 40] [--ignorer-clair 245]
Affiche les teintes dominantes (regroupées) avec leur part et leur HEX moyen.
Les HEX d'une fiche de marque sont souvent des estimations : ceux-ci sont mesurés.
"""
import argparse
import numpy as np
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("image"); p.add_argument("--n", type=int, default=8)
p.add_argument("--ignorer-sombre", type=int, default=40); p.add_argument("--ignorer-clair", type=int, default=250)
a = p.parse_args()
im = Image.open(a.image).convert("RGBA"); im.thumbnail((500, 500))
px = np.asarray(im).reshape(-1, 4)
px = px[px[:, 3] > 200][:, :3].astype(int)
lum = px.max(axis=1)
px = px[(lum > a.ignorer_sombre) & (px.min(axis=1) < a.ignorer_clair)]
cles = (px // 24) * 24
uniques, inv, compte = np.unique(cles, axis=0, return_inverse=True, return_counts=True)
ordre = np.argsort(-compte)[: a.n]
total = len(px)
for k in ordre:
    moy = px[inv.ravel() == k].mean(axis=0).astype(int)
    print(f"#{moy[0]:02X}{moy[1]:02X}{moy[2]:02X}  {compte[k] / total * 100:5.1f} %")
