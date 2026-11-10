#!/usr/bin/env python3
"""Checks a film before each animatic. Errors (ERR) block; every warning (WARN) needs a status.
usage: check_film.py <project dir> [--lines lines.tsv] [--words voice/words.json] [--shots shots.json] [--video animatic.mp4]
       check_film.py --self-test
Files (default names in the project dir): SCRIPT.md, PLAN.md, lines.tsv, voice/words.json, shots.json, check_status.md.
check_status.md answers warnings, one per line:  W-hook-words: justified, the hook needs the place name
Exit 1 while an error remains or a warning has no status. The rules are in the skill (SKILL.md, STAGING.md, DENSITY.md):
this script only checks what can be counted; Codex and Gavri judge the rest."""
import argparse, json, os, re, statistics, subprocess, sys

SKILL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS = 30
NONE_OK = ("The doubter's direct line", "Where the viewer is spoken to", "The moment the doubters seem right")

def plan_labels():
    """Field labels of the comedy plan template in STAGING.md (one source of truth)."""
    t = open(os.path.join(SKILL, "references", "STAGING.md")).read()
    block = t.split("Copy this block into `SCRIPT.md`:", 1)[1].split("```")[1]
    return [l.split(":")[0].split("(")[0].strip() for l in block.strip().splitlines() if ":" in l]

def check_script(text, out):
    if not re.search(r"https?://|\bdoi\b|\b[\w-]+\.(org|com|net|edu|gov|no|uk|fr|de)\b", text, re.I): out.append(("ERR", "E-sources", "SCRIPT.md has no source (link, domain or doi) for the facts"))
    lines = text.splitlines()
    for lab in plan_labels():
        key = lab[:28].lower()
        hit = next((l for l in lines if l.lower().startswith(key)), None)
        if hit is None: out.append(("WARN", f"W-plan-{re.sub(r'[^a-z]+', '-', key).strip('-')}", f"comedy plan field missing: '{lab}'")); continue
        ans = hit.split(":", 1)[1].strip() if ":" in hit else ""
        if not ans: out.append(("WARN", f"W-plan-{re.sub(r'[^a-z]+', '-', key).strip('-')}", f"comedy plan field empty: '{lab}'"))
        elif ans.lower().startswith("none") and (not lab.startswith(NONE_OK) or len(ans) < 12):
            out.append(("WARN", f"W-plan-{re.sub(r'[^a-z]+', '-', key).strip('-')}", f"'{lab}': None needs a reason, and is allowed only for {', '.join(NONE_OK)}"))

def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!][\"'”’)]*$", w["w"]): out.append(cur); cur = []
    return out + ([cur] if cur else [])

def check_words(words, out):
    n = len(words); dur = words[-1]["e"] - words[0]["s"]; rate = n / max(dur, 0.1)
    if not 220 <= n <= 250: out.append(("WARN", "W-words", f"{n} words on the chosen take (target 220-250)"))
    if not 3.5 <= rate <= 4.0: out.append(("WARN", "W-rate", f"{rate:.2f} words/s on the chosen take (target 3.5-4)"))
    if not 58 <= dur <= 72: out.append(("WARN", "W-length", f"speech lasts {dur:.1f} s (target about 65 s)"))
    S = sentences(words); med = statistics.median(len(s) for s in S)
    if med < 10: out.append(("WARN", "W-sentence", f"median sentence {med} words (target about 13, cause and effect linked)"))
    h = S[0]; hd = h[-1]["e"] - h[0]["s"]
    if hd > 3.0 or not 6 <= len(h) <= 11: out.append(("WARN", "W-hook-words", f"hook: {len(h)} words in {hd:.1f} s (one punch, 6-11 words, under 3 s)"))
    early = " ".join(w["w"] for s in S[:2] for w in s)
    if re.search(r"\b(1[0-9]{3}|20[0-9]{2})\b|\b(eighteen|nineteen|seventeen|sixteen)[ -]\w+", early, re.I):
        out.append(("WARN", "W-hook-date", f"a date in the first two sentences: '{early[:90]}...' (no date before the hero's plan)"))
    gaps = [b["s"] - a["e"] for a, b in zip(words, words[1:])]
    sil = sum(g for g in gaps if g > 0.3)
    if sil > 6: out.append(("WARN", "W-silence", f"{sil:.1f} s of silences over 0.3 s (6 s at most)"))
    zero = [w["w"] for w in words if w["e"] - w["s"] < 0.05]
    if zero: out.append(("WARN", "W-zero-words", f"{len(zero)} words with no duration will vanish from subtitles: {' '.join(zero[:8])}"))

def check_lines(rows, out):
    longb, sil = 0, 0.0
    for i, (sp, gap, text) in enumerate(rows):
        sil += float(gap)
        if "[emphasis]" not in text: out.append(("WARN", f"W-emphasis-{i+1}", f"line {i+1} has no [emphasis]: {text[:60]}"))
        tag = re.match(r"\s*\[([^\]]+)\]", text)
        if not tag or len(tag.group(1).split()) < 3: out.append(("WARN", f"W-tag-{i+1}", f"line {i+1}: delivery tag missing or too weak"))
        stops = text.count("…") + text.count("...") + len(re.findall(r"\[(long-)?break\]", text))
        longb += text.count("[long-break]")
        if i == 0 and stops: out.append(("WARN", "W-hook-pause", "the hook line has an inner pause"))
        elif stops > 1: out.append(("WARN", f"W-pauses-{i+1}", f"line {i+1}: {stops} pauses (one at most, before the reveal)"))
    if rows and float(rows[0][1]) < 0.4: out.append(("WARN", "W-hook-silence", "silence after the hook under 0.4 s"))
    if longb > 2: out.append(("WARN", "W-long-break", f"{longb} [long-break] (twice at most)"))
    if sil > 6: out.append(("WARN", "W-silence-tsv", f"{sil:.1f} s of programmed silence in lines.tsv (6 s at most)"))

def check_plan(plan, rows, out):
    if plan is None: out.append(("ERR", "E-plan", "PLAN.md missing (strong word -> effect table, three channels per shot)")); return
    strong = [m.group(1).strip(".,!?…").lower() for _, _, t in rows for m in re.finditer(r"\[emphasis\]\s*([\w'-]+)", t)]
    miss = [w for w in strong if w not in plan.lower()]
    if miss: out.append(("WARN", "W-strong-effect", f"strong words with no effect in PLAN.md: {', '.join(miss)}"))

def check_shots(shots, out):
    if len([s for s in shots if s["a"] < 3.5 * FPS]) < 2: out.append(("WARN", "W-hook-images", "fewer than 2 shots in the first 3.5 s: the visual hook needs 3-4 images (action close, consequence wide, reaction); chain() reveals count, say so in PLAN.md"))
    for s in shots:
        d = (s["b"] - s["a"]) / FPS
        if d > 6: out.append(("WARN", f"W-long-shot-{s['id']}", f"shot {s['id']} lasts {d:.1f} s: what new image does it give after 4 s?"))
        if d < 0.7: out.append(("WARN", f"W-short-shot-{s['id']}", f"shot {s['id']} lasts {d:.2f} s: make it one shot with reveals (chain())"))

def run(a):
    out = []; d = a.dir; p = lambda f: f if os.path.isabs(f) else os.path.join(d, f)
    if os.path.exists(p("SCRIPT.md")): check_script(open(p("SCRIPT.md")).read(), out)
    else: out.append(("ERR", "E-script", "SCRIPT.md missing"))
    rows = [l.rstrip("\n").split("\t") for l in open(p(a.lines))] if os.path.exists(p(a.lines)) else []
    rows = [r for r in rows if len(r) == 3]
    if rows: check_lines(rows, out)
    else: out.append(("ERR", "E-lines", f"{a.lines} missing or not 'speed<TAB>silence<TAB>text'"))
    if os.path.exists(p(a.words)): check_words(json.load(open(p(a.words))), out)
    else: out.append(("ERR", "E-words", f"{a.words} missing (the chosen take's timings)"))
    check_plan(open(p("PLAN.md")).read() if os.path.exists(p("PLAN.md")) else None, rows, out)
    if os.path.exists(p(a.shots)): check_shots(json.load(open(p(a.shots)))["shots"], out)
    if a.video:
        r = subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "alive.py"), a.video], capture_output=True, text=True)
        if r.returncode: out.append(("ERR", "E-alive", "picture not alive enough:\n    " + r.stdout.strip().replace("\n", "\n    ")))
    status = {}
    if os.path.exists(p("check_status.md")):
        for l in open(p("check_status.md")):
            m = re.match(r"\s*(W-[\w-]+)\s*:\s*(.+)", l)
            if m: status[m.group(1)] = m.group(2).strip()
    bad = 0
    for kind, wid, msg in out:
        st = status.get(wid)
        print(f"{'OK  ' if st else kind:4} {wid}: {msg}" + (f"  -> {st}" if st else ""))
        bad += kind == "ERR" or not st
    print(f"\n{bad} item(s) to fix or answer in check_status.md" if bad else "\nPASS: every item fixed or answered")
    return 1 if bad else 0

def self_test():
    import tempfile
    d = tempfile.mkdtemp()
    open(os.path.join(d, "SCRIPT.md"), "w").write("Facts: https://example.org\n")
    open(os.path.join(d, "lines.tsv"), "w").write("1.1\t0.45\t[hushed, leaning in, slow] He sawed [emphasis] GAPS into a railroad.\n")
    json.dump([{"w": w, "s": i * .3, "e": i * .3 + .25} for i, w in enumerate("He sawed GAPS into a railroad.".split())], open(os.path.join(d, "w.json"), "w"))
    a = argparse.Namespace(dir=d, lines="lines.tsv", words="w.json", shots="shots.json", video=None)
    assert run(a) == 1
    open(os.path.join(d, "PLAN.md"), "w").write("gaps -> sparks on the rail")
    out = []; check_plan(open(os.path.join(d, "PLAN.md")).read(), [["1", "0", "x [emphasis] GAPS y"]], out); assert out == [], out
    out = []; check_lines([["1", "0.1", "[hushed] This… [break] goat"]], out); ids = [o[1] for o in out]
    assert "W-hook-pause" in ids and "W-hook-silence" in ids and "W-emphasis-1" in ids and "W-tag-1" in ids, ids
    assert len(plan_labels()) >= 15, plan_labels()
    print("self-test OK")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("dir", nargs="?"); ap.add_argument("--lines", default="lines.tsv")
    ap.add_argument("--words", default="voice/words.json"); ap.add_argument("--shots", default="shots.json"); ap.add_argument("--video")
    ap.add_argument("--self-test", action="store_true"); a = ap.parse_args()
    if a.self_test: self_test(); sys.exit(0)
    sys.exit(run(a))
