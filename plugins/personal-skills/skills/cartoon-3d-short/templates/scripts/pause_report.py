#!/usr/bin/env python3
"""List every real silence of a voice with the words around it, to check the pauses make sense. usage: pause_report.py voice.wav words.json [min_s]
A long gap belongs after a reversal, a punchline or the last line. Two linked facts should run on."""
import json, re, subprocess, sys
wav, words, mn = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "0.22"
W = json.load(open(words))
log = subprocess.run(["/usr/bin/ffmpeg", "-hide_banner", "-i", wav, "-af", f"silencedetect=noise=-38dB:d={mn}", "-f", "null", "-"], capture_output=True, text=True).stderr
total = 0.0
for e, d in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log):
    e, d = float(e), float(d); s = e - d; total += d
    before = [w["w"] for w in W if w["e"] <= s + 0.12][-3:]; after = [w["w"] for w in W if w["s"] >= e - 0.15][:2]
    print(f"{s:5.1f} s  {d:.2f} s  ...{' '.join(before)} | {' '.join(after)}")
print(f"silence {total:.1f} s, voice {W[-1]['e']:.1f} s, {len(W) / W[-1]['e']:.2f} words/s")
