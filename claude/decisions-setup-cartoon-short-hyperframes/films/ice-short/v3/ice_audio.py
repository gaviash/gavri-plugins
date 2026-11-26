# Sound for the Tudor short: original score + synthesized SFX + the voice, timed to story.ts through PAUSES.
# Mix standard (Gavri): music at voice -14 LU, SFX at voice -6 LU, master -14 LUFS, <= -1 dBTP.
import os, json, sys
import numpy as np
from dsp import SR, ns, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, st, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, reson, modal
import instruments as I
from sfx_gen import whoosh, babble, clink, breeze, applause, rattle, creak, bird_chirps, oof, crickets
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
os.environ.setdefault("STORY", os.path.expanduser("~/remotion-shorts/src/videos/ice/story.ts"))
sys.path.insert(0, ROOT); import pauses as PZ
OP = json.load(open(os.path.join(ROOT, "open", "open.json")))  # v2 opening: its own output frames; v1 frames >= 413 come E frames later
FPS, TOTAL = 30, OP["total"]
DUR = TOTAL / FPS; N = ns(DUR)
def fr(f):  # story frame -> seconds in the final film, through the edit list
    b = PZ.out_of(f)
    for x in OP["edl"]:
        if x[1] == "c" and x[2] in (6, 13) and x[3] <= f <= x[3] + x[4] * x[5]: return (x[0] + (f - x[3]) / x[4]) / FPS
    for x in OP["edl"]:
        if x[1] == "b" and x[2] <= b < x[3]: return (x[0] + b - x[2]) / FPS
    for x in OP["edl"]:
        if x[1] == "b" and b <= x[2]: return x[0] / FPS  # inside a removed range: the next kept frame
    return TOTAL / FPS
op = lambda F: F / FPS  # a cue in the opening, in output frames
SH = {s[0]: (s[1], s[2]) for s in PZ.SHOTS}
cues = []
def cue(t, what): cues.append((t, what))
BPM = 118; BEAT = 60 / BPM
CH = {"G": (43, [62, 67, 71]), "C": (48, [64, 67, 72]), "D": (50, [62, 66, 69]), "Em": (52, [64, 67, 71]), "Am": (45, [64, 69, 72])}
SHANTY = [(0, 79, 0.5), (0.5, 81, 0.5), (1, 83, 1), (2, 81, 0.5), (2.5, 79, 0.5), (3, 76, 1), (4, 74, 1), (5, 76, 0.5), (5.5, 79, 0.5), (6, 81, 2)]
def music():
    r = rng(7); m = np.zeros((2, N))
    tuba = lambda t, n, d, v=0.7: place(m, pan(I.brass(I.m2f(n), d, v, r, "tuba"), -0.15), t, 0.5)
    bjo = lambda t, ns_, v=0.55: [place(m, pan(I.pluck(I.m2f(n), v, r, 0.5, 0.75), 0.3), t + 0.008 * k, 0.32) for k, n in enumerate(ns_)]
    fife = lambda t, n, d, v=0.5: place(m, pan(I.fife(I.m2f(n), d, v, r), 0.2), t, 0.2)
    def oompah(t0, t1, prog, v=0.8, tune=False):
        t, bar = t0, 0
        while t < t1 - 0.1:
            root, ch = CH[prog[bar % len(prog)]]
            for b in range(4):
                tb = t + b * BEAT
                if tb >= t1 - 0.05: break
                if b in (0, 2): tuba(tb, root + (0 if b == 0 else 7), BEAT * 0.8, 0.7 * v)
                if tb + BEAT / 2 < t1 - 0.05: bjo(tb + BEAT / 2, ch, 0.5 * v)
            if tune and bar % 2 == 0:
                for bt, n, ln in SHANTY:
                    tg = t + bt * BEAT
                    if tg + ln * BEAT < t1 - 0.05: fife(tg, n, ln * BEAT * 0.9, 0.5 * v)
            t += 4 * BEAT; bar += 1
    # A: Boston, cheerful shanty, up to "It proves slippery"
    oompah(0.05, fr(413), ["G", "C", "D", "G"], 0.85, tune=True); cue(0.05, "music: shanty")
    # B: Martinique: same tune, still proud; stops dead when the ice "heads for the floor"
    oompah(fr(413) + 0.05, fr(W_HEADS), ["G", "D"], 0.7); cue(fr(W_HEADS), "music stops: the melt")
    # C: Havana and the ledger: minor, walking down
    t = fr(557)
    for n, root in enumerate([52, 50, 48, 47, 45, 43, 45, 43]):
        if t >= fr(694): break
        tuba(t, root, BEAT * 1.4, 0.65); t += 2 * BEAT
    # D: prison: one low drone
    place(m, I.pad([I.m2f(n) for n in (43, 50, 58)], fr(821) - fr(694), 0.32, r, att=0.5, rel=0.6), fr(694), 0.5)
    # E: workshop: pizzicato, curious, up to the coat
    t, k = fr(821) + 0.02, 0
    while t < fr(1048) - 0.2:
        place(m, pan(I.pluck(I.m2f([55, 62, 59, 62, 57, 64, 60, 64][k % 8]), 0.6, r, 0.5, 0.35), -0.1 + 0.1 * (k % 3)), t, 0.5); t += BEAT; k += 1
    cue(fr(1048), "music out: silence for the coat")
    # F: after the coat: light vibes through the insulation and the explanation
    t, bar = fr(1074), 0
    while t < fr(1401) - 0.3:
        root, ch = CH[["G", "Em", "C", "D"][bar % 4]]
        place(m, pan(I.pluck(I.m2f(root - 12), 0.55, r, 1.2, 0.3), -0.2), t, 1.2)
        for k, n in enumerate(ch + [ch[1] + 12]): place(m, pan(I.vibes(I.m2f(n), 0.42, r, 1.3), 0.25 * (k - 1.5)), t + k * BEAT, 0.55)
        t += 4 * BEAT; bar += 1
    # G: the voyage: the shanty again, bigger, resolves into storage
    oompah(fr(1401) + 0.03, fr(1824) - 0.05, ["G", "C", "D", "G"], 1.0, tune=True)
    # H: sales: almost nothing, the clock is the music
    # I: rich: the shanty once more, warm; the winter line gets a soft chord; dead silence on the last words
    oompah(fr(1824) + 0.05, fr(1883) - 0.05, ["C", "G"], 0.9)
    place(m, I.pad([I.m2f(n) for n in (67, 71, 74, 79)], fr(W_NO) - fr(1883) - 0.1, 0.45, r, att=0.2, rel=0.25), fr(1883), 0.55)
    for k, n in enumerate((91, 86, 83, 79)): place(m, pan(I.glock(I.m2f(n), 0.5, r), 0.1), fr(1900) + 0.25 * k, 0.28)
    rev = convolve_st(m, make_ir(1.1, 3, hf=0.7))
    return m + 0.16 * rev
W_HEADS, W_NO = 496, 1937
def waves(dur, r, level=1.0):
    n = ns(dur); out = np.zeros((2, n)); sw = 0.55 + 0.45 * np.clip(smooth_noise(n, r, 0.14), -1, 1)
    for c in range(2): out[c] = (lp(colored(n, r, 1.6), 500, 2) * 1.2 + 0.3 * bp(colored(n, r, 0.6), 1500, 6000, 1) * sw ** 2) * sw * level
    return out
def thud(r, f=70, d=0.3, v=1.0):
    n = ns(d); t = np.arange(n) / SR
    return fades((np.sin(2 * np.pi * f * t) * np.exp(-t / (d / 3)) + lp(r.standard_normal(n), 600) * np.exp(-t / 0.03) * 0.6) * v, 0.0005, 0.04)
def knock(r, f=210, v=0.7):
    n = ns(0.1); t = np.arange(n) / SR
    return (lp(r.standard_normal(n), 1100) * np.exp(-t * 55) * 0.5 + np.sin(2 * np.pi * f * t) * np.exp(-t * 40) * 0.6) * v
def drip(r, f0=1300, v=0.6):
    n = ns(0.12); t = np.arange(n) / SR
    return fades(np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.1 * t / 0.12)) / SR) * np.exp(-t / 0.03) * v, 0.0005, 0.01)
def bell(r, f, v=0.7): return modal(1.6, [(f, 1, 0.9), (f * 2.0, 0.5, 0.6), (f * 2.76, 0.3, 0.4)], r) * v
def tick(r, hi=True):
    n = ns(0.03); t = np.arange(n) / SR
    return hp(r.standard_normal(n), 2600 if hi else 1800) * np.exp(-t * 260) * 0.5
def sfx():
    r = rng(13); s = np.zeros((2, N))
    def P(x, t, g=1.0, p=0.0, what=None):
        place(s, pan(x, p) if x.ndim == 1 else x, t, g)
        if what: cue(t, what)
    bed = lambda f0, f1, lv: P(fades(waves(fr(f1) - fr(f0) + 0.2, r, lv), 0.1, 0.1), fr(f0) - 0.05)
    for a, b, lv in [(0, 107, 0.4), (413, 557, 0.55), (1883, 1937, 0.4), (1824, 1849, 0.25)]: bed(a, b, lv)
    P(st(breeze(fr(107), r, 0.8)) * 0.5, 0, what="winter wind")
    # hoist: pulley creak while the block climbs
    P(creak(1.9, r, 70, 130) * 0.45, fr(6), 1, -0.2, "pulley"); P(creak(1.2, r, 60, 95) * 0.4, fr(62), 1, -0.1)
    # the new opening
    S = OP["starts"]; S0, S1, S2, S3, S4 = S["1"], S["2"], S["3"], S["4"], S["5"]; K = OP["cue"]
    P(fades(waves(op(S2 - S0), r, 0.35), 0.1, 0.1), op(S0)); P(st(breeze(op(S2 - S0), r, 0.8)) * 0.5, op(S0))
    P(fades(waves(op(S3 - S2), r, 0.5), 0.1, 0.1), op(S2)); P(st(crickets(op(S3 - S2), r, 3)) * 0.35, op(S2), what="heat: cicadas")
    P(knock(r, 240, 0.6), op(S3 + K["here"] - 1), what="here: ice block"); P(whoosh(0.7, r, 0.5, 400, 1600) * 0.25, op(S3 + K["ship"]), what="ship it there")
    P(fades(waves(op(S4 - OP["sell"]), r, 0.45), 0.1, 0.1), op(OP["sell"]))
    P(knock(r, 170, 0.7), op(OP["sell"] + K["winter"] - 2), what="sign"); P(clink(r, 3400, 0.5, 1.2) * 0.4, op(OP["sell"] + K["winter"]), what="winter sparkle")
    P(whoosh(0.3, r, 0.5, 900, 3000) * 0.35, op(S4 - 2), what="page in")
    P(thud(r, 60, 0.4, 1.4), op(OP["no"]), 1, 0, "NO JOKE stamp"); P(knock(r, 150, 0.9), op(OP["no"]))
    # Martinique: drips speed up, then the pour, then coins
    for k in range(14):
        P(drip(r, 1100 + 200 * (k % 4), 0.65), fr(496) + 0.34 * k ** 0.88, 1, r.uniform(-0.3, 0.3))
    cue(fr(496), "drips")
    P(whoosh(0.5, r, 0.7, 300, 900) * 0.3, fr(508), what="last run of water")
    for n in range(5):
        tc = fr(530 + n * 6) + 0.38; P(clink(r, 3400 + 200 * n, 0.14, 1.1) * 0.5, tc, 1, 0.15); P(drip(r, 900, 0.6), tc + 0.01, 1, 0.15)
    cue(fr(530), "coins into the puddle")
    # Havana: three bell tolls, a knock per token
    for n, (f, ff) in enumerate(zip((595, 601, 607), (520, 440, 392))): P(bell(r, ff), fr(f), 0.33, -0.2 + 0.2 * n)
    cue(fr(595), "three ships"); [P(thud(r, 95, 0.2, 0.7), fr(620 + n * 3), 1, -0.2 + 0.2 * n) for n in range(3)]
    # the cell door
    P(whoosh(0.25, r, 0.8, 300, 1400) * 0.4, fr(801)); P(st(modal(1.3, [(180, 1, 0.7), (402, 0.6, 0.5), (790, 0.4, 0.3), (1450, 0.3, 0.2)], r) * 0.55), fr(808), what="cell door")
    P(thud(r, 55, 0.5, 0.75), fr(808))
    # workshop: each packing lands, coal puffs
    P(rattle(0.45, r, 90) * 0.6, fr(917), 1, 0, "rice"); P(bp(colored(ns(0.4), r, 0.5), 800, 5000, 1) * np.hanning(ns(0.4)) * 0.6, fr(935), what="chaff")
    P(thud(r, 85, 0.3, 0.8), fr(961), what="coal"); P(fades(lp(colored(ns(0.8), r, 0.7), 900), 0.01, 0.4) * 0.7, fr(961))
    # the coat: dry little pop in the silence
    P(thud(r, 130, 0.12, 0.8), fr(1061), what="COAT"); P(bp(colored(ns(0.18), r, 0.6), 400, 2200, 1) * np.hanning(ns(0.18)) * 0.6, fr(1061))
    # hold
    P(fades(bp(colored(ns(1.1), r, 0.2), 1500, 7000, 1) * 0.3, 0.1, 0.3), fr(1076), what="sawdust pours")
    P(thud(r, 70, 0.25, 0.9), fr(1117), what="bark"); P(bp(colored(ns(0.35), r, 0.4), 900, 5000, 1) * np.hanning(ns(0.35)) * 0.5, fr(1124), what="hay")
    P(knock(r, 170, 0.9), fr(1156), what="outer wall"); P(knock(r, 230, 0.9), fr(1168), what="inner wall"); P(whoosh(0.35, r, 0.5, 500, 2400) * 0.4, fr(1184), what="scarf")
    # explanation: soft air on the arrows, a drip on the ice
    for f in (1222, 1262, 1300, 1354): P(whoosh(0.5, r, 0.3, 500, 1800) * 0.22, fr(f))
    for k in range(3): P(drip(r, 1250, 0.55), fr(1366) + 0.9 * k, 1, 0.15)
    # voyage: sea, equator pings, counter ticks
    a, b = 1450, 1639; bed(a, b, 0.5)
    smooth = lambda u: u * u * (3 - 2 * u)
    for u0 in (2 / 7, 6 / 7): P(clink(r, 2600, 0.3, 1.0) * 0.5, fr(next(f for f in range(1461, 1626) if smooth((f - 1461) / 164) >= u0)), what="equator")
    for f in range(1532, 1607, 7): P(tick(r), fr(f), 0.45)
    for f in range(1640, 1672, 6): P(tick(r), fr(f), 0.5)
    P(thud(r, 75, 0.3, 0.8), fr(1672), what="100 tons")
    # the glass, the coins
    P(clink(r, 3000, 0.4, 1.3) * 0.7, fr(1830), what="ice in a glass"); P(clink(r, 2500, 0.4, 1.2) * 0.5, fr(1838))
    for k in range(26): P(clink(r, r.uniform(2800, 5200), 0.12, 1.1) * r.uniform(0.25, 0.5), fr(1851) + k * 0.05 + r.uniform(0, 0.02), 1, r.uniform(-0.5, 0.5))
    cue(fr(1851), "coins pile up")
    P(whoosh(0.7, r, 0.5, 900, 3400) * 0.25, fr(1898), what="snow in the tropics")
    # the end: one hit, then one ice cube
    P(thud(r, 58, 0.45, 1.4), fr(1937), what="NO JOKE"); P(knock(r, 150, 0.9), fr(1937)); P(clink(r, 3100, 0.5, 1.2) * 0.55, fr(1946), what="last clink")
    return s
def duck(words, depth=-3.0):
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
if __name__ == "__main__":
    words = json.load(open(os.path.join(ROOT, "voice", "words_paused.json")))
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice_paused.wav")); assert sr == SR, sr
    vm = np.zeros(N); vv = v.mean(0) if v.ndim > 1 else v; vm[: min(N, len(vv))] = vv[:N]; V = st(vm); Lv = integrated(V)
    M = music() * duck(words)[None, :]; M *= dbg(Lv - 14.0 - integrated(M))
    S = sfx(); S *= dbg(Lv - 6.0 - integrated(S))
    mix = V + M + S; mix *= dbg(-13.8 - integrated(mix)); mix = limit(mix)
    for name, x in (("mix", mix), ("stem_voice", V), ("stem_music", M), ("stem_sfx", S)): write_wav(os.path.join(HERE, name + ".wav"), x)
    rep = f"integrated {integrated(mix):.2f} LUFS, true peak {true_peak(mix):.2f} dBTP, length {mix.shape[1] / SR:.3f} s"
    with open(os.path.join(HERE, "cues.md"), "w") as fo:
        fo.write("# Ice short sound cues\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep)
