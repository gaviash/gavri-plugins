"""Keep Whisper's timings, take the words from script.txt (Whisper mishears: "Days" for "The ice")."""
import json, re, difflib
tok = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
w = json.load(open("voice/words.json")); w = [x for x in w if tok(x["w"])]
script = open("script.txt").read().split()
sm = difflib.SequenceMatcher(a=[tok(x["w"]) for x in w], b=[tok(s) for s in script], autojunk=False)
out = []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if j1 == j2: continue
    s, e = (w[i1]["s"], w[i2 - 1]["e"]) if i2 > i1 else (w[i1 - 1]["e"], w[min(i1, len(w) - 1)]["s"])
    n = j2 - j1
    if op != "equal": print("fixed:", " ".join(x["w"] for x in w[i1:i2]), "->", " ".join(script[j1:j2]))
    for k in range(n):
        out.append({"w": script[j1 + k], "s": round(s + (e - s) * k / n, 3), "e": round(s + (e - s) * (k + 1) / n, 3)} if op != "equal" else {"w": script[j1 + k], "s": w[i1 + k]["s"], "e": w[i1 + k]["e"]})
assert [x["w"] for x in out] == script
assert all(a["s"] <= b["s"] for a, b in zip(out, out[1:]))  # timeline stays ordered
json.dump(out, open("voice/words.json", "w"), indent=0); print(len(out), "words")
