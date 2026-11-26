"""Builds the final voice and the edit list. Pieces are BASE ranges (frames of the PAUSES timeline: voice_base.wav, shots through layersOld) and CLIPS
(a fresh sentence over a shot with its own clock). Writes voice_paused.wav, words_paused.json, open/open.json."""
import json, re, difflib, wave, os, sys, numpy as np
sys.path.insert(0, os.path.expanduser("~/.claude/skills/cartoon-3d-short/templates/scripts")); import pauses as P
sr = 48000; fade = int(.008 * sr); FPS = 30
def rd(p):
    w = wave.open(p); assert w.getframerate() == sr; x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float); return x.reshape(-1, w.getnchannels())[:, 0]
tok = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
def fixw(i):
    w = [x for x in json.load(open(f"open/s{i}/words.json")) if tok(x["w"])]; sc = open(f"open/s{i}/t.txt").read().split(); out = []
    for op, a, b, c, d in difflib.SequenceMatcher(a=[tok(x["w"]) for x in w], b=[tok(s) for s in sc], autojunk=False).get_opcodes():
        if d == c: continue
        s, e = (w[a]["s"], w[b - 1]["e"]) if b > a else (w[a - 1]["e"], w[min(a, len(w) - 1)]["s"])
        for k in range(d - c): out.append({"w": sc[c + k], "s": s + (e - s) * k / (d - c), "e": s + (e - s) * (k + 1) / (d - c)} if op != "equal" else {"w": sc[c + k], "s": w[a + k]["s"], "e": w[a + k]["e"]})
    assert [x["w"] for x in out] == sc, sc
    return out
GAP = {1: 16, 2: 14, 3: 18, 4: 22, 5: 26, 6: 18, 7: 14}
INNER = {1: [("six,", 8)], 4: [("here,", 8), ("there,", 8)], 5: [("words:", 10)], 7: [("thirty-three,", 8)]}
def sentence(i):
    x = rd(f"open/s{i}/voice.wav"); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade); w = fixw(i)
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
    print("base cut", word, f, "rms", round(float(np.sqrt(np.mean(base[int(f / FPS * sr) - 240:int(f / FPS * sr) + 240] ** 2))))); return f
four = word_frame("Four", B(1607) + 6); the_ice = word_frame("The", B(1824)); by = word_frame("By", B(694)); the0 = word_frame("The", B(413))
out, words, edl, F, starts = [], [], [], 0, {}
def piece(b0, b1, zero_from=None):
    global F
    x = base[int(b0 / FPS * sr):int(b1 / FPS * sr)].copy(); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    if zero_from is not None: x[int(zero_from * sr):] = 0
    n = b1 - b0; x = np.concatenate([x, np.zeros(max(0, int(n / FPS * sr) - len(x)))])[:int(n / FPS * sr)]; out.append(x)
    for q in bw:
        if b0 / FPS - 0.02 <= q["s"] < b1 / FPS - 0.02: words.append({"w": q["w"], "s": q["s"] - b0 / FPS + F / FPS, "e": q["e"] - b0 / FPS + F / FPS})
    edl.append([F, "b", b0, b1]); F += n
def clip(i, shot, lf0, lf1=None):
    global F
    x, w, n = sentence(i); out.append(x); starts[i] = F
    for q in w: words.append({"w": q["w"], "s": q["s"] + F / FPS, "e": q["e"] + F / FPS})
    edl.append([F, "c", shot, lf0, (lf1 - lf0) / n if lf1 is not None else 1, n]); F += n
    return w
# 1 hook (base up to the old "It's", silence after it)
its = min((x for x in bw if x["w"] == "It's"), key=lambda x: abs(x["s"] * FPS - B(107))); piece(0, B(107), 3.6)
w1 = clip(1, 2, 107); w2 = clip(2, 20, 3000); w3 = clip(3, 21, 3000)
x, w4, n4 = sentence(4); sell = next(q["s"] for q in w4 if q["w"] == "sell"); sf = round(sell * FPS)
out.append(x); starts[4] = F
for q in w4: words.append({"w": q["w"], "s": q["s"] + F / FPS, "e": q["e"] + F / FPS})
edl.append([F, "c", 22, 3000, 1, sf]); edl.append([F + sf, "c", 23, 3000, 1, n4 - sf]); F += n4
at4 = lambda w: round(next(q["s"] for q in w4 if q["w"].strip('",.:') == w) * FPS)
cue = dict(here=at4("here"), ship=at4("ship"), there=at4("there"), winter=at4("winter") - sf, solid=round(next(q["s"] for q in w2 if q["w"] == "solid") * FPS), hot=round(next(q["s"] for q in w3 if q["w"] == "hot") * FPS))
# the notice: NO JOKE lands on "No"
x5, w5, n5 = sentence(5); no_rel = round(next(q["s"] for q in w5 if q["w"].strip('"') == "No") * FPS)
out.append(x5); starts[5] = F; no = F + no_rel
for q in w5: words.append({"w": q["w"], "s": q["s"] + F / FPS, "e": q["e"] + F / FPS})
edl.append([F, "c", 3, 283 - no_rel, 1, n5]); F += n5
piece(the0, B(557))
# Havana: the shot's ships and red tokens compressed onto the short sentence
x6, w6, n6 = sentence(6); hv = round(next(q["s"] for q in w6 if q["w"] == "heavy") * FPS); lf0 = 590; rate = (620 - lf0) / max(hv, 1)
out.append(x6); starts[6] = F; havana = F
for q in w6: words.append({"w": q["w"], "s": q["s"] + F / FPS, "e": q["e"] + F / FPS})
edl.append([F, "c", 6, lf0, rate, n6]); F += n6
piece(by, B(1401))
clip(7, 13, 1450, 1607)
piece(four, word_frame("Sales", B(1692))); piece(the_ice, round(P.OUT_TOTAL))
y = np.concatenate(out); assert abs(len(y) / sr * FPS - F) < 2, (len(y) / sr * FPS, F)
o = wave.open("voice/voice_paused.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
words.sort(key=lambda q: q["s"]); json.dump(words, open("voice/words_paused.json", "w"), indent=0)
script = open("script.txt").read().split(); got = [q["w"] for q in words]
assert got == script, [(a, b) for a, b in zip(got, script) if a != b][:5]
json.dump(dict(edl=edl, total=F, cue=cue, no=no, sell=starts[4] + sf, starts=starts, havana=havana), open("open/open.json", "w"))
print("words ok", len(got), "total", F, "=", round(F / FPS, 2), "s"); print(edl)
