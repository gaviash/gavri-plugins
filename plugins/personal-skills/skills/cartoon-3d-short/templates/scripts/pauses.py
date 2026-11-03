"""Pause time map shared with story.ts (PAUSES, outOf, localOf, layersAt), parsed from its one-line PAUSES table.

python3 pauses.py            -> self-check + output length
"""
import json, os, re

STORY = os.path.expanduser(os.environ.get("STORY", "~/remotion-shorts/src/videos/whale/story.ts"))  # env STORY=<path to story.ts>
_src = open(STORY).read()
PAUSES = json.loads(re.search(r"export const PAUSES: \[number, number\]\[\] = (\[.*\]);", _src).group(1))
SHOTS = [(int(i), int(a), b) for i, a, b in re.findall(r"\{ id: (\d+), a: (\d+), b: (\w+),", _src)]
TOTAL = int(re.search(r"export const TOTAL = (\d+);", _src).group(1))
SHOTS = [(i, a, TOTAL if b == "TOTAL" else int(b)) for i, a, b in SHOTS]
XFADE = {int(k): int(v) for k, v in re.findall(r"(\d+): (\d+)", re.search(r"export const XFADE[^{]*\{([^}]*)\}", _src).group(1))}
CUT = {a for _, a, _ in SHOTS}
OUT_TOTAL = TOTAL + sum(n for _, n in PAUSES)


def out_of(o):
    x = o
    for p, n in PAUSES:
        if p in CUT:
            if o >= p: x += n
        else:
            l0 = p - n / 3
            x += 0 if o <= l0 else n if o >= p + n / 3 else 1.5 * (o - l0)
    return x


def local_of(sid, F):
    _, a, b = SHOTS[sid - 1]
    x, c = F - (out_of(a) - a), 0
    for p, n in PAUSES:
        if p in CUT or p <= a or p >= b: continue
        W, xs = n / 0.6, p - n / 3 + c
        if x < xs: return x - c
        if x < xs + W: return p - n / 3 + 0.4 * (x - xs)
        c += n
    return x - c


def layers(F, paused=True):
    """[(id, alpha, local frame)] like story.ts layersAt; paused=False gives the old (no pause) timeline."""
    of = out_of if paused else (lambda o: o)
    lo = local_of if paused else (lambda i, f: f)
    for sid, a, _ in SHOTS:
        x = XFADE.get(sid); A = of(a)
        if x and A - x / 2 <= F < A + x / 2:
            return [(sid - 1, 1.0, lo(sid - 1, F)), (sid, (F - (A - x / 2) + 1) / (x + 1), lo(sid, F))]
    sid = max(s for s, a, _ in SHOTS if F >= of(a))
    return [(sid, 1.0, lo(sid, F))]


if __name__ == "__main__":
    # self-check: localOf inverts outOf inside every shot, and the map is monotonic
    for sid, a, b in SHOTS:
        for o in range(a, b):
            F = out_of(o)
            assert abs(local_of(sid, F) - o) < 1e-6, (sid, o, F, local_of(sid, F))
    assert all(out_of(o + 1) > out_of(o) for o in range(TOTAL - 1))
    print(f"{len(PAUSES)} pauses, {TOTAL} -> {OUT_TOTAL} frames ({OUT_TOTAL / 30:.2f} s)")
