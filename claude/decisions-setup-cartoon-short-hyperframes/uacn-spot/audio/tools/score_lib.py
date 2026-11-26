#!/usr/bin/env python3
"""Bibliothèque des partitions UACN (moteur commun aux compositions)
UACN « Signal » — partition originale, fa mineur, 128 BPM, jouée avec de vrais échantillons CC0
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

ROOT = {"moog": 36, "piano": 72, "pad": 53, "pluck": 48, "bell": 48, "sub": 26, "marimba": 79, "pizz": 66, "kalimba": 60}  # notes mesurées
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


def sine_bass(midi, length, g=1.0, atk=0.01, rel=0.25):
    """Basse sinus douce (avec un peu d'harmonique 2) — pour les versions légères."""
    f = 440 * 2 ** ((midi - 69) / 12); n = int((length + rel) * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / atk) * np.where(t > length, np.exp(-(t - length) / (rel / 4)), 1)
    y = (y * env * g).astype(np.float32)
    return np.stack([y, y], 1)

def dyn_curve(mix, curve):
    tt = np.arange(len(mix)) / SR
    gdb = np.interp(tt, [c[0] for c in curve], [c[1] for c in curve])
    return mix * (10 ** (gdb / 20))[:, None].astype(np.float32)

def master(mix, out, glue=(-12, 1.6, 0.03, 0.3, 1)):
    mix = filt(mix, "highpass", 25)
    mix = compress(mix, *glue)
    mix = limiter(mix / (np.abs(mix).max() + 1e-9) * 1.1, -1.0)
    mix = mix[: int(DUR * SR)]
    f = int(1.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    sf.write(out, mix, SR, subtype="PCM_24")
