"""Film timeline from the Fish voice: each sentence of voice_fish/ maps to its shot; a word that existed in the Piper timeline keeps its story frame, so every cue in story.ts lands on it.
Writes voice/voice_paused.wav (48 kHz), voice/words_paused.json, open/open.json."""
import json, re, subprocess
FPS = 30
W = json.load(open("voice_fish/words.json")); L = json.load(open("voice_fish/lines.json")); OLD = json.load(open("voice/words.json"))
tok = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
ofs = [tok(x["w"]) for x in OLD]
def old_frames(ws):
    t = [tok(x["w"]) for x in ws]
    for i in range(len(ofs) - len(t) + 1):
        if ofs[i:i + len(t)] == t: return [OLD[i + k]["s"] * FPS for k in range(len(t))]
    raise SystemExit("not in the old voice: " + " ".join(t))
lw, i = [], 0
for x in L:
    n = len(x["text"].split()); lw.append(W[i:i + n]); i += n
assert i == len(W)
TOTAL = round((W[-1]["e"] + 1.0) * FPS)
st = [round(ws[0]["s"] * FPS) for ws in lw] + [TOTAL]
wf = lambda k, w: round(next(q["s"] for q in lw[k] if q["w"].strip('",.:?').lower() == w) * FPS)
edl = []
def seg(a, b, shot, l0, l1=None):
    if b <= a: return
    edl.append([a, "c", shot, l0, 1 if l1 is None else (l1 - l0) / (b - a), b - a])
def anchored(a, b, shot, pts):  # pts: [(output frame, shot clock)] increasing; the clock after the last point runs to the given end
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]): seg(x0, x1, shot, y0, y1)
def warp(k_from, k_to, shot, l_start, l_end, a=None):
    ws = [q for k in range(k_from, k_to + 1) for q in lw[k]]; o = old_frames(ws)
    pts = [(a if a is not None else st[k_from], l_start)] + [(round(q["s"] * FPS), f) for q, f in zip(ws, o)] + [(st[k_to + 1], l_end)]
    clean = [pts[0]]
    for p in pts[1:]:
        if p[0] > clean[-1][0] and p[1] >= clean[-1][1] + 2: clean.append(p)  # Whisper squeezes some old words together: skip those anchors or the shot's clock stalls
    anchored(None, None, shot, clean)
seg(st[0], st[1], 3, 281)                                   # No joke.
seg(st[1], st[2], 1, 0, 104)                                # He shipped...
seg(st[2], st[4], 2, 107)                                   # 1806, his name
seg(st[4], st[5], 20, 3000); seg(st[5], st[6], 21, 3000)    # ponds, Caribbean
sell = wf(6, "sell"); seg(st[6], sell, 22, 3000); seg(sell, st[7], 23, 3000)
the, money = wf(7, "the"), wf(8, "money")
anchored(None, None, 5, [(st[7], 478), (the, 498), (money, 528), (st[9], 562)])
warp(9, 9, 9, 821, 880)                                     # So how...
rice, wheat, even = wf(10, "rice"), wf(10, "wheat"), wf(10, "even")
anchored(None, None, 9, [(st[10], 885), (rice, 917), (wheat, 935), (even, 961), (st[11], 985)])
warp(11, 12, 10, 985, 1074); warp(13, 15, 11, 1074, 1202); warp(16, 18, 12, 1202, 1401)
seg(st[19], st[20], 13, 1450, 1607)                         # the voyage
ab = wf(20, "about"); anchored(None, None, 13, [(st[20], 1607), (ab, 1639)]); warp(20, 20, 14, 1639, 1692, a=ab) if False else None
ws = [q for q in lw[20] if round(q["s"] * FPS) >= ab]; o = old_frames(ws); anchored(None, None, 14, [(ab, 1639)] + [(round(q["s"] * FPS), f) for q, f in zip(ws[1:], o[1:])] + [(st[21], 1692)])
warp(21, 21, 17, 1824, 1883); warp(22, 22, 18, 1883, 1937); warp(23, 23, 19, 1937, 1975)
edl.sort(key=lambda e: e[0])
for a, b in zip(edl, edl[1:]): assert a[0] + a[5] == b[0], (a, b)
assert edl[0][0] == 0 and edl[-1][0] + edl[-1][5] == TOTAL
# silence before the first word of a seg is fine; the hook starts on frame 0 with the stamp
subprocess.run(["/usr/bin/ffmpeg", "-v", "error", "-y", "-i", "voice_fish/voice.wav", "-af", "aresample=48000", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", "voice/voice_paused.wav"], check=True)
json.dump(W, open("voice/words_paused.json", "w"), indent=0)
melts = wf(7, "melts")
cue = dict(here=wf(6, "here") - st[6], ship=wf(6, "ship") - st[6], there=wf(6, "there") - st[6], winter=wf(6, "winter") - (sell - st[6]) - st[6], solid=wf(4, "solid") - st[4], hot=wf(5, "hot") - st[5])
json.dump(dict(edl=edl, total=TOTAL, cue=cue, melts=melts, no=wf(0, "no"), sell=sell, starts=dict(a=st[2], s2=st[4], s3=st[5], s4=st[6], m=st[7], q=st[9])), open("open/open.json", "w"))
assert open("script.txt").read().split() == [q["w"] for q in W]
print("total", TOTAL, round(TOTAL / FPS, 2), "s; segs", len(edl), "cue", cue)
