"""Builds the final voice and the edit list. Pieces are BASE ranges (frames of the PAUSES timeline: voice_base.wav, shots through layersOld) and CLIPS
(a fresh sentence over a shot with its own clock). Writes voice_paused.wav, words_paused.json, open/open.json."""
import json, re, difflib, wave, os, sys, numpy as np
sys.path.insert(0, os.path.expanduser("~/.claude/skills/cartoon-3d-short/templates/scripts")); import pauses as P
sr = 48000; fade = int(.008 * sr); FPS = 30
def rd(p):
    w = wave.open(p); assert w.getframerate() == sr; x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float); return x.reshape(-1, w.getnchannels())[:, 0]
tok = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
def fixw(i):
    w = [x for x in json.load(open(f"open/{i}/words.json")) if tok(x["w"])]; sc = open(f"open/{i}/t.txt").read().split(); out = []
    for op, a, b, c, d in difflib.SequenceMatcher(a=[tok(x["w"]) for x in w], b=[tok(s) for s in sc], autojunk=False).get_opcodes():
        if d == c: continue
        s, e = (w[a]["s"], w[b - 1]["e"]) if b > a else (w[a - 1]["e"], w[min(a, len(w) - 1)]["s"])
        for k in range(d - c): out.append({"w": sc[c + k], "s": s + (e - s) * k / (d - c), "e": s + (e - s) * (k + 1) / (d - c)} if op != "equal" else {"w": sc[c + k], "s": w[a + k]["s"], "e": w[a + k]["e"]})
    assert [x["w"] for x in out] == sc, sc
    return out
GAP = {"h": 16, "a": 14, "s2": 14, "s3": 18, "s4": 22, "m": 18, "t": 16, "s7": 14}
INNER = {"h": [("joke.", 10)], "a": [("six.", 8)], "s4": [("here,", 8), ("there,", 8)], "m": [("melts.", 10)], "t": [("rice,", 6), ("chaff,", 6)], "s7": [("thirty-three,", 8)]}
def sentence(i):
    x = rd(f"open/{i}/voice.wav"); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade); w = fixw(i)
    for word, n_ in reversed(INNER.get(i, [])):
        j = [k for k, q in enumerate(w) if q["w"] == word][0]; a, b = w[j]["e"], w[j + 1]["s"]
        lo, hi = int(min(a, b - 0.03) * sr), int(max(b, a + 0.03) * sr); m = int(0.01 * sr); c = lo + int(np.argmin(np.convolve(np.abs(x[lo:hi]), np.ones(m), "same")))
        print("inner", i, word, "cut", round(c / sr, 3), "rms", round(float(np.sqrt(np.mean(x[c - 240:c + 240] ** 2)))))
        x = np.concatenate([x[:c], np.zeros(int(n_ / FPS * sr)), x[c:]])
        for q in w[j + 1:]: q["s"] += n_ / FPS; q["e"] += n_ / FPS
    n = round(len(x) / sr * FPS) + GAP[i]
    return np.concatenate([x, np.zeros(int(n / FPS * sr) - len(x))]), w, n
base = rd("voice/voice_base.wav"); bw = json.load(open("voice/words_base.json"))
B = lambda f: round(P.out_of(f))
def word_frame(word, near):  # a base frame just before a word: start the piece in its silence
    q = min((x for x in bw if x["w"] == word), key=lambda x: abs(x["s"] * FPS - near)); f = round(q["s"] * FPS) - 2
    rmsat = lambda f: float(np.sqrt(np.mean(base[int(f / FPS * sr) - 240:int(f / FPS * sr) + 240] ** 2)))
    for _ in range(14):  # Whisper can date a word late: walk back to the silence in front of it
        if rmsat(f) < 150: break
        f -= 1
    print("base cut", word, f, "rms", round(float(np.sqrt(np.mean(base[int(f / FPS * sr) - 240:int(f / FPS * sr) + 240] ** 2))))); return f
four = word_frame("Four", B(1607) + 6); the_ice = word_frame("The", B(1824)); sales = word_frame("Sales", B(1692))
so = word_frame("So", B(821)); hes = word_frame("He's", B(874)); ans = word_frame("The", B(985)); inn = word_frame("In", B(1401))
out, words, edl, F, starts = [], [], [], 0, {}
def piece(b0, b1):
    global F
    x = base[int(b0 / FPS * sr):int(b1 / FPS * sr)].copy(); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    n = b1 - b0; x = np.concatenate([x, np.zeros(max(0, int(n / FPS * sr) - len(x)))])[:int(n / FPS * sr)]; out.append(x)
    for q in bw:
        if b0 / FPS - 0.02 <= q["s"] < b1 / FPS - 0.02: words.append({"w": q["w"], "s": q["s"] - b0 / FPS + F / FPS, "e": q["e"] - b0 / FPS + F / FPS})
    edl.append([F, "b", b0, b1]); F += n
def clip(i, parts):
    """parts: [(shot, lf at the part's start, lf at its end or None for real time, word that ends the part or None)]; the last part runs to the end"""
    global F
    x, w, n = sentence(i); out.append(x); starts[i] = F
    for q in w: words.append({"w": q["w"], "s": q["s"] + F / FPS, "e": q["e"] + F / FPS})
    at = lambda wd: round(next(q["s"] for q in w if q["w"].strip('",.:') == wd) * FPS)
    t0 = 0
    for shot, l0, l1, end in parts:
        t1 = at(end) if end else n
        edl.append([F + t0, "c", shot, l0, (l1 - l0) / (t1 - t0) if l1 is not None else 1, t1 - t0]); t0 = t1
    F += n
    return w, at
wh, ath = clip("h", [(3, 281, None, "He"), (1, 0, 104, None)]); no = starts["h"] + ath("No")
clip("a", [(2, 107, None, None)])
w2, a2 = clip("s2", [(20, 3000, None, None)]); w3, a3 = clip("s3", [(21, 3000, None, None)])
w4, a4 = clip("s4", [(22, 3000, None, "sell"), (23, 3000, None, None)]); sell = starts["s4"] + a4("sell")
cue = dict(here=a4("here"), ship=a4("ship"), there=a4("there"), winter=a4("winter") - a4("sell"), solid=a2("solid"), hot=a3("hot"))
wm, am = clip("m", [(5, 478, 498, "the"), (5, 498, 528, "money"), (5, 528, 562, None)])
piece(so, hes)
wt, at_ = clip("t", [(9, 885, 917, "rice"), (9, 917, 935, "wheat"), (9, 935, 961, "even"), (9, 961, 985, None)])
piece(ans, inn)
clip("s7", [(13, 1450, 1607, None)])
piece(four, sales); piece(the_ice, round(P.OUT_TOTAL))
y = np.concatenate(out); assert abs(len(y) / sr * FPS - F) < 2, (len(y) / sr * FPS, F)
o = wave.open("voice/voice_paused.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
words.sort(key=lambda q: q["s"]); json.dump(words, open("voice/words_paused.json", "w"), indent=0)
script = open("script.txt").read().split(); got = [q["w"] for q in words]
assert got == script, [(a, b) for a, b in zip(got, script) if a != b][:5]
json.dump(dict(edl=edl, total=F, cue=cue, no=no, sell=sell, starts=starts), open("open/open.json", "w"))
print("words ok", len(got), "total", F, "=", round(F / FPS, 2), "s"); print(edl)
