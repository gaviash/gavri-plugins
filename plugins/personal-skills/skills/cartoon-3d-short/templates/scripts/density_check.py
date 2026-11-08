#!/usr/bin/env python3
"""Measure how alive a short is. Usage: density_check.py film.mp4
Limits are the quartiles of the 26 reference films measured with this script (2026-11-07). Hard changes are rare there: the reference changes place through moving crossfades.
Run on the final film with its subtitles. It counts image changes, not verified cuts. A FAIL calls for inspection and usually a fix, never a camera drift added to pass."""
import subprocess, sys, re
import numpy as np

W, H = 135, 240
path = sys.argv[1]
pipe = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=15,scale={W}:{H},format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
diffs, prev = [], None
while len(raw := pipe.stdout.read(W * H)) == W * H:
    frame = np.frombuffer(raw, np.uint8) / 255.0
    if prev is not None:
        diffs.append(np.abs(frame - prev).mean())
    prev = frame
d = np.array(diffs)
dur = (len(d) + 1) / 15

log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-vf", "select='gt(scene,0.12)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
cuts = sorted({round(float(t), 1) for t in re.findall(r"pts_time:([0-9.]+)", log)})
edges = [0.0] + cuts + [dur]
shots = np.diff(edges)
longest = int(shots.argmax())

print(f"{len(shots)} detected shots in {dur:.1f} s; longest starts at {edges[longest]:.1f} s")
# looks: one colour histogram per second, greedy grouping. A film that keeps returning to one background shows a big share.
pipe = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", "fps=1,scale=64:114,format=rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
looks = []
while len(raw := pipe.stdout.read(64 * 114 * 3)) == 64 * 114 * 3:
    rgb = np.frombuffer(raw, np.uint8).reshape(-1, 3) // 64
    hist = np.bincount(rgb[:, 0] * 16 + rgb[:, 1] * 4 + rgb[:, 2], minlength=64) / len(rgb)
    best = next((L for L in looks if np.abs(L[0] - hist).sum() < 0.6), None)
    if best: best[1] += 1
    else: looks.append([hist, 1])
counts = sorted((L[1] for L in looks), reverse=True)
big = 100 * counts[0] / sum(counts)
rows = [
    ("Mean time between hard changes (s)", shots.mean(), ">=", 4.0),
    ("Still frames (%)", 100 * (d < 0.0015).mean(), "<=", 1.0),
    ("Weak-motion frames (%)", 100 * (d < 0.004).mean(), "<=", 5.0),
    ("Median frame change (x1000)", 1000 * np.median(d), ">=", 28.0),
    ("Distinct colour looks", float(len(looks)), ">=", 17.0),
    ("Biggest look's share (%)", big, "<=", 24.0),
]
failed = 0
for name, value, op, limit in rows:
    ok = value <= limit if op == "<=" else value >= limit
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'}  {name}: {value:.1f} (target {op} {limit})")
seconds = [d[i:i + 15].mean() for i in range(0, len(d), 15)]
dead = [i for i, v in enumerate(seconds) if v < 0.004]
print("Seconds with weak motion:", dead if dead else "none")
sys.exit(1 if failed else 0)
