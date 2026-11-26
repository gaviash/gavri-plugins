#!/usr/bin/env python3
"""Mixe la bande son du spot v2 : musique CC0 + bruitages CC0 calés sur le timeline (index.html). Sortie : audio/mix.wav"""
import os, subprocess, argparse, array
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = 56.25
BEAT = 60 / 128
F1 = 9.15 / 6.0164           # S1 : temps v1 ralenti
S2 = lambda t: t + 3.75 if t < 14.8 else (t + 4.75 if t < 26.25 else 31.0 + (t - 26.25) / 1.6)  # voir les sub() de index.html
S8 = lambda t: t + 10.2437    # S8 : temps v1 + 10,2437 s
s1 = lambda t: t * F1
R0 = 34.6187
# (temps, son, gain dB)
C = []
add = lambda t, n, g=0: C.append((round(t, 3), n, g))
# --- S1 : la voiture, la batterie, le retour, le passant
add(s1(0.0), "whoosh", -6); add(s1(0.42), "thud", -10); add(s1(0.3), "plop", -14)
add(s1(BEAT), "click", -4)
add(s1(1.875), "whoosh_soft", -10); add(s1(1.875), "pop", -12)
for i in range(5): add(s1(1.875 + 0.25 + 1.25 * (i + 1) / 5 - 0.02), "cell", -12 - i)
add(s1(1.875 + 1.3), "powerdown", -8)
add(s1(3.75), "rewind", -8); add(s1(3.75 + 0.38), "click", -6)
D3 = 0.6164
for i in range(5): add(s1(3.75 + 0.1 + D3 + i * 0.1), "step", -16)
add(s1(4.4 + D3), "pop", -8); add(s1(4.6 + D3), "ping", -6); add(s1(4.75 + D3), "tap", -10)
add(s1(4.95 + D3), "whoosh", -6)
# --- S2 : le scan
add(S2(5.7), "tap", -14); add(S2(6.1), "scan", -16); add(S2(7.5), "scan", -6); add(S2(7.5), "thud", -12)
add(S2(7.62), "sparkle", -14); add(S2(7.98), "whoosh_soft", -10)
# --- S3 : l'alerte
for k in range(5): add(S2(9.45 + k * 0.08), "card", -14)
add(S2(10.7), "tap", -8); add(S2(11.15), "whoosh_light", -10); add(S2(11.95), "tap", -8); add(S2(12.188), "shutter", -6)
add(S2(13.125), "whoosh_soft", -10)
for k in range(7): add(S2(13.125 + 0.2 + k * 0.08), "ping", -22)
add(S2(13.125 + 2.32), "whoosh_light", -12); add(S2(14.85), "tap", -6); add(S2(15.06), "send", -6); add(S2(15.6), "whoosh_soft", -12)
# --- S4 : la traversée, la notification
add(S2(16.875), "whoosh_light", -10)
for k in range(6): add(S2(16.875 + (k + 1) * 1.6 / 6), "ping", -22)
add(S2(18.42), "whoosh", -10); add(S2(18.75) + 0.08, "notif", -2)
add(S2(19.68), "whoosh_light", -14); add(S2(19.8), "plop", -14); add(S2(20.2), "plop", -14)
add(S2(20.35), "whoosh_soft", -12); add(S2(20.65), "ping", -14)
# --- S5 : le quartier
add(S2(22.5), "whoosh", -8)
for k in range(4): add(S2(22.5 + k * BEAT + 0.05), "plop", -14)
add(S2(24.375), "whoosh", -10); add(S2(25.3), "tap", -8); add(S2(25.31), "ping", -14); add(S2(25.78), "ping", -12)
add(S2(25.95), "whoosh_light", -12); add(S2(26.25), "whoosh_soft", -10); add(S2(28.125), "sparkle", -14); add(S2(30.2), "whoosh", -10)
# --- SR : des points aux récompenses
add(R0, "plop", -14)
for k in range(3): t = R0 + 0.3 + k * 0.6; add(t, "pop", -10); add(t + 0.95, "chime", -12)
add(R0 + 2.85, "whoosh", -8); add(R0 + 3.9, "whoosh_soft", -10)
for k in range(3): add(R0 + 4.0 + 0.35 + k * BEAT, "card", -8)
add(R0 + 4.0 + 1.55, "sparkle", -10); add(R0 + 4.0 + 2.05, "ping", -8)
EX = R0 + 7.5
add(EX, "whoosh", -10); add(EX + 1.05, "tap", -4); add(EX + 1.25, "sparkle", -10); add(EX + 1.35, "plop", -8)
add(EX + 1.85, "success", -4); add(EX + 2.4, "whoosh_light", -14)
DN = R0 + 11.25
add(DN - 0.25, "whoosh", -10); add(DN, "card", -8)
for k in range(5): add(DN + 0.6 + k * 0.16, "ping", -18 - k)
add(DN + 3.0, "whoosh_soft", -10); add(DN + 0.5 + 0.963, "riser", -12)
# --- S8 : signature
add(S8(39.375), "thud", -4); add(S8(39.375), "chime", -6); add(S8(40.95), "whoosh_soft", -12)
add(S8(42.5), "plop", -12); add(S8(43.0), "tap", -8); add(S8(43.15), "sparkle", -16)

OFF = {"click": -0.03, "tap": -0.03, "scan": -0.09, "shutter": -0.10, "card": -0.50, "step": -0.058, "whoosh_light": -0.335}
TRIM = {"rewind": 0.65}
# palette tech : remplacements de sons et repères propres à cette palette
TECH_MAP = {"tap": "click", "thud": "thud"}
TECH_EXTRA = [(S2(7.5), "lock", -4), (S8(39.375), "impact", -4), (S8(39.375), "subdrop", -9), (R0 + 4.0 + 2.05, "reveal", -10)]
TECH_DROP = {(S2(7.5), "scan"), (S8(39.375), "thud"), (S8(39.375), "chime")}
TECH_GAIN = {"whoosh": -4, "whoosh_soft": -4, "whoosh_light": -6, "send": -6, "glitch": -4, "notif": -5, "success": -3, "sparkle": -3, "impact": -4, "subdrop": -5}
TECH_TRIM = {"rewind": 0.6, "sparkle": 1.0, "reveal": 1.2, "impact": 2.6, "riser": 3.0}

def onset_peak(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True).stdout
    a = array.array("h", raw); pk = max(abs(x) for x in a) or 1
    on = next(i for i, x in enumerate(a) if abs(x) > pk * 0.2); p = max(range(len(a)), key=lambda i: abs(a[i]))
    return on / 8000, p / 8000

def build(palette):
    if palette == "sfx":
        return sorted((max(0, t + OFF.get(n, 0)), "click" if n == "tap" else n, g) for t, n, g in C), TRIM
    cues = [(t, TECH_MAP.get(n, n), g) for t, n, g in C if (round(t, 3), n) not in {(round(a, 3), b) for a, b in TECH_DROP}] + TECH_EXTRA
    out = []
    for t, n, g in cues:
        on, pk = onset_peak(os.path.join(A, palette, n + ".wav"))
        t = t - pk if n == "riser" else t - on   # attaque (ou sommet du riser) posée sur le repère
        out.append((max(0, t), n, g + TECH_GAIN.get(n, 0)))
    return sorted(out), TECH_TRIM

def run(palette="sfx", music="music_reveal.mp3", mstart=3.17, out="mix.wav", mlufs=-23, comp=True, mgain=None, lra=None):
    sfx, trim = build(palette)
    inputs = ["-ss", str(mstart), "-t", str(DUR), "-i", os.path.join(A, music)]
    lvl = f"volume={mgain}dB," if mgain is not None else f"loudnorm=I={mlufs}:TP=-3,"
    fl = [f"[0]aresample=48000,{'acompressor=threshold=0.1:ratio=3:attack=20:release=250,' if comp else ''}{lvl}afade=t=in:d=0.4,afade=t=out:st={DUR-1.2}:d=1.2,volume=1[m]"]
    for i, (t, n, g) in enumerate(sfx, 1):
        inputs += ["-i", os.path.join(A, palette, n + ".wav")]
        ms = int(t * 1000)
        tr = f"atrim=0:{trim[n]},afade=t=out:st={trim[n]-0.15}:d=0.15," if n in trim else ""
        fl.append(f"[{i}]{tr}volume={g}dB,adelay={ms}|{ms}[s{i}]")
    fl.append("[m]" + "".join(f"[s{i}]" for i in range(1, len(sfx) + 1)) + f"amix=inputs={len(sfx)+1}:normalize=0:duration=first,{"" if lra else "loudnorm=I=-14:TP=-2.5,"}apad=whole_dur={DUR},atrim=0:{DUR}[out]")
    dst = os.path.join(A, out); pre = dst + ".pre.wav" if lra else dst
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", *(["-c:a", "pcm_f32le"] if lra else []), pre], check=True)
    if lra:   # normalisation linéaire (garde la dynamique) : mesure, gain, limiteur
        import re
        o = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        I = float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", o)[-1])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", f"volume={-15 - I:.2f}dB,alimiter=limit=0.794328:attack=5:release=120:level=disabled:latency=1", "-ar", "48000", "-c:a", "pcm_s24le", dst], check=True)
        os.remove(pre)
    print(len(sfx), "bruitages →", out)
    assert all(0 <= t < DUR for t, _, _ in sfx)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--palette", default="sfx"); ap.add_argument("--music", default="music_reveal.mp3")
    ap.add_argument("--music-start", type=float, default=3.17); ap.add_argument("--out", default="mix.wav")
    ap.add_argument("--music-lufs", type=float, default=-23); ap.add_argument("--music-gain", type=float); ap.add_argument("--lra", type=float); ap.add_argument("--no-comp", action="store_true")
    a = ap.parse_args()
    run(a.palette, a.music, a.music_start, a.out, a.music_lufs, not a.no_comp, a.music_gain, a.lra)
