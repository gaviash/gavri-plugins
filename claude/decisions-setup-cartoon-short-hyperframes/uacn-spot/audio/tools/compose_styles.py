#!/usr/bin/env python3
"""Trois partitions légères pour le spot UACN, sur la même grille que le montage (score_lib.bar) :
  verre   — minimal « keynote » : kalimba, marimba, piano feutré, basse sinus, claquements de doigts (la♭ majeur)
  pulse   — pop électronique lumineuse : pizzicati de cordes, piano house, kick doux, shaker (ré♭ majeur)
  circuit — tech minimale de précision : tics de clignotant, basse Moog courte, arpège pluck, cloche (fa mineur)
Usage : python compose_styles.py [verre|pulse|circuit ...]  →  audio/score/score_<nom>.wav"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score_lib import *

SECTIONS = [(0, 3, "intro"), (3, 5, "post"), (5, 11, "groove"), (11, 14, "breath"), (14, 18, "build"), (18, 22, "drop"), (22, 26, "drop2")]
def section(b):
    return next(n for a, z, n in SECTIONS if a <= b < z)

class Song:
    def __init__(s, chords, motif, motif_end):
        s.B = {k: bus() for k in ("drums", "bass", "pad", "keys", "mel", "fx")}
        s.kicks = []; s.CH = chords; s.MOTIF = motif; s.MOTIF_END = motif_end; s.motif_bars = set()
    ch = lambda s, b: s.CH[(b - 18) % 4]          # tonique sur le drop (18) et le logo (26)
    def kick(s, t, g=1.0, name="softkick"):
        place(s.B["drums"], load(name), t, g, length=0.3, rel=0.05); s.kicks.append(t)
    def hit(s, name, t, g, pan=0.0, length=None, rel=0.05):
        place(s.B["drums"], load(name), t, g, pan=pan, length=length, rel=rel)
    def note(s, busn, inst, midi, t, g, pan=0.0, length=0.6, rel=0.4, atk=0.002):
        place(s.B[busn], tone(inst, midi), t, g, pan=pan, length=length, rel=rel, atk=atk)
    def pad(s, b, root, g, octave=False, length=BAR):
        place(s.B["pad"], tone("pad", root), bar(b), g, length=length, rel=0.7, atk=0.35, pan=-0.15)
        place(s.B["pad"], tone("pad", root + 0.08), bar(b), g * 0.6, length=length, rel=0.7, atk=0.4, pan=0.35)
        if octave: place(s.B["pad"], tone("pad", root + 12), bar(b), g * 0.35, length=length, rel=0.7, atk=0.4, pan=-0.35)
    def motif(s, b, notes, insts, g, pans=None, halo=(0.4, 0.7)):
        s.motif_bars.add(b)
        for k, (q, n, l) in enumerate(notes):
            p = pans[k] if pans else 0.0
            for j, (inst, dn, gg) in enumerate(insts):
                s.note("mel", inst, n + dn, bar(b, q), g * gg, pan=p if j == 0 else -p, length=l * BEAT + halo[0], rel=halo[1])
    def mixdown(s, out, curve, sc_depth=0.35, bass_hp=40, reverb_amt=0.34, drums_g=0.8, bass_g=0.7, pad_g=0.5, keys_g=0.6, mel_g=0.75):
        B = s.B; ks = sorted(s.kicks)
        drums = compress(filt(B["drums"], "highpass", 35), -18, 2.5, 0.005, 0.12, 2)
        bass = sidechain(filt(B["bass"], "highpass", bass_hp), ks, sc_depth, 0.12) if ks else filt(B["bass"], "highpass", bass_hp)
        pad = sidechain(sweep(B["pad"], 600, 9000, 0.0, bar(5), "lowpass"), ks, sc_depth * 0.7, 0.2) if ks else B["pad"]
        keys = pingpong(B["keys"], fb=0.32, wet=0.26)
        mel = pingpong(B["mel"], fb=0.28, wet=0.2)
        dry = drums_g * drums + bass_g * bass + pad_g * pad + keys_g * keys + mel_g * mel + 0.5 * B["fx"]
        send = pad_g * pad + mel_g * mel + 0.6 * keys_g * keys
        mix = dry + reverb_amt * (reverb(send, wet=1.0, hp=300) - send)
        mix = reverb(mix, wet=0.05, hp=400)
        mix = dyn_curve(mix, curve)
        mix = tape_stop(mix, 5.55, 5.95, bar(3))
        master(mix, out)

CURVE = [(0, -9), (bar(2), -7), (5.5, -7), (bar(3), -6), (bar(5) - 0.05, -5), (bar(5), -3), (bar(11) - 0.3, -3), (bar(11), -6),
         (bar(14), -5), (bar(18) - 0.5, -2.5), (bar(18) - 0.06, -4), (bar(18), -0.5), (bar(26), 0), (DUR, -3)]

# =====================================================================================
def verre():
    # la♭ majeur : Ab – Fm – Db – Eb  (I – vi – IV – V)
    C = [dict(r=56, bass=44, tri=[63, 68, 72], arp=[68, 72, 75, 80]), dict(r=53, bass=41, tri=[65, 68, 72], arp=[65, 68, 72, 77]),
         dict(r=49, bass=37, tri=[65, 68, 73], arp=[61, 65, 68, 73]), dict(r=51, bass=39, tri=[63, 67, 70], arp=[63, 67, 70, 75])]
    M = [(0.0, 68, 0.7), (0.75, 75, 0.7), (1.5, 70, 0.45), (2.0, 68, 1.8)]          # La♭–Mi♭–Si♭–La♭
    ME = [(0.0, 68, 0.7), (0.75, 75, 0.7), (1.5, 70, 0.45), (2.0, 80, 3.5)]
    s = Song(C, M, ME)
    INST = [("marimba", 0, 1.0), ("kalimba", 0, 0.6)]
    s.motif(0, M[:2], INST, 0.3); s.motif(3, M[:3], INST, 0.32); s.motif(11, M, INST, 0.42); s.motif(13, M, INST, 0.36)
    s.motif(18, M, INST, 0.42); s.motif(22, M, INST, 0.4)
    s.motif(26, ME, INST, 0.46, pans=[-0.6, 0.6, -0.3, 0])
    place(s.B["pad"], tone("pad", 56), 0, 0.26, length=bar(0) + 0.2, rel=0.5, atk=0.8)
    pat8 = [0, 2, 1, 3, 2, 1, 3, 2]
    for b in range(0, 26):
        sec = section(b); c = s.ch(b)
        s.pad(b, c["r"], {"intro": 0.3, "post": 0.32, "groove": 0.26, "breath": 0.4, "build": 0.28, "drop": 0.3, "drop2": 0.3}[sec], octave=sec == "breath")
        if sec != "breath":
            place(s.B["bass"], sine_bass(c["bass"] - 12 if sec in ("drop", "drop2") else c["bass"] - 12, BAR * 0.95, 0.5 if sec != "intro" else 0.35), bar(b), 1.0, atk=0)
        if sec in ("intro", "post", "groove", "build", "drop", "drop2") and b not in s.motif_bars:   # kalimba en croches
            for i in range(8):
                if sec == "intro" and i % 2: continue
                s.note("keys", "kalimba", c["arp"][pat8[i]], bar(b, i / 2), 0.2 * (1 if i % 2 == 0 else 0.7), pan=0.3, length=0.5, rel=0.5)
        if sec in ("groove", "build", "drop", "drop2"):
            for q in (0, 2): s.kick(bar(b, q), 0.55)
            if sec in ("drop",) : s.kick(bar(b, 1), 0.35); s.kick(bar(b, 3), 0.35)
            for q in (1, 3): s.hit("snap", bar(b, q) + 0.006, 0.38, pan=0.1)
            for i in range(8): s.hit("shaker", bar(b, i / 2) + (0.008 if i % 2 else 0), 0.16 if i % 2 else 0.1, pan=-0.3)
        if sec in ("groove", "drop", "drop2") and b % 2 == 1:                                  # piano feutré, accords tenus
            for k, n in enumerate(c["tri"]): s.note("keys", "piano", n, bar(b) + 0.012 * k, 0.12, pan=(k - 1) * 0.25, length=1.4, rel=1.0)
        if sec == "drop":                                                                   # marimba en doubles croches légères
            for i in range(16):
                if i % 4 == 3: continue
                s.note("keys", "marimba", c["arp"][(i * 3) % 4] + 12, bar(b, i / 4), 0.1 * (1 if i % 4 == 0 else 0.6), pan=-0.35, length=0.25, rel=0.25)
    s.B["fx"] += noise_riser(bar(16), bar(18) - 0.2, 0.06)
    place(s.B["drums"], load("revcrash"), bar(18) - 3.05, 0.22)
    place(s.B["bass"], sine_bass(44 - 12, 5.0, 0.5, rel=1.0), bar(26), 1.0, atk=0)
    for k, n in enumerate([56, 63, 68, 72, 75]): s.note("keys", "piano", n, bar(26) + 0.02 * k, 0.16, pan=(k - 2) * 0.2, length=3.0, rel=1.5)
    s.pad(26, 56, 0.4, octave=True, length=6.0)
    s.mixdown(os.path.join(A, "score", "score_verre.wav"), CURVE, sc_depth=0.25, reverb_amt=0.42, drums_g=0.7)

# =====================================================================================
def pulse():
    # ré♭ majeur : Db – Ab – Bbm – Gb  (I – V – vi – IV)
    C = [dict(r=46, bass=37, tri=[65, 68, 73], arp=[61, 65, 68, 73]), dict(r=53, bass=44, tri=[63, 68, 72], arp=[63, 68, 72, 75]),
         dict(r=58, bass=46, tri=[65, 70, 73], arp=[65, 70, 73, 77]), dict(r=51, bass=42, tri=[66, 70, 73], arp=[66, 70, 73, 78])]
    M = [(0.0, 73, 0.7), (0.75, 80, 0.7), (1.5, 75, 0.45), (2.0, 73, 1.8)]          # Ré♭–La♭–Mi♭–Ré♭
    ME = [(0.0, 73, 0.7), (0.75, 80, 0.7), (1.5, 75, 0.45), (2.0, 73, 3.5)]
    s = Song(C, M, ME)
    INST = [("piano", 0, 1.0), ("marimba", 0, 0.28)]
    H = (0.08, 0.25)
    s.motif(0, M[:2], INST, 0.3, halo=H); s.motif(3, M[:3], INST, 0.32, halo=H); s.motif(11, M, INST, 0.26, halo=H); s.motif(13, M, INST, 0.23, halo=H)
    s.motif(18, M, INST, 0.4, halo=H); s.motif(22, M, INST, 0.4, halo=H)
    s.motif(26, ME, INST, 0.46, pans=[-0.6, 0.6, -0.3, 0], halo=(0.3, 0.8))
    place(s.B["pad"], tone("pad", 58), 0, 0.24, length=bar(0) + 0.2, rel=0.5, atk=0.8)
    PIZZ = [0, 2, 1, 2, 3, 2, 1, 2]
    for b in range(0, 26):
        sec = section(b); c = s.ch(b)
        s.pad(b, c["r"], 0.22 if sec != "breath" else 0.20)
        if sec != "breath" and b not in s.motif_bars:   # pizzicati en croches, silence sous le motif
            for i in range(8):
                if sec == "intro" and i % 2: continue
                g = 0.26 * (1 if i % 2 == 0 else 0.68) * (0.6 if b in s.motif_bars else 1)
                s.note("keys", "pizz", c["arp"][PIZZ[i]], bar(b, i / 2) + (0, .006, -.003, .009)[(i + b) % 4], g, pan=-0.3 if i % 2 else 0.3, length=0.3, rel=0.25)
        if sec in ("post", "groove", "build", "drop", "drop2"):
            for q in range(4):
                if sec == "post" and q % 2: continue
                s.kick(bar(b, q), 0.62 if sec != "post" else 0.45)
            for i in range(8):
                s.hit("shaker", bar(b, i / 2) + (0.006 if i % 2 else 0), 0.07 if i % 2 else 0.045, pan=-0.35, length=0.06, rel=0.04)
        if sec in ("groove", "build", "drop", "drop2"):
            for q in (1, 3): s.hit("clap", bar(b, q) + 0.007, 0.28, pan=0.05)
            for i in range(8):                                                              # basse rebondissante, croches octaviées
                if i in (3,): continue
                s.note("bass", "moog", c["bass"] + (12 if i % 2 else 0), bar(b, i / 2), 0.32 if i % 2 == 0 else 0.22, length=BEAT / 2 * 0.7, rel=0.04)
        if sec in ("groove", "drop", "drop2"):                                              # piano « house » sur les contretemps
            for q in (0.5, 1.5, 2.5, 3.5):
                if sec in ("groove", "drop2") and q in (1.5, 3.5): continue
                for k, n in enumerate(c["tri"]): s.note("keys", "piano", n, bar(b, q), 0.11, pan=(k - 1) * 0.3, length=0.25, rel=0.2)
        if sec == "breath":
            place(s.B["bass"], sine_bass(c["bass"], BAR * 0.95, 0.14), bar(b), 1.0, atk=0)
    s.B["fx"] += noise_riser(bar(16), bar(18) - 0.2, 0.07)
    place(s.B["drums"], load("revcrash"), bar(18) - 3.05, 0.25)
    place(s.B["drums"], load("crash"), bar(18), 0.14, pan=0.2)
    place(s.B["bass"], sine_bass(37, 5.0, 0.22, rel=1.0), bar(26), 1.0, atk=0)
    for k, n in enumerate([61, 65, 68, 73]): s.note("keys", "piano", n, bar(26) + 0.02 * k, 0.16, pan=(k - 2) * 0.2, length=3.0, rel=1.5)
    s.pad(26, 46, 0.38, octave=True, length=6.0)
    s.mixdown(os.path.join(A, "score", "score_pulse.wav"), CURVE, sc_depth=0.25, reverb_amt=0.16, drums_g=0.75)

# =====================================================================================
def circuit():
    # fa mineur : Fm – Fm – Db – Eb, une pulsation de précision
    C = [dict(r=53, bass=41, tri=[60, 65, 68], arp=[65, 68, 72, 77]), dict(r=53, bass=41, tri=[60, 65, 68], arp=[65, 68, 72, 75]),
         dict(r=49, bass=37, tri=[61, 65, 68], arp=[61, 65, 68, 72]), dict(r=51, bass=39, tri=[58, 63, 67], arp=[63, 67, 70, 74])]
    M = [(0.0, 65, 0.7), (0.75, 72, 0.7), (1.5, 67, 0.45), (2.0, 65, 1.8)]          # Fa–Do–Sol–Fa
    ME = [(0.0, 65, 0.7), (0.75, 72, 0.7), (1.5, 67, 0.45), (2.0, 77, 3.5)]
    s = Song(C, M, ME)
    INST = [("bell", 0, 0.8), ("kalimba", 0, 0.7)]
    s.motif(0, M[:2], INST, 0.3); s.motif(3, M[:3], INST, 0.32); s.motif(11, M, INST, 0.42); s.motif(13, M, INST, 0.38)
    s.motif(18, M, INST, 0.42); s.motif(22, M, INST, 0.4)
    s.motif(26, ME, INST, 0.46, pans=[-0.6, 0.6, -0.3, 0])
    place(s.B["pad"], tone("pad", 53), 0, 0.22, length=bar(0) + 0.2, rel=0.5, atk=0.8)
    ARP = [0, None, 1, 2, None, 3, 2, None, 1, None, 2, 3, None, 1, 0, None]
    for b in range(0, 26):
        sec = section(b); c = s.ch(b)
        s.pad(b, c["r"], 0.2 if sec != "breath" else 0.34)
        for i in range(16):                                                                # tic de clignotant : la signature rythmique
            if sec == "intro" and i % 4: continue
            if sec == "breath" and i % 8: continue
            s.hit("rim", bar(b, i / 4), (0.22 if i % 4 == 0 else 0.1) * (0.7 if sec in ("intro", "breath") else 1), pan=0.4 if (i // 2) % 2 else -0.4, length=0.12, rel=0.03)
        if sec in ("post", "groove", "build", "drop", "drop2"):
            for i in range(16):                                                            # basse Moog courte, filtrée
                if i % 4 == 1 or (sec == "post" and i % 2): continue
                s.note("bass", "moog", c["bass"] + (12 if i % 8 == 6 else 0), bar(b, i / 4), 0.3 if i % 4 == 0 else 0.18, length=BEAT / 4 * 0.6, rel=0.02)
        if sec in ("groove", "build", "drop", "drop2") and b not in s.motif_bars:
            for i in range(16):
                if ARP[i] is None: continue
                s.note("keys", "pluck", c["arp"][ARP[i]], bar(b, i / 4), 0.15 * (1 if i % 4 == 0 else 0.7), pan=0.3, length=0.18, rel=0.1)
        if sec in ("groove", "build", "drop", "drop2"):
            for q in ((0, 2) if sec != "drop" else (0, 1, 2, 3)): s.kick(bar(b, q), 0.55)
            for q in (1, 3): s.hit("snap", bar(b, q) + 0.005, 0.26)
        if sec == "drop":
            for k, n in enumerate(c["tri"]): s.note("keys", "piano", n + 12, bar(b, 0), 0.1, pan=(k - 1) * 0.3, length=1.0, rel=0.8)
        if sec == "breath":
            place(s.B["bass"], sine_bass(41 - 12, BAR * 0.95, 0.3), bar(b), 1.0, atk=0)
    s.B["fx"] += noise_riser(bar(16), bar(18) - 0.2, 0.06)
    place(s.B["drums"], load("revcrash"), bar(18) - 3.05, 0.22)
    place(s.B["bass"], sine_bass(41 - 12, 5.0, 0.5, rel=1.0), bar(26), 1.0, atk=0)
    for k, n in enumerate([53, 60, 65, 68, 72]): s.note("keys", "piano", n, bar(26) + 0.02 * k, 0.16, pan=(k - 2) * 0.2, length=3.0, rel=1.5)
    s.pad(26, 53, 0.36, octave=True, length=6.0)
    s.mixdown(os.path.join(A, "score", "score_circuit.wav"), CURVE, sc_depth=0.45, reverb_amt=0.3, drums_g=0.8)

if __name__ == "__main__":
    for name in (sys.argv[1:] or ["verre", "pulse", "circuit"]):
        globals()[name](); print("ok", name)
