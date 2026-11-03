"""Splice reused old frames + rendered parts into one video, frame-exact (raw pipe into one encoder).
  python3 assemble.py ranges            -> "a-b,..." ranges to render (b inclusive; tiny old gaps merged in)
  python3 assemble.py build OLD.mp4 PARTS_DIR OUT.mp4"""
import json, os, subprocess, sys
PLAN = os.path.expanduser(os.environ.get("PLAN", "~/remotion-shorts/out/whale/plan.json"))
W, H = 1080, 1920; FS = W * H * 3 // 2
plan = json.load(open(PLAN))
def merged():
    segs, F = [], 0  # [kind, outA, outB, oldA]
    for k, a, b in plan["segs"]:
        n = b - a; segs.append([k, F, F + n, a if k == "old" else None]); F += n
    out = []
    for i, s in enumerate(segs):  # an old run of <= 3 frames between two new runs is rendered too
        if s[0] == "old" and s[2] - s[1] <= 3 and 0 < i < len(segs) - 1 and segs[i - 1][0] == segs[i + 1][0] == "new": s = ["new", s[1], s[2], None]
        if out and out[-1][0] == s[0] == "new": out[-1][2] = s[2]
        else: out.append(list(s))
    return out
if sys.argv[1] == "ranges":
    print(",".join(f"{a}-{b - 1}" for k, a, b, _ in merged() if k == "new"))
else:
    old, parts, dst = sys.argv[2:5]
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                            "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
    total = 0
    for k, a, b, oa in merged():
        n = b - a
        if k == "old": src, vf = old, f"select='between(n\\,{oa}\\,{oa + n - 1})'"
        else: src, vf = os.path.join(parts, f"{a}-{b - 1}.mp4"), "null"
        dec = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", vf, "-vsync", "0", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], capture_output=True, check=True).stdout
        assert len(dec) == n * FS, (k, a, b, len(dec) / FS)
        enc.stdin.write(dec); total += n
    enc.stdin.close(); assert enc.wait() == 0
    assert total == plan["total"], total
    print(f"{dst}: {total} frames")
