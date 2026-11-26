#!/usr/bin/env python3
"""Partition du spot (128 BPM, fa mineur) jouée par Lyria RealTime : une seule session, les sections
s'enchaînent sur les temps du montage. Usage : lyria_score.py <sortie.wav> [graine]"""
import asyncio, os, sys, wave
from google import genai
from google.genai import types

SR, CH, SW = 48000, 2, 2
LEAD = 6.0        # secondes jetées au début (mise en route du modèle)
LATENCY = 1.5     # les changements de prompt sont envoyés un peu en avance
TOTAL = 56.25 + LEAD + 2
BASE = ("premium tech product film score, cinematic electronic, precise and confident, "
        "polished professional mix, analog synthesizers, deep sub bass, crisp modern drums, no vocals")
# (temps du film, prompt de section, densité, brillance)
SCORE = [
    (0.0,  "minimal dark tech intro, ticking clock-like hi-hats, deep sub bass pulse, sparse glassy synth plucks, suspense", 0.35, 0.45),
    (9.15, "driving tech groove, tight punchy kick and snare, pulsing sequenced bass, arpeggiated synths, forward momentum", 0.65, 0.6),
    (21.5, "breakdown, drums drop out, warm filtered pads, suspended, airy, a single bell motif", 0.3, 0.55),
    (26.8, "build-up, rising energy, layered arpeggios, snare roll building, cinematic risers", 0.7, 0.7),
    (34.6, "full anthemic drop, confident and bright, big drums, wide supersaw chords, heroic tech anthem", 0.9, 0.85),
    (49.6, "cinematic resolution, final big impact then one sustained warm chord, fading out", 0.3, 0.6),
]

async def main(out, seed):
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"], http_options={"api_version": "v1alpha"})
    buf = bytearray(); target = int(TOTAL * SR * CH * SW); sec = lambda: len(buf) / (SR * CH * SW)
    async with client.aio.live.music.connect(model="models/lyria-realtime-exp") as s:
        async def section(k):
            _, p, d, b = SCORE[k]
            await s.set_weighted_prompts(prompts=[types.WeightedPrompt(text=BASE, weight=1.0), types.WeightedPrompt(text=p, weight=1.6),
                types.WeightedPrompt(text="lo-fi, chill, acoustic guitar, vocals, cheap midi", weight=-0.6)])
            await s.set_music_generation_config(config=types.LiveMusicGenerationConfig(bpm=128, scale=types.Scale.A_FLAT_MAJOR_F_MINOR,
                density=d, brightness=b, temperature=1.0, guidance=4.5, seed=seed))
        await section(0); await s.play(); k = 1
        async for msg in s.receive():
            sc = msg.server_content
            if sc and sc.audio_chunks:
                for c in sc.audio_chunks: buf.extend(c.data)
                if k < len(SCORE) and sec() >= SCORE[k][0] + LEAD - LATENCY:
                    await section(k); print(f"section {k} à {sec():.1f}s", flush=True); k += 1
                if len(buf) >= target: break
    with wave.open(out, "wb") as w:
        w.setnchannels(CH); w.setsampwidth(SW); w.setframerate(SR); w.writeframes(bytes(buf[:target]))
    print("ok", out, f"{sec():.1f}s")

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 7))
