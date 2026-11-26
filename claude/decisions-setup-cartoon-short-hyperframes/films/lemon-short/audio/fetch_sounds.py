"""Downloads the CC0 sounds of src/manifest.py from Openverse to 48 kHz stereo wav, checks each licence, writes CREDITS.md."""
import json, os, subprocess, sys, time, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "src"); sys.path.insert(0, D)
from manifest import S
UA = {"User-Agent": "cartoon-short/1.0"}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
lines = ["# Sound credits (CC0 / public domain, found through Openverse; attribution not required)\n", "Shared with the fridge short (see ~/claude-server/fridge-short/audio/CREDITS.md): whooshes, pops, money, register, coinbag, ding, boing, glimmer, twinkle, door_slam, clock_fast, squish, splat, click, paper_flap, popper.\n"]
for n, ref in S.items():
    m = json.load(get(f"https://api.openverse.org/v1/audio/{ref}/")); assert m["license"] in ("cc0", "pdm"), (n, m["license"]); time.sleep(0.4)
    wav = os.path.join(D, n + ".wav"); raw = os.path.join(D, n + ".raw")
    if not os.path.exists(wav):
        open(raw, "wb").write(get(m["url"]).read())
        subprocess.run(["/usr/bin/ffmpeg", "-y", "-v", "error", "-i", raw, "-ar", "48000", "-ac", "2", wav], check=True); os.remove(raw)
    lines.append(f"- {n}: {m['title']}, {m['creator']}, {m['license'].upper()}: {m.get('foreign_landing_url')}")
    print("ok", n)
open(os.path.join(H, "CREDITS.md"), "w").write("\n".join(lines) + "\n")
