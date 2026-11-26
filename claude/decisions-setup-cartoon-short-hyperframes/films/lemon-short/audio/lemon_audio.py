# Sound for the lemon short (Gavri's rules): no ambience bed; a light airy whoosh on every cut and camera move; one discreet SFX per
# visible action, frame-exact; a very light "explainer" bed (plucked bass + vibraphone) far under the voice, out on the reversals.
# Timings come from the voice's word frames (remotion words.ts) and the shot list: re-run after any timing change.
import os, json, re, math
import numpy as np
from dsp import SR, ns, dbg, rng, pan, place, st, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav
import instruments as I
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
WT = open(os.path.expanduser("~/remotion-shorts/src/videos/lemon/words.ts")).read()
WF = json.loads(re.search(r"WF = (\[.*?\]);", WT).group(1)); TOTAL = int(re.search(r"TOTAL = (\d+)", WT).group(1))
FPS = 30; DUR = TOTAL / FPS; N = ns(DUR)
F = lambda f: f / FPS                      # frame -> s
Wt = lambda w, d=0: F(WF[w] + d)           # word w (+ d frames) -> s
# shots start 2 frames before their word (story.ts DEFS); crossfades vs hard cuts (XFADE_W)
SHOT_W = [10, 18, 25, 29, 37, 43, 51, 57, 61, 69, 75, 80, 90, 96, 106, 112, 125, 135, 146, 155, 159, 165, 176, 185, 193, 202]
XFADE_W = {10, 57, 61, 96, 112, 135, 155, 185, 80, 106, 125, 146, 165, 176, 193}
A = lambda w: WF[w] - 2                     # first frame of the shot starting on word w
cues = []
_cache = {}
def smp(name, t0=0.0, dur=None, fin=0.004, fout=0.08, rate=1.0):
    if name not in _cache:
        x, sr = read_wav(os.path.join(HERE, "src", name + ".wav")); assert sr == SR, (name, sr); _cache[name] = st(x)
    x = _cache[name]; a = ns(t0); b = x.shape[1] if dur is None else min(x.shape[1], a + ns(dur * rate))
    y = x[:, a:b].copy()
    if rate != 1.0:  # simple resample: rate < 1 lowers the pitch and slows it down
        n2 = int(y.shape[1] / rate); idx = np.linspace(0, y.shape[1] - 1, n2); y = np.stack([np.interp(idx, np.arange(y.shape[1]), c) for c in y])
    y /= max(1e-6, np.abs(y).max())
    n = y.shape[1]; fi, fo = min(n // 2, ns(fin)), min(n // 2, ns(fout))
    env = np.ones(n); env[:fi] = np.linspace(0, 1, fi) if fi else env[:0]; env[n - fo:] = np.linspace(1, 0, fo) if fo else env[n:]
    return y * env[None, :]
def P(buf, x, t, g=1.0, p=0.0, what=None):
    if p: x = np.stack([x[0] * math.cos((p + 1) * math.pi / 4) * math.sqrt(2), x[1] * math.sin((p + 1) * math.pi / 4) * math.sqrt(2)])
    place(buf, x, max(0.0, t), g)
    if what: cues.append((t, what))


def kazoo(notes, r, bad=True):
    """a sung line, synthesised: a nasal buzz (saw through a vowel formant) with vibrato; bad = pitches that slide off and wobble"""
    out = []
    for m, d in notes:
        n = ns(d); t = np.arange(n) / SR; f0 = I.m2f(m) * (1 + (0.06 * np.sin(2 * np.pi * 1.3 * t + r.random() * 6) + 0.045 * (r.random() - 0.5) * 2 if bad else 0.004 * np.sin(2 * np.pi * 5.5 * t)))
        ph = 2 * np.pi * np.cumsum(f0) / SR; x = (ph / np.pi % 2 - 1) * 0.6 + 0.4 * np.sin(ph)
        from dsp import bp
        x = bp(x, 500, 2600) + 0.3 * bp(x, 900, 1300); env = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06); out.append(x * env)
    y = np.concatenate(out); return st(y / max(1e-6, np.abs(y).max()))
def squeal(dur=0.45):
    t = np.arange(ns(dur)) / SR; f = 2400 + 900 * t / dur; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1); return st(x)

def sfx():
    s = np.zeros((2, N)); r = rng(11)
    WH = ["whoosh_air", "whoosh_swipe", "whoosh_stick", "whoosh_air"]
    for i, w in enumerate(SHOT_W):
        P(s, smp(WH[i % 4], 0, 0.6), F(A(w) - (4 if w in XFADE_W else 0)), 0.3, (-0.3, 0.3)[i % 2], "whoosh: shot change")
    # inner cuts and deliberate camera moves (shot-local images)
    moves = [16, 47, 75, 145, 484, 705, 720, 848, 886, 915, 928, 980, 998, 1078, 1268, 1286, 1306, 1473, 1538, 1610, 1677, A(193) + 2, WF[190] - 1]  # last two: the lineup glide, the cut to the book cover (shot 27)
    for k, f in enumerate(moves): P(s, smp("whoosh_deep" if k % 3 == 0 else "whoosh_air", 0, 0.8), F(f), 0.22, (-0.2, 0.2)[k % 2], "whoosh: camera move / inner cut")
    # ---- 1 the hook: the squeeze, TWO (cash, bills, alarm), LEMON JUICE, face! ----
    P(s, smp("lemon", 0.9, 0.7, 0.01, 0.2), F(0), 0.45, 0.1, "the lemon pressed on his cheek")
    P(s, smp("register", 0.6, 1.0), Wt(2, -1), 0.45, -0.1, "TWO: ka-ching"); P(s, smp("money", 0, 1.2), Wt(2), 0.45, 0.2, "bills burst")
    P(s, smp("alarm", 0, 2.6, 0.05, 0.6), Wt(2, 2), 0.18, 0.4, "the alarm bell starts")
    P(s, smp("gasp"), Wt(2, 3), 0.35, 0.3, "the teller gasps")
    P(s, smp("squish"), Wt(5, -2), 0.55, 0.1, "LEMON: the squirt"); P(s, smp("lemon", 1.1, 0.5, 0.01, 0.2), Wt(5, -1), 0.4, 0.1)
    P(s, smp("glimmer", 0, 1.0), Wt(6, -4), 0.45, 0, "JUICE: his face shines"); P(s, smp("twinkle"), Wt(6, -2), 0.3, 0.2)
    P(s, smp("whoosh_stick", 0, 0.4), Wt(9, -2), 0.25, -0.3, "the security camera swivels"); P(s, smp("pop"), Wt(9, 0), 0.4, 0.3, "the witness's '!'")
    for k in range(4): P(s, smp("whoosh_swipe", 0, 0.25), F(76 + k * 8), 0.14, 0.2, "wave stroke")
    # ---- 2 Pittsburgh: the date card, the toss, the buddy, TIP ----
    P(s, smp("pop2"), Wt(10, -1), 0.45, -0.2, "Pittsburgh: the calendar drops in"); P(s, smp("boing", rate=1.2), Wt(10, 3), 0.25, -0.2)
    P(s, smp("glimmer", 0, 0.8), Wt(12, -2), 0.35, -0.2, "1995 shines gold")
    P(s, smp("whoosh_swipe", 0, 0.3), F(169), 0.18, 0.2, "the lemon toss"); P(s, smp("click"), F(189), 0.2, 0.2, "caught")
    P(s, smp("boing"), Wt(13, -2), 0.4, 0.3, "Someone: the buddy springs up"); P(s, smp("ding"), Wt(17, -2), 0.45, 0, "TIP: the bulb lights")
    # ---- 3 the pitch on paper ----
    P(s, smp("pageflip"), F(218), 0.35, 0, "the paper insert"); P(s, smp("paper_flap", 0, 0.5, 0.05, 0.2), F(222), 0.15, 0.2, "the pencil scribbles")
    P(s, smp("pop2"), Wt(20, -2), 0.45, -0.2, "HIDES: the face pops into a dotted outline"); P(s, smp("twinkle"), Wt(20), 0.25, -0.2)
    P(s, smp("pop"), Wt(24, -5), 0.4, 0.2, "cameras: the '?'")
    # ---- 4 the knife ----
    P(s, smp("whoosh_swipe", 0, 0.3), F(295), 0.22, 0, "the knife goes up"); P(s, smp("chop"), Wt(27, -2), 0.6, 0, "TESTS: chop"); P(s, smp("squish"), Wt(27, -1), 0.35, 0.1, "the lemon splits")
    # ---- 5 rubbing, ALL ----
    P(s, smp("lemon", 3.0, 2.0, 0.1, 0.3), F(330), 0.4, 0, "rubbing the halves on his face"); P(s, smp("splat"), Wt(33, -2), 0.5, 0, "ALL: juice squirts both sides")
    # ---- 6, 7 the Polaroid, the photo ----
    P(s, smp("polaroid", 0.1, 0.5, 0.005, 0.15), Wt(40, -3), 0.6, 0.2, "POLAROID: shutter"); P(s, smp("flash"), Wt(40, -2), 0.45, 0.2, "the flash")
    P(s, smp("boing", rate=0.6), Wt(40, 6), 0.25, 0, "dazzled")
    P(s, smp("polaroid", 1.55, 0.85, 0.02, 0.2), Wt(45, -4), 0.55, 0.1, "the photo whirrs out")
    for k in range(2): P(s, smp("paper_flap", 0.2, 0.25, 0.01, 0.1), F(494 + k * 12), 0.3, 0.2, "he flaps the photo")
    P(s, smp("pop2"), Wt(48, -2), 0.45, 0, "NOT: the empty photo to the lens"); P(s, smp("boing", rate=0.7), Wt(48, 2), 0.3, 0, "his '?'")
    # ---- 8 the doubts ----
    P(s, smp("click"), Wt(52, -2), 0.45, 0, "film?: EXPIRED stamp"); P(s, smp("whoosh_stick", 0, 0.4), Wt(54, -6), 0.25, 0.2, "aim?: the aim line")
    for k in range(3): P(s, smp("pop"), Wt(55, -2 + 3 * k), 0.35, (-0.3, 0, 0.3)[k], "NOBODY: the '?'s")
    # ---- 9 PROOF ----
    P(s, smp("glimmer", 0, 1.2), Wt(60, -3), 0.5, 0, "PROOF: gold burst"); P(s, smp("ding"), Wt(60, -2), 0.4, 0.1); P(s, smp("twinkle"), Wt(60, 2), 0.3, -0.2)
    # ---- 10-12 the banks ----
    P(s, smp("door_slam"), Wt(63, -3), 0.55, 0, "MARCHES: the doors burst open")
    for k in range(6): P(s, smp("click", rate=0.7), F(690 + k * 10), 0.12, (-0.1, 0.1)[k % 2], "his steps")
    P(s, smp("twinkle"), Wt(68, -2), 0.4, 0.1, "BARE: the face sparkles")
    P(s, smp("zap", 0, 0.4), Wt(71, -2), 0.3, 0, "RIGHT: the brackets lock"); P(s, smp("click"), Wt(71, 0), 0.35, 0)
    for k in range(4): P(s, smp("whoosh_swipe", 0, 0.25), F(768 + k * 8), 0.14, 0.2, "he waves at the camera")
    P(s, smp("alarm", 0, 1.3, 0.02, 0.3), F(796), 0.35, 0.3, "bank 2: the alarm rings"); P(s, smp("register", 0.6, 1.0), Wt(78, -2), 0.4, -0.2, "SECOND: ka-ching"); P(s, smp("money", 0, 1.0), Wt(78), 0.4, 0.2)
    P(s, smp("pop2"), Wt(78, -1), 0.4, 0, "the '2' stamp")
    # ---- 13-15 news, arrest, interrogation ----
    for k, f in enumerate((835, 841, 847)): P(s, smp("tear"), F(f), 0.4, (-0.2, 0.2, 0)[k], "calendar pages torn off")
    P(s, smp("gasp"), Wt(89, -2), 0.5, 0, "NEWS: the dad gasps"); P(s, smp("popper", 0, 0.5), Wt(89), 0.25, 0.2, "popcorn flies")
    P(s, smp("phone", 0, 0.7, 0.01, 0.2), F(907), 0.35, -0.2, "the phone")
    P(s, smp("clock_fast", 0, 0.7), Wt(92, -5), 0.4, 0.2, "HOUR: the hand whips round")
    P(s, smp("cuffs"), Wt(95, -2), 0.65, 0, "HANDCUFFS: snap"); P(s, smp("click"), Wt(95, 3), 0.3, 0.1)
    P(s, smp("whoosh_swipe", 0, 0.35), F(966), 0.3, 0.2, "the print slides across the table")
    P(s, smp("boing", rate=0.55), Wt(97, -2), 0.35, 0, "CAN'T: shock")
    P(s, smp("pop"), Wt(102, -2), 0.35, 0.1, "WORE: he jabs his cheek"); P(s, smp("squish", rate=1.4), Wt(102, -1), 0.25, 0.1)
    # ---- 16-20 the psychologist and the test ----
    P(s, smp("pageflip"), Wt(108, -2), 0.45, 0, "the newspaper comes down"); P(s, smp("twinkle"), Wt(111, -2), 0.35, 0.2, "WONDERS: the '?' bubble")
    for k, w in enumerate((115, 116, 118)): P(s, smp("darts", 0.76, 0.3, 0.005, 0.1), Wt(w, -2), 0.5, (-0.3, 0.3, 0)[k], "a dart misses")
    P(s, smp("ding"), Wt(120, -6), 0.35, 0, "the medal"); P(s, smp("whoosh_swipe", 0, 0.3), Wt(122, -3), 0.25, 0, "SEE: the blindfold drops"); P(s, smp("pop2"), Wt(124, -2), 0.4, 0, "'??'")
    P(s, smp("paper_flap", 0, 1.2, 0.05, 0.3), F(1232), 0.3, 0, "the tests fly out")
    P(s, smp("pop"), Wt(131, -2), 0.35, -0.2, "Logic"); P(s, smp("pop2"), Wt(132, -2), 0.35, 0, "Grammar"); P(s, smp("chicken", 0, 0.6), Wt(134, -2), 0.5, 0.2, "JOKES: rubber chicken")
    P(s, smp("whoosh_stick", 0, 0.4), Wt(136, -6), 0.3, 0, "his marker drops"); P(s, smp("boing", rate=0.8), Wt(136, 6), 0.3, 0)
    P(s, smp("pop2"), Wt(140, -2), 0.5, 0, "TWELVE: BEAT 12"); P(s, smp("glimmer", 0, 0.8), Wt(145, -2), 0.25, 0.2, "the hundred light up")
    P(s, smp("whoosh_swipe", 0, 0.3), Wt(154, -10), 0.25, 0, "he lifts his 62"); P(s, smp("glimmer", 0, 1.0), Wt(154, -2), 0.45, 0, "SIXTY-TWO: the gold ghost"); P(s, smp("ding"), Wt(154, 3), 0.35, 0.2)
    # ---- 21-24 karaoke: the neon, the worst singer (synth), the mic feedback, the ear, the good singer ----
    P(s, smp("pop"), Wt(155, -2), 0.4, 0.2, "Why?"); P(s, smp("electric", 0, 0.5), Wt(157, -4), 0.3, 0, "the neon flickers on"); P(s, smp("cheer", 0, 1.6, 0.1, 0.5), Wt(157), 0.3, 0, "the crowd claps")
    P(s, smp("boing"), F(1577), 0.35, 0.3, "he leaps on stage")
    P(s, kazoo([(64, 0.35), (68, 0.25), (61, 0.3), (71, 0.45), (58, 0.4)], r), Wt(160, -2), 0.5, 0, "WORST: the off-key singing")
    P(s, smp("click"), Wt(162, -6), 0.3, 0, "grabs the mic"); P(s, squeal(), Wt(164, -2), 0.18, 0, "mic!: feedback"); P(s, kazoo([(73, 0.5), (66, 0.4)], r), Wt(164), 0.45, 0)
    P(s, smp("crack", 0.95, 0.6, 0.005, 0.2), Wt(164, 2), 0.4, -0.2, "a glass cracks"); P(s, smp("gasp"), Wt(164, 1), 0.35, 0.2, "the crowd recoils")
    P(s, smp("twinkle"), Wt(167, -2), 0.35, 0, "HEAR: the ear insert"); P(s, kazoo([(62, 0.4), (67, 0.3), (60, 0.5)], r), Wt(167), 0.25, 0, "wrong notes into the ear")
    P(s, smp("glimmer", 0, 0.8), Wt(174, -2), 0.45, 0.2, "GOOD: her ear glows")
    P(s, kazoo([(67, 0.3), (71, 0.3), (74, 0.6), (72, 0.3), (71, 0.5), (67, 0.7)], r, bad=False), F(1731), 0.32, 0, "she sings it right")
    P(s, smp("zap", 0, 0.3), Wt(182, -2), 0.3, 0.3, "WOULDN'T: the red X"); P(s, smp("cheer", 0, 1.8, 0.1, 0.5), F(1736), 0.25, 0, "the crowd cheers")
    # ---- 27 the two authors brandish their book / the cover: THE DUNNING-KRUGER EFFECT, EXHIBIT A ----
    P(s, smp("paper_flap", 0, 0.4), F(A(185) + 2), 0.25, -0.1, "the book comes up off the desk")
    P(s, smp("whoosh_stick", 0, 0.4), Wt(189, -5), 0.3, 0, "NAME: they thrust the book up"); P(s, smp("pop2"), Wt(189, -2), 0.4, 0); P(s, smp("glimmer", 0, 0.9), Wt(189, -1), 0.35, 0, "gold burst, glasses glint")
    P(s, smp("pop"), Wt(191, -2), 0.4, 0, "DUNNING-KRUGER pops on the cover"); P(s, smp("twinkle"), Wt(192, -2), 0.35, 0.2, "EFFECT: the rays")
    P(s, smp("chop", 0, 0.3, 0.002, 0.1), Wt(192, 8), 0.45, 0, "EXHIBIT A: the stamp lands")
    # ---- 25-26 the lineup, the mugshot ----
    P(s, smp("whoosh_stick", 0, 0.4), Wt(198, -5), 0.35, 0, "NEVER: his finger at us"); P(s, smp("pop2"), Wt(198, -2), 0.4, 0)
    P(s, smp("flash"), Wt(204, -2), 0.6, 0, "he.: the mugshot flash"); P(s, smp("polaroid", 0.1, 0.4, 0.005, 0.15), Wt(204, -2), 0.3, 0); P(s, smp("twinkle"), Wt(204, 4), 0.3, 0.2, "a last sparkle")
    return s

# ---- music: a light explainer bed, plucked bass + vibes arpeggio; out on the reversals, a soft last chord ----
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
    run(0.05, Wt(80, -6), ["G", "Em", "C", "D"], 0.9)        # the robbery, the test, the proof, the banks; out on "Three months later"
    run(Wt(89), Wt(96, -4), ["Am", "D"], 0.8)               # the news, the arrest; out for "He can't believe it" and the quote
    run(Wt(106), Wt(155, -4), ["C", "G", "Am", "D"], 0.9)   # the psychologist, the test, 12 vs 62; out on "Why?"
    run(Wt(157), Wt(185, -4), ["G", "Em", "C", "D"], 1.0)   # karaoke night; out for the direct address
    place(m, I.pad([I.m2f(n) for n in (55, 62, 67, 71)], DUR - Wt(202, -2), 0.35, r, att=0.15, rel=0.6), Wt(202, -2), 0.5)  # "So was he.": a soft last chord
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
MUSIC_LU, SFX_LU = -24.0, -6.0   # Gavri: music at least 24 LU under the voice; SFX at voice -6 LU
if __name__ == "__main__":
    words = json.load(open(os.path.join(ROOT, "voice", "words.json")))
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice_48k.wav")); assert sr == SR, sr
    vm = np.zeros(N); vv = v.mean(0) if v.ndim > 1 else v; vm[: min(N, len(vv))] = vv[:N]; V = st(vm); Lv = integrated(V)
    M = music() * duck(words)[None, :]; M *= dbg(Lv + MUSIC_LU - integrated(M))
    S = sfx(); S *= dbg(Lv + SFX_LU - integrated(S))
    mix = V + M + S; mix *= dbg(-14.0 - integrated(mix)); mix = limit(mix)
    for name, x in (("mix", mix), ("stem_voice", V), ("stem_music", M), ("stem_sfx", S)): write_wav(os.path.join(HERE, name + ".wav"), x)
    rep = f"integrated {integrated(mix):.2f} LUFS, true peak {true_peak(mix):.2f} dBTP, length {mix.shape[1] / SR:.3f} s"
    with open(os.path.join(HERE, "cues.md"), "w") as fo:
        fo.write("# Lemon short sound cues\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep, "|", len(cues), "cues")
