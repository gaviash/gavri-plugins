"""Run from the folder holding pauses.py (or put it on PYTHONPATH). Env: STORY, PLAN, FORCE.
Which output frames can reuse an old frame (same shot layers, same local frames) and which must render.
Writes ~/remotion-shorts/out/whale/plan.json: {"segs": [["old", a, b] | ["new", a, b]], "total": N} (b exclusive)."""
import json, os, pauses as P
FORCE = {int(x) for x in os.environ.get("FORCE", "").split(",") if x}  # env FORCE=20,21: shots changed in code since the last full video
old = {}
for o in range(P.TOTAL):
    old[tuple((i, round(al, 4), o) for i, al, _ in P.layers(o, paused=False))] = o
segs = []
def add(kind, F, o=None):
    if segs and segs[-1][0] == kind and segs[-1][2] == F and (kind == "new" or segs[-1][4] == o - 1):
        segs[-1][2] = F + 1; segs[-1][4] = o
    else: segs.append([kind, F, F + 1, o, o])
for F in range(P.OUT_TOTAL):
    L = P.layers(F)
    key = tuple((i, round(al, 4), round(lf, 6)) for i, al, lf in L)
    o = None
    if all(abs(lf - round(lf)) < 1e-6 for _, _, lf in L) and not any(i in FORCE for i, _, _ in L):
        o = old.get(tuple((i, al, int(round(lf))) for i, al, lf in key))
    add("old" if o is not None else "new", F, o)
out = [["old", s[3], s[4] + 1] if s[0] == "old" else ["new", s[1], s[2]] for s in segs]
n_new = sum(b - a for k, a, b in out if k == "new")
json.dump({"segs": out, "total": P.OUT_TOTAL}, open(os.path.expanduser(os.environ.get("PLAN", "~/remotion-shorts/out/whale/plan.json")), "w"))
assert sum(b - a for _, a, b in out) == P.OUT_TOTAL
print(f"{len(out)} segments, {n_new} frames to render, {P.OUT_TOTAL - n_new} reused")
print([s for s in out if s[0] == "new"])
