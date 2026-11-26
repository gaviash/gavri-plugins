#!/usr/bin/env python3
"""Fish Audio voice + word timings for the shorts pipeline: script.txt -> voice.wav + words.json ([{w,s,e}]).

Usage: make_fish_voice.py script.txt out_dir --voice <reference_id> [--model s2.1-pro-free] [--speed 1] [--temperature 0.7] [--top-p 0.7] [--language en]
       make_fish_voice.py --self-test
Script markup: [bracket cues] go to the voice and stay out of the subtitles; {Word|F R EH1 D} is spoken with these phonemes and subtitled "Word".
Key: FISH_API_KEY or ~/.config/fish-audio/api_key.
Plain HTTP (standard library): the SDK documents no timestamp call, and POST /v1/tts/stream/with-timestamp returns audio and word alignment in one stream.
"""
import argparse, base64, difflib, json, os, re, sys, urllib.error, urllib.request, wave

URL = "https://api.fish.audio/v1/tts/stream/with-timestamp"
SR = 44100
KEY_FILE = os.path.expanduser("~/.config/fish-audio/api_key")

def api_key():
    k = os.environ.get("FISH_API_KEY", "").strip()
    if not k and os.path.exists(KEY_FILE): k = open(KEY_FILE).read().strip()
    if not k: sys.exit(f"No API key: set FISH_API_KEY or write it to {KEY_FILE}")
    return k

def to_api(text):
    """what the API reads: phoneme markup expanded, cues kept"""
    return re.sub(r"\{[^|{}]+\|([^{}]+)\}", r"<|phoneme_start|>\1<|phoneme_end|>", text)

def to_words(text):
    """what the subtitles show: no cues, the plain word for phoneme markup"""
    t = re.sub(r"\{([^|{}]+)\|[^{}]+\}", r"\1", text)
    return re.sub(r"\[[^\]]*\]", " ", t).split()

tok = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

def align(script, segs):
    """script words + API segments [{text,start,end}] -> [{w,s,e}], one per script word; a mismatch shares its time range evenly (e.g. 1833 vs eighteen thirty-three)"""
    segs = [x for x in segs if tok(x["text"])]
    out = []
    for op, a, b, c, d in difflib.SequenceMatcher(a=[tok(x["text"]) for x in segs], b=[tok(w) for w in script], autojunk=False).get_opcodes():
        if d == c: continue
        if b > a: s, e = segs[a]["start"], segs[b - 1]["end"]
        else: s = segs[a - 1]["end"] if a else 0.0; e = segs[a]["start"] if a < len(segs) else s + 0.2 * (d - c)
        for k in range(d - c):
            if op == "equal": out.append({"w": script[c + k], "s": segs[a + k]["start"], "e": segs[a + k]["end"]})
            else: out.append({"w": script[c + k], "s": s + (e - s) * k / (d - c), "e": s + (e - s) * (k + 1) / (d - c)})
    assert [x["w"] for x in out] == script
    return out

def read_stream(lines):
    """SSE lines -> (pcm bytes, absolute word segments). Each chunk's alignment replaces the previous snapshot of that chunk; its times are relative to chunk_audio_offset_sec."""
    pcm, snaps, data = bytearray(), {}, []
    def flush():
        if not data: return
        ev = json.loads("\n".join(data)); data.clear()
        if ev.get("audio_base64"): pcm.extend(base64.b64decode(ev["audio_base64"]))
        if ev.get("alignment"): snaps[ev.get("chunk_seq", 0)] = (ev.get("chunk_audio_offset_sec") or 0.0, ev["alignment"]["segments"])
    for raw in lines:
        line = raw.decode() if isinstance(raw, bytes) else raw
        line = line.rstrip("\r\n")
        if not line: flush()
        elif line.startswith("data:"): data.append(line[5:].strip())
    flush()
    segs = [{"text": x["text"], "start": off + x["start"], "end": off + x["end"]} for _, (off, ss) in sorted(snaps.items()) for x in ss]
    return bytes(pcm), segs

def synth(text, a):
    body = {"text": to_api(text), "format": "pcm", "sample_rate": SR, "latency": "normal", "temperature": a.temperature, "top_p": a.top_p, "prosody": {"speed": a.speed}, "language": a.language, "reference_id": a.voice}
    rq = urllib.request.Request(URL, json.dumps(body).encode(), {"Authorization": "Bearer " + api_key(), "Content-Type": "application/json", "model": a.model, "User-Agent": "cartoon-short"})
    try:
        with urllib.request.urlopen(rq, timeout=600) as r: return read_stream(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"Fish Audio error {e.code}: {e.read().decode(errors='replace')[:400]}")

def self_test():
    assert to_api("Hi {Bob|B AA1 B}.") == "Hi <|phoneme_start|>B AA1 B<|phoneme_end|>."
    assert to_words("[wry] No joke. [break] He {Bob|B AA1 B}, [emphasis] ok.") == ["No", "joke.", "He", "Bob,", "ok."]
    w = align(["I've", "1833,", "gone."], [{"text": "Ive", "start": 0, "end": 1}, {"text": "eighteen", "start": 1, "end": 2}, {"text": "thirty", "start": 2, "end": 3}, {"text": "gone", "start": 3, "end": 4}])
    assert [x["w"] for x in w] == ["I've", "1833,", "gone."] and w[1]["s"] == 1 and w[1]["e"] == 3 and w[2]["s"] == 3
    w = align(["a", "b", "c"], [{"text": "a", "start": 0, "end": 1}, {"text": "c", "start": 2, "end": 3}])
    assert [x["w"] for x in w] == ["a", "b", "c"] and w[1]["s"] == 1 and w[1]["e"] == 2
    b = lambda x: base64.b64encode(x).decode()
    lines = ["event: message\n", "data: " + json.dumps({"audio_base64": b(b"AA"), "chunk_seq": 0, "chunk_audio_offset_sec": 0, "alignment": {"audio_duration": 1, "segments": [{"text": "x", "start": 0, "end": 0.5}]}}) + "\n", "\n",
             "data: " + json.dumps({"audio_base64": b(b"BB"), "chunk_seq": 0, "chunk_audio_offset_sec": 0, "alignment": {"audio_duration": 1, "segments": [{"text": "x", "start": 0, "end": 0.6}, {"text": "y", "start": 0.6, "end": 1}]}}) + "\n", "\n",
             "data: " + json.dumps({"audio_base64": b(b"CC"), "chunk_seq": 1, "chunk_audio_offset_sec": 1, "alignment": {"audio_duration": 1, "segments": [{"text": "z", "start": 0, "end": 0.5}]}}) + "\n", "\n"]
    pcm, segs = read_stream(lines)
    assert pcm == b"AABBCC" and [s["text"] for s in segs] == ["x", "y", "z"] and segs[0]["end"] == 0.6 and segs[2]["start"] == 1.0
    print("self-test ok")

if __name__ == "__main__":
    if "--self-test" in sys.argv: self_test(); sys.exit()
    p = argparse.ArgumentParser()
    p.add_argument("script"); p.add_argument("out"); p.add_argument("--voice", required=True); p.add_argument("--model", default="s2.1-pro-free")
    p.add_argument("--speed", type=float, default=1.0); p.add_argument("--temperature", type=float, default=0.7); p.add_argument("--top-p", dest="top_p", type=float, default=0.7); p.add_argument("--language", default="en")
    a = p.parse_args()
    text = open(a.script).read().strip(); os.makedirs(a.out, exist_ok=True)
    pcm, segs = synth(text, a)
    if not pcm: sys.exit("Fish Audio returned no audio")
    with wave.open(os.path.join(a.out, "voice.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm)
    json.dump(segs, open(os.path.join(a.out, "segments.json"), "w"), indent=0)
    words = align(to_words(text), segs); json.dump(words, open(os.path.join(a.out, "words.json"), "w"), indent=0)
    print(f"{a.out}: {len(pcm) / 2 / SR:.1f} s, {len(words)} words, {len(segs)} segments")
