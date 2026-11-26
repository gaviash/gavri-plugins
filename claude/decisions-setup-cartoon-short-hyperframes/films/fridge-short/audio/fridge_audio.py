# Sound for the fridge short (Gavri's rules): no ambience bed; a light airy whoosh on every cut and camera move; one discreet SFX per
# visible action, frame-exact; a very light "explainer" bed (plucked bass + vibraphone) far under the voice, out on the reversals.
# Timings come from the voice's word frames (remotion words.ts) and the shot list: re-run after any timing change.
import os, json, re, math
import numpy as np
from dsp import SR, ns, dbg, rng, pan, place, st, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav
import instruments as I
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
WT = open(os.path.expanduser("~/remotion-shorts/src/videos/fridge/words.ts")).read()
WF = json.loads(re.search(r"WF = (\[.*?\]);", WT).group(1)); TOTAL = int(re.search(r"TOTAL = (\d+)", WT).group(1))
FPS = 30; DUR = TOTAL / FPS; N = ns(DUR)
F = lambda f: f / FPS                      # frame -> s
Wt = lambda w, d=0: F(WF[w] + d)           # word w (+ d frames) -> s
# shots start 2 frames before their word (story.ts DEFS); crossfades vs hard cuts (XFADE_W)
SHOT_W = [9, 24, 39, 52, 66, 72, 82, 86, 97, 102, 108, 117, 127, 143, 159, 172, 186, 193, 207, 211, 216]
XFADE_W = {9, 39, 52, 66, 82, 86, 97, 102, 127, 143, 159, 172, 186, 193, 207, 211}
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

def sfx():
    s = np.zeros((2, N))
    WH = ["whoosh_air", "whoosh_swipe", "whoosh_stick", "whoosh_air"]
    # ---- a light breath of air on every shot change: on the cut, or with the crossfade (starts 4 f early) ----
    for i, w in enumerate(SHOT_W):
        P(s, smp(WH[i % 4], 0, 0.6), F(A(w) - (4 if w in XFADE_W else 0)), 0.3, (-0.3, 0.3)[i % 2], "whoosh: shot change")
    # ---- and on every deliberate camera move (start of the move), plus the inner cuts ----
    moves = [WF[16] - 8, WF[32] - 20, WF[46] - 14, WF[51] - 6, WF[57] - 10, WF[63] - 6, WF[64] - 4, WF[67] - 6, WF[71] + 10, WF[89] - 6, WF[96] - 14,
             A(97) + 16, WF[107] - 12, WF[107] + 12, A(108) + 35, WF[116] + 7, WF[191] - 6, WF[199] - 21, WF[215] - 10, WF[221] - 14, WF[224] - 12]
    for k, f in enumerate(moves): P(s, smp("whoosh_deep" if k % 3 == 0 else "whoosh_air", 0, 0.8), F(f), 0.22, (-0.2, 0.2)[k % 2], "whoosh: camera move")
    # ---- 1 hook: the door swings, HEATED: a hot hiss hits him, "!"; FRIDGE: a cold burst, the cat jumps and yowls ----
    P(s, smp("fridge_rattle", 0, 0.9), F(0), 0.45, -0.2, "door yanked open")
    P(s, smp("sizzle_long", 0, 1.2), Wt(1, -2), 0.55, 0.1, "HEATED: hot hiss"); P(s, smp("steam", 0, 1.2), Wt(1), 0.35, -0.1)
    P(s, smp("pop"), Wt(1, 1), 0.4, 0.2, "his '!'")
    P(s, smp("twinkle"), Wt(8, -2), 0.35, -0.2, "FRIDGE: cold burst"); P(s, smp("steam", 0, 0.8), Wt(8), 0.25, 0.2)
    P(s, smp("boing"), Wt(8, 6), 0.4, 0.1, "the cat jumps"); P(s, smp("meow"), Wt(8, 7), 0.5, 0.15, "the cat yowls"); P(s, smp("pop"), Wt(8, 7), 0.3, 0.2)
    # ---- 2 the gloating sun, the newspaper fan, OVEN ----
    P(s, smp("glimmer", 0, 1.0), Wt(11, -3), 0.35, 0.2, "HOTTEST: the sun flares"); P(s, smp("sizzle"), Wt(11), 0.3, 0.1)
    P(s, smp("paper_flap", 0, 1.6, 0.1, 0.4), F(A(9) + 40), 0.22, 0.2, "newspaper fanning")
    P(s, smp("click"), Wt(23, -3), 0.4, 0, "OVEN: the oven window snaps over him"); P(s, smp("sizzle_long", 0, 0.8), Wt(23), 0.4, 0)
    # ---- 3 YANKS (from inside the fridge), PLANTS ----
    P(s, smp("door_open", 0, 1.0), Wt(26, -3), 0.55, 0, "YANKS: the door"); P(s, smp("twinkle"), Wt(26), 0.3, 0.2, "cold light floods him")
    P(s, smp("pop2"), Wt(32), 0.45, 0, "PLANTS: he lands")
    # ---- 4 the cold over his toes, TEN, GLORIOUS, WORKS ----
    P(s, smp("ice", 0.3, 1.0, 0.1, 0.4), Wt(41, -3), 0.22, -0.2, "POURS: cold over his toes")
    P(s, smp("clock_fast", 0, 0.5), Wt(47, -6), 0.3, 0.2, "TEN: the timer to the lens")
    P(s, smp("glimmer", 0, 1.2), Wt(48, -3), 0.4, 0, "GLORIOUS: gold halo"); P(s, smp("ding"), Wt(51, -3), 0.4, 0.1, "WORKS: ding")
    # ---- 5 the clock races, UP, NOT DOWN ----
    P(s, smp("clock_fast", 0, 1.3, 0.05, 0.3), F(A(52) + 2), 0.35, 0.2, "an hour races by")
    P(s, smp("whoosh_stick", 0, 0.4), Wt(63, -6), 0.28, 0, "the mercury shoots UP"); P(s, smp("pop"), Wt(63), 0.4, 0.1); P(s, smp("sizzle"), Wt(63), 0.25, -0.2)
    P(s, smp("boing", rate=0.7), Wt(65), 0.3, 0, "DOWN: his face falls")
    # ---- 6 ONE, ENOUGH ----
    P(s, smp("pop2"), Wt(67, -2), 0.4, -0.2, "ONE"); P(s, smp("pop"), Wt(71, -2), 0.4, 0.2, "ENOUGH: a 2"); P(s, smp("twinkle"), Wt(71), 0.3, 0)
    # ---- 7 the garage drag, OLD ----
    P(s, smp("drag", 0.4, 1.7, 0.05, 0.3), F(A(72) + 2), 0.4, 0, "DRAGS: the old fridge scrapes"); P(s, smp("glimmer", 0, 0.8), Wt(77, -2), 0.25, 0.2, "OLD: a sheen")
    # ---- 8 TOO ----
    P(s, smp("fridge_rattle", 0, 0.9), Wt(85, -4), 0.45, 0.2, "TOO: the spare opens"); P(s, smp("twinkle"), Wt(85, -2), 0.3, 0.2)
    # ---- 9 both freezers, the climb, BUTTER ----
    P(s, smp("door_open", 0, 0.7), Wt(88, -3), 0.4, -0.2, "FREEZERS: one"); P(s, smp("door_open", 0, 0.7), Wt(88, 1), 0.4, 0.2, "and two")
    P(s, smp("ice", 0, 1.0, 0.02, 0.3), Wt(88, 0), 0.3, 0, "ice cubes clatter")
    P(s, smp("boing"), Wt(91, 2), 0.3, 0, "CLIMBS: the hop into the seat")
    P(s, smp("squish"), Wt(96, -2), 0.6, -0.1, "BUTTER: squelch"); P(s, smp("splat"), Wt(96), 0.45, -0.1); P(s, smp("pop"), Wt(96, 3), 0.3, 0.1)
    # ---- 10 the motors hum all night ----
    P(s, smp("hum", 1.0, 1.6, 0.3, 0.5), Wt(98, -4), 0.4, -0.1, "MOTORS: the compressor hums")
    # ---- 11 dawn, MELTED ----
    P(s, smp("glimmer", 0, 0.8), Wt(103), 0.2, 0.2, "MORNING light")
    P(s, smp("squish", rate=0.6), Wt(107, -4), 0.5, -0.1, "MELTED: the butter slumps"); P(s, smp("splat", rate=0.8), Wt(107, 6), 0.3, -0.1)
    # ---- 12 HOTTER ----
    P(s, smp("sizzle_long", 0, 1.0), Wt(116, -3), 0.5, 0, "HOTTER: the coils blaze"); P(s, smp("pop2"), Wt(116), 0.35, 0.2, "his '?'")
    # ---- 13-15 the X-ray ----
    P(s, smp("pop2"), Wt(123, -2), 0.5, 0, "COLD: NO COLD MADE HERE stamp")
    P(s, smp("sizzle"), Wt(126, -3), 0.35, 0, "HEAT: the dots light up"); P(s, smp("whoosh_stick", 0, 0.5), Wt(126), 0.2, 0.2)
    P(s, smp("whoosh_swipe", 0, 0.5), Wt(129), 0.2, -0.2, "GRABS"); P(s, smp("glimmer", 0, 1.0), Wt(135), 0.2, 0.2, "light runs round the loop")
    P(s, smp("sizzle"), Wt(142, -3), 0.35, 0.3, "BACK: the coils glow")
    P(s, smp("door_open", 0, 0.6), Wt(146, -3), 0.3, -0.2, "OPEN: the door on the blueprint")
    P(s, smp("whoosh_air", 0, 1.0), Wt(152), 0.2, 0, "the room outline"); P(s, smp("ding"), Wt(158, -3), 0.4, 0, "IN: the loop closes")
    # ---- 16 the broom ----
    P(s, smp("broom", 0, 2.0, 0.1, 0.4), F(A(159) + 8), 0.4, 0, "sweeping crumbs"); P(s, smp("pop2"), Wt(171, -2), 0.35, 0.2, "OTHER: the pile")
    # ---- 17 the compressor, ELECTRICITY, EXTRA HEAT ----
    P(s, smp("hum", 3.0, 2.0, 0.2, 0.4), F(A(172)), 0.45, -0.1, "the compressor runs"); P(s, smp("fridge_rattle", 1.0, 0.6), Wt(176), 0.35, 0, "NONSTOP: it shudders")
    P(s, smp("zap"), Wt(180, -4), 0.45, 0, "ELECTRICITY: the pulse"); P(s, smp("electric", 0, 0.8), Wt(180, -2), 0.3, 0.1)
    P(s, smp("sizzle_long", 0, 1.0), Wt(184, -3), 0.5, 0, "EXTRA HEAT: the coils flare")
    # ---- 18 TWO FRIDGES, EXPENSIVE, HEATERS ----
    P(s, smp("pop2"), Wt(187, -2), 0.35, -0.2, "TWO: cream"); P(s, smp("pop2"), Wt(188, -2), 0.35, 0.2, "FRIDGES: mint")
    P(s, smp("money", 0, 1.0), Wt(191, -6), 0.4, 0, "EXPENSIVE: bills fly"); P(s, smp("register", 0.6, 1.2), Wt(191), 0.3, 0.2)
    P(s, smp("sizzle_long", 0, 1.0), Wt(192, -2), 0.45, 0, "HEATERS: both glow red"); P(s, smp("coinbag"), Wt(192, 14), 0.35, -0.1, "the empty wallet lands")
    # ---- 19 the plug, the slam, the shove, WINDOW ----
    P(s, smp("click"), Wt(195), 0.45, 0.2, "UNPLUGS"); P(s, smp("hum", 5.0, 0.6, 0.02, 0.5, rate=0.6), Wt(195, 1), 0.3, 0.2, "the spare winds down")
    P(s, smp("whoosh_swipe", 0, 0.5), Wt(199, -18), 0.3, 0, "his run"); P(s, smp("door_slam"), Wt(199, -10), 0.4, -0.1, "the door slams shut")
    P(s, smp("drag", 0.5, 1.4, 0.05, 0.3), Wt(199, -2), 0.45, 0, "SHOVES: the fridge scrapes across")
    P(s, smp("door_slam"), Wt(205, -2), 0.55, 0.1, "WINDOW: it lands in the frame"); P(s, smp("pop"), Wt(205), 0.35, -0.2)
    # ---- 20 SEALS, GAP ----
    P(s, smp("tape1"), Wt(208), 0.45, 0, "SEALS: tape"); P(s, smp("tape2"), Wt(210, -2), 0.45, 0.1, "GAP: the last strip"); P(s, smp("glimmer", 0, 0.6), Wt(210), 0.2)
    # ---- 21 OUTSIDE ----
    P(s, smp("whoosh_deep", 0, 1.0), Wt(215, -10), 0.35, 0, "OUTSIDE: the hot arrow"); P(s, smp("sizzle"), Wt(215, -2), 0.3, 0.2); P(s, smp("twinkle"), Wt(215), 0.3, 0)
    # ---- 22 congratulations, the bulb, the ugliest ----
    P(s, smp("popper"), Wt(216), 0.5, 0, "CONGRATULATIONS: confetti"); P(s, smp("twinkle"), Wt(216, 3), 0.35, 0.2)
    P(s, smp("ding"), Wt(219, -3), 0.45, -0.1, "REINVENTED: the bulb lights")
    P(s, smp("tape2"), Wt(224, -3), 0.4, 0.2, "UGLIEST: a tape corner peels"); P(s, smp("boing", rate=0.85), Wt(224), 0.3, 0.2)
    P(s, smp("pop2"), Wt(226), 0.35, 0, "EVER: arms up")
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
    run(0.05, Wt(52, -6), ["G", "Em", "C", "D"], 0.9)        # the heat, the false win; out on "But an hour later"
    run(Wt(66), Wt(108, -4), ["C", "G", "Am", "D"], 0.85)    # the escalation, the night, the butter; out for the question
    run(Wt(117), Wt(186, -4), ["G", "Em", "C", "D"], 1.0)    # the explanation; out for "His two fridges?"
    run(Wt(193), Wt(216, -4), ["C", "G", "Am", "D"], 1.0)    # the fix
    place(m, I.pad([I.m2f(n) for n in (55, 62, 67, 71)], DUR - Wt(216, -4), 0.35, r, att=0.15, rel=0.6), Wt(216, -4), 0.5)  # congratulations: a soft chord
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
        fo.write("# Fridge short sound cues\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep, "|", len(cues), "cues")
