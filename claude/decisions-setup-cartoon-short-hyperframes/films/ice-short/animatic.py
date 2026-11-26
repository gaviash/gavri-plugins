"""Rough narrated animatic: flat PIL shapes on voice_paused.wav. Judges story and timing, not the look."""
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 540, 960, 15
words = json.load(open("voice/words_paused.json"))
END = words[-1]["e"] + 0.6
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
INK = "#1b1420"; ICE = "#bfe6f5"; HEAT = "#f08a2c"
def idx(phrase, start=0):
    p = phrase.split()
    for i in range(start, len(words)):
        if [x["w"].strip('",.?').lower() for x in words[i:i + len(p)]] == p: return i
    raise ValueError(phrase)
SH = ["he loaded", "it's eighteen", "it proves", "the money", "profits come", "so how", "the answer", "sawdust between", "you see", "in eighteen", "sales start", "the ice trade", "he was selling"]
ST = [words[idx(s)]["s"] if i else 0 for i, s in enumerate(SH)] + [END]
at = lambda ph: words[idx(ph)]["s"]
def bean(d, x, y, s=1, hat=None, c="#3e7a8c", look=0):
    h = 62 * s
    d.line([x - 16 * s, y - 95 * s, x - 18 * s, y], fill=INK, width=int(5 * s)); d.line([x + 16 * s, y - 95 * s, x + 18 * s, y], fill=INK, width=int(5 * s))
    d.ellipse([x - 34 * s, y - 175 * s, x + 34 * s, y - 75 * s], fill=c, outline=INK, width=3)
    d.ellipse([x - h, y - 300 * s, x + h, y - 165 * s], fill="#fbf4e6", outline=INK, width=4)
    for e in (-20, 20): d.ellipse([x + (e + look - 5) * s, y - 245 * s, x + (e + look + 5) * s, y - 233 * s], fill=INK)
    d.arc([x - 16 * s, y - 225 * s, x + 16 * s, y - 200 * s], 20, 160, fill=INK, width=3)
    if hat: d.rectangle([x - 50 * s, y - 306 * s, x + 50 * s, y - 294 * s], fill=hat, outline=INK); d.rectangle([x - 30 * s, y - 366 * s, x + 30 * s, y - 300 * s], fill=hat, outline=INK, width=2)
def block(d, x, y, w, h, c=ICE): d.rectangle([x - w / 2, y - h, x + w / 2, y], fill=c, outline=INK, width=4)
def bg(d, top, bot): d.rectangle([0, 0, W, 620], fill=top); d.rectangle([0, 620, W, H], fill=bot)
def ship(d, x, y, s=1):
    d.polygon([(x - 120 * s, y - 40 * s), (x + 120 * s, y - 40 * s), (x + 90 * s, y), (x - 90 * s, y)], fill="#5c3a22", outline=INK)
    d.line([x, y - 40 * s, x, y - 210 * s], fill=INK, width=5); d.polygon([(x, y - 200 * s), (x + 80 * s, y - 80 * s), (x, y - 80 * s)], fill="#f3ead6", outline=INK)
def label(d, txt, y, size=46, c=INK): d.text((W / 2, y), txt, font=F(size), fill=c, anchor="mm")
def arrows(d, x, y, n, out, k, stop):
    """Heat arrows slowing: they travel only part way, a few pass (insulation slows heat, it does not stop it)."""
    for i in range(n):
        a = i * 6.283 / n; r0, r1 = (70, 190) if out else (190, 70)
        leak = i % 4 == 0; p = k * (1 if leak else stop); r = r0 + (r1 - r0) * p
        import math; dx, dy = math.cos(a), math.sin(a); s = -1 if not out else 1
        d.line([x + dx * r, y + dy * r, x + dx * (r + 28 * s), y + dy * (r + 28 * s)], fill=HEAT, width=7)
def frame(t):
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    i = max(k for k in range(len(SH)) if ST[k] <= t); u = t - ST[i]; dur = ST[i + 1] - ST[i]; p = u / dur
    if i == 0:
        bg(d, "#7fb1e0", "#7d94a8"); ship(d, 300, 640, 1.2); block(d, 300, 400 - 150 * min(1, p * 1.2), 110, 90); d.line([300, 80, 300, 300 - 150 * min(1, p * 1.2)], fill=INK, width=3); bean(d, 110, 830, .8, "#222"); d.rectangle([120, 690, 160, 740], fill="white", outline=INK)
    elif i == 1:
        bg(d, "#aac6e6", "#eef3f7")
        d.rectangle([60, 110, 480, 560], fill="#f2ead3", outline=INK, width=4); label(d, "BOSTON GAZETTE", 150, 26)
        if t >= at("no joke"): label(d, "NO JOKE.", 250, 74)
        if t >= at("slippery speculation"): label(d, "slippery", 340, 36); label(d, "speculation", 385, 36)
        bean(d, 130, 880, .7, "#555", look=8); bean(d, 410, 880, .7, "#884", look=-8)
    elif i == 2:
        bg(d, "#fff2b8", "#e8cf95"); f = at("island") ; tt = at("heads for")
        k = 0 if t < tt else min(1, (t - tt) / max(.1, ST[3] - tt)); bw = 170 - 90 * k; bh = 190 - 130 * k
        d.ellipse([230 - 180 * k, 780, 320 + 170 * k, 830], fill="#8fd0ff", outline=INK); block(d, 290, 810, bw, bh)
        bean(d, 120, 850, .9, "#222"); d.ellipse([430, 40, 510, 120], fill="#ffe14a", outline=INK)
    elif i == 3:
        bg(d, "#f2ead3", "#d9c9a4")
        if t < at("next stop"):
            d.rectangle([70, 180, 470, 520], fill="white", outline=INK, width=3); label(d, "MONEY", 240, 34); d.rectangle([160, 300, 380, 300 + 180 * (1 - p * 2.2)], fill="#e0352b", outline=INK)
        else:
            label(d, "HAVANA", 130, 50); q = (t - at("next stop")) / (ST[4] - at("next stop"))
            for n in range(3):
                ship(d, 110 + 165 * n, 500, .55)
                if q > .25 + .22 * n: d.ellipse([85 + 165 * n, 540, 135 + 165 * n, 590], fill="#e0352b", outline=INK)
    elif i == 4:
        if t < at("by eighteen"):
            bg(d, "#f2ead3", "#d9c9a4"); r = min(1, p * 2.4); d.rectangle([140, 560 - 200 * r, 240, 560], fill="#54a24b", outline=INK); d.rectangle([300, 560 - 330, 400, 560], fill="#e0352b", outline=INK)
        else:
            bg(d, "#4b4f63", "#33364a"); bean(d, 270, 830, 1, "#222"); d.rectangle([160, 690, 215, 750], fill="white", outline=INK)
            for x in range(40, 540, 66): d.rectangle([x, 150, x + 11, 900], fill="#16121a")
    elif i == 5:
        bg(d, "#f0d9a8", "#b48a5a"); label(d, "?", 130, 90)
        c = ICE
        if t >= at("rice"): c = "#fff"
        if t >= at("wheat"): c = "#e2c56c"
        if t >= at("coal"): c = "#2a2a2e"
        block(d, 300, 770, 190, 200, c); bean(d, 100, 870, .75, "#222", look=10)
    elif i == 6:
        bg(d, "#f6c78d", "#e9a968"); c = t >= at("a coat")
        block(d, 270, 780, 210, 230)
        if c:
            d.rectangle([165, 610, 375, 790], fill="#7a3b2e", outline=INK, width=4); d.line([270, 610, 270, 790], fill=INK, width=4)
            d.rectangle([150, 575, 390, 612], fill="#e0352b", outline=INK, width=3); d.rectangle([330, 612, 372, 700], fill="#e0352b", outline=INK, width=3)
    elif i == 7:
        bg(d, "#c9b597", "#8f7350")
        if t < at("bark"): block(d, 170, 700, 150, 170); block(d, 370, 700, 150, 170); d.rectangle([245, 530, 295, 700], fill="#e2c56c", outline=INK); label(d, "SAWDUST", 150, 40)
        elif t < at("double"): d.polygon([(60, 400), (480, 400), (420, 760), (120, 760)], fill="#b58a50", outline=INK, width=4); block(d, 270, 690, 230, 160); label(d, "BARK + HAY", 150, 40)
        else: d.rectangle([90, 320, 450, 800], fill="#8b6a48", outline=INK, width=5); d.rectangle([130, 360, 410, 800], fill="#d9c9a4", outline=INK, width=4); block(d, 270, 780, 200, 200); label(d, "DOUBLE WALLS", 150, 40)
    elif i == 8:
        bg(d, "#f6c78d", "#e9a968"); sw = at("and the tropical")
        k = min(1, ((u * 1.3) % 1.6) / 1.6)
        if t < sw:
            bean(d, 270, 800, 1, c="#7a3b2e"); arrows(d, 270, 620, 8, True, k, .35)
        else:
            block(d, 270, 780, 210, 230); d.rectangle([165, 610, 375, 790], fill="#7a3b2e", outline=INK, width=4); arrows(d, 270, 660, 8, False, k, .35)
            d.ellipse([255, 800 + 60 * k, 275, 825 + 60 * k], fill="#8fd0ff", outline=INK)
    elif i == 9:
        bg(d, "#2e6ea8", "#2e6ea8"); d.line([40, 480, 500, 480], fill="white", width=2); s = at("about a"); q = min(1, u / max(.1, s - ST[9]))
        pts = [(100, 160), (70, 620), (280, 760), (470, 310)]; seg = q * 3; n = min(2, int(seg)); fr = seg - n
        d.line(pts[:n + 1] + [(pts[n][0] + (pts[n + 1][0] - pts[n][0]) * fr, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * fr)], fill="#ffd23f", width=7)
        reach = t >= at("reach storage")
        v = 100 if reach else max(100, round(180 - 80 * q))
        label(d, f"{v} tons", 880, 60, "white")
        if reach: d.rectangle([90, 240, 450, 720], fill="#d9c9a4", outline=INK, width=4); [block(d, 170 + 100 * c, 700 - 110 * r, 95, 105) for c in range(3) for r in range(3)]
    elif i == 10:
        bg(d, "#f4c46b", "#b98a4f"); d.rectangle([60, 660, 480, 780], fill="#7a5233", outline=INK, width=4); bean(d, 270, 690, .8, "#fff", look=int(10 * ((u % 2) - 1))); d.ellipse([190, 90, 350, 250], fill="white", outline=INK, width=4)
        a = u * 2.2; import math; d.line([270, 170, 270 + 62 * math.sin(a), 170 - 62 * math.cos(a)], fill=INK, width=6)
    elif i == 11:
        bg(d, "#f4c46b", "#b98a4f"); bean(d, 170, 880, 1, "#eee8d8", "#f3ead6"); d.rectangle([310, 540, 410, 720], fill="#dfeff7", outline=INK, width=4); block(d, 360, 650, 55, 55)
    else:
        bg(d, "#2a2a2e", "#2a2a2e"); j = t >= at("no joke") if False else t >= words[-2]["s"]
        d.rectangle([60, 300, 480, 690], fill="#d8c79a", outline=INK, width=4); label(d, "1806", 350, 30)
        if j: label(d, "NO JOKE.", 490, 74)
    return im
n = int(END * FPS)
ff = subprocess.Popen(["/usr/bin/ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "voice/voice_paused.wav", "-vf", "scale=1080:1920:flags=neighbor,ass=animatic.ass", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "animatic.mp4"], stdin=subprocess.PIPE)
for k in range(n): ff.stdin.write(frame(k / FPS).tobytes())
ff.stdin.close(); assert ff.wait() == 0
print("shots", [(s, round(a, 1)) for s, a in zip(SH, ST)], "end", round(END, 1))
