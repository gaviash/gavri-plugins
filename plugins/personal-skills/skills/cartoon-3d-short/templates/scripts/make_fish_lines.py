#!/usr/bin/env python3
"""Voice built sentence by sentence: lines.tsv (speed <tab> silence after, in s <tab> text with cues) -> out/voice.wav + out/words.json + out/lines.json.
Each sentence gets its own speed and silence; each is cached in out/lines/ with a signature of its text and settings: a changed line is generated again (the old take moves to lines/old/), and one bad sentence can be redone by deleting its files.
Usage: make_fish_lines.py lines.tsv out --voice <id> [--temperature 0.85] [--tempo 1.09] [--gap-scale 0.78]
--tempo and --gap-scale reshape a take you like without generating again: ffmpeg atempo keeps the pitch, and each generation differs, so a new take would lose it."""
import argparse, array, concurrent.futures as cf, hashlib, json, os, subprocess, sys, time, types, wave
import make_fish_voice as F
FADE = int(0.006 * F.SR)
def sig(text, speed, a):
    """What a cached line was made from. A line is reused only when all of it is unchanged."""
    k = json.dumps([text, speed, a.voice, a.model, a.temperature, a.top_p], ensure_ascii=False)
    return hashlib.sha1(k.encode()).hexdigest()[:16]
def one(i, speed, text, a):
    base = os.path.join(a.out, "lines", f"{i:02d}"); want = sig(text, speed, a)
    if os.path.exists(base + ".pcm"):
        have = open(base + ".sig").read().strip() if os.path.exists(base + ".sig") else None
        if have in (want, None):
            if have is None: print(f"line {i}: unsigned cache from an older run, reused as is (delete lines/{i:02d}.* to regenerate)", file=sys.stderr)
            return open(base + ".pcm", "rb").read(), json.load(open(base + ".json"))
        old = os.path.join(a.out, "lines", "old"); os.makedirs(old, exist_ok=True)  # keep the previous take, never delete a take
        for ext in (".pcm", ".json", ".sig"):
            if os.path.exists(base + ext): os.replace(base + ext, os.path.join(old, f"{i:02d}_{have}{ext}"))
        print(f"line {i}: text or settings changed, generating again (old take kept in lines/old/)", file=sys.stderr)
    o = types.SimpleNamespace(voice=a.voice, model=a.model, speed=speed, temperature=a.temperature, top_p=a.top_p, language="en")
    for t in range(5):
        try:
            pcm, segs = F.synth(text, o)
            if pcm and segs: break
        except SystemExit as e:
            print(f"line {i}: {e}", file=sys.stderr)
        time.sleep(4 * (t + 1))
    else: sys.exit(f"line {i} failed")
    open(base + ".pcm", "wb").write(pcm); json.dump(segs, open(base + ".json", "w")); open(base + ".sig", "w").write(want); return pcm, segs
if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("lines"); p.add_argument("out"); p.add_argument("--voice", required=True); p.add_argument("--model", default="s2.1-pro-free"); p.add_argument("--temperature", type=float, default=0.85); p.add_argument("--top-p", dest="top_p", type=float, default=0.7); p.add_argument("--tempo", type=float, default=1.0); p.add_argument("--gap-scale", type=float, default=1.0); p.add_argument("--dest", default=None)
    a = p.parse_args(); os.makedirs(os.path.join(a.out, "lines"), exist_ok=True)
    L = [l.rstrip("\n").split("\t") for l in open(a.lines) if l.strip()]
    with cf.ThreadPoolExecutor(4) as ex: res = list(ex.map(lambda kv: one(kv[0], float(kv[1][0]), kv[1][2], a), enumerate(L)))
    pcm, words, info, t = bytearray(), [], [], 0.0
    for (sp, gap, text), (x, segs) in zip(L, res):
        if a.tempo != 1:
            x = subprocess.run(["/usr/bin/ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(F.SR), "-ac", "1", "-i", "-", "-af", f"atempo={a.tempo}", "-f", "s16le", "-"], input=x, capture_output=True, check=True).stdout
            segs = [{"text": q["text"], "start": q["start"] / a.tempo, "end": q["end"] / a.tempo} for q in segs]
        gap = str(float(gap) * a.gap_scale)
        s = array.array("h", x)
        for k in range(min(FADE, len(s) // 2)): s[k] = int(s[k] * k / FADE); s[-1 - k] = int(s[-1 - k] * k / FADE)
        w = F.align(F.to_words(text), segs)
        for q in w: words.append({"w": q["w"], "s": q["s"] + t, "e": q["e"] + t})
        d = len(s) / F.SR; rate = len(w) / max(0.01, w[-1]["e"] - w[0]["s"])
        info.append(dict(text=" ".join(F.to_words(text)), start=round(t, 2), dur=round(d, 2), silence=float(gap), words_per_s=round(rate, 2)))
        pcm.extend(s.tobytes()); pcm.extend(b"\0\0" * int(float(gap) * F.SR)); t += d + float(gap)
    d0 = a.dest or a.out; os.makedirs(d0, exist_ok=True)
    with wave.open(os.path.join(d0, "voice.wav"), "wb") as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(F.SR); o.writeframes(bytes(pcm))
    json.dump(words, open(os.path.join(d0, "words.json"), "w"), indent=0); json.dump(info, open(os.path.join(d0, "lines.json"), "w"), indent=0)
    print(f"{d0}: {t:.1f} s, {len(words)} words, {len(L)} lines")
