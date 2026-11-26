# Thumbnail: his shining face under the rays, the lemon half on his cheek, "LEMON JUICE = INVISIBLE?!"
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import os
H = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(H, "f_64.png")).convert("RGB"); im = ImageEnhance.Color(im).enhance(1.15); im = ImageEnhance.Contrast(im).enhance(1.08).convert("RGBA"); W, Hh = im.size
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf", s)
lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(lay)
g.rectangle([0, 1380, W, Hh], fill=(20, 10, 30, 150))  # a dark band so the title reads on the mustard polo
def line(t, y, size, fill):
    f = F(size); x0, y0, x1, y1 = f.getbbox(t); x = (W - (x1 - x0)) / 2 - x0
    assert x1 - x0 < W - 40, t
    g.text((x, y), t, font=f, fill=fill, stroke_width=max(8, size // 11), stroke_fill=(0, 0, 0, 255))
line("LEMON JUICE", 1430, 150, (255, 225, 60, 255))
line("= INVISIBLE?!", 1620, 150, (255, 255, 255, 255))
im.alpha_composite(lay)
out = im.convert("RGB"); out.save(os.path.join(H, "..", "miniature.jpg"), quality=92)
out.resize((W // 3, Hh // 3)).save(os.path.join(H, "view.jpg"), quality=85)
print(out.size)
