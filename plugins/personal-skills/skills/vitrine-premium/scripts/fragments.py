"""Prélève des fragments irréguliers (miettes, éclats) dans la vraie texture d'un détouré.

Usage : python fragments.py <detoure.png> <dossier_sortie> [--n 12] [--min 46] [--max 110] [--graine 7]
Chaque fragment est un polygone irrégulier aux bords légèrement adoucis, découpé dans une zone
entièrement opaque de l'objet : la texture reste celle du vrai produit (pas d'illustration).
Sorties : fragment-<i>.png et .webp.
"""
import argparse, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

p = argparse.ArgumentParser()
p.add_argument("source"); p.add_argument("sortie")
p.add_argument("--n", type=int, default=12); p.add_argument("--min", type=int, default=46)
p.add_argument("--max", type=int, default=110); p.add_argument("--graine", type=int, default=7)
p.add_argument("--prefixe", default="fragment")
a = p.parse_args()
random.seed(a.graine); os.makedirs(a.sortie, exist_ok=True)
src = np.asarray(Image.open(a.source).convert("RGBA")); H, W = src.shape[:2]
fait = essais = 0
while fait < a.n and essais < 2000:
    essais += 1
    t = random.randint(a.min, a.max); x = random.randint(0, W - t); y = random.randint(0, H - t)
    if (src[y:y + t, x:x + t, 3] < 250).any(): continue
    morceau = Image.fromarray(src[y:y + t, x:x + t].copy())
    masque = Image.new("L", (t, t), 0); d = ImageDraw.Draw(masque); nv = random.randint(7, 11)
    pts = [(t / 2 + t / 2 * random.uniform(.55, .95) * math.cos(2 * math.pi * i / nv + random.uniform(-.25, .25)),
            t / 2 + t / 2 * random.uniform(.55, .95) * math.sin(2 * math.pi * i / nv + random.uniform(-.25, .25))) for i in range(nv)]
    d.polygon(pts, fill=255); morceau.putalpha(masque.filter(ImageFilter.GaussianBlur(1.1)))
    morceau = morceau.crop(morceau.getchannel("A").getbbox())
    base = os.path.join(a.sortie, f"{a.prefixe}-{fait}")
    morceau.save(base + ".png"); morceau.save(base + ".webp", quality=86, method=6); fait += 1
print(fait, "fragments ->", a.sortie)
