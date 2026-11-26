# Sound for the 1904 marathon: real CC0 recordings (CREDITS.md, fetch_sounds.py) + the voice. Every cue is written from word

import os, json, sys
import numpy as np
from dsp import SR, ns, dbg, rng, fades, place, st, integrated, true_peak, read_wav, write_wav
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT); import shots as SH
MUSIC_LU = -24.0
FPS = 30; TOTAL = SH.tot; DUR = TOTAL / FPS; N = ns(DUR)
from wordmap import m as WM
_w = json.load(open(os.path.join(ROOT, "voice", "words.json")))
W = [round(_w[WM(i)]["s"] * FPS) for i in range(159)]  # V6 word numbering; xw(k): the new explanation, words 50+k of the voice
xw = lambda k: _w[50 + k]["s"]
A = dict(enumerate(SH.A, 1)); B = {i: (SH.A[i] if i < len(SH.A) else TOTAL) for i in A}
fr = lambda f: f / FPS
wt = lambda i: W[i] / FPS
ENDS = [_w[WM(i)]["e"] for i in range(159)]
cues = []
def cue(t, what): cues.append((t, what))
_cache = {}
def raw(n):
    if n not in _cache:
        x, sr = read_wav(os.path.join(HERE, "src", n + ".wav")); assert sr == SR, (n, sr); _cache[n] = x if x.ndim > 1 else st(x)
    return _cache[n]
def clip(n, start=None, dur=None, level=-20.0, fin=0.004, fout=0.03):
    """a piece of sound n, from its first onset (start None) or from start seconds, RMS of its active part set to level dBFS"""
    x = raw(n)
    if start is None:
        m = np.abs(x).max(0); i = int(np.argmax(m > 0.1 * m.max())); i0 = max(0, i - ns(0.004))
    else: i0 = ns(start)
    y = x[:, i0: i0 + ns(dur)] if dur else x[:, i0:]
    e = (y ** 2).mean(0); act = e[e > 0.02 * e.max()]; r = np.sqrt(act.mean() + 1e-12)
    y = y * (10 ** (level / 20) / r)
    n_ = y.shape[1]; a, b = min(ns(fin), n_ // 2), min(ns(fout), n_ // 2)
    y = y.copy(); y[:, :a] *= np.linspace(0, 1, a); y[:, n_ - b:] *= np.linspace(1, 0, b)
    return y
def bed(n, t0, t1, level, start=0.0, fade=0.25):
    """a bed from t0 to t1, looped when the source is shorter"""
    L = raw(n).shape[1] / SR - start; d = t1 - t0; out = np.zeros((2, ns(d))); k = 0
    while k < ns(d):
        y = clip(n, start, min(L, (ns(d) - k) / SR), level, 0.05, 0.05); place(out, y, k / SR, 1.0); k += y.shape[1]
    f = min(ns(fade), out.shape[1] // 2); out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out
def music():
    m = np.zeros((2, N))
    # the saloon piano for the race, the sinister old record for Hicks, the piano again when he reaches the stadium, nothing under the book and the quotation
    place(m, bed("saloon", 0.0, wt(27) - 0.1, -20, 0.0, 0.2), 0.0)
    place(m, bed("ghosts", wt(27) - 0.1, wt(114), -20, 8.0, 0.5), wt(27) - 0.1); cue(wt(27), "music: Ghosts On Record")
    place(m, bed("saloon", wt(114), wt(131), -20, 40.0, 0.3), wt(114)); cue(wt(114), "music: saloon piano, the stadium")
    place(m, bed("saloon", fr(A[37]) - 0.1, DUR, -20, 70.0, 0.25), fr(A[37]) - 0.1)
    return m
def sfx():
    r = rng(23); s = np.zeros((2, N))
    def P(x, t, g=1.0, what=None):
        if t < DUR: place(s, x, t, g)
        if what: cue(t, what)
    def B_(n, a, b, level, start=0.0): P(bed(n, a, b, level, start), a)
    def steps(a, b, level=-30, grp=False):
        if b > a + 0.1: P(bed("rungroup" if grp else "run1", a, b, level, 1.0 if grp else float(r.uniform(0, 8)), 0.08), a)
    # country air on every road shot
    for i, j in [(1, 1), (3, 5), (7, 28)]: B_("wind", fr(A[i]), fr(B[j]), -38, float(r.uniform(0, 60)))
    B_("birds", fr(A[10]), fr(B[11]), -38, 20.0)
    # hook: the vial, the gold, the poison, the jolt
    P(clip("arena", 12.0, fr(B[2]) - fr(A[2]) + 0.05, -30, 0.03, 0.06), fr(A[2]), what="the gold")
    P(clip("clink", level=-26, dur=0.9), wt(7), what="vial on poison"); P(clip("whoosh", level=-30, dur=0.7), fr(A[4]) + 0.15, what="jolt")
    steps(fr(A[5]), fr(B[5]), -36)
    # the start
    B_("murmur", fr(A[6]), fr(B[6]), -31, 2.0); P(clip("pistol", level=-24, dur=1.0), fr(A[6]) + 28 / FPS, what="pistol"); steps(fr(A[6]) + 1.0, fr(B[6]), -32, True)
    P(clip("knock", level=-30, dur=0.5), fr(A[7]) + 0.75, what="ninety")
    # dust, then the one well
    P(clip("whoosh", level=-30), fr(A[8]) - 0.1, what="dust"); P(bed("idle", fr(A[8]), fr(B[8]), -34, 10.0), fr(A[8])); steps(fr(A[8]), fr(B[8]), -34, True)
    for k, n in enumerate(("cough1", "cough3")): P(clip(n, 0.1 + k * 0.4, 0.5, -32), fr(A[8]) + 0.25 + k * 0.4)
    P(clip("drop", level=-24), fr(A[9]) + 23 / FPS, what="last drop"); P(clip("cough3", 0.15, 0.6, -34), fr(A[9]) + 1.2)
    # Hicks staggers, asks, is refused, is dosed
    steps(fr(A[10]), fr(B[11]), -34)
    P(clip("sponge", level=-26), wt(44) + 0.35, what="sponge")
    P(clip("cork", level=-28), wt(46) + 0.1, what="vial"); P(clip("whoosh", level=-38, dur=0.5), wt(46) + 0.4, what="jolt")
    # the X-ray: in, the brakes give way, every muscle locks, a dry cough; back on the vial
    P(clip("whoosh", level=-30, dur=0.7), xw(0) - 0.2, what="x-ray"); P(clip("knock", level=-26, dur=0.5), xw(4) + 0.05, what="brakes gone"); P(clip("kick", level=-27), xw(14) + 0.05, what="muscles lock"); P(clip("cough3", 0.15, 0.6, -34), xw(17))
    P(clip("drop", level=-24), wt(51) + 0.3, what="tiny dose"); steps(fr(A[15]), fr(B[15]), -30)
    P(clip("knock", level=-30, dur=0.5), fr(A[17]) + 0.1, what="they lift him"); 
    # the other runner goes by; the car
    steps(fr(A[18]), fr(B[18]), -28); steps(fr(A[19]), fr(B[19]), -30)
    P(clip("kick", level=-28), wt(76) + 0.1, what="collapses")
    P(bed("idle", fr(A[21]), fr(B[22]), -30, 15.0), fr(A[21])); P(clip("horn", level=-22), ENDS[86] + 0.03, what="the car horn"); steps(fr(A[21]), fr(B[21]), -36)
    steps(fr(A[24]), fr(B[24]), -30)
    P(clip("cork", level=-28), wt(101), what="vial 2"); P(clip("uncork", level=-24), wt(104) - 0.05, what="brandy"); P(clip("steam", level=-32), wt(104) + 0.1)
    P(clip("dizzy", 0.0, 1.3, -32, 0.05, 0.4), fr(A[27]) + 0.05, what="hallucination")
    # the stadium
    P(clip("cheer", 2.0, fr(B[29]) - fr(A[29]) + 0.1, -33, 0.3, 0.1), fr(A[29]), what="crowd"); steps(fr(A[29]), fr(B[29]), -36)
    P(clip("knock", level=-28, dur=0.5), wt(123) + 0.1, what="tape"); P(clip("arena", 12.0, 3.0, -30, 0.06, 0.6), ENDS[123] + 0.02, what="ovation"); P(clip("flash", level=-26), wt(125) + 0.1, what="flash powder")
    P(clip("clink", level=-24, dur=1.2), wt(130), what="trophy"); P(clip("kick", level=-30), ENDS[136] + 0.05, what="he slumps")
    # the man, the book, the quill: no music, one blow, then only the quill under the quotation
    P(clip("timp", 0.0, 0.62, -26, 0.002, 0.25), ENDS[143] + 0.01, what="the poison"); P(clip("book", level=-26), wt(146) - 0.02, what="book")
    P(clip("clink", level=-32, dur=0.7), wt(151) + 0.45, what="inkwell")
    for k, i in enumerate(range(152, 159)):
        d = max(0.2, (W[i + 1] - W[i]) / FPS * 0.85 if i < 158 else 0.8)
        P(clip("quill", 60.0 + k * 1.7, d, -28, 0.01, 0.04), wt(i), what="quill" if k == 0 else None)
    P(clip("applause", 0.0, 1.6, -34, 0.3, 0.6), fr(A[37]) + 0.1, what="last image, thin applause")
    return s
def duck(words, depth=-3.0):
    from dsp import dbg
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
    words = json.load(open(os.path.join(ROOT, "voice", "words.json")))
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice_48k.wav")); assert sr == SR, sr
    vm = np.zeros(N); vv = v.mean(0) if v.ndim > 1 else v; vm[: min(N, len(vv))] = vv[:N]; V = st(vm); Lv = integrated(V)
    M = music() * duck(words)[None, :]; M *= dbg(Lv + MUSIC_LU - integrated(M))
    S = sfx() * duck(words, -9.0)[None, :]; S *= dbg(Lv - 8.0 - integrated(S))  # the voice always wins; -8 LU measured on the ducked stem
    mix = V + M + S; mix *= dbg(-13.8 - integrated(mix)); mix = limit(mix)
    fi = ns(0.02); mix[:, :fi] *= np.linspace(0, 1, fi)
    for name, x in (("mix", mix), ("stem_voice", V), ("stem_music", M), ("stem_sfx", S)): write_wav(os.path.join(HERE, name + ".wav"), x)
    rep = f"integrated {integrated(mix):.2f} LUFS, true peak {true_peak(mix):.2f} dBTP, length {mix.shape[1] / SR:.3f} s | voice {Lv:.1f}, music {integrated(M):.1f}, sfx {integrated(S):.1f}"
    with open(os.path.join(HERE, "cues.md"), "w") as fo:
        fo.write("# Marathon sound cues (real CC0 sounds, CREDITS.md)\n\n" + rep + "\n\n| t (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(cues): fo.write(f"| {t:.2f} | {round(t * FPS)} | {w} |\n")
    print(rep)
