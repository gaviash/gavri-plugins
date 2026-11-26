# Thumbnail: the Fram nosing into the pack at sunset, "HE WANTED TO GET STUCK" and a red circle on the bow in the ice
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import os
H = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(H, "f_60.png")).convert("RGB"); im = ImageEnhance.Color(im).enhance(1.25); im = ImageEnhance.Contrast(im).enhance(1.08).convert("RGBA"); W, Hh = im.size
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf", s)
lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(lay)
# dark band behind the title so it reads on the sky
g.rectangle([0, 0, W, 560], fill=(10, 12, 30, 110))
def line(t, y, size, fill):
    f = F(size); x0, y0, x1, y1 = f.getbbox(t); x = (W - (x1 - x0)) / 2 - x0
    g.text((x, y), t, font=f, fill=fill, stroke_width=max(8, size // 11), stroke_fill=(0, 0, 0, 255))
line("HE WANTED", 70, 170, (255, 255, 255, 255))
line("TO GET STUCK", 250, 150, (255, 210, 63, 255))
line("…ON PURPOSE", 420, 92, (255, 255, 255, 255))
# red circle around the bow in the ice, with an arrow from the title
cx, cy, r = 250, 1140, 210
for k in range(3): g.ellipse([cx - r - k * 3, cy - r * 0.62 - k * 3, cx + r + k * 3, cy + r * 0.62 + k * 3], outline=(225, 30, 30, 255), width=16)
g.line([(520, 600), (360, 960)], fill=(225, 30, 30, 255), width=22); g.polygon([(330, 1010), (322, 930), (400, 965)], fill=(225, 30, 30, 255))
im.alpha_composite(lay)
out = im.convert("RGB"); out.save(os.path.join(H, "..", "miniature.jpg"), quality=92)
out.resize((W // 3, Hh // 3)).save(os.path.join(H, "view.jpg"), quality=85)
print(out.size)
