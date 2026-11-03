# Sound for "The Whale That Went Up": original score + synthesized SFX + the voice, one pass, timed to story.ts.
# Reuses the bridge short's kit (dsp / instruments / sfx_gen). Mix standard: voice unchanged, music bed +3 dB over the
# -13 LU base (= voice -10 LU, ducked -3 dB under speech), SFX -6 dB; master -15 LUFS integrated, <= -1.2 dBTP.
# Writes mix.wav, stem_voice/music/sfx.wav (48 kHz, 24-bit, exact film length) and cues.md.
import os, json
import numpy as np
from dsp import SR, ns, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, st, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, reson, modal
import instruments as I
from sfx_gen import whoosh, babble, whoa, oof, hurrah, applause, bird_chirps, clink

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
import sys; sys.path.insert(0, ROOT); import pauses as PZ  # story.ts PAUSES time map (story frame -> output frame)
FPS, TOTAL = 30, PZ.OUT_TOTAL
DUR = TOTAL / FPS; N = ns(DUR)
fr = lambda f: PZ.out_of(f) / FPS  # every cue is written in story frames
T_BOOM, T_CRUSH, T_REPLAY = fr(725), fr(913), fr(1553)  # V4 story frames (whale4/story.ts)
# shots (story.ts SHOTS): id -> (a, b)
SH = {s[0]: (s[1], s[2]) for s in PZ.SHOTS}  # parsed from story.ts
cues = []
def cue(t, what): cues.append((t, what))

# ================================================================ music (F major, 112 bpm)
BPM = 112; BEAT = 60 / BPM
CH = {"F": (53, [65, 69, 72]), "Bb": (46, [65, 70, 74]), "C": (48, [64, 67, 72]), "Dm": (50, [65, 69, 74]), "Gm": (55, [67, 70, 74])}
PROG = ["F", "Bb", "C", "F", "Dm", "Bb", "C", "C"]
MEL = [(0, 72, 1), (1, 74, 0.5), (1.5, 76, 0.5), (2, 77, 1), (3, 76, 1)]  # glock motif per 2 bars (beat, midi, len)
def music():
    r = rng(5); m = np.zeros((2, N))
    def tuba(t, midi, d, v=0.8): place(m, pan(I.brass(I.m2f(midi), d, v, r, "tuba"), -0.15), t, 0.55)
    def bjo(t, notes, v=0.6):
        for k, n in enumerate(notes): place(m, pan(I.pluck(I.m2f(n), v, r, 0.5, 0.75), 0.35), t + 0.008 * k, 0.33)
    def glk(t, midi, v=0.5): place(m, pan(I.glock(I.m2f(midi), v, r), 0.2), t, 0.22)
    # A: bouncy, 0 .. boom; a lift from the crowd (26.9 s) into a hard stop just before the blast
    t, bar = 0.05, 0
    while t < T_BOOM - 0.02:
        root, ch = CH[PROG[bar % 8]]
        lift = 1.0 + 0.35 * max(0, (t - fr(648)) / 2.5)
        for b in range(4):
            tb = t + b * BEAT
            if tb >= T_BOOM - 0.05: break
            if b in (0, 2): tuba(tb, root if b == 0 else root + 7, BEAT * 0.8, 0.75 * lift)
            if tb + BEAT / 2 < T_BOOM - 0.05: bjo(tb + BEAT / 2, ch, 0.55 * lift)
        if bar % 2 == 0 and bar > 1:
            for bt, n, ln in MEL:
                tg = t + bt * BEAT
                if tg < T_BOOM - 0.1: glk(tg, n)
        t += 4 * BEAT; bar += 1
    cue(T_BOOM - 0.05, "music: hard stop before the blast")
    # B: after the blast, half-time and sheepish (31.8 .. 46.6)
    t, bar = fr(772), 0
    while t < fr(1261) - 0.2:
        root, ch = CH[["F", "C", "Bb", "F"][bar % 4]]
        if not (fr(970) - 0.3 < t < fr(1052)):  # the ad gets its own jingle
            tuba(t, root, BEAT * 1.6, 0.55)
            bjo(t + BEAT, ch, 0.45); bjo(t + 3 * BEAT, ch, 0.4)
        t += 4 * BEAT; bar += 1
    # the 1970 car-ad jingle: bright glock fanfare + bouncy banjo, cut dead on the flash back
    ta = fr(970) + 0.05
    for k, (bt, n) in enumerate([(0, 72), (0.5, 76), (1, 79), (1.5, 84), (2.5, 79), (3, 84), (4, 72), (4.5, 77), (5, 81), (5.5, 84), (6.5, 81), (7, 84)]):
        if ta + bt * BEAT * 0.75 < fr(1046) - 0.05: glk(ta + bt * BEAT * 0.75, n, 0.7)
    for b in range(10):
        tb = ta + b * BEAT * 0.75
        if tb < fr(1046) - 0.1: bjo(tb, CH[["F", "C", "F", "Bb", "C"][b % 5]][1], 0.5)
    # C: explanation (46.6 .. 59.2): vibes arpeggios + soft pluck bass
    t, bar = fr(1261), 0
    while t < fr(1595) - 0.3:
        root, ch = CH[["Dm", "Bb", "F", "C"][bar % 4]]
        place(m, pan(I.pluck(I.m2f(root - 12), 0.6, r, 1.2, 0.3), -0.2), t, 1.4)
        for k, n in enumerate(ch + [ch[1] + 12]):
            place(m, pan(I.vibes(I.m2f(n), 0.45, r, 1.4), 0.25 * (k - 1.5)), t + k * BEAT, 0.6)
        t += 4 * BEAT; bar += 1
    # D: golden (59.2 .. end): warm pad + slow tuba, cadence landing on "Park."
    t0 = fr(1595) + 0.05
    for k, (name, d) in enumerate([("F", 4), ("Bb", 4), ("Gm", 4), ("C", 3)]):
        root, ch = CH[name]; tt0 = t0 + sum([4, 4, 4, 3][:k]) * BEAT * 1.25
        place(m, I.pad([I.m2f(n) for n in ch], d * BEAT * 1.25, 0.5, r), tt0, 0.5)
        tuba(tt0, root, d * BEAT * 1.0, 0.5)
    end = fr(1887)
    place(m, I.pad([I.m2f(n) for n in [65, 69, 72, 77]], DUR - end - 0.1, 0.55, r, att=0.05, rel=0.4), end, 0.6)
    tuba(end, 41, 1.2, 0.6); glk(end, 84, 0.6); glk(end + 0.01, 77, 0.5)
    cue(end, "music: final F chord on 'Park.'")
    rev = convolve_st(m, make_ir(1.3, 3, hf=0.7))
    return m + 0.18 * rev

# ================================================================ SFX
def gull(r):
    d = r.uniform(0.28, 0.42); n = ns(d); t = np.arange(n) / SR
    f0 = r.uniform(1500, 1900) * (1 + 0.25 * np.sin(np.pi * t / d)) * (1 - 0.35 * t / d)
    ph = np.cumsum(2 * np.pi * f0 / SR); y = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 6))
    y = bp(y + 0.2 * r.standard_normal(n), 700, 5000, 1) * np.sin(np.pi * t / d) ** 0.6 * (1 + 0.5 * np.sin(2 * np.pi * 28 * t))
    return fades(y * 0.5, 0.004, 0.03)
def waves(dur, r, level=1.0):
    n = ns(dur); out = np.zeros((2, n)); sw = 0.55 + 0.45 * np.clip(smooth_noise(n, r, 0.14), -1, 1)
    for c in range(2):
        out[c] = (lp(colored(n, r, 1.6), 500, 2) * 1.2 + 0.35 * bp(colored(n, r, 0.6), 1500, 6000, 1) * sw ** 2) * sw * level
    return out
def boom(r, slow=1.0):
    d = 3.2 * slow; n = ns(d); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (48 / slow) * t * (1 - 0.25 * t / d)) * np.exp(-t / (0.55 * slow)) * 1.4
    body = lp(colored(n, r, 1.2), 900 / slow, 2) * np.exp(-t / (0.9 * slow)) * np.clip(t / 0.004, 0, 1) * 2.2
    crack = hp(r.standard_normal(n), 1800) * np.exp(-t / 0.05) * 0.8 if slow == 1 else 0
    deb = np.zeros(n)
    for k in range(int(70 / slow)):
        tk = r.uniform(0.15, d * 0.7); L = ns(0.03)
        i = ns(tk)
        if i + L < n: deb[i:i + L] += hp(r.standard_normal(L), 2500) * np.exp(-np.arange(L) / SR / 0.006) * r.uniform(0.05, 0.25) * np.exp(-tk / d * 2)
    return fades(sub + body + crack + deb, 0.0005, 0.3)
def splat(r, big=1.0):
    d = 0.32; n = ns(d); t = np.arange(n) / SR
    slap = bp(r.standard_normal(n), 300, 2600, 1) * np.exp(-t / 0.035) * 1.0
    thud = np.sin(2 * np.pi * r.uniform(80, 120) * t) * np.exp(-t / 0.06) * 0.9 * big
    sq = reson(r.standard_normal(n), r.uniform(500, 900), 6) * np.exp(-((t - 0.05) / 0.05) ** 2) * 0.25
    return fades((slap + thud + sq) * big, 0.0005, 0.05)
def crunch(r):
    d = 1.4; n = ns(d); t = np.arange(n) / SR
    metal = modal(d, [(f, r.uniform(0.3, 1.0), r.uniform(0.15, 0.5)) for f in (210, 390, 615, 980, 1430, 2210, 3170)], r) * 0.5
    noise = lp(r.standard_normal(n), 3500) * np.exp(-t / 0.18) * 0.9
    thud = np.sin(2 * np.pi * 62 * t) * np.exp(-t / 0.18) * 1.3
    y = fades(metal * (1 - np.exp(-t / 0.002)) + noise + thud, 0.0005, 0.2)
    for k in range(14):
        tk = 0.06 + r.uniform(0, 0.5); c = clink(r, r.uniform(3200, 6500), 0.12, 1.3) * 0.25; i = ns(tk)
        y[i:i + len(c)] += c[: max(0, n - i)]
    return y
def squelch(r):
    d = 0.42; n = ns(d); t = np.arange(n) / SR
    f = 300 + 1800 * (t / d)
    y = reson(r.standard_normal(n), 900, 2.5) * np.exp(-t / 0.09) + 0.6 * np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.07) * 0.4
    y += np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.03)
    return fades(y * 0.7, 0.0005, 0.05)
def boing(r, up=True):
    d = 0.35; n = ns(d); t = np.arange(n) / SR
    f = 330 * (2 ** ((t / d) * (1 if up else -1)))
    return fades(np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.2) * (1 + 0.3 * np.sin(2 * np.pi * 18 * t)) * 0.4, 0.002, 0.05)
def engine(dur, r, rev):
    n = ns(dur); t = np.arange(n) / SR
    rate = 14 + 10 * rev; ph = np.cumsum(2 * np.pi * rate / SR)
    y = lp(np.maximum(0, np.sin(ph)) ** 6 * (1 + 0.3 * r.standard_normal(n)), 700, 2) + 0.15 * lp(colored(n, r, 1.0), 300)
    return y * (0.6 + 0.4 * rev)
def flaps(dur, r, rate=7.0):
    n = ns(dur); t = np.arange(n) / SR
    return bp(r.standard_normal(n), 250, 2500, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 4 * 0.5

def sfx():
    r = rng(11); s = np.zeros((2, N))
    def P(x, t, g=1.0, p=0.0, what=None):
        place(s, pan(x, p) if x.ndim == 1 else x, t, g)
        if what: cue(t, what)
    beach = [i for i in SH if i not in (4, 14, 22)]
    for i in beach:  # surf bed per shot, quieter on the dune / lot
        a, b = SH[i]; lv = 0.35 if i in (10, 11, 12, 13, 15, 16, 19) else 0.6
        P(fades(waves(fr(b) - fr(a) + 0.3, r, lv), 0.15, 0.15), fr(a) - 0.15)
    a, b = SH[4]; P(st(bird_chirps(fr(b) - fr(a) + 0.2, r, 0.9)) * 0.6, fr(a), what="pines: birds")
    a, b = SH[22]; P(st(bird_chirps(fr(b) - fr(a), r, 0.6)) * 0.45, fr(a))
    for t in (0.4, 1.9, 3.1, fr(140), fr(200), fr(466), fr(476), fr(488), fr(500)):
        P(gull(r), t, 0.5, r.uniform(-0.6, 0.6))
    cue(0.4, "gulls on the whale"); cue(fr(466), "hungry gulls")
    P(whoosh(0.5, r, 0.35) * 0.5, fr(112), what="flash whoosh")
    P(oof(r, "ugh") * 0.5, fr(229), 1, -0.3, what="passer-by: ugh (smell)")
    P(whoosh(0.6, r, 0.25, 900, 3000) * 0.4, fr(280), what="memo flutters in")
    # the boss whistles a lazy tune
    tw = fr(336)
    for k, (dt, f0) in enumerate([(0, 1318), (0.28, 1568), (0.56, 1760), (0.9, 1568), (1.25, 1318), (1.5, 1175)]):
        n = ns(0.24); tm = np.arange(n) / SR
        tone = np.sin(2 * np.pi * f0 * tm * (1 + 0.006 * np.sin(2 * np.pi * 6 * tm))) * np.hanning(n) * 0.12
        P(tone, tw + dt, 1, 0.2)
    cue(tw, "boss whistling")
    P(boing(r) * 0.5, fr(400), 0.5, what="thought bubble pop")
    # twenty cases land one by one (wooden knocks), story frames 612 + 1.3 i
    for i in range(20):
        n = ns(0.09); tm = np.arange(n) / SR
        knock = lp(r.standard_normal(n), 900) * np.exp(-tm * 55) * 0.5 + np.sin(2 * np.pi * (180 + 8 * (i % 5)) * tm) * np.exp(-tm * 40) * 0.5
        P(knock, fr(612 + 1.3 * i), 0.7, r.uniform(-0.4, 0.4))
    cue(fr(612), "20 cases knock in")
    # crowd murmur on the dune before the blast; cameraman's film camera whirr
    mur = np.zeros(ns(fr(725) - fr(648)))
    for k in range(8): mur += babble(len(mur) / SR, r, r.uniform(110, 230), r.uniform(0.95, 1.15)) * 0.15
    P(fades(lp(mur, 2500), 0.3, 0.05), fr(648), 0.8, what="crowd murmur")
    n = ns(fr(725) - fr(671)); tm = np.arange(n) / SR
    P(fades((bp(r.standard_normal(n), 1500, 5000, 1) * 0.06 + 0.05 * np.sin(2 * np.pi * 880 * tm)) * (0.8 + 0.2 * np.sin(2 * np.pi * 24 * tm)), 0.05, 0.05), fr(671), 0.8, 0.3, "film camera whirr")
    # THE BLAST
    b = boom(r); P(st(b), T_BOOM, 1.0, what="BOOM")
    P(convolve_st(st(b) * 0.3, make_ir(2.2, 9, hf=0.5))[:, : ns(4)], T_BOOM, 0.6)
    P(whoosh(0.9, r, 0.4, 200, 1400) * 0.6, fr(731), what="whoosh: up with the whale")
    for k in range(6): P(whoa(r) * 0.5, T_BOOM + 0.25 + 0.12 * k, 1, r.uniform(-0.7, 0.7))
    cue(T_BOOM + 0.25, "crowd: whoa")
    for k in range(22):
        t = r.uniform(fr(780), fr(845)); near = r.uniform() < 0.35
        P(splat(r, 1.2 if near else 0.6), t, 0.9 if near else 0.45, r.uniform(-0.8, 0.8))
    cue(fr(780), "blubber splats x22")
    for k, kind in enumerate(["oof", "ugh", "oh", "ow"]): P(oof(r, kind) * 0.55, fr(782) + 0.45 * k, 1, r.uniform(-0.6, 0.6))
    P(whoosh(1.4, r, 0.5, 250, 1400) * 0.4, fr(815), what="the chunk flies over")
    P(whoosh(1.1, r, 0.85, 250, 1600) * 0.5, T_CRUSH - 1.0, what="falling chunk")
    P(st(crunch(r)), T_CRUSH, 1.0, what="CRUNCH: the Oldsmobile")
    P(splat(r, 1.6), T_CRUSH + 0.01, 0.8)
    for k in range(4): P(clink(r) if callable(clink) else boing(r), T_CRUSH + 0.12 + 0.07 * k, 0.4, r.uniform(-0.5, 0.5))
    # the ad: sparkles on the glints, flash-cut back
    for k in range(6): P(clink(r), fr(978) + 0.38 * k, 0.35, r.uniform(-0.5, 0.5))
    cue(fr(970), "ad jingle + sparkles")
    P(whoosh(0.35, r, 0.6, 600, 3000) * 0.6, fr(1044), what="flash back to the wreck")
    for k in range(4): P(hurrah(r, r.uniform(120, 220), 1.0) * 0.3, fr(1060) + 0.2 * k, 1, r.uniform(-0.6, 0.6))
    P(flaps(2.4, r) * 0.6, fr(1183), what="gulls take off")
    for k in range(5): P(gull(r), fr(1190) + 0.35 * k, 0.4 * (1 - 0.15 * k), r.uniform(-0.5, 0.5))
    # ketchup: stomp, splort, oh
    n = ns(0.12); tm = np.arange(n) / SR
    P(lp(r.standard_normal(n), 300) * np.exp(-tm * 30), fr(1325), 0.9, what="stomp")
    P(squelch(r), fr(1326), 1.0, what="ketchup splort")
    P(oof(r, "oh", 260, 1.25) * 0.5, fr(1336), 1)
    P(boing(r, up=False), fr(1368), 0.5, what="floor arrow")
    for k in range(3): P(clink(r), fr(1388) + 0.05 * k, 0.4, r.uniform(-0.4, 0.4))
    cue(fr(1388), "arrow shatters")
    P(boing(r), fr(1409), 0.6, what="leg arrow")
    # the diagram
    n = ns(1.2); tm = np.arange(n) / SR
    P(fades(lp(r.standard_normal(n), 120) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 10 * tm)), 0.2, 0.3), fr(1440), 0.6, what="charge hum")
    for k in range(3): P(boing(r), fr(1466) + 0.07 * k, 0.45, -0.3 + 0.3 * k)
    cue(fr(1466), "blocked arrows")
    for k in range(5): P(clink(r), fr(1490) + 0.04 * k, 0.45, r.uniform(-0.5, 0.5))
    cue(fr(1490), "blocked arrows shatter")
    P(whoosh(0.8, r, 0.2, 900, 2600) * 0.35, fr(1506), what="open air")
    P(boing(r), fr(1532), 0.7, what="the big arrow")
    P(st(boom(r, 1.6)) * 0.7, T_REPLAY, 1.0, what="replay blast")
    # bulldozer: diesel through shot 21, revving on each push; sand loads
    a, b2 = SH[21]; dur = fr(b2) - fr(a); n = ns(dur); tt_ = np.arange(n) / SR
    rev = np.clip((tt_ - (fr(1608) - fr(a))) / 1.0, 0, 1) * np.clip(1 - (tt_ - (fr(1714) - fr(a))) / 1.2, 0.3, 1)
    P(fades(engine(dur, r, rev), 0.2, 0.3) * 0.5, fr(a), what="bulldozer diesel")
    for f0 in (1643, 1708):
        P(fades(lp(colored(ns(1.2), r, 0.8), 1200) * np.hanning(ns(1.2)), 0.01, 0.01) * 0.5, fr(f0), what="sand load")
    # the park: kids cheer on "voted", the cloth whooshes off, applause on the name
    for k in range(5): P(hurrah(r, r.uniform(230, 320), 1.25, kid=True) * 0.35, fr(1787) + 0.18 * k, 1, r.uniform(-0.7, 0.7))
    P(whoosh(0.6, r, 0.5, 300, 1800) * 0.5, fr(1843), what="cloth off")
    env = np.clip(np.arange(ns(3.0)) / SR / 0.2, 0, 1) * np.clip((3.0 - np.arange(ns(3.0)) / SR) / 1.2, 0, 1)
    P(applause(3.0, r, 18, env) * 0.35, fr(1850), what="applause")
    return s

# ================================================================ mix
def duck(words, depth=-3.0):
    ctrl = 1000; nc = int(DUR * ctrl) + 2; va = np.zeros(nc)
    for w in words: va[max(0, int((w["s"] - 0.08) * ctrl)): int((w["e"] + 0.12) * ctrl)] = 1
    e, env = 0.0, np.zeros(nc); ka, kr = 1 - np.exp(-1 / 70), 1 - np.exp(-1 / 450)
    for i in range(nc): e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    return dbg(np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth * env))
def limit(x, ceil_db=-2.0, look=0.005, rel=0.08):
    c = dbg(ceil_db); pk = np.abs(x).max(0); L = ns(look)
    from scipy.ndimage import maximum_filter1d
    need = np.minimum(1, c / np.maximum(maximum_filter1d(pk, 2 * L + 1), 1e-9))
    g = np.empty_like(need); cur = 1.0; kr = 1 - np.exp(-1 / (rel * SR))
    for i in range(len(need)):
        cur = need[i] if need[i] < cur else cur + (need[i] - cur) * kr
        g[i] = cur
    return x * g[None, :]

if __name__ == "__main__":
    words = json.load(open(os.path.join(ROOT, "voice", "words_paused.json")))
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice_paused.wav")); assert sr == SR
    vm = np.zeros(N); vv = v.mean(0) if v.ndim > 1 else v; vm[: min(N, len(vv))] = vv[:N]; V = st(vm)
    Lv = integrated(V)
    M = music() * duck(words)[None, :]
    M *= dbg(Lv - 14.0 - integrated(M))           # user 2026-11-03: music lower (was voice -10 LU)
    S = sfx()
    S *= dbg(Lv - 6.0 - integrated(S))            # -6 dB SFX standard (integrated, events peak well above)
    mix = V + M + S
    mix *= dbg(-14.0 - integrated(mix))            # user 2026-11-03: voice louder (was -15)
    mix = limit(mix)
    for name, x in (("mix", mix), ("stem_voice", V), ("stem_music", M), ("stem_sfx", S)): write_wav(os.path.join(HERE, name + ".wav"), x)
    rep = f"integrated {integrated(mix):.2f} LUFS, true peak {true_peak(mix):.2f} dBTP, length {mix.shape[1] / SR:.3f} s"
    with open(os.path.join(HERE, "cues.md"), "w") as fo:
        fo.write("# Whale short — sound cues\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep)
