"""Détoure des photos produit (rembg) et exporte PNG + WebP + version légère.

Usage :
  python detourer.py <dossier_sortie> <image> [<image> ...] [--zone x0,y0,x1,y1] [--leger 640]
  --zone : recadre d'abord l'image (fractions 0-1), utile pour isoler un objet d'une photo.
Exemple :
  python detourer.py assets/detoures photos/pile.jpg photos/muffin.jpg
  python detourer.py assets/detoures photos/cookies.jpg --zone .5,.55,.97,.97 --nom oreo
Prérequis : pip install "rembg[cpu]" pillow  (le modèle isnet-general-use, 179 Mo, se télécharge au premier lancement)
Vérifie ensuite chaque détouré sur un fond de marque avec planche.py : les matières transparentes
(plastique, verre) et les éléments fins (anses, rubans) sont les plus souvent ratés.
"""
import argparse, os
from PIL import Image
from rembg import remove, new_session

p = argparse.ArgumentParser()
p.add_argument("sortie"); p.add_argument("images", nargs="+")
p.add_argument("--zone", help="x0,y0,x1,y1 en fractions"); p.add_argument("--nom", help="nom de sortie (une seule image)")
p.add_argument("--leger", type=int, default=640, help="taille max de la version légère")
a = p.parse_args()
os.makedirs(a.sortie, exist_ok=True)
session = new_session("isnet-general-use")
for chemin in a.images:
    im = Image.open(chemin).convert("RGB")
    if a.zone:
        x0, y0, x1, y1 = map(float, a.zone.split(","))
        W, H = im.size; im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    out = remove(im, session=session, post_process_mask=True)
    bb = out.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    if not bb: print("rien de détouré :", chemin); continue
    out = out.crop(bb)
    nom = a.nom or os.path.splitext(os.path.basename(chemin))[0]
    base = os.path.join(a.sortie, nom)
    out.save(base + ".png")
    grand = out.copy(); grand.thumbnail((1000, 1000)); grand.save(base + ".webp", quality=86, method=6)
    petit = out.copy(); petit.thumbnail((a.leger, a.leger)); petit.save(f"{base}-{a.leger}.webp", quality=84, method=6)
    print(nom, out.size)
