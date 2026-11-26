#!/usr/bin/env python3
"""Shorten every silent run (RMS < peak -38 dB, 10 ms frames) longer than T to T + (len - T) * K, cut from its middle; word times shifted.
Usage: cap_silence.py in_dir out_dir T K [keep_t ...]   keep_t = times (s) of silences to leave whole"""
import json, sys, wave, os, numpy as np
src, dst, T, K = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); keep = [float(x) for x in sys.argv[5:]]
w = wave.open(os.path.join(src, "voice.wav")); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); w.close()
hop = sr // 100; nf = len(x) // hop
rms = np.sqrt(np.mean(x[:nf * hop].reshape(nf, hop) ** 2, 1) + 1e-9); db = 20 * np.log10(rms / rms.max())
quiet = db < -38
runs, i = [], 0
while i < nf:
    if quiet[i]:
        j = i
        while j < nf and quiet[j]: j += 1
        runs.append((i, j)); i = j
    else: i += 1
W = json.load(open(os.path.join(src, "words.json")))
cuts = []
for a, b in runs:
    L = (b - a) / 100
    if L <= T or a == 0 or b >= nf: continue
    if any(a / 100 - 0.05 <= k <= b / 100 + 0.05 for k in keep): continue
    cut = (L - T) * (1 - K); mid = (a + b) / 200
    cuts.append((mid - cut / 2, cut))
keepm = np.ones(len(x), bool)
for t0, c in cuts: keepm[int(t0 * sr):int((t0 + c) * sr)] = False
y = x[keepm].astype(np.int16)
def mp(t): return t - sum(min(c, max(0, t - t0)) for t0, c in cuts)
for q in W: q["s"], q["e"] = mp(q["s"]), mp(q["e"])
os.makedirs(dst, exist_ok=True)
o = wave.open(os.path.join(dst, "voice.wav"), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump(W, open(os.path.join(dst, "words.json"), "w"), indent=0)
print(f"{len(cuts)} silences shortened, -{sum(c for _, c in cuts):.1f} s, now {len(y) / sr:.1f} s")
