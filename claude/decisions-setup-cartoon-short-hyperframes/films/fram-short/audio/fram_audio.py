# Sound for the Fram short (Gavri 2026-11-08): no ambience bed; a light airy whoosh on every cut and camera move; one discreet SFX per
# visible action, frame-exact; a very light "explainer" bed (plucked bass + vibraphone, like the Tudor film's section F) far under the voice.
# All timings come from the voice's word frames (words.ts) and the shot starts (shots_frames.json): re-run after any timing change.
import os, json, re, math
import numpy as np
from dsp import SR, ns, dbg, rng, lp, hp, fades, pan, place, st, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav
import instruments as I
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
WT = open(os.path.expanduser("~/remotion-shorts/src/videos/fram/words.ts")).read()
WF = json.loads(re.search(r"WF = (\[.*?\]);", WT).group(1)); TOTAL = int(re.search(r"TOTAL = (\d+)", WT).group(1))
SH = json.load(open(os.path.join(ROOT, "shots_frames.json"))); A = SH["a"]; WS = SH["w"]
FPS = 30; DUR = TOTAL / FPS; N = ns(DUR)
F = lambda f: f / FPS                        # frame -> s
Wt = lambda w, d=0: F(WF[w] + d)             # word w (+ d frames) -> s
def shot(w): return A[WS.index(w)]           # first frame of the shot that starts on word w
cues = []
_cache = {}
def smp(name, t0=0.0, dur=None, fin=0.004, fout=0.08):
    if name not in _cache:
        x, sr = read_wav(os.path.join(HERE, "src", name + ".wav")); assert sr == SR, (name, sr); _cache[name] = st(x)
    x = _cache[name]; a = ns(t0); b = x.shape[1] if dur is None else min(x.shape[1], a + ns(dur))
    y = x[:, a:b].copy(); y /= max(1e-6, np.abs(y).max())
    return np.stack([fades(y[0], fin, fout), fades(y[1], fin, fout)])
def P(buf, x, t, g=1.0, p=0.0, what=None):
    if p: x = np.stack([x[0] * math.cos((p + 1) * math.pi / 4) * math.sqrt(2), x[1] * math.sin((p + 1) * math.pi / 4) * math.sqrt(2)])
    place(buf, x, t, g)
    if what: cues.append((t, what))
def sfx():
    s = np.zeros((2, N)); r = rng(5)
    WH = ["whoosh_air", "whoosh_swipe", "whoosh_stick", "whoosh_air"]
    # ---- a light breath of air on every shot change and on every camera move (start of the move) ----
    CUT = {40, 75, 119, 189, 200}  # hard cuts: the breath starts on the cut; crossfades: with the fade
    for i, a in enumerate(A[1:], 1): P(s, smp(WH[i % 4], 0, 0.6), F(a if WS[i] in CUT else a - 4), 0.32, (-0.3, 0.3)[i % 2], "whoosh: cut")
    moves = [(shot(10) + WF[13] - 6 - shot(10), 0.5), (WF[51] - 14, 0.45), (WF[62] - 10, 0.5), (WF[92] - 4, 0.5), (WF[137] - 8, 0.45), (WF[157] - 16, 0.55)]
    for f, g in moves: P(s, smp("whoosh_deep" if g > 0.55 else "whoosh_air", 0, 0.9), F(f), 0.28 * g / 0.5, 0, "whoosh: camera move")
    # ---- 1 hook: the bow meets the floes, each one cracks as it tips ----
    for k in range(6):
        x0 = -8.5 + 1.5 * k; u = next((u for u in range(0, 98) if -9 + 0.13 * u - 0.00028 * u * u >= x0), None)
        if u is not None and u < 49: P(s, smp(["ice_crack5", "ice_crack9", "ice_crack3", "ice_crack1"][k % 4]), F(u + 1), 0.55 - 0.05 * k, (-0.2, 0.2)[k % 2], "bow cracks a floe" if k == 0 else None)
    P(s, smp("ship_creak", 2, 1.6), F(10), 0.25, 0.1)
    # v2.1 visual hook: cut to the wide, the ship stops dead on "STUCK", cut to the sailor, his "!"
    P(s, smp("whoosh_swipe", 0, 0.5), F(49), 0.32, -0.2, "whoosh: cut to the wide")
    P(s, smp("ice_cracks", 0, 1.4), F(51), 0.75, 0, "STUCK: the ice locks the hull"); P(s, smp("wood_break", 0, 0.7), F(51), 0.45, 0.15); P(s, smp("ice_crack9"), F(54), 0.45, -0.3); P(s, smp("ice_creak", 0, 1.2), F(58), 0.3, 0.2, "the hull groans")
    P(s, smp("whoosh_air", 0, 0.5), F(75), 0.32, 0.2, "whoosh: cut + punch zoom"); P(s, smp("pop"), F(76), 0.45, 0.25, "the sailor's '!'")
    # ---- 2 the quay: a soft cheer, a glint when he points north ----
    P(s, smp("cheer_short", 0, 2.6, 0.2, 0.8), F(shot(10)), 0.3, 0, "quay cheer"); P(s, smp("twinkle"), Wt(17), 0.35, 0.2, "glint: North Pole")
    # ---- 3 the map ----
    P(s, smp("paper", 0, 0.9), F(shot(19) + 2), 0.35, 0, "map paper")
    for d in (0, 8, 16): P(s, smp("whoosh_swipe", 0, 0.45), Wt(20, d), 0.22, -0.2 + 0.2 * d / 8, "drift arrows" if d == 0 else None)
    P(s, smp("pop"), Wt(31), 0.4, 0.2, "ship icon pops in"); P(s, smp("ice_crack3"), Wt(33), 0.45, 0.2, "FROZEN in"); P(s, smp("whoosh_air", 0, 0.8), Wt(36), 0.25, 0, "rides the drift")
    # ---- 4 the Jeannette crushed ----
    P(s, smp("ship_creak", 0, 3.0), F(shot(40) + 4), 0.35, 0.1, "Jeannette groans")
    P(s, smp("wood_break"), Wt(44, -2), 0.7, 0, "CRUSHES: wood breaks"); P(s, smp("ice_crack5"), Wt(44, -1), 0.6, -0.2); P(s, smp("ice_crack9"), Wt(44, 4), 0.4, 0.3)
    # ---- 5 Greely writes; the underline ----
    P(s, smp("paper", 0, 0.6), Wt(51, -14), 0.25, 0, "the page")
    P(s, smp("whoosh_stick", 0, 0.4), Wt(51, 2), 0.2, 0, "underline")
    # ---- 6/8 the yard: a few hammer blows in time with the nearest carpenters, the ruler pops ----
    for w0, w1 in ((56, 68),):
        a, b = shot(w0), shot(w1)
        for k in (0,):
            for n in range(12):
                u = (math.pi * (2 * n + 1) - k * 1.7) / 0.35
                if 0 <= u < min(b - a, WF[62] - 10 - a + 8): P(s, smp("hammer", 0.0, 0.35, 0.002, 0.1), F(a + u), 0.3, -0.2)
    cues.append((F(shot(56)), "hammers"))
    P(s, smp("pop2"), Wt(65, -2), 0.45, 0, "ruler: 70 cm"); P(s, smp("glimmer", 0, 0.8), Wt(72), 0.3, 0, "walnut glint")
    # ---- 9 polar night: the squeeze, the grinding, the shake ----
    P(s, smp("ice_creak", 6, 3.5, 0.3, 0.6), Wt(78), 0.5, -0.2, "ice squeezes"); P(s, smp("ship_creak", 4, 2.5), Wt(79, 6), 0.45, 0.2)
    P(s, smp("ice_crack1"), Wt(83, 1), 0.65, 0, "SHAKES"); P(s, smp("wood_creak", 0, 1.2), Wt(83, 3), 0.4, 0.2)
    # ---- 10 she rises: a long creak, water running off, the question pops ----
    P(s, smp("wood_creak"), Wt(88), 0.45, 0, "she rises: creak"); P(s, smp("drips", 0, 2.4, 0.2, 0.5), Wt(89), 0.35, 0.1, "water drains")
    P(s, smp("pop"), Wt(92), 0.35, 0.2, "? pops")
    # ---- 11 the cross-section: the slope draws, the pushes, UP ----
    P(s, smp("whoosh_stick", 0, 0.5), Wt(103), 0.22, 0, "slope traced"); P(s, smp("pop2"), Wt(113), 0.3, -0.3, "push arrows"); P(s, smp("pop2"), Wt(113, 4), 0.3, 0.3)
    P(s, smp("whoosh_swipe", 0, 0.4), Wt(116), 0.22, 0, "inward"); P(s, smp("twinkle"), Wt(118), 0.4, 0, "UP")
    # ---- 12 the soap: squeeze squeak, bubbles, it shoots out ----
    P(s, smp("bubble"), Wt(122), 0.35, -0.2); P(s, smp("squeak"), Wt(125, -6), 0.35, 0, "squeeze squeak"); P(s, smp("bubbles_pop", 0, 1.2), Wt(125), 0.3, 0.2)
    P(s, smp("whoosh_swipe", 0, 0.5), Wt(127, -1), 0.45, 0, "soap SHOOTS out"); P(s, smp("pop"), Wt(127, 3), 0.35, 0.3)
    # ---- 13 the Fram is the soap: a glint slides along the hull, a floe bumps it and stops ----
    P(s, smp("glimmer", 0, 1.0), Wt(140, -2), 0.3, 0, "SLIP glint"); P(s, smp("ice_crack9"), Wt(146), 0.45, 0, "floe hits the side"); P(s, smp("wood_creak", 0, 0.6), Wt(146, 2), 0.25)
    # ---- 14/15 light and windmill ----
    P(s, smp("windmill", 3, 2.0, 0.3, 0.5), Wt(157, -8), 0.35, 0.2, "windmill turns")
    # ---- 16/17 the map, home ----
    P(s, smp("paper", 0, 0.6), F(shot(158) + 2), 0.3); P(s, smp("pop"), Wt(162, 6), 0.35, 0, "MISSED")
    P(s, smp("cheer", 0, 3.2, 0.1, 0.8), F(shot(163)), 0.45, 0, "home: cheering")
    # ---- 18-24 1910 ----
    P(s, smp("paper", 0, 0.6), F(shot(178) + 2), 0.3); P(s, smp("whoosh_stick", 0, 0.4), F(shot(178) + 4), 0.25, 0, "arrow north")
    P(s, smp("whoosh_deep", 0, 1.0), Wt(187, -10), 0.4, 0, "arrow swings south"); P(s, smp("pop2"), Wt(188, -3), 0.4, 0, "SOUTH POLE flag")
    P(s, smp("pop"), F(shot(189) + 2), 0.35, 0, "jaws drop")
    P(s, smp("dogsled", 2, 3.0, 0.3, 0.5), F(shot(190)), 0.4, 0, "dog team"); P(s, smp("husky", 0, 1.6), F(shot(190) + 20), 0.3, 0.3, "husky")
    P(s, smp("pop2"), F(shot(200)), 0.55, 0, "FIRST stamp"); P(s, smp("twinkle"), F(shot(200) + 4), 0.4)
    return s
# ---- music: a light explainer bed, plucked bass + vibes arpeggio; out for the crush and before the reveal, a soft last chord ----
BPM = 100; BEAT = 60 / BPM
CH = {"G": (43, [62, 67, 71]), "C": (48, [64, 67, 72]), "D": (50, [62, 66, 69]), "Em": (52, [64, 67, 71]), "Am": (45, [64, 69, 72])}
def music():
    r = rng(7); m = np.zeros((2, N))
    def run(t0, t1, prog, v=1.0):
        t, bar = t0, 0
        while t < t1 - 0.3:
            root, ch = CH[prog[bar % len(prog)]]
            place(m, pan(I.pluck(I.m2f(root - 12), 0.5 * v, r, 1.2, 0.3), -0.2), t, 1.0)
            for k, n in enumerate(ch + [ch[1] + 12]):
                if t + k * BEAT < t1 - 0.1: place(m, pan(I.vibes(I.m2f(n), 0.4 * v, r, 1.3), 0.25 * (k - 1.5)), t + k * BEAT, 0.5)
            t += 4 * BEAT; bar += 1
    run(0.05, Wt(44, -8), ["G", "Em", "C", "D"], 0.9)              # setup, stops before the crush
    run(Wt(46), Wt(84, -4), ["C", "G", "Am", "D"], 0.8)          # the experts, the yard, the squeeze
    run(Wt(88), Wt(186, -4), ["G", "Em", "C", "D"], 1.0)         # the rise, the explanation, home, 1910
    run(Wt(190), DUR - 0.4, ["G", "C", "D", "G"], 1.0)           # the south
    place(m, I.pad([I.m2f(n) for n in (55, 62, 67, 71)], DUR - Wt(200, -6), 0.35, r, att=0.15, rel=0.6), Wt(200, -6), 0.5)
    rev = convolve_st(m, make_ir(1.1, 3, hf=0.7))
    return m + 0.16 * rev
def duck(words, depth=-4.0):
    ctrl = 1000; nc = int(DUR * ctrl) + 2; va = np.zeros(nc)
    for w in words: va[max(0, int((w["s"] - 0.08) * ctrl)): int((w["e"] + 0.12) * ctrl)] = 1
    e, env = 0.0, np.zeros(nc); ka, kr = 1 - np.exp(-1 / 70), 1 - np.exp(-1 / 450)
    for i in range(nc): e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    return dbg(np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth * env))
def limit(x, ceil_db=-2.0, look=0.005, rel=0.08):
    from scipy.ndimage import maximum_filter1d
    c = dbg(ceil_db); pk = np.abs(x).max(0); L = ns(look)
    need = np.minimum(1, c / np.maximum(maximum_filter1d(pk, 2 * L + 1), 1e-9)); g = np.empty_like(need); cur = 1.0; kr = 1 - np.exp(-1 / (rel * SR))
    for i in range(len(need)):
        cur = need[i] if need[i] < cur else cur + (need[i] - cur) * kr; g[i] = cur
    return x * g[None, :]
MUSIC_LU, SFX_LU = -24.0, -9.0   # under the voice (Gavri: music very, very light; SFX just audible)
if __name__ == "__main__":
    words = json.load(open(os.path.join(ROOT, "voice", "words.json")))
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice48.wav")); assert sr == SR, sr
    vm = np.zeros(N); vv = v.mean(0) if v.ndim > 1 else v; vm[: min(N, len(vv))] = vv[:N]; V = st(vm); Lv = integrated(V)
    M = music() * duck(words)[None, :]; M *= dbg(Lv + MUSIC_LU - integrated(M))
    S = sfx(); S *= dbg(Lv + SFX_LU - integrated(S))
    mix = V + M + S; mix *= dbg(-14.0 - integrated(mix)); mix = limit(mix)
    for name, x in (("mix", mix), ("stem_voice", V), ("stem_music", M), ("stem_sfx", S)): write_wav(os.path.join(HERE, name + ".wav"), x)
    rep = f"integrated {integrated(mix):.2f} LUFS, true peak {true_peak(mix):.2f} dBTP, length {mix.shape[1] / SR:.3f} s"
    with open(os.path.join(HERE, "cues.md"), "w") as fo:
        fo.write("# Fram short sound cues\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep)
