#!/usr/bin/env python3
"""Frames to check before the expensive render: strong words, shot starts and ends, crossfade middles.
usage: key_frames.py <project dir> [--lines lines.tsv] [--words voice/words.json] [--shots shots.json] [--lead 2] [--xfade 8]
       key_frames.py --self-test
Prints a labelled list and, last, a comma list for st.sh:   COMP=<Comp> bash st.sh keys "$(key_frames.py dir | tail -1)"
Strong words are the words after [emphasis] in lines.tsv, matched in order in words.json; each gets its frame minus --lead
(the effect lands 0-3 frames before the word) and the word frame itself."""
import argparse, json, os, re, sys

FPS = 30
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())

def strong_words(rows):
    return [norm(m.group(1)) for _, _, t in rows for m in re.finditer(r"\[emphasis\]\s*([\w'-]+)", t)]

def match(strong, words):
    """Each strong word -> the time of its next occurrence in words.json, in order."""
    out, j = [], 0
    for s in strong:
        k = next((i for i in range(j, len(words)) if norm(words[i]["w"]) == s), None)
        if k is None: out.append((s, None)); continue
        out.append((s, words[k]["s"])); j = k + 1
    return out

def frames(strong_t, shots, lead, xf):
    F = []
    for w, t in strong_t:
        if t is not None: f = round(t * FPS); F += [(f - lead, f"before '{w}'"), (f, f"'{w}'")]
    for i, s in enumerate(shots):
        F += [(s["a"] + 2, f"shot {s['id']} start"), (s["b"] - 3, f"shot {s['id']} end")]
        if i: F.append((s["a"], f"crossfade middle {shots[i-1]['id']}->{s['id']}") if xf else (s["a"], f"cut {shots[i-1]['id']}->{s['id']}"))
    seen, out = set(), []
    for f, lab in sorted(F):
        if f >= 0 and f not in seen: seen.add(f); out.append((f, lab))
    return out

def self_test():
    w = [{"w": "This", "s": 0.1}, {"w": "ice", "s": 0.5}, {"w": "CRUSHES", "s": 1.0}, {"w": "ships.", "s": 1.4}]
    m = match(["crushes", "nothere"], w); assert m == [("crushes", 1.0), ("nothere", None)], m
    fr = frames(m, [{"id": 1, "a": 0, "b": 40}, {"id": 2, "a": 40, "b": 90}], 2, 8)
    assert (28, "before 'crushes'") in fr and (30, "'crushes'") in fr and (40, "crossfade middle 1->2") in fr, fr
    print("self-test OK")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("dir", nargs="?"); ap.add_argument("--lines", default="lines.tsv")
    ap.add_argument("--words", default="voice/words.json"); ap.add_argument("--shots", default="shots.json")
    ap.add_argument("--lead", type=int, default=2); ap.add_argument("--xfade", type=int, default=8); ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test: self_test(); sys.exit(0)
    p = lambda f: f if os.path.isabs(f) else os.path.join(a.dir, f)
    rows = [r for r in (l.rstrip("\n").split("\t") for l in open(p(a.lines))) if len(r) == 3]
    st = match(strong_words(rows), json.load(open(p(a.words))))
    for w, t in st:
        if t is None: print(f"strong word not found in words.json: {w}", file=sys.stderr)
    shots = json.load(open(p(a.shots)))["shots"] if os.path.exists(p(a.shots)) else []
    F = frames(st, shots, a.lead, a.xfade)
    for f, lab in F: print(f"{f:5d}  {f / FPS:6.2f} s  {lab}")
    print(",".join(str(f) for f, _ in F))
