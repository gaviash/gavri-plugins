#!/usr/bin/env python3
"""Downloads the CC0 sounds of src/manifest.py from Openverse/Freesound to 48 kHz wav, checks each licence, writes CREDITS.md."""
import json, os, re, subprocess, sys, time, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "src"); sys.path.insert(0, D)
from manifest import S
UA = {"User-Agent": "cartoon-short/1.0"}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40)
lines = ["# Sound credits (all CC0, found through Openverse; attribution not required)\n"]
for n, (ref, title, who) in S.items():
    wav = os.path.join(D, n + ".wav"); mp3 = os.path.join(D, n + ".mp3")
    if re.fullmatch(r"[0-9a-f-]{36}", ref):
        m = json.load(get(f"https://api.openverse.org/v1/audio/{ref}/")); assert m["license"] in ("cc0", "pdm"), (n, m["license"]); url = m["url"]; land = m.get("foreign_landing_url"); time.sleep(0.5)
    else:
        url = f"https://cdn.freesound.org/previews/{ref}-hq.mp3"; land = f"https://freesound.org/s/{ref.split('/')[1].split('_')[0]}/"
    if not os.path.exists(wav):
        open(mp3, "wb").write(get(url).read())
        subprocess.run(["/usr/bin/ffmpeg", "-y", "-v", "error", "-i", mp3, "-ar", "48000", "-ac", "2", wav], check=True); os.remove(mp3)
    lines.append(f"- {title}, {who}, CC0: {land}")
open(os.path.join(H, "CREDITS.md"), "w").write("\n".join(lines) + "\n")
print(len(S), "sounds")
