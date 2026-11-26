from PIL import Image, ImageDraw, ImageFont
import os
d = os.path.expanduser("~/remotion-shorts/out/ice/thumb/")
im = Image.open(d + "t_0.jpg").convert("RGBA"); W, H = im.size
F = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf", 178)
txt = "NO JOKE."
x0, y0, x1, y1 = F.getbbox(txt); tw, th = x1 - x0, y1 - y0
pad = 44; lay = Image.new("RGBA", (tw + 2 * pad + 40, th + 2 * pad + 40), (0, 0, 0, 0)); g = ImageDraw.Draw(lay)
red = (205, 38, 34, 255)
g.rectangle([12, 12, lay.width - 13, lay.height - 13], fill=(246, 238, 215, 255), outline=red, width=14)
g.text(((lay.width - tw) / 2 - x0, (lay.height - th) / 2 - y0), txt, font=F, fill=red)
lay = lay.rotate(5, expand=True, resample=Image.BICUBIC)
im.alpha_composite(lay, ((W - lay.width) // 2, 118))
im = im.convert("RGB"); im.save(d + "miniature.jpg", quality=92); print(im.size, os.path.getsize(d + "miniature.jpg") // 1024, "KB")
im.resize((W // 2, H // 2)).save(d + "view.jpg", quality=85)
