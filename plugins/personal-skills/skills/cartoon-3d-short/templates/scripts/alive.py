#!/usr/bin/env python3
"""Is the picture alive? Share of pixels that change between frames, caption band masked.
usage: alive.py video.mp4 [--max-dead 2] [--max-low 12] [--max-run 1.0] [--json out.json]
       alive.py --self-test
A frame pair is "dead" when < 0.5 % of its pixels change (> 8/255), "low" when < 3 %.
Reference (7 latest films of the reference channel, 2026-11-09): dead 0.1-1.2 %, low 1.6-12 %,
longest dead run 0.07-0.73 s. Fram v1: dead 13.2 %, low 29.5 %, longest run 2.33 s.
Exit code 1 when a limit fails. Snow, noise or drift raise the score without improving the film:
a failure calls for a look at the listed runs, and a pass does not prove the acting works."""
import argparse, json, subprocess, sys
import numpy as np

W, H, FPS = 180, 320, 15

def changes(frames):
    """frames: (n, H, W) uint8 grey. Share of changed pixels per pair, rows 60-84 % (captions) masked."""
    f = frames.astype(np.int16); m = np.ones(f.shape[1:], bool); h = f.shape[1]
    m[int(h * .60):int(h * .84)] = False
    return np.array([(np.abs(f[i] - f[i - 1])[m] > 8).mean() for i in range(1, len(f))])

def runs(flags, fps):
    """(start s, end s) of each run of True flags."""
    out, s = [], None
    for i, x in enumerate(list(flags) + [False]):
        if x and s is None: s = i
        if not x and s is not None: out.append(((s + 1) / fps, (i + 1) / fps)); s = None
    return out

def report(ch, fps=FPS):
    dead, low = ch < .005, ch < .03
    lr = [r for r in runs(low, fps) if r[1] - r[0] >= 0.5]
    dr = runs(dead, fps)
    return dict(dead_pct=round(100 * dead.mean(), 1), low_pct=round(100 * low.mean(), 1),
                median_change_pct=round(100 * float(np.median(ch)), 2),
                longest_dead_s=round(max([b - a for a, b in dr] or [0]), 2),
                low_runs=[[round(a, 2), round(b, 2)] for a, b in lr])

def read(video):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[:n * W * H], np.uint8).reshape(n, H, W)

def self_test():
    rng = np.random.default_rng(1); f = rng.integers(0, 255, (31, H, W)).astype(np.uint8)
    f[10:21] = f[10]  # 10 identical pairs = 0.67 s dead
    r = report(changes(f)); assert r["low_runs"] == [[0.73, 1.4]], r; assert abs(r["longest_dead_s"] - 0.67) < 0.01, r
    print("self-test OK", r)

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("video", nargs="?"); p.add_argument("--max-dead", type=float, default=2)
    p.add_argument("--max-low", type=float, default=12); p.add_argument("--max-run", type=float, default=1.0)
    p.add_argument("--json"); p.add_argument("--self-test", action="store_true"); a = p.parse_args()
    if a.self_test: self_test(); sys.exit(0)
    r = report(changes(read(a.video)))
    fails = []
    if r["dead_pct"] > a.max_dead: fails.append(f"dead {r['dead_pct']} % > {a.max_dead} %")
    if r["low_pct"] > a.max_low: fails.append(f"almost still {r['low_pct']} % > {a.max_low} %")
    if r["longest_dead_s"] > a.max_run: fails.append(f"longest dead run {r['longest_dead_s']} s > {a.max_run} s")
    print(f"dead {r['dead_pct']} %, almost still {r['low_pct']} %, median change {r['median_change_pct']} %, longest dead run {r['longest_dead_s']} s")
    for s, e in r["low_runs"]: print(f"  almost still {s:6.2f}-{e:6.2f} s ({e - s:.1f} s): what does the viewer watch here?")
    print("FAIL: " + "; ".join(fails) if fails else "PASS")
    if a.json: json.dump(r, open(a.json, "w"), indent=1)
    sys.exit(1 if fails else 0)
