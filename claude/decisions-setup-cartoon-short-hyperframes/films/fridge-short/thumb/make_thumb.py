# Thumbnail: he sweats in front of the open fridge, the cat is shocked, "OPEN FRIDGE = HOTTER?!"
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import os
H = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(H, "f_2.2.png")).convert("RGB"); im = ImageEnhance.Color(im).enhance(1.2); im = ImageEnhance.Contrast(im).enhance(1.08).convert("RGBA"); W, Hh = im.size
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf", s)
lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(lay)
# dark band behind the title so it reads on the checkered floor
g.rectangle([0, 1400, W, Hh], fill=(10, 12, 30, 120))
def line(t, y, size, fill):
    f = F(size); x0, y0, x1, y1 = f.getbbox(t); x = (W - (x1 - x0)) / 2 - x0
    assert x1 - x0 < W - 40, t  # the title must fit the frame
    g.text((x, y), t, font=f, fill=fill, stroke_width=max(8, size // 11), stroke_fill=(0, 0, 0, 255))
line("OPEN FRIDGE", 1450, 150, (255, 255, 255, 255))
line("= HOTTER?!", 1640, 180, (255, 70, 50, 255))
im.alpha_composite(lay)
out = im.convert("RGB"); out.save(os.path.join(H, "..", "miniature.jpg"), quality=92)
out.resize((W // 3, Hh // 3)).save(os.path.join(H, "view.jpg"), quality=85)
print(out.size)
