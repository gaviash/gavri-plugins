#!/usr/bin/env python3
"""Shorten long pauses between words without touching the words: gap g > T becomes T + (g - T) * K, cut from the middle of the gap.
Usage: cap_pauses.py in_dir out_dir T K [keep_word_index ...]  (keep = gaps BEFORE these word indices stay whole)"""
import json, sys, wave, os
src, dst, T, K = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); keep = {int(x) for x in sys.argv[5:]}
w = wave.open(os.path.join(src, "voice.wav")); sr, n = w.getframerate(), w.getnframes(); pcm = w.readframes(n); w.close()
W = json.load(open(os.path.join(src, "words.json")))
cuts = []  # (start_sample, length)
for i in range(1, len(W)):
    g = W[i]["s"] - W[i - 1]["e"]
    if g > T and i not in keep:
        cut = (g - T) * (1 - K); mid = (W[i - 1]["e"] + W[i]["s"]) / 2
        cuts.append((int((mid - cut / 2) * sr), int(cut * sr), i))
out, pos, shift, removed = bytearray(), 0, [0.0] * len(W), 0
for s0, ln, i in cuts:
    out += pcm[pos * 2:s0 * 2]; pos = s0 + ln; removed += ln
    for j in range(i, len(W)): shift[j] += ln / sr
out += pcm[pos * 2:]
for j, x in enumerate(W): x["s"] -= shift[j]; x["e"] -= shift[j]
os.makedirs(dst, exist_ok=True)
o = wave.open(os.path.join(dst, "voice.wav"), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(bytes(out)); o.close()
json.dump(W, open(os.path.join(dst, "words.json"), "w"), indent=0)
print(f"{len(cuts)} gaps shortened, -{removed / sr:.1f} s, now {len(out) / 2 / sr:.1f} s")
