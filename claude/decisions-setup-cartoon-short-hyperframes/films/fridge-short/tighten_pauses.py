#!/usr/bin/env python3
"""Shorten silences INSIDE a line (Fish stops on every period) to a short beat; the programmed gaps between lines are kept.
usage: tighten_pauses.py <take dir> [--max 0.30] [--keep 0.22]   -> <take>/voice_tight.wav, words_tight.json, report on stdout
Words are shifted by the removed time. Cuts happen in the middle of the silence, so word edges are never touched."""
import argparse, json, os, wave
import numpy as np

p = argparse.ArgumentParser(); p.add_argument("take"); p.add_argument("--max", type=float, default=0.30); p.add_argument("--keep", type=float, default=0.22)
a = p.parse_args()
w = wave.open(os.path.join(a.take, "voice.wav")); sr = w.getframerate(); assert w.getsampwidth() == 2 and w.getnchannels() == 1
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
words = json.load(open(os.path.join(a.take, "words.json"))); lines = json.load(open(os.path.join(a.take, "lines.json")))

hop = int(0.01 * sr); n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-9)
silent = 20 * np.log10(rms / (rms.max() + 1e-9)) < -42  # 10 ms frames under -42 dB from the peak

cuts = []  # (start sample, samples removed)
for L in lines:
    s0, s1 = int(L["start"] * 100), int((L["start"] + L["dur"]) * 100)  # inside this line's own audio only
    k = s0 + 5
    while k < s1 - 5:
        if silent[k]:
            j = k
            while j < s1 - 5 and silent[j]: j += 1
            dur = (j - k) / 100
            if dur > a.max:
                rm = dur - a.keep
                mid = (k + j) / 2 / 100
                cuts.append((int((mid - rm / 2) * sr), int(rm * sr)))
                print(f"{k/100:6.2f} s  {dur:.2f} -> {a.keep:.2f}  line: {L['text'][:50]}")
            k = j
        k += 1

out, pos, shift = [], 0, []
for c0, nrm in cuts:
    out.append(x[pos:c0]); pos = c0 + nrm; shift.append((c0 / sr, nrm / sr))
out.append(x[pos:])
y = np.concatenate(out)
def moved(t): return t - sum(r for c, r in shift if c < t)
nw = [{**q, "s": round(moved(q["s"]), 3), "e": round(moved(q["e"]), 3)} for q in words]
assert all(b["s"] >= a_["s"] for a_, b in zip(nw, nw[1:])), "word order broken"
assert abs(len(y) / sr - (len(x) / sr - sum(r for _, r in shift))) < 0.01
o = wave.open(os.path.join(a.take, "voice_tight.wav"), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.astype(np.int16).tobytes())
json.dump(nw, open(os.path.join(a.take, "words_tight.json"), "w"), indent=0)
print(f"{len(cuts)} pauses shortened, {sum(r for _, r in shift):.2f} s removed: {len(x)/sr:.1f} s -> {len(y)/sr:.1f} s")
