"""Assemble des captures en planche contact, ou trace une grille de repérage sur un détouré.

Usage :
  python planche.py <sortie.png> <img1> <img2> ... [--colonnes 4] [--case 360x225] [--fond 92,3,40]
  python planche.py --grille <detoure.png> [--pas 50]     -> <detoure>-grille.png (repérer des y)
Pour juger un détouré, utilise --fond avec la couleur de la marque : les défauts se voient sur fond coloré.
"""
import argparse, os
from PIL import Image, ImageDraw

p = argparse.ArgumentParser()
p.add_argument("args", nargs="*"); p.add_argument("--colonnes", type=int, default=4)
p.add_argument("--case", default="360x225"); p.add_argument("--fond", default="255,255,255")
p.add_argument("--grille"); p.add_argument("--pas", type=int, default=50)
a = p.parse_args()

if a.grille:
    im = Image.open(a.grille).convert("RGBA"); w, h = im.size
    f = Image.new("RGBA", im.size, (255, 248, 238, 255)); f.alpha_composite(im); d = ImageDraw.Draw(f)
    for y in range(0, h, a.pas):
        d.line([(0, y), (w, y)], fill=(6, 145, 232, 255)); d.text((3, y + 2), str(y), fill=(200, 0, 0, 255))
    sortie = os.path.splitext(a.grille)[0] + "-grille.png"; f.convert("RGB").save(sortie); print(sortie); raise SystemExit

sortie, images = a.args[0], [x for x in a.args[1:] if os.path.exists(x)]
cw, ch = map(int, a.case.split("x")); fond = tuple(map(int, a.fond.split(",")))
lignes = (len(images) + a.colonnes - 1) // a.colonnes
planche = Image.new("RGB", (a.colonnes * (cw + 6), lignes * (ch + 22)), fond); d = ImageDraw.Draw(planche)
for i, chemin in enumerate(images):
    im = Image.open(chemin); im.thumbnail((cw, ch))
    x, y = (i % a.colonnes) * (cw + 6), (i // a.colonnes) * (ch + 22)
    if im.mode == "RGBA": planche.paste(im, (x, y), im)
    else: planche.paste(im.convert("RGB"), (x, y))
    d.text((x + 3, y + ch + 4), os.path.basename(chemin)[:48], fill=(255, 0, 0) if sum(fond) > 380 else (255, 255, 255))
planche.save(sortie); print(sortie, len(images), "images")
