// UACN « Signal » : bande originale 45 s, synthèse déterministe (aucune dépendance).
// 128 BPM, 4/4, fa mineur. Une mesure = 1,875 s ; 24 mesures = 45 s. Partition : dossier §7.
// Usage : node compose.mjs <out.wav>
import { writeFileSync } from "node:fs";

const SR = 48000, BPM = 128, BEAT = 60 / BPM, BAR = BEAT * 4, DUR = 45;
const N = Math.round(SR * DUR);
const bar = (m, b = 1, sub = 0) => (m - 1) * BAR + (b - 1) * BEAT + sub * BEAT; // M(m).b
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// PRNG seedé (mulberry32) : bruit reproductible d'un rendu à l'autre.
let seed = 0x5ac1;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };

const stem = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const stems = { drums: stem(), bass: stem(), pad: stem(), lead: stem(), fx: stem(), tick: stem() };
const add = (s, i, v, pan = 0) => { if (i < 0 || i >= N) return; s.L[i] += v * Math.min(1, 1 - pan); s.R[i] += v * Math.min(1, 1 + pan); };

// ---------- filtres ----------
function biquad(type, f, q = 0.707) {
  const w = 2 * Math.PI * Math.min(f, SR * 0.45) / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
  let b0, b1, b2, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = a; b1 = 0; b2 = -a; } // bp
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
}
const run = (f, x) => { const y = f.b0 * x + f.b1 * f.x1 + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2; f.x2 = f.x1; f.x1 = x; f.y2 = f.y1; f.y1 = y; return y; };
// Filtre passe-bas à fréquence variable sur un stem (automation par blocs de 64 échantillons).
function sweepLP(s, cutoffAt) {
  for (const ch of ["L", "R"]) {
    const buf = s[ch]; let f = biquad("lp", cutoffAt(0));
    for (let i = 0; i < N; i++) {
      if (i % 64 === 0) { const g = biquad("lp", cutoffAt(i / SR), 0.8); Object.assign(f, { b0: g.b0, b1: g.b1, b2: g.b2, a1: g.a1, a2: g.a2 }); }
      buf[i] = run(f, buf[i]);
    }
  }
}
// Réverb Schroeder légère (4 combs + 2 allpass), mélange wet sur le stem.
function reverb(s, wet = 0.25, size = 1) {
  const combs = [1557, 1617, 1491, 1422].map((d) => Math.round(d * size * SR / 44100));
  const aps = [225, 556].map((d) => Math.round(d * SR / 44100));
  for (const [ch, off] of [["L", 0], ["R", 23]]) {
    const x = s[ch], out = new Float32Array(N);
    for (const d0 of combs) { const d = d0 + off, buf = new Float32Array(d); let k = 0, lp = 0;
      for (let i = 0; i < N; i++) { const y = buf[k]; lp = y * 0.75 + lp * 0.25; buf[k] = x[i] + lp * 0.8; k = (k + 1) % d; out[i] += y * 0.25; } }
    for (const d of aps) { const buf = new Float32Array(d); let k = 0;
      for (let i = 0; i < N; i++) { const b = buf[k], y = -out[i] + b; buf[k] = out[i] + b * 0.5; k = (k + 1) % d; out[i] = y; } }
    for (let i = 0; i < N; i++) x[i] = x[i] * (1 - wet) + out[i] * wet;
  }
}

// ---------- instruments ----------
function kick(t, g = 1) {
  const i0 = Math.round(t * SR), len = Math.round(0.32 * SR); let ph = 0;
  for (let i = 0; i < len; i++) { const tt = i / SR, f = 45 + 95 * Math.exp(-tt * 38); ph += 2 * Math.PI * f / SR;
    const env = Math.exp(-tt * 9) * (tt < 0.002 ? tt / 0.002 : 1); add(stems.drums, i0 + i, Math.sin(ph) * env * 0.95 * g + (i < 60 ? rnd() * 0.15 * g : 0)); }
}
function noiseHit(s, t, dur, g, type, f, q, pan = 0, decay = 30) {
  const i0 = Math.round(t * SR), len = Math.round(dur * SR), flt = biquad(type, f, q);
  for (let i = 0; i < len; i++) { const tt = i / SR; add(s, i0 + i, run(flt, rnd()) * Math.exp(-tt * decay) * g * (tt < 0.001 ? tt / 0.001 : 1), pan); }
}
const hat = (t, g = 0.18, open = false, pan = 0.25) => noiseHit(stems.drums, t, open ? 0.25 : 0.05, g, "hp", 8000, 0.9, pan, open ? 14 : 70);
const clap = (t, g = 0.35) => { for (const o of [0, 0.011, 0.023]) noiseHit(stems.drums, t + o, 0.18, g, "bp", 1500, 1.4, 0, 22); };
function tone(s, t, f, dur, g, { att = 0.005, rel = 0.08, wave = "sine", pan = 0, detune = 0, fm = 0, fmRatio = 2, fmDecay = 6, decay = 0 } = {}) {
  const i0 = Math.round(t * SR), len = Math.round((dur + rel) * SR); let p = 0, pm = 0;
  for (let i = 0; i < len; i++) { const tt = i / SR;
    let env = tt < att ? tt / att : tt < dur ? 1 : Math.max(0, 1 - (tt - dur) / rel); if (decay) env *= Math.exp(-tt * decay);
    pm += 2 * Math.PI * f * fmRatio / SR; const mod = fm ? Math.sin(pm) * fm * Math.exp(-tt * fmDecay) : 0;
    p += 2 * Math.PI * f * (1 + detune) / SR; let v;
    if (wave === "saw") { v = 0; for (let h = 1; h <= 12; h++) v += Math.sin(p * h) / h; v *= 0.55; }
    else if (wave === "sq") { v = 0; for (let h = 1; h <= 11; h += 2) v += Math.sin(p * h) / h; v *= 0.8; }
    else v = Math.sin(p + mod);
    add(s, i0 + i, v * env * g, pan); }
}
const bell = (t, midi, g = 0.25, dur = 1.6, pan = 0) => { tone(stems.lead, t, hz(midi), 0.01, g, { rel: dur, fm: 3.2, fmRatio: 3.5, fmDecay: 2.5, decay: 2.2, pan }); tone(stems.lead, t, hz(midi + 12), 0.01, g * 0.25, { rel: dur * 0.6, decay: 4, pan: -pan }); };
const pluck = (t, midi, g = 0.12, pan = 0) => tone(stems.lead, t, hz(midi), 0.02, g, { rel: 0.22, fm: 2.2, fmRatio: 2, fmDecay: 18, decay: 9, pan });
const click = (t, g = 0.3, f = 3200) => noiseHit(stems.fx, t, 0.03, g, "bp", f, 2.5, 0, 160);
const toc = (t, midi, g = 0.35) => tone(stems.fx, t, hz(midi), 0.005, g, { rel: 0.12, decay: 28, fm: 1.5, fmRatio: 1.5, fmDecay: 40 });
function impact(t, g = 1) { // sub + crash filtré
  tone(stems.fx, t, 48, 0.01, 0.9 * g, { rel: 1.4, decay: 3 });
  noiseHit(stems.fx, t, 2.2, 0.35 * g, "hp", 3500, 0.7, 0, 2.6);
  noiseHit(stems.fx, t, 0.4, 0.5 * g, "lp", 900, 0.8, 0, 9);
}
function swell(s, t0, t1, g, f0, f1, reverse = true) { // bruit montant (reverse cymbal / riser)
  const i0 = Math.round(t0 * SR), len = Math.round((t1 - t0) * SR), flt = biquad("bp", f0, 1.2);
  for (let i = 0; i < len; i++) { const x = i / len;
    if (i % 64 === 0) { const g2 = biquad("bp", f0 * (f1 / f0) ** x, 1.2); Object.assign(flt, { b0: g2.b0, b1: g2.b1, b2: g2.b2, a1: g2.a1, a2: g2.a2 }); }
    add(s, i0 + i, run(flt, rnd()) * (reverse ? x ** 2.2 : Math.sin(Math.PI * x)) * g, Math.sin(x * 9) * 0.3); }
}

// ---------- harmonie ----------
// Fm – Db – Ab – Eb (i – VI – III – VII). M15 : passage lumineux, Db – Ab – Eb – Fm.
const CH = { Fm: [53, 56, 60], Db: [49, 53, 56], Ab: [56, 60, 63], Eb: [51, 55, 58] };
const ROOT = { Fm: 29, Db: 25, Ab: 32, Eb: 27 };
const prog = (m) => (m >= 15 ? ["Db", "Ab", "Eb", "Fm"] : ["Fm", "Db", "Ab", "Eb"])[(m - 1) % 4];

// ---------- partition ----------
const SECTION = (m) => m <= 3 ? "intro" : m <= 6 ? "rise" : m <= 11 ? "drop1" : m === 12 ? "break" : m <= 20 ? "drop2" : m === 21 ? "pre" : "finale";

// Tick de clignotant : chaque noire, du début à la fin (signature rythmique).
for (let k = 0; k < 96; k++) { const t = k * BEAT, m = Math.floor(t / BAR) + 1, last = k === 95;
  if (t > 44.6) break;
  const g = last ? 0.55 : SECTION(m) === "break" ? 0.16 : m >= 22 && t > 43.2 ? 0.3 : 0.22;
  noiseHit(stems.tick, t, 0.035, g, "bp", 2100, 3, 0, 190); tone(stems.tick, t, 2100, 0.004, g * 0.35, { rel: 0.02, decay: 120 });
  if (k % 2 === 1) noiseHit(stems.tick, t + 0.06, 0.02, g * 0.45, "bp", 1500, 3, 0, 220); // « tac »
}

// Drone d'intro + pad.
tone(stems.pad, 0, hz(29), 11.0, 0.22, { att: 1.5, rel: 1.5, wave: "saw" });
tone(stems.pad, 0, hz(36), 11.0, 0.10, { att: 2.5, rel: 1.5, wave: "saw", detune: 0.003 });
for (let m = 4; m <= 24; m++) {
  if (m === 12) continue;
  const t = bar(m), ch = CH[prog(m)], end = m >= 23 ? 45 - t - 0.9 : BAR;
  if (m >= 23 && m > 23) break;
  for (const n of ch) for (const d of [-0.004, 0.004]) tone(stems.pad, t, hz(n), Math.max(0.2, end - 0.05), m < 7 ? 0.045 : 0.06, { att: 0.25, rel: 0.4, wave: "saw", detune: d, pan: d * 120 });
}
// Pad du break (M12) et de la fin : accord tenu, très doux.
for (const n of CH.Db) tone(stems.pad, bar(12), hz(n), BAR, 0.07, { att: 0.5, rel: 0.6, wave: "saw" });
for (const n of [53, 57, 60, 65]) tone(stems.pad, bar(23), hz(n), 43.9 - bar(23), 0.07, { att: 0.4, rel: 0.6, wave: "saw" }); // F majeur final

// Kick : feutré dès M2, plein à M7, absent au break, retour M13, coupure d'une croche avant M22.
for (let m = 2; m <= 22; m++) {
  if (m === 12) continue;
  for (let b = 1; b <= 4; b++) { const t = bar(m, b);
    if (m === 6 && b === 4) continue;           // trou avant le drop 1
    if (m === 21 && b === 4) continue;          // coupure avant la finale
    if (m === 22 && b > 1) continue;            // impact final seul
    kick(t, m < 4 ? 0.6 : 1); }
}
// Hats, claps, open hats.
for (let m = 7; m <= 21; m++) { if (m === 12) continue;
  for (let s = 0; s < 16; s++) { const t = bar(m) + s * BEAT / 4; if (m === 21 && s >= 14) continue;
    hat(t, s % 4 === 2 ? 0.0 : (s % 2 ? 0.07 : 0.11), false, s % 2 ? 0.3 : -0.2);
    if (s % 4 === 2) hat(t, m >= 13 ? 0.14 : 0.1, true, 0.15); }
  if (m >= 13) { clap(bar(m, 2)); clap(bar(m, 4)); }
}
// Basse en croches (sidechain implicite : note coupée sur le temps), M4 discrète, M7+ pleine.
for (let m = 4; m <= 22; m++) { if (m === 12) continue;
  const r = ROOT[prog(m)], full = m >= 7;
  for (let e = 0; e < 8; e++) { const t = bar(m) + e * BEAT / 2; if (m === 22 && e > 1) break; if ((m === 6 || m === 21) && e >= 7) continue;
    const oct = full && e % 2 === 1 ? 12 : 0;
    tone(stems.bass, t + 0.03, hz(r + oct), BEAT / 2 - 0.07, full ? (m >= 13 ? 0.34 : 0.3) : 0.18, { att: 0.006, rel: 0.04, wave: "saw" }); }
}
tone(stems.bass, bar(22), hz(29), 3.2, 0.32, { att: 0.01, rel: 1.2, wave: "saw" }); // fa tenu de la finale

// Arpèges : montée de la traversée (M10) et drop 2 (M13–20).
const arp = (m, gain, rising) => { const ch = CH[prog(m)], notes = [...ch, ch[0] + 12, ch[1] + 12, ch[2] + 12];
  for (let s = 0; s < 16; s++) pluck(bar(m) + s * BEAT / 4, notes[rising ? Math.min(5, Math.floor(s / 2.7)) : [0, 2, 1, 3, 2, 4, 3, 5][s % 8]] + 12, gain, s % 2 ? 0.35 : -0.35); };
arp(10, 0.09, true);
for (let m = 13; m <= 20; m++) arp(m, m >= 15 ? 0.1 : 0.08, false);

// ---------- événements synchronisés (dossier §5.9) ----------
bell(0, 77, 0.3, 2.4);                                  // allumage du nœud
noiseHit(stems.fx, bar(2), 0.08, 0.5, "bp", 1200, 2, 0, 60); tone(stems.fx, bar(2), 70, 0.01, 0.5, { rel: 0.4, decay: 10 }); // relais des phares
swell(stems.fx, 4.95, 5.55, 0.5, 400, 5000, false);     // whip 5,39
for (let k = 0; k < 7; k++) click(bar(4, 2) + k * BEAT / 2, 0.09, 4500); // ticks de balayage
impact(7.5, 0.8); click(7.5, 0.6, 2500);                // LOCK
swell(stems.fx, 7.5, 9.3, 0.07, 3000, 9000, false);     // shimmer
for (const t of [8.203, 8.438, 8.672]) click(t, 0.35, 3000); // chips
for (let k = 0; k < 6; k++) click(9.6 + k * 0.2, 0.12, 5000); // saisie « feux »
swell(stems.fx, bar(6), bar(7) - BEAT / 2, 0.32, 600, 9000); // reverse cymbal vers le drop
impact(11.25, 1); click(11.25, 0.45, 2600);             // DROP 1, sélection
noiseHit(stems.fx, 12.188, 0.09, 0.45, "bp", 2400, 1.2, 0, 45); noiseHit(stems.fx, 12.23, 0.05, 0.3, "hp", 5000, 1, 0, 90); // obturateur
[60, 63, 65, 67].forEach((n, k) => toc(13.125 + k * BEAT, n + 12, 0.32)); // 4 tocs (couches)
tone(stems.fx, 15.0, hz(72), 0.35, 0.18, { att: 0.02, rel: 0.25, fm: 2, fmRatio: 1.5, fmDecay: 3 }); tone(stems.fx, 15.12, hz(79), 0.3, 0.14, { att: 0.02, rel: 0.3 }); // send (quinte)
swell(stems.fx, 14.9, 15.6, 0.35, 800, 7000, false);
[72, 75, 77, 79, 80, 84].forEach((n, k) => tone(stems.fx, 16.875 + k * 0.29, hz(n), 0.05, 0.1, { rel: 0.25, decay: 8, pan: k % 2 ? 0.4 : -0.4 })); // pings de virages
bell(18.75, 77, 0.38, 1.2); bell(18.75 + BEAT / 2, 81, 0.38, 1.6);  // SIGNATURE fa → la
[19.22, 19.69, 20.16].forEach((t) => toc(t, 55, 0.22));  // haptiques chips d'état
bell(bar(12), 77, 0.28, 2.4, -0.2);                     // break
swell(stems.fx, 20.625 + BAR / 2, 22.5, 0.36, 500, 10000); // reverse cymbal
impact(22.5, 1);                                         // DROP 2
[0, 1, 2, 3].forEach((k) => bell(22.5 + k * BEAT, [72, 75, 77, 80][k], 0.12, 0.6, k % 2 ? 0.5 : -0.5)); // pings alertes
click(25.3, 0.4, 2800); bell(25.55, 84, 0.12, 0.5); bell(25.85, 84, 0.12, 0.5); // confirmer
swell(stems.fx, bar(16), bar(18) - 0.05, 0.3, 300, 8000); // montée 2 mesures
for (let k = 0; k < 8; k++) toc(bar(17) + k * BEAT / 2, 43 + k, 0.18); // toms
impact(31.875, 0.9);
[31.875, 32.813, 33.75].forEach((t, k) => { bell(t, 84 + k * 2, 0.22, 0.7); bell(t + 0.06, 91 + k * 2, 0.12, 0.5); }); // ka-ching cristallins
impact(35.625, 0.7); for (const n of [65, 69, 72, 77]) bell(35.625, n, 0.12, 1.4); // level up
swell(stems.fx, bar(21), bar(22) - BEAT / 2, 0.42, 300, 12000); // riser
for (let k = 0; k < 12; k++) noiseHit(stems.drums, bar(21) + k * BEAT / 3, 0.12, 0.08 + k * 0.022, "bp", 1800, 1, 0, 30); // roll en triolets
impact(39.375, 1.25);                                   // IMPACT FINAL
[77, 81, 84, 89].forEach((n, k) => bell(39.375 + k * BEAT, n, 0.3, 1.8, (k - 1.5) * 0.2)); // thème 4 notes
[77, 81, 84, 89].forEach((n, k) => bell(41.25 + k * BEAT, n - 12, 0.16, 1.6)); // reprise douce
click(43.125, 0.5, 2400); tone(stems.fx, 43.125, 60, 0.01, 0.4, { rel: 0.3, decay: 14 }); // CTA

// ---------- mixage ----------
// Montée filtrée : passe-bas sur batterie et basse de 300 Hz (M2) à 4 kHz (M6), ouvert après.
const lpOpen = (t) => t < bar(3) ? 300 : t < bar(7) ? 300 * (4000 / 300) ** ((t - bar(3)) / (bar(7) - bar(3))) : t < bar(12) || t >= bar(13) ? 16000 : 900;
sweepLP(stems.drums, lpOpen); sweepLP(stems.bass, (t) => Math.min(lpOpen(t), 2600));
sweepLP(stems.pad, (t) => t < bar(15) ? 1600 : 2600);
reverb(stems.pad, 0.35, 1.2); reverb(stems.lead, 0.32, 1.1); reverb(stems.fx, 0.18, 0.9);

const GAIN = { drums: 0.9, bass: 0.75, pad: 0.8, lead: 0.85, fx: 0.85, tick: 0.9 };
const L = new Float32Array(N), R = new Float32Array(N);
for (const [k, s] of Object.entries(stems)) for (let i = 0; i < N; i++) { L[i] += s.L[i] * GAIN[k]; R[i] += s.R[i] * GAIN[k]; }
// Silence garanti sur la dernière demi-seconde (après le dernier tick).
const fadeFrom = Math.round(44.62 * SR), fadeTo = Math.round(44.9 * SR);
for (let i = fadeFrom; i < N; i++) { const g = i >= fadeTo ? 0 : 1 - (i - fadeFrom) / (fadeTo - fadeFrom); L[i] *= g; R[i] *= g; }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const norm = 0.89 / peak;

// ---------- WAV 24 bits ----------
const out = Buffer.alloc(44 + N * 6);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 6, 4); out.write("WAVEfmt ", 8); out.writeUInt32LE(16, 16);
out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 6, 28); out.writeUInt16LE(6, 32); out.writeUInt16LE(24, 34);
out.write("data", 36); out.writeUInt32LE(N * 6, 40);
for (let i = 0; i < N; i++) for (const [c, buf] of [[0, L], [1, R]]) {
  const v = Math.max(-1, Math.min(1, Math.tanh(buf[i] * norm * 1.1) / Math.tanh(1.1))); out.writeIntLE(Math.round(v * 8388607), 44 + i * 6 + c * 3, 3);
}
writeFileSync(process.argv[2] || "spot.wav", out);
console.log("ok", DUR, "s, peak", peak.toFixed(3));
