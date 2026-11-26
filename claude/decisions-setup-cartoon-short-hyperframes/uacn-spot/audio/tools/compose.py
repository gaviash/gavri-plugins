#!/usr/bin/env python3
"""UACN « Signal » — partition originale, fa mineur, 128 BPM, jouée avec de vrais échantillons CC0
(audio/score/samples). La grille est calée sur le montage : la montée finit sur les récompenses (34,62 s),
l'impact final tombe sur le logo (49,62 s), la musique s'arrête comme une bande au « retour arrière » (5,6 s).
Usage : python compose.py  →  audio/score/score.wav"""
import os
import numpy as np
import soundfile as sf
from fractions import Fraction
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.ndimage import maximum_filter1d

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SMP = os.path.join(A, "score", "samples")
SR = 48000
DUR = 56.25
BEAT = 60 / 128
BAR = 4 * BEAT
O = 34.62 - 18 * BAR          # origine de la grille : la mesure 18 commence sur les récompenses
bar = lambda b, beat=0.0: O + b * BAR + beat * BEAT
N = int(SR * (DUR + 4))
rng = np.random.default_rng(1904)

# ---------- échantillons ----------
_cache = {}
def load(name):
    if name not in _cache:
        x, sr = sf.read(os.path.join(SMP, name + ".wav"), always_2d=True, dtype="float32")
        assert sr == SR
        x = x / (np.abs(x).max() + 1e-9)
        if name not in ("ir", "revcrash"):   # retire le silence avant l'attaque (garde 1 ms)
            on = int(np.argmax(np.abs(x).max(1) > 0.02)); x = x[max(0, on - SR // 1000):]
        _cache[name] = x
    return _cache[name]

ROOT = {"moog": 36, "piano": 72, "pad": 53, "pluck": 48, "bell": 48, "sub": 26}  # notes mesurées
def tone(name, midi):
    x = load(name)
    key = (name, round(midi, 3))
    if key not in _cache:
        r = Fraction(2 ** ((midi - ROOT[name]) / 12)).limit_denominator(96)
        _cache[key] = resample_poly(x, r.denominator, r.numerator, axis=0).astype(np.float32) if r != 1 else x
    return _cache[key]

def bus():
    return np.zeros((N, 2), np.float32)

def place(b, x, t, g=1.0, pan=0.0, length=None, rel=0.08, atk=0.002):
    if length is not None:
        n = min(len(x), int((length + rel) * SR))
        x = x[:n].copy()
        r = min(n, int(rel * SR))
        x[n - r:] *= np.linspace(1, 0, r, dtype=np.float32)[:, None]
    else:
        x = x.copy()
    a = int(atk * SR)
    if a: x[:a] *= np.linspace(0, 1, a, dtype=np.float32)[:, None]
    th = (pan + 1) * np.pi / 4
    x = x * np.array([np.cos(th), np.sin(th)], np.float32) * (g * np.sqrt(2))
    s = int(round(t * SR))
    if s < 0: x, s = x[-s:], 0
    e = min(N, s + len(x))
    if e > s: b[s:e] += x[: e - s]

# ---------- effets ----------
def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0).astype(np.float32)

def sweep(x, f0, f1, t0, t1, kind="lowpass", block=1024):
    """Filtre dont la coupure glisse de f0 à f1 entre t0 et t1 (log), constant ailleurs."""
    y = np.empty_like(x); zi = None
    for s in range(0, len(x), block):
        t = s / SR
        u = min(1, max(0, (t - t0) / max(1e-6, t1 - t0)))
        f = f0 * (f1 / f0) ** u
        sos = butter(2, min(f, SR * 0.45), kind, fs=SR, output="sos")
        if zi is None: zi = np.zeros((sos.shape[0], 2, 2), np.float32)
        y[s:s + block], zi = sosfilt(sos, x[s:s + block], axis=0, zi=zi)
    return y

def reverb(x, wet=0.25, pre=0.02, hp=250):
    ir = load("ir")
    ir = ir / np.sqrt((ir ** 2).sum(0, keepdims=True))
    src = filt(x, "highpass", hp)
    w = np.stack([fftconvolve(src[:, c], ir[:, c])[: len(x)] for c in range(2)], 1).astype(np.float32)
    d = int(pre * SR)
    w = np.roll(w, d, 0); w[:d] = 0
    return x + wet * w

def pingpong(x, d=3 * BEAT / 4, fb=0.38, wet=0.32, taps=5):
    y = x.copy(); n = int(d * SR); src = filt(x, "highpass", 600)
    for k in range(1, taps + 1):
        g = wet * fb ** (k - 1); c = (k + 1) % 2
        y[k * n:, c] += g * src[: len(x) - k * n, c]
    return y

def sidechain(x, kicks, depth=0.6, rel=0.16):
    t = np.arange(len(x)) / SR; env = np.ones(len(x), np.float32)
    for k in kicks:
        s = int(k * SR); e = min(len(x), s + int(rel * 4 * SR))
        tt = t[s:e] - k
        env[s:e] = np.minimum(env[s:e], 1 - depth * (1 - np.exp(-tt / 0.003)) * np.exp(-tt / rel))
    return x * env[:, None]

def saturate(x, drive=1.8):
    return np.tanh(drive * x) / np.tanh(drive)

def compress(x, thr_db=-18, ratio=3, atk=0.01, rel=0.15, makeup_db=3):
    lvl = np.abs(x).max(1)
    B = 64; a, r = np.exp(-B / (atk * SR)), np.exp(-B / (rel * SR))
    pts = []; e = 0.0
    for i in range(0, len(lvl), B):            # enveloppe par blocs de 64 échantillons, interpolée
        v = lvl[i:i + B].max()
        e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v
        pts.append(e)
    env = np.interp(np.arange(len(lvl)), np.arange(len(pts)) * B + B / 2, pts).astype(np.float32)
    db = 20 * np.log10(env + 1e-9)
    gain = np.where(db > thr_db, (thr_db - db) * (1 - 1 / ratio), 0) + makeup_db
    return x * (10 ** (gain / 20))[:, None].astype(np.float32)

def limiter(x, ceil_db=-1.0, look=0.005):
    c = 10 ** (ceil_db / 20)
    pk = maximum_filter1d(np.abs(x).max(1), int(look * SR) * 2 + 1)
    g = np.minimum(1, c / (pk + 1e-9))
    k = int(0.01 * SR); g = np.convolve(g, np.ones(k) / k, "same")
    return x * np.minimum(g, 1)[:, None]

def noise_riser(t0, t1, g=0.25):
    n = int((t1 - t0) * SR); w = rng.standard_normal((n, 2)).astype(np.float32)
    y = np.zeros((n, 2), np.float32); zi = None; blk = 512
    for s in range(0, n, blk):
        u = s / n; f = 300 * (9000 / 300) ** u
        sos = butter(2, [f * 0.7, min(f * 1.4, 20000)], "bandpass", fs=SR, output="sos")
        if zi is None: zi = np.zeros((sos.shape[0], 2, 2), np.float32)
        y[s:s + blk], zi = sosfilt(sos, w[s:s + blk], axis=0, zi=zi)
    y *= (np.linspace(0, 1, n) ** 2)[:, None] * g * 4
    b = bus(); place(b, y, t0, atk=0); return b

# ---------- harmonie : Fm – Db – Ab – Eb ----------
CH = [dict(bass=41, pad=53, triad=[60, 65, 68], arp=[65, 68, 72, 77]),   # Fm
      dict(bass=37, pad=49, triad=[61, 65, 68], arp=[61, 65, 68, 73]),   # Db
      dict(bass=44, pad=56, triad=[60, 63, 68], arp=[63, 68, 72, 75]),   # Ab
      dict(bass=39, pad=51, triad=[58, 63, 67], arp=[63, 67, 70, 75])]   # Eb
ch = lambda b: CH[(b - 18) % 4]   # le drop (mesure 18) et le logo (mesure 26) tombent sur la tonique
MOTIF = [(0.0, 65, 0.7), (0.75, 72, 0.7), (1.5, 67, 0.45), (2.0, 65, 1.8)]       # signature « Signal » : Fa–Do–Sol–Fa
MOTIF_END = [(0.0, 65, 0.7), (0.75, 72, 0.7), (1.5, 67, 0.45), (2.0, 77, 3.5)]

drums, bass, pad, keys, bells, fx = bus(), bus(), bus(), bus(), bus(), bus()
kicks = []
hv = lambda: float(rng.uniform(0.85, 1.0))       # vélocité humaine
ht = lambda: float(rng.normal(0, 0.004))         # micro-décalage humain

def kick(t, g=1.0):
    place(drums, load("kick"), t, 0.9 * g, length=0.28, rel=0.05); kicks.append(t)

def hats(b, density=16, g=0.25, open_off=False):
    acc = [0.9, 0.35, 0.65, 0.42]
    for i in range(density):
        pos = i * 4 / density
        if open_off and abs(pos % 1 - 0.5) < 1e-6: continue
        late = 0.006 if i % 2 else 0.0                       # contretemps légèrement derrière
        place(drums, load("hat"), bar(b, pos) + late, g * acc[i % 4] * (0.95 if i % 8 < 4 else 1.0), pan=0.25)
    if open_off:
        for q in range(4): place(drums, load("ohat"), bar(b, q + 0.5), 0.2, pan=-0.2, length=BEAT / 4 - 0.008, rel=0.008)

def backbeat(b, g=0.75):
    for q in (1, 3):
        place(drums, load("clap"), bar(b, q) + 0.007, 0.55 * g * (1.0 if q == 3 else 0.92), pan=0.05)
        place(drums, tone_snare(), bar(b, q), 0.45 * g)

def tone_snare():
    return load("snare")

def bassline(b, pattern="pulse", g=0.5, gate=0.85):
    n = ch(b)["bass"]
    if pattern == "long":
        place(bass, tone("moog", n), bar(b), g, length=BAR * 0.98, rel=0.2, atk=0.02)
    elif pattern == "pulse":
        for i in range(8):
            if i in (3, 6): continue
            vel = 1.0 if i % 2 == 0 else 0.7
            nn = n + (12 if i == 7 else 0)
            place(bass, tone("moog", nn), bar(b, i / 2), g * vel, length=BEAT / 2 * gate, rel=0.03)
    elif pattern == "drive":
        for i in range(16):
            vel = 1.0 if i % 4 == 0 else 0.62
            place(bass, tone("moog", n + (12 if i % 8 == 6 else 0)), bar(b, i / 4), g * vel, length=BEAT / 4 * 0.8, rel=0.02)

def pads(b, g=0.4, octave=False, length=BAR):
    n = ch(b)["pad"]
    place(pad, tone("pad", n), bar(b), g, length=length, rel=0.6, atk=0.25, pan=-0.1)
    place(pad, tone("pad", n + 0.08), bar(b), g * 0.7, length=length, rel=0.6, atk=0.3, pan=0.35)   # léger désaccord : largeur
    if octave: place(pad, tone("pad", n + 12), bar(b), g * 0.45, length=length, rel=0.6, atk=0.3, pan=-0.35)

ARP_A = [0, 1, 2, None, 2, 1, 3, None, 0, 1, 2, 3, None, 2, 1, None]
ARP_B = [3, None, 2, 1, None, 2, 0, None, 1, 2, 3, None, 2, None, 1, 0]
def arp(b, g=0.22, steps=16):
    if b in MOTIF_B: return
    a = ch(b)["arp"]; seq = ARP_A if b % 2 == 0 else ARP_B
    for i in range(steps):
        if seq[i] is None: continue
        acc = 1.0 if i % 4 == 0 else (0.8 if i % 2 == 0 else 0.62)
        place(keys, tone("pluck", a[seq[i]]), bar(b, i / 4), g * acc, pan=0.35, length=0.2, rel=0.1)

def stabs(b, g=0.3, beats=(0, 1.5, 3)):
    for q in beats:
        for k, n in enumerate(ch(b)["triad"]):
            place(keys, tone("piano", n), bar(b, q), g * hv(), pan=(k - 1) * 0.3, length=0.9, rel=0.4)

MOTIF_B = set()
def motif(b, notes=MOTIF, g=0.42, pans=None):
    MOTIF_B.add(b)
    for k, (q, n, l) in enumerate(notes):
        p = pans[k] if pans else 0.0
        place(bells, tone("piano", n), bar(b, q), g, pan=p, length=l * BEAT + 0.5, rel=0.7)
        place(bells, tone("bell", n - 12), bar(b, q), g * 0.6, pan=-p, length=l * BEAT + 0.4, rel=0.6)

# ---------- arrangement ----------
# les motifs sont posés d'abord (les arpèges leur laissent la place)
motif(0, notes=MOTIF[:2], g=0.32)                      # fragment : Fa–Do
motif(3, notes=MOTIF[:3], g=0.34)                      # fragment : Fa–Do–Sol (après la question)
motif(11, g=0.46); motif(13, g=0.4)                    # énoncé complet dans la respiration
motif(18, g=0.48); motif(22, g=0.46)
motif(26, notes=MOTIF_END, g=0.52, pans=[-0.7, 0.7, -0.3, 0.0])   # résolution sur le logo, converge au centre

place(pad, tone("pad", 56), 0.0, 0.3, length=bar(0) + 0.2, rel=0.5, atk=0.8)
for b in range(0, 3):          # intro jusqu'au « retour arrière »
    pads(b, 0.34); bassline(b, "long", 0.24)
    hats(b, 8, 0.07 + 0.03 * b)
    if b >= 1: arp(b, 0.11)
for b in range(3, 5):          # après « Et si… » : la pulsation reprend
    pads(b, 0.36); bassline(b, "pulse", 0.32); hats(b, 16, 0.18); arp(b, 0.15)
    kick(bar(b), 0.6); kick(bar(b, 2), 0.5)
fx += noise_riser(bar(4, 2), bar(5) - 0.05, 0.1)
for b in range(5, 11):         # groove : scan, alerte, envoi
    for q in range(4): kick(bar(b, q))
    backbeat(b, 0.8); hats(b, 16, 0.24, open_off=b >= 7); bassline(b, "pulse", 0.46); pads(b, 0.28); arp(b, 0.19)
    if b in (7, 9): stabs(b, 0.18, (0, 2.5))
for i, q in enumerate([2, 2.5, 3, 3.25, 3.5, 3.75]):
    place(drums, tone_snare(), bar(10, q), 0.22 + 0.05 * i)
place(drums, load("revcrash"), bar(11) - 2.9, 0.3)
for b in range(11, 14):        # respiration : pédale de fa, nappe et motif seuls
    place(pad, tone("pad", 53), bar(b), 0.46, length=BAR, rel=0.6, atk=0.3, pan=-0.1)
    place(pad, tone("pad", 65.08), bar(b), 0.26, length=BAR, rel=0.6, atk=0.4, pan=0.35)
    place(bass, tone("moog", 41), bar(b), 0.22, length=BAR * 0.98, rel=0.3, atk=0.05)
for b in range(14, 18):        # montée : la carte, le quartier
    for q in range(4): kick(bar(b, q), 0.8 + 0.05 * (b - 14))
    if b >= 15: backbeat(b, 0.6 + 0.1 * (b - 15))
    hats(b, 16, 0.2 + 0.02 * (b - 14)); bassline(b, "drive", 0.4); pads(b, 0.3 + 0.03 * (b - 14)); arp(b, 0.18 + 0.02 * (b - 14))
roll = [bar(16, q / 2) for q in range(8)] + [bar(17, q / 4) for q in range(12)] + [bar(17, 3 + q / 8) for q in range(6)]
for i, t in enumerate(roll):
    place(drums, tone_snare(), t, 0.15 + 0.4 * i / len(roll))
fx += noise_riser(bar(16), bar(18) - 0.2, 0.1)          # retrait bref avant le drop
place(drums, load("revcrash"), bar(18) - 3.05, 0.4)
for b in range(18, 26):        # le drop : deux phrases de 4 mesures
    full = b < 22
    for q in range(4): kick(bar(b, q), 1.0 if full else 0.92)
    if b == 18: place(drums, tone("sub", 29), bar(b), 0.45, length=0.6, rel=0.2)
    backbeat(b, 1.0 if full else 0.85); hats(b, 16, 0.28 if full else 0.22, open_off=full)
    bassline(b, "drive" if full and b % 2 else "pulse", 0.5); pads(b, 0.34, octave=full); arp(b, 0.2 if full else 0.24)
    if full: stabs(b, 0.22)
    elif b in (23, 25): stabs(b, 0.18, (0, 2.5))
    if b in (18, 22): place(drums, load("crash"), bar(b), 0.38, pan=0.2)
fx += noise_riser(bar(25, 2), bar(26) - 0.15, 0.08)
# signature : crash, accord final tenu, motif résolu ; le grave vient du bruitage « subdrop »
place(drums, load("crash"), bar(26), 0.45)
place(pad, tone("pad", 53), bar(26), 0.46, length=6.2, rel=1.2, atk=0.02)
place(pad, tone("pad", 65), bar(26), 0.28, length=6.2, rel=1.2, atk=0.05, pan=0.3)
for k, n in enumerate([53, 60, 65, 68, 72]):
    place(keys, tone("piano", n), bar(26) + 0.015 * k, 0.26, pan=(k - 2) * 0.2, length=3.0, rel=1.5)

# ---------- tape stop au retour arrière (5,55 → 5,95 s), reprise douce sur la mesure 3 ----------
def tape_stop(x, t0, t1, t_back):
    s0, s1 = int(t0 * SR), int(t1 * SR); n = s1 - s0
    u = np.linspace(0, 1, n); speed = (1 - u) ** 1.6
    pos = np.r_[0, np.cumsum(speed[:-1])]                 # vitesse 1 au départ, sans renormaliser
    seg = x[s0:s0 + int(pos[-1]) + 2].copy()
    i = pos.astype(int); fr = (pos - i)[:, None]
    y = seg[i] * (1 - fr) + seg[i + 1] * fr
    y *= np.linspace(1, 0, n)[:, None] ** 0.7
    x[s0:s1] = y
    x[s1:int(t_back * SR)] = 0
    f = int(0.06 * SR); sb = int(t_back * SR); x[sb:sb + f] *= np.linspace(0, 1, f)[:, None]
    return x

# ---------- mixage ----------
kicks = sorted(kicks)
drums_m = compress(saturate(filt(drums, "highpass", 30), 1.3), -16, 3, 0.005, 0.12, 2)
bass_m = sidechain(saturate(filt(sweep(bass, 300, 4000, bar(14), bar(18), "lowpass"), "highpass", 48), 2.2), kicks, 0.65, 0.12)
pad_m = sidechain(sweep(pad, 500, 9000, 0.0, bar(5), "lowpass"), kicks, 0.45, 0.2)
keys_m = pingpong(sweep(keys, 900, 12000, bar(1), bar(5), "lowpass"))
bells_m = pingpong(bells, d=3 * BEAT / 4, fb=0.3, wet=0.22)
mix = 0.95 * drums_m + 0.8 * bass_m + 0.55 * pad_m + 0.6 * keys_m + 0.7 * bells_m + 0.6 * fx
mix = reverb(mix, wet=0.06, hp=400)                               # salle commune, discrète
mix += 0.32 * (reverb(0.55 * pad_m + 0.7 * bells_m + 0.4 * keys_m, wet=1.0, hp=300) - (0.55 * pad_m + 0.7 * bells_m + 0.4 * keys_m))  # réverb longue sur les timbres
# courbe de dynamique du film (gain par section, en dB), lissée
CURVE = [(0, -9), (bar(2), -7), (5.5, -7), (bar(3), -6), (bar(5) - 0.05, -5), (bar(5), -2.5), (bar(11) - 0.3, -2.5), (bar(11), -6),
         (bar(14), -5), (bar(18) - 0.5, -2.5), (bar(18) - 0.06, -4), (bar(18), 0), (bar(26), 0), (DUR, -3)]
tt = np.arange(len(mix)) / SR
gdb = np.interp(tt, [c[0] for c in CURVE], [c[1] for c in CURVE])
mix = mix * (10 ** (gdb / 20))[:, None].astype(np.float32)
mix = tape_stop(mix, 5.55, 5.95, bar(3))
mix = filt(mix, "highpass", 25)
mix = compress(mix, -12, 1.6, 0.03, 0.3, 1)                      # « glue » légère, garde la dynamique
mix = limiter(mix / (np.abs(mix).max() + 1e-9) * 1.1, -1.0)
mix = mix[: int(DUR * SR)]
f = int(1.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
out = os.path.join(A, "score", "score.wav")
sf.write(out, mix, SR, subtype="PCM_24")
print("ok", out, f"grille : origine {O:.3f} s, mesure 18 à {bar(18):.3f} s, mesure 26 à {bar(26):.3f} s")
