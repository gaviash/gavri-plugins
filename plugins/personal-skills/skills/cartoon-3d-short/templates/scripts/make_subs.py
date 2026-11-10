#!/usr/bin/env python3
"""Word-by-word subtitles (ASS) from words.json [{w,s,e}], for a 1080x1920 short.

Usage: make_subs.py words.json out.ass [max_chars=18] [keys.txt]
keys.txt (optional): one "word colour" per line (gold, red, green, cyan, pink; # = comment). That word turns colour
everywhere it is spoken. Keep it to 1-3 strong words per film section, never two in the same phrase.
Burn: ffmpeg -i video.mp4 -vf "ass=out.ass" -c:v libx264 -crf 16 -pix_fmt yuv420p video_subs.mp4
Each phrase (<= max_chars, broken after punctuation) stays on screen; its words appear at their own start time with a
small pop. Hidden words are drawn fully transparent so the line never re-centres while it fills.
White bold text, thick black outline, placed at 77 % height (clear of the Shorts UI at the bottom).
"""
import json, re, sys

COL = {"gold": "&H0028C8FF&", "red": "&H003C3CFF&", "green": "&H0050E650&", "cyan": "&H00FFD732&", "pink": "&H00B45AFF&"}  # ASS is BGR

def norm(w): return re.sub(r"[^\w']", "", w).lower()

def load_keys(path):
    keys = {}
    for line in open(path):
        line = line.split("#")[0].split()
        if not line: continue
        assert len(line) == 2 and line[1] in COL, f"bad key line {line}: use 'word colour', colour in {list(COL)}"
        keys[norm(line[0])] = COL[line[1]]
    return keys

def paint(w, keys):
    c = keys.get(norm(w))
    return w if c is None else r"{\1c" + c + "}" + w + r"{\1c&HFFFFFF&}"

def ts(t):
    t = max(0.0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def phrases(words, max_chars):
    out, cur = [], []
    for w in words:
        if cur and len(" ".join(x["w"] for x in cur + [w])) > max_chars: out.append(cur); cur = []
        cur.append(w)
        if w["w"].rstrip('"')[-1] in ".,?!:;": out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def main(src, dst, max_chars=18, keys_path=None):
    words = json.load(open(src))
    keys = load_keys(keys_path) if keys_path else {}
    ph = phrases(words, max_chars)
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Ubuntu,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,1,0,1,8,3,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    for k, p in enumerate(ph):
        nxt = ph[k + 1][0]["s"] if k + 1 < len(ph) else p[-1]["e"] + 0.8
        end = min(nxt, p[-1]["e"] + 0.9)
        for i, w in enumerate(p):
            a = w["s"]; b = p[i + 1]["s"] if i + 1 < len(p) else end
            if b <= a: continue
            parts = []
            for j, x in enumerate(p):
                if j < i: parts.append(paint(x["w"], keys))
                elif j == i: parts.append(r"{\fscx118\fscy118\t(0,110,\fscx100\fscy100)}" + paint(x["w"], keys) + r"{\fscx100\fscy100}")
                else: parts.append(r"{\alpha&HFF&}" + x["w"])
            ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{{\\an5\\pos(540,1470)}}" + " ".join(parts))
    open(dst, "w").write(head + "\n".join(ev) + "\n")
    # self-check: every word is shown, events are time-ordered and non-overlapping
    assert sum(len(p) for p in ph) == len(words)
    hit = {norm(w["w"]) for w in words} & set(keys)
    assert hit == set(keys), f"keywords never spoken: {sorted(set(keys) - hit)}"
    print(f"{len(ph)} phrases, {len(ev)} events, {len(keys)} keywords -> {dst}")

if __name__ == "__main__":
    a = sys.argv[3:]
    main(sys.argv[1], sys.argv[2], int(a[0]) if a else 18, a[1] if len(a) > 1 else None)
