"""Run in the project folder (voice/voice.wav, voice/words.json) with the venv python; pauses.py next to it or on PYTHONPATH.
Insert the story.ts PAUSES into the voice: silence at the quietest point of each sentence gap.
Writes voice/voice_paused.wav and voice/words_paused.json (word times shifted). Same voice, nothing else changed."""
import json, wave, numpy as np, pauses as P
w = wave.open("voice/voice.wav"); sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
assert sw == 2, sw
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).copy()
words = json.load(open("voice/words.json"))
cuts = []  # (sample, n_samples)
for p, n in P.PAUSES:
    # the gap just before the first word starting at/after the pause frame (cut pauses) or closest to it (mid-shot)
    j = min(range(1, len(words)), key=lambda k: abs(words[k]["s"] * 30 - p) if p not in P.CUT else (abs(words[k]["s"] * 30 - p) if words[k]["s"] * 30 >= p - 3 else 1e9))
    a, b = words[j - 1]["e"], words[j]["s"]
    lo, hi = int(min(a, b - 0.03) * sr), int(max(b, a + 0.03) * sr)
    win = int(0.01 * sr); e = np.abs(x[lo:hi, 0].astype(float))
    k = lo + int(np.argmin(np.convolve(e, np.ones(win), "same"))) if hi - lo > win else (lo + hi) // 2
    cuts.append((k, int(round(n / 30 * sr)), j, n))
out, last = [], 0
for k, ns_, j, n in sorted(cuts):
    out += [x[last:k], np.zeros((ns_, ch), np.int16)]; last = k
    for q in words[j:]: q["s"] += n / 30; q["e"] += n / 30
out.append(x[last:]); y = np.concatenate(out)
o = wave.open("voice/voice_paused.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump(words, open("voice/words_paused.json", "w"), indent=0)
# self-check: each word after a pause starts within ~2 frames of where the picture now puts it
worst = max(abs(words[j]["s"] * 30 - P.out_of(json.load(open("voice/words.json"))[j]["s"] * 30)) for _, _, j, _ in cuts)
print(f"{len(cuts)} pauses inserted, voice {len(x) / sr:.2f} -> {len(y) / sr:.2f} s; worst word/picture offset {worst:.1f} frames")
