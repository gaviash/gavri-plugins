"""Retire le fond plein (noir ou blanc) d'un logo, sans toucher au dessin.

Usage : python logo_transparent.py <logo.jpg> <sortie_sans_extension> [--fond noir|blanc] [--seuil 45] [--largeur 440]
Produit : <sortie>.png, <sortie>.webp, <sortie>-<largeur>.webp, et <sortie>-controle.png (rendu sur
crème, sur la couleur dominante et sur fond inverse) à REGARDER avant usage.

Méthode : les pixels proches de la couleur de fond deviennent transparents ; dans une bande de
4 px autour, l'alpha est recalculé par rapport à la couleur de premier plan voisine (pas de liseré).
Attention : les contre-formes sombres d'un logo sur fond noir étaient souvent du fond ; comparer
le rendu au logo d'origine. Ne jamais redessiner ni recolorer le logo.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

p = argparse.ArgumentParser()
p.add_argument("logo"); p.add_argument("sortie")
p.add_argument("--fond", default="noir", choices=["noir", "blanc"])
p.add_argument("--seuil", type=int, default=45); p.add_argument("--largeur", type=int, default=440)
a = p.parse_args()

rgb = np.asarray(Image.open(a.logo).convert("RGB")).astype(np.float32)
lum = rgb.max(axis=2) if a.fond == "noir" else 255 - rgb.min(axis=2)  # distance au fond
fond = ndimage.binary_opening(lum < a.seuil, iterations=1)
bande = ndimage.binary_dilation(fond, iterations=4) & ~fond
voisin = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.MaxFilter(7))).astype(np.float32)
alpha = np.ones_like(lum)
alpha[bande] = np.clip((lum[bande] - 20) / np.maximum(voisin[bande] - 20, 1), 0, 1)
alpha[fond] = 0
if a.fond == "noir":
    couleur = np.clip(rgb / np.maximum(alpha[..., None], 1e-3), 0, 255)
else:
    couleur = np.clip(255 - (255 - rgb) / np.maximum(alpha[..., None], 1e-3), 0, 255)
couleur[alpha == 0] = 0
out = Image.fromarray(np.dstack([couleur, alpha * 255]).astype(np.uint8), "RGBA")
bb = out.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
out = out.crop((max(bb[0] - 6, 0), max(bb[1] - 6, 0), bb[2] + 6, bb[3] + 6))
out.save(a.sortie + ".png"); out.save(a.sortie + ".webp", quality=95, method=6)
leger = out.copy(); leger.thumbnail((a.largeur, a.largeur)); leger.save(f"{a.sortie}-{a.largeur}.webp", quality=92, method=6)

# planche de contrôle
moy = tuple(int(v) for v in np.asarray(out.convert("RGB"))[np.asarray(out.getchannel("A")) > 200].mean(axis=0))
fonds = [(255, 248, 238), moy, (0, 0, 0) if a.fond == "blanc" else (255, 255, 255)]
w, h = out.size; planche = Image.new("RGB", (w, h * 3))
for i, c in enumerate(fonds):
    f = Image.new("RGBA", out.size, c + (255,)); f.alpha_composite(out); planche.paste(f.convert("RGB"), (0, h * i))
planche.save(a.sortie + "-controle.png")
print("ok", out.size, "-> regarde", a.sortie + "-controle.png")
