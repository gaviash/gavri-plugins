#!/usr/bin/env python3
"""Text over the rendered thumbnail scene (Remotion inputProps {"thumb":true}, frame 0, scale 1) -> miniature.jpg, 1080x1920."""
import os
from PIL import Image, ImageDraw, ImageFont
src = os.path.expanduser("~/remotion-shorts/out/marathon/s/thumb_0.jpg")
B = "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf"
im = Image.open(src).convert("RGB"); W, H = im.size; assert (W, H) == (1080, 1920)
d = ImageDraw.Draw(im)
def line(txt, y, size, fill, stroke=11, shadow=(9, 10)):
    f = ImageFont.truetype(B, size)
    while d.textlength(txt, font=f) > W - 70: size -= 4; f = ImageFont.truetype(B, size)
    x = (W - d.textlength(txt, font=f)) / 2
    d.text((x + shadow[0], y + shadow[1]), txt, font=f, fill="#000000", stroke_width=stroke, stroke_fill="#000000")
    d.text((x, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000000")
line("HE WON", 40, 170, "#ffffff")
line("OLYMPIC GOLD", 215, 170, "#ffd23f")
line("ON RAT POISON", 1670, 190, "#ff5a48", 13)
# a stamp, tilted: it really happened
s = Image.new("RGBA", (420, 130), (0, 0, 0, 0)); g = ImageDraw.Draw(s)
g.rounded_rectangle([4, 4, 416, 126], 18, fill="#d8362f", outline="#ffffff", width=8)
g.text((210, 65), "TRUE STORY", font=ImageFont.truetype(B, 62), fill="#ffffff", anchor="mm")
s = s.rotate(7, expand=True, resample=Image.BICUBIC)
im.paste(s, (W - s.width - 14, 1320), s)
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "miniature.jpg"), quality=93)
print("ok", im.size)
