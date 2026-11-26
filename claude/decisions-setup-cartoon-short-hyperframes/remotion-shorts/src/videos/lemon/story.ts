// "He Robbed Two Banks With Lemon Juice on His Face" (true story). Script, sources, shot plan: ~/claude-server/lemon-short/
// (SCRIPT.md, PLAN.md, words_index.txt). Every shot starts on a word of the chosen voice take (words.ts).
// Each place has its own origin 60 m apart; inside a place the camera is usually on the +z side looking -z (screen right = +x).
import type { LName } from "./lights";
import { getInputProps } from "remotion";
import { WF, TOTAL as TOT } from "./words";
export { WF };
export const FPS = 30;
export const TOTAL = TOT;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const duneY = (_x: number, _z: number) => 0; // build.ts contract (unused)
export const PARK: V3 = [0, 0, 9000]; export const BOSS0: V3 = [0, 0, 9000];

// ---------------- places ----------------
export const BANK: V3 = [0, 0, 0];       // bank A: counter front at z -1.5, tellers behind it, tall windows on the left wall
export const FLAT: V3 = [60, 0, 0];      // his flat, 1995
export const BANK2: V3 = [120, 0, 0];    // bank B (teal)
export const TVROOM: V3 = [180, 0, 0];   // the family watching the news
export const POLICE: V3 = [240, 0, 0];   // interrogation room
export const OFFICE: V3 = [300, 0, 0];   // the psychologist
export const HALL: V3 = [360, 0, 0];     // lecture hall
export const BAR: V3 = [420, 0, 0];      // karaoke bar
export const MUG: V3 = [480, 0, 0];      // mugshot wall
export const XRAY: V3 = [0, 1.6, -500];  // inserts: cards that fill the frame
/** bank A marks */
export const HERO: V3 = [-0.25, 0, -0.78];   // he stands in front of the counter, turned to the room
export const TELLER: V3 = [1.3, 0, -2.2];
export const BUDDY: V3 = [1.95, 0, -1.2];   // he leans over the counter on the right, scooping the drawer into the second bag
export const CCTV: V3 = [-0.95, 2.5, 0.55];   // the security camera hanging from the ceiling
export const COUNTER_Z = -1.5, COUNTER_Y = 1.05;

// ---------------- shots: each starts on a word ----------------
export type Light = LName;
export type ShotDef = { id: number; w: number; base: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const DEFS: [number, number, Light, { sunAz?: number; sunEl?: number }?][] = [
  [-1, 1, "bank", { sunAz: -120, sunEl: 42 }],  // He robbed TWO banks with LEMON JUICE on his face!
  [10, 2, "lamp"],                               // Pittsburgh, 1995. Someone gives him a TIP.
  [18, 3, "day"],                                // insert: lemon juice HIDES your face from cameras
  [25, 4, "lamp"],                               // so he TESTS it
  [29, 5, "lamp"],                               // he rubs lemon juice ALL over his face
  [37, 6, "lamp"],                               // he snaps a POLAROID of himself
  [43, 7, "lamp"],                               // the photo slides out. He's NOT in it
  [51, 8, "day"],                                // inserts: bad film? bad aim? NOBODY knows
  [57, 9, "lamp"],                               // to him, it's PROOF
  [61, 10, "bank", { sunAz: -120, sunEl: 42 }], // so he MARCHES into a bank. Face BARE
  [69, 11, "bank", { sunAz: -120, sunEl: 42 }], // he looks RIGHT into the camera (CCTV view)
  [75, 12, "bank", { sunAz: 120, sunEl: 40 }],  // then hits a SECOND bank
  [80, 13, "night"],                             // three months later, his face is on the evening NEWS
  [90, 14, "night"],                             // within an HOUR, he's in HANDCUFFS
  [96, 15, "lamp"],                              // he CAN'T believe it. "But I WORE the lemon juice!"
  [106, 16, "golden", { sunAz: -60, sunEl: 14 }], // a psychologist reads this and WONDERS
  [112, 17, "day"],                              // insert: SO bad you can't SEE you're bad
  [125, 18, "day", { sunAz: -110, sunEl: 50 }],  // he hands students a test. Logic. Grammar. Even JOKES
  [135, 19, "day"],                              // insert: beat only TWELVE out of a hundred
  [146, 20, "day", { sunAz: -110, sunEl: 50 }],  // then he asks them to guess. They say SIXTY-TWO
  [155, 21, "neon"],                            // Why? Picture karaoke night
  [159, 22, "neon"],                            // the WORST singer grabs the mic
  [165, 23, "neon"],                            // to HEAR that you're off-key, you need a GOOD ear
  [176, 24, "neon"],                            // with a good ear, he WOULDN'T be off-key
  [185, 27, "golden", { sunAz: -60, sunEl: 14 }], // today it has a NAME: the DUNNING-KRUGER effect (the two authors brandish their book / cover insert)
  [193, 25, "neon"],                              // so if you're sure you'd NEVER be that guy?
  [202, 26, "day", { sunAz: 160, sunEl: 35 }],                             // so was he. (mugshot)
];
export const SHOTS: ShotDef[] = DEFS.map(([w, base, light, sun], i) => ({ id: i + 1, w, base, a: w < 0 ? 0 : WF[w] - 2, b: 0, light, ...(sun ?? {}) }));
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
export const THUMB = SHOTS.length + 1;
SHOTS.push({ id: THUMB, w: -9, base: 1, a: 3000, b: 3001, light: "bank", sunAz: -120, sunEl: 42 });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 2];
export const OUT_TOTAL = TOTAL;
// moving crossfades, keyed by the shot's first word; the rest are cuts
const XFADE_W = new Set<number>([10, 57, 61, 96, 112, 135, 155, 185, 193, 80, 106, 125, 146, 165, 176]), XF = 8;
const XFADE_IDS = new Set(SHOTS.filter((s) => XFADE_W.has(s.w)).map((s) => s.id));
export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  if ((getInputProps() as { thumb?: boolean }).thumb) return [{ id: THUMB, alpha: 1, lf: 3000 }];
  const s = shotAt(F);
  const next = SHOTS[s.id];
  if (next && next.id !== THUMB && XFADE_IDS.has(next.id) && F >= next.a - XF / 2) return [{ id: s.id, alpha: 1, lf: F }, { id: next.id, alpha: smooth((F - (next.a - XF / 2)) / XF), lf: F }];
  const prev = SHOTS[s.id - 2];
  if (prev && XFADE_IDS.has(s.id) && F < s.a + XF / 2) return [{ id: prev.id, alpha: 1, lf: F }, { id: s.id, alpha: smooth((F - (s.a - XF / 2)) / XF), lf: F }];
  return [{ id: s.id, alpha: 1, lf: F }];
};

// ---------------- motion shared by camera, world and cast ----------------
export const S = (id: number) => SHOTS[id - 1];
export const U = (id: number, f: number) => f - S(id).a;
/** shot-local frame of word w for shot id */
export const WU = (id: number, w: number) => WF[w] - S(id).a;
/** first shot id playing a base */
export const idOf = (base: number) => SHOTS.find((s) => s.base === base)!.id;
export const flashAt = (_f: number) => 0;
/** a living flame or bulb: multiply a light colour by flick(u, i, 0.04-0.08) */
export const flick = (u: number, i: number, k: number) => 1 + k * (0.6 * Math.sin(u * 0.9 + i * 2.1) + 0.4 * Math.sin(u * 2.7 + i));
/** items appearing in a cascade: appearance 0..1 of item i starting at u0, one every `gap` frames, each over `dur` */
export const cascade = (u: number, u0: number, i: number, gap = 2.5, dur = 5) => Math.min(1, Math.max(0, (u - u0 - i * gap) / dur));
/** 0 -> 1 smoothly from u0 over n frames */
export const K = (u: number, u0: number, n: number) => smooth((u - u0) / n);
/** a quick overshoot pop 0 -> 1.15 -> 1 over n frames */
export const pop = (u: number, u0: number, n = 8) => { const x = clamp01((u - u0) / n); return x <= 0 ? 0 : x < 0.7 ? (x / 0.7) * 1.15 : 1.15 - 0.15 * ((x - 0.7) / 0.3); };

// ---- hook timing (film frames): the four images of shot 1 ----
/** wide on TWO, close on LEMON, the security camera after "face!" */
export const HOOK = { wide: WF[2] - 1, close: WF[5] - 3, cctv: WF[9] - 2 };
/** the security camera's swivel toward him (rad about y), and its REC light 0..1 */
export const cctvAt = (f: number) => ({ yaw: 1.1 * (1 - smooth((f - HOOK.cctv - 2) / 9)), rec: f >= HOOK.cctv + 8 ? (Math.floor((f - HOOK.cctv) / 4) % 2 ? 0.25 : 1) : 0.5 });
/** the witness of the hook's last image, a customer behind him */
export const WITNESS: V3 = [1.25, 0, 0.1];

// ---- flat marks (world): the sofa seat card, the buddy behind it, the kitchen table, where he stands ----
export const F = (x: number, y: number, z: number): V3 => [FLAT[0] + x, y, FLAT[2] + z];
export const SOFA = F(0.55, 0.3, -1.95), BUD2 = F(1.45, 0, -2.72), STAND = F(0.15, 0, -0.35), KT = F(-1.7, 0, 0.55), KHERO = F(-1.62, 0, 0.02);
/** the lemon on the chopping board (shot 4), the board's top */
export const BOARD_Y = 0.785, KLEM = F(-1.7, 0, 0.6);
/** where he holds the Polaroid at his chest while the photo comes out (shot 7) */
export const PC7 = F(0.36, 1.1, -0.12);

// ---- bank A, shot 10: his march from the street doors down the carpet; the queue at the rope ----
/** his z along the carpet at shot-10 frame u (x stays MX): outside until the doors burst open, then a brisk march */
export const MX = -0.1, marchZ = (u: number) => 5.5 - 0.075 * Math.max(0, u - 5);
export const QUEUE: V3[] = [[-1.65, 0, 3.6], [-1.75, 0, 2.8], [-1.62, 0, 2.0]];
/** bank B, shot 12: both run from the counter toward the doors; their z at shot-12 frame u */
export const runZ = (u: number) => -0.9 + 0.105 * u;

// ---- the family room (shot 13), the arrest in his flat (shot 14), the interrogation room (shot 15) ----
export const T = (x: number, y: number, z: number): V3 => [TVROOM[0] + x, y, TVROOM[2] + z];
export const Q = (x: number, y: number, z: number): V3 => [POLICE[0] + x, y, POLICE[2] + z];
/** the family on the sofa (sitting cards), the wall clock, the arrest mark in his flat */
export const FAM: V3[] = [T(-0.62, 0.3, 0.55), T(0.02, 0.3, 0.55), T(0.62, 0.3, 0.55)], TCLOCK = T(1.3, 1.95, -2.97), ARREST = F(-1.0, 0, 1.25);
/** interrogation: him seated behind the table (card base y), the two detectives */
export const SUSP = Q(0, 0.31, -0.85), DET: V3[] = [Q(-0.68, 0, -0.45), Q(0.7, 0, -0.35)];

// ---- the psychologist's office (16), the lecture hall (18, 20) ----
export const OF = (x: number, y: number, z: number): V3 => [OFFICE[0] + x, y, OFFICE[2] + z];
export const HA = (x: number, y: number, z: number): V3 => [HALL[0] + x, y, HALL[2] + z];
/** him at his desk (sitting card), his newspaper's place */
export const PSY = OF(0, 0.35, -1.42), NEWS0 = OF(0, 1.18, -1.0);
/** shot 27: the psychologist (left) and his student co-author (right) standing in front of the desk, their book between them */
export const DUN = OF(-0.36, 0, -0.2), KRU = OF(0.38, 0, -0.12);
/** shot 27: the shot-local frame of the cut to the cover insert (on "the", just before DUNNING-KRUGER) */
export const DKCUT = () => WF[190] - S(idOf(27)).a - 1;
/** the hall: tier i floor y = 0.32 i, desk edge z = 0.6 + i; the psychologist at the front, three students in tier 2 (sitting cards), where he stands among them in shot 20 */
export const PSYH = HA(-0.3, 0, 0.25), STU: V3[] = [HA(-1.15, 0.64 - 0.32, 2.95), HA(0.05, 0.64 - 0.32, 2.95), HA(1.2, 0.64 - 0.32, 2.95)], PSYH2 = HA(-1.75, 0.32, 1.9);

// ---- the karaoke bar (21-24), the mugshot wall (25-26) ----
export const BR = (x: number, y: number, z: number): V3 => [BAR[0] + x, y, BAR[2] + z];
export const MG = (x: number, y: number, z: number): V3 => [MUG[0] + x, y, MUG[2] + z];
/** the singer behind the mic on stage, the listener at the front table (standing behind it: base below the floor), the crowd behind their tables */
export const SING = BR(0.42, 0.4, -2.0), LISTEN = BR(-1.6, -0.3, 0.68), CROWD: V3[] = [BR(0.2, -0.3, 1.28), BR(1.8, -0.3, 0.58), BR(-1.75, -0.3, 2.38), BR(1.3, -0.3, 2.48), BR(-2.3, -0.3, 1.1)];
/** the lineup against the height chart */
export const LINE: V3[] = [BR(-0.95, 0.4, -2.0), BR(-0.15, 0.4, -2.0), BR(0.7, 0.4, -1.9)];
export const MUGP = MG(0.45, 0, -0.78);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const mx = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
/** a reveal: one move of `dur` frames from one image to another starting at s, then a very slow push-in */
export const rv = (p0: V3, l0: V3, p1: V3, l1: V3, f0 = 40, f1 = f0, s = 0, dur = 23, push = 0.0014, roll = 0) => (u: number): Cam => {
  const k = glide((u - s) / dur), pos = mx(p0, p1, k), look = mx(l0, l1, k), a = Math.max(0, u - s - dur) * push + Math.min(Math.max(0, u), s) * push * 0.8;
  return { pos: mx(pos, look, a), look, fov: f0 + (f1 - f0) * k, roll };
};
/** several reveals: poses P[j] = [pos, look, fov]; move j goes P[j] -> P[j+1] from frame St[j][0] over St[j][1] frames */
export const chain = (P: [V3, V3, number][], St: [number, number][], push = 0.0012) => (u: number): Cam => {
  let pos = P[0][0], look = P[0][1], fov = P[0][2];
  St.forEach(([s, d], j) => { const k = glide((u - s) / d); if (k > 0) { pos = mx(pos, P[j + 1][0], k); look = mx(look, P[j + 1][1], k); fov = fov + (P[j + 1][2] - fov) * k; } });
  const ls = St[St.length - 1], a = Math.max(0, u - ls[0] - ls[1]) * push + Math.min(Math.max(0, u), St[0][0]) * push * 0.8; // never still
  return { pos: mx(pos, look, a), look, fov, roll: 0 };
};
/** a card insert that fills the frame: steady push, gentle lateral drift */
export const card = (C: V3, d0 = 4.6, d1 = 4.2, dx = 0.05) => (u: number, d: number): Cam => { const x = Math.min(1, Math.max(0, u / Math.max(30, d))), k = 0.75 * x + 0.25 * glide(x); return { pos: [C[0] + dx * (1 - 2 * k), C[1], C[2] + d0 - (d0 - d1) * k], look: [C[0], C[1], C[2]], fov: 40, roll: 0 }; };
/** punch zoom: fov multiplier dropping over 4 frames at u0, then held (pass the shot-local frame) */
export const punch = (u: number, u0: number, k = 0.8) => 1 - (1 - k) * glide((u - u0) / 4);
const W = (base: number, w: number) => WU(idOf(base), w);
const H: V3 = HERO;
const hold = (C: V3, d = 3.2, h = 1.4): ((u: number, d: number) => Cam) => (u) => ({ pos: [C[0] + 0.6 - 0.003 * u, h + 0.15, C[2] + d - 0.006 * u], look: [C[0], h, C[2]], fov: 46, roll: 0 });
// built lazily: the word frames of a shot need SHOTS first
let CAMS: Record<number, (u: number, d: number) => Cam> | null = null;
const cams = (): Record<number, (u: number, d: number) => Cam> => CAMS ??= {
  // the hook in 4 images: close on him squeezing the lemon on his cheek, bag in hand / TWO: cut to the wide, the teller's hands up,
  // the buddy and the second bag, bills flying / LEMON: cut to his shining face, punch zoom on JUICE / after "face!": past the
  // security camera down on him waving at it
  1: (u) => {
    if (u < HOOK.wide) return { pos: [0.55 - 0.006 * u, 1.48 + 0.002 * u, 1.35 - 0.022 * u], look: [H[0] - 0.05, 1.24, H[2]], fov: 42, roll: -0.03 };
    if (u < HOOK.close) { const n = u - HOOK.wide, k = easeOut(n / 7); return { pos: [-0.75 - 0.2 * k - 0.004 * n, 1.25 + 0.1 * k, 2.4 + 0.7 * k - 0.006 * n], look: [0.5, 1.42, -1.3], fov: 51 + 5 * k, roll: 0.02 * (1 - k) }; }
    if (u < HOOK.cctv) { const n = u - HOOK.close, pz = punch(u, W(1, 6) - 5, 0.84); return { pos: [0.3 - 0.004 * n, 1.46, 1.05 - 0.008 * n], look: [H[0] + 0.03, 1.36, H[2]], fov: 40 * pz, roll: 0.025 }; }
    // from the side of the hall: the security camera (top right) swivels onto him, he waves up at it, a customer behind him gapes
    { const n = u - HOOK.cctv, k = easeOut(n / 8); return { pos: [-4.75 + 0.3 * k + 0.004 * n, 1.28 + 0.06 * k, 0.15 - 0.002 * n], look: [0, 1.72 + 0.06 * k, -0.28], fov: 53 - 4 * k, roll: -0.04 * (1 - k) }; }
  },
  // the window: Pittsburgh's yellow bridges at dusk / pan to the 1995 calendar / glide down to him on the sofa / punch on TIP
  2: (u) => { const c = chain([[F(-0.95, 1.5, -1.25), F(-1.25, 1.62, -3.3), 52], [F(0.4, 1.28, 0.3), F(0.85, 1.08, -2.2), 52]], [[W(2, 12) + 4, 26]], 0.0016)(u); // one slow move only: the window holds while the date card plays
    return { ...c, fov: c.fov * punch(u, W(2, 17) - 3, 0.88) }; },
  3: card(XRAY, 5.4, 4.85, 0.04),
  // low on the kitchen table: the lemon in front, him behind, pushing in
  4: (u) => { const k = u * 0.004; return { pos: [KT[0] + 0.78 - 0.5 * k, 1.0, KT[2] + 1.05 - 0.7 * k], look: [KT[0] + 0.06, 1.18, KT[2] - 0.25], fov: 56, roll: -0.02 }; },
  // his face: starts on the hands coming up, closes in on the scrubbing
  5: chain([[F(0.4, 1.36, 1.45), F(0.15, 1.26, -0.35), 44], [F(0.28, 1.45, 1.05), F(0.15, 1.38, -0.35), 42]], [[3, 22]], 0.0015),
  // three-quarter: arm out, the camera facing him; after the flash the lens drifts in on the dazzled face
  6: chain([[F(1.55, 1.4, 1.3), F(0.38, 1.5, -0.2), 52], [F(1.3, 1.42, 1.05), F(0.33, 1.48, -0.2), 50]], [[W(6, 40) - 2, 26]], 0.0016),
  // macro on the slot as the photo slides out / glide back to him flapping it / the photo to the lens: punch on NOT
  7: (u) => { const c = chain([[F(0.7, 1.3, 0.38), F(0.34, 1.08, -0.12), 38], [F(0.42, 1.42, 1.25), F(0.2, 1.36, -0.35), 44]], [[W(7, 46) + 2, 23]], 0.0014)(u);
    return { ...c, fov: c.fov * punch(u, W(7, 48) - 5, 0.82) }; },
  8: card(XRAY, 5.4, 4.85, -0.04),
  // low angle: he lifts the photo like a trophy
  9: (u) => { const k = u * 0.0035; return { pos: [STAND[0] + 0.5 - 0.3 * k, 0.62 + 0.2 * k, STAND[2] + 1.75 - 0.5 * k], look: [STAND[0] + 0.02, 1.55, STAND[2]], fov: 50 * punch(u, W(9, 60) - 4, 0.9), roll: 0.04 }; },
  // the doors burst open, he marches in / side tracking past the queue / his bare shining face coming at the lens, punch on BARE
  10: (u) => { if (u < W(10, 66) - 2) return { pos: [0.55, 0.78, 2.7 - 0.006 * u], look: [MX, 1.45, 5.2], fov: 50, roll: 0.03 };
    if (u < W(10, 67) - 2) { const z = marchZ(u); return { pos: [2.1, 1.3, z + 0.5], look: [MX - 0.6, 1.2, z - 0.15], fov: 50, roll: 0 }; }
    const z = marchZ(u), n = u - W(10, 67) + 2; return { pos: [MX + 0.05, 1.42, z - 2.15 - 0.004 * n], look: [MX, 1.32, z], fov: 48 * punch(u, W(10, 68) - 4, 0.78), roll: -0.02 }; },
  // the security monitor: the ceiling camera's wide view down on him; snap zoom on RIGHT
  11: (u) => { const z = 1 - 0.55 * glide((u - W(11, 71) + 4) / 4) + 0.35 * glide((u - W(11, 74) + 14) / 10); return { pos: [CCTV[0] + 0.05, CCTV[1] - 0.05, CCTV[2] - 0.25], look: [H[0] + 0.12 * (1 - z), 1.15 + 0.2 * (1 - z), H[2]], fov: 34 + 40 * z, roll: 0 }; },
  // bank B: low by the doors, they run at the lens with the bags
  12: (u) => ({ pos: [BANK2[0] + 0.25, 0.62, 3.7 - 0.004 * u], look: [BANK2[0] + 0.05, 1.3, runZ(u) - 0.5], fov: 54, roll: 0.03 }), 
  // the calendar's pages fly off / glide to the TV over the family's heads: his face on the news / reverse on the family: NEWS
  13: (u) => { if (u < W(13, 89) - 6) { const c = chain([[T(-1.1, 1.6, -1.6), T(-1.3, 1.6, -3), 46], [T(0.45, 1.78, 2.1), T(-0.04, 0.84, -2.5), 29]], [[W(13, 82) - 1, 22]], 0.0016)(u); return c; }
    const n = u - W(13, 89) + 6; return { pos: [TVROOM[0] + 0.15 - 0.002 * n, 1.1, -2.2 + 0.006 * n], look: [TVROOM[0], 0.86, 0.6], fov: 60 * punch(u, W(13, 89) - 4, 0.86), roll: 0 }; },
  // the mum grabs the phone / the wall clock: the minute hand whips round on HOUR / his flat: the cuffs snap on HANDCUFFS
  14: (u) => { if (u < W(14, 92) - 6) return { pos: T(-0.25, 1.3, -1.05 + 0.006 * u), look: T(-0.55, 1.15, 0.6), fov: 52, roll: 0.03 };
    if (u < W(14, 93) - 2) { const n = u - W(14, 92) + 6; return { pos: T(1.22, 1.93, -1.85 + 0.006 * n), look: TCLOCK, fov: 40, roll: -0.04 }; }
    const n = u - W(14, 93) + 2; return { pos: [ARREST[0] + 1.75 - 0.004 * n, 1.32, ARREST[2] + 0.9 - 0.006 * n], look: [ARREST[0], 1.12, ARREST[2] - 0.1], fov: 50 * punch(u, W(14, 95) - 4, 0.85), roll: 0 }; },
  // the print slides across the table into the light, punch on CAN'T / close on his face / wide: he jabs his cheek, the detectives
  15: (u) => { if (u < W(15, 98) - 2) return { pos: Q(0.3, 0.98, 0.95 - 0.004 * u), look: Q(0, 0.98, -0.6), fov: 46 * punch(u, W(15, 97) - 4, 0.8), roll: 0.02 };
    if (u < W(15, 100) - 3) { const n = u - W(15, 98) + 2; return { pos: Q(0.02, 1.24, -0.05 - 0.004 * n), look: Q(0, 1.2, -0.85), fov: 54, roll: -0.02 }; }
    const n = u - W(15, 100) + 3; return { pos: Q(0.85 - 0.004 * n, 1.95, 2.6 - 0.006 * n), look: Q(0, 1.15, -0.5), fov: 50 * punch(u, W(15, 102) - 4, 0.9), roll: 0 }; },
  // on the newspaper (raccord with the print) / it comes down: his face over it / WONDERS
  16: chain([[OF(0.05, 1.2, -0.3), OF(0, 1.15, -1.05), 42], [OF(0.35, 1.32, 0.75), OF(0, 1.2, -1.4), 44]], [[W(16, 108) - 4, 22]], 0.0018),
  17: card(XRAY, 5.4, 4.85, 0.04),
 
  // high from the back: the papers fly up the tiers / down to tier 2: tracking along three desks, Logic, Grammar, JOKES
  18: (u) => { if (u < W(18, 131) - 6) return { pos: HA(0.55 - 0.006 * u, 2.05 + 0.003 * u, -1.25 + 0.006 * u), look: HA(-0.35, 1.6, 3.0), fov: 56, roll: 0.03 };
    const xs = [STU[0][0], STU[1][0], STU[2][0]], k1 = glide((u - W(18, 132) + 8) / 12), k2 = glide((u - W(18, 134) + 10) / 12), x = xs[0] + (xs[1] - xs[0]) * k1 + (xs[2] - xs[1]) * k2, n = u - W(18, 131) + 6;
    return { pos: [x + 0.25, 1.98, HALL[2] + 1.35 + 0.004 * n], look: [x, 1.55, STU[0][2] - 0.1], fov: 50, roll: 0 }; },
  19: card(XRAY, 5.4, 4.85, 0.04),
  // over the psychologist's shoulder on the worst student: he writes his guess, holds up 62 / the ranking: his guess rockets to 62
  20: (u, d) => { if (u >= W(20, 154) - 3) return card(XRAY, 5.2, 4.85, -0.04)(u - W(20, 154) + 3, d - u + W(20, 154) - 3);
    return { pos: HA(-1.55, 1.8, 0.95 + 0.005 * u), look: [STU[0][0] + 0.05, 1.6, STU[0][2]], fov: 50 * punch(u, W(20, 154) - 7, 0.9), roll: -0.02 }; },
  // Why?: the empty mic in the spotlight / the bar lights up: the stage, the neon sign, the crowd
  21: chain([[BR(0.3, 1.62, -0.6), BR(0.05, 1.62, -1.75), 42], [BR(0.5, 2.7, 3.8), BR(0, 1.35, -1.5), 54]], [[W(21, 156) - 4, 22]], 0.0018),
  // low from the front row: he leaps on stage and grabs the mic / reverse from the stage on the crowd: mic!
  22: (u) => { if (u < W(22, 164) - 4) return { pos: BR(0.55 - 0.004 * u, 0.6, -0.35 - 0.004 * u), look: BR(0.1, 1.55, -1.95), fov: 54, roll: -0.04 };
    const n = u - W(22, 164) + 4; return { pos: BR(0.45, 1.75, -1.6 + 0.006 * n), look: BR(-0.3, 0.95, 1.4), fov: 48, roll: 0.03 }; },
  // close on his bliss / X-ray of his ear / the listener at her table, wincing: GOOD
  23: (u, d) => { if (u < W(23, 174) - 9) return card(XRAY, 5.3, 4.85, 0.03)(u, d);
    const n = u - W(23, 174) + 9; return { pos: BR(-1.32, 1.3, 1.95 - 0.005 * n), look: BR(-1.6, 1.12, 0.68), fov: 44 * punch(u, W(23, 174) - 4, 0.88), roll: 0 }; },
  // the stage: the listener sings it right, the bad singer baffled, the crowd cheering
  24: (u) => ({ pos: BR(0.75 - 0.004 * u, 1.35, 1.05 - 0.008 * u), look: BR(0.65, 1.6, -1.95), fov: 52 * punch(u, W(24, 182) - 4, 0.9), roll: 0 }),
  // along the lineup, singer, student, him: NEVER, he points at us
  25: (u) => { const k = glide((u - 2) / 26), x = LINE[0][0] + (LINE[2][0] - LINE[0][0]) * k; return { pos: [x + 0.2, 1.72, BAR[2] + 0.55 - 0.012 * u], look: [x, 1.68, -2.0], fov: 50 * punch(u, W(25, 198) - 4, 0.86), roll: 0 }; },
  // the mugshot
  // the two authors in front of the desk, the book between them; NAME: punch in / on "the": cut to the cover filling the frame
  27: (u, d) => { if (u >= DKCUT()) return card(XRAY, 5.3, 4.8, 0.04)(u - DKCUT(), d - DKCUT());
    return { pos: OF(0.22 - 0.003 * u, 1.3, 2.75 - 0.012 * u), look: OF(0.02, 1.2, -0.2), fov: 56 * punch(u, W(27, 189) - 3, 0.93), roll: 0 }; },
  26: (u) => ({ pos: MG(0.45, 1.38, 0.95 - 0.005 * u), look: MG(0.45, 1.3, -0.78), fov: 42, roll: 0 }),
};
let KICKS: Record<number, [number, number][]> | null = null;
export const kickAt = (id2: number, u: number) => {
  const s = S(id2), K2 = KICKS ??= { 1: [[W(1, 2) - 1, 1.3], [W(1, 5) - 2, 0.9], [W(1, 6) - 3, 1.2], [W(1, 9) - 2, 0.8]], 2: [[W(2, 17) - 2, 0.5]], 4: [[W(4, 27) - 2, 1.2]], 5: [[W(5, 33) - 2, 0.7]], 6: [[W(6, 40) - 2, 1.0]], 7: [[W(7, 48) - 2, 0.8]], 9: [[W(9, 60) - 2, 1.1]], 10: [[W(10, 63) - 3, 1.3], [W(10, 68) - 3, 0.8]], 11: [[W(11, 71) - 2, 0.6]], 12: [[W(12, 78) - 2, 1.2]], 13: [[W(13, 89) - 2, 0.9]], 14: [[W(14, 92) - 2, 0.6], [W(14, 95) - 2, 1.3]], 15: [[W(15, 97) - 2, 1.1], [W(15, 102) - 2, 0.9]], 16: [[W(16, 111) - 2, 0.5]], 18: [[W(18, 134) - 2, 0.8]], 19: [[W(19, 140) - 2, 1.2]], 20: [[W(20, 154) - 2, 1.2]], 22: [[W(22, 164) - 2, 1.3]], 23: [[W(23, 174) - 2, 0.7]], 24: [[W(24, 182) - 2, 1.0]], 25: [[W(25, 198) - 2, 1.0]], 27: [[W(27, 189) - 2, 1.0], [W(27, 191) - 2, 0.6]], 26: [[W(26, 204) - 2, 0.8]] };
  let a = 0;
  for (const [u0, g] of K2[s.base] ?? []) { const n = u - u0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
const CARDS = new Set([3, 8, 17, 19, 25]);
/** shot 20 cuts to the ranking card on SIXTY-TWO: no orbit there */
/** never still: every 3D shot slowly orbits its subject, about 7 degrees over the shot, alternating direction */
const orbit = (c: Cam, base: number, u: number, d: number): Cam => {
  if (CARDS.has(base) || base === 1 || base === 26 || (base === 20 && u >= W(20, 154) - 3) || (base === 23 && u < W(23, 174) - 9) || (base === 27 && u >= DKCUT())) return c; // the hook has its own moves inside each image
  const ang = (base % 2 ? 1 : -1) * 0.12 * (u / Math.max(30, d) - 0.5), dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(ang) - dz * Math.sin(ang), c.pos[1], c.look[2] + dx * Math.sin(ang) + dz * Math.cos(ang)] };
};
export const camAt = (id2: number, f: number): Cam => {
  const s = S(id2), u = f - s.a, c = orbit(cams()[s.base](u, Math.max(1, s.b - s.a)), s.base, u, s.b - s.a), a = kickAt(id2, u);
  if (!a) return c;
  return { ...c, look: [c.look[0], c.look[1] + 0.012 * a, c.look[2]], roll: c.roll + a * 0.012 };
};

// ---------------- lens blur per shot (px at 1080 wide) ----------------
const DOF: Record<number, number> = { 1: 14, 2: 10, 4: 13, 5: 15, 6: 12, 7: 14, 9: 10, 10: 9, 12: 8, 13: 10, 14: 11, 15: 11, 16: 11, 18: 9, 20: 10, 21: 9, 22: 10, 23: 12, 24: 9, 25: 9, 26: 8, 27: 11 };
const FOCUS: Record<number, (u: number) => V3> = {
  1: (u) => (u >= HOOK.wide && u < HOOK.close ? [0.4, 1.3, -1.0] : [H[0], 1.42, H[2]]),
  2: (u) => (u < W(2, 12) + 16 ? [-1.25 + FLAT[0], 1.6, -3.2] : [SOFA[0], 1.35, SOFA[2]]),
  4: () => [KLEM[0], 0.95, KLEM[2] - 0.2], 5: () => [STAND[0], 1.42, STAND[2]], 6: () => [STAND[0], 1.42, STAND[2]],
  7: (u) => (u < W(7, 46) + 6 ? PC7 : u < W(7, 48) - 6 ? [STAND[0], 1.4, STAND[2]] : [STAND[0] + 0.05, 1.38, STAND[2] + 0.8]),
  9: () => [STAND[0], 1.6, STAND[2]],
  13: (u) => (u < W(13, 82) + 4 ? T(-1.3, 1.6, -2.97) : u < W(13, 89) - 6 ? T(-0.04, 0.85, -2.4) : T(0, 1.0, 0.55)), 14: (u) => (u < W(14, 92) - 6 ? T(-0.62, 1.15, 0.55) : u < W(14, 93) - 2 ? TCLOCK : [ARREST[0], 1.0, ARREST[2]]),
  16: (u) => (u < W(16, 108) ? NEWS0 : [PSY[0], 1.27, PSY[2]]), 18: (u) => (u < W(18, 131) - 6 ? HA(0, 1.0, 1.6) : [STU[0][0], 1.4, STU[0][2]]), 20: () => [STU[0][0], 1.4, STU[0][2]],
  21: (u) => (u < W(21, 156) ? BR(0, 1.2, -1.75) : BR(0, 1.2, 0)), 22: (u) => (u < W(22, 164) - 4 ? [SING[0], 1.8, SING[2]] : BR(0, 1.1, 1.2)), 23: (u) => (u < 9 ? [SING[0], 1.85, SING[2]] : [LISTEN[0], 1.12, LISTEN[2]]), 24: () => BR(0.1, 1.6, -1.9), 25: (u) => [LINE[0][0] + (LINE[2][0] - LINE[0][0]) * glide((u - 2) / 26), 1.75, LINE[0][2]], 26: () => MG(0.45, 1.35, -0.78), 27: () => OF(0, 1.35, -0.2),
  15: (u) => (u < W(15, 98) - 2 ? Q(0, 1.0, -0.6) : Q(0, 1.2, -0.85)),
  10: (u) => [MX, 1.4, marchZ(u)], 12: (u) => [BANK2[0], 1.3, runZ(u)],
};
export const dofAt = (id2: number, f = 0) => { const s = S(id2), fn = FOCUS[s.base], u = f - s.a;
  const c = (DOF[s.base] ?? 0) * (s.base === 1 && u >= HOOK.wide && u < HOOK.close ? 0.3 : s.base === 1 && u >= HOOK.cctv ? 0.3 : s.base === 7 && u >= W(7, 46) + 6 ? 0.45 : (s.base === 20 && u >= W(20, 154) - 3) || (s.base === 23 && u < W(23, 174) - 9) || (s.base === 27 && u >= DKCUT()) ? 0 : 1); // the hook's wide image is nearly sharp front to back
  return { cInf: c, focus: fn ? (f2: number) => fn(f2 - s.a) : undefined as undefined | ((f: number) => V3) }; };

// ---------------- local lights (world.ts sends them to the shaders) ----------------
export type Loc = { p: V3; c: V3; r: number };
export const localsAt = (base: number, u = 0, _f = 0): Loc[] => {
  const out: Loc[] = [];
  if (base === 1 || base === 10 || base === 11) {
    // the pendant globes over the counter (warm), and the green banker lamp on it
    out.push({ p: [-0.6, 2.35, -1.2], c: [2.4, 1.9, 1.2].map((v) => v * flick(u, 1, 0.03)) as V3, r: 3.2 });
    out.push({ p: [1.6, 2.35, -1.2], c: [2.4, 1.9, 1.2].map((v) => v * flick(u, 2, 0.03)) as V3, r: 3.2 });
    out.push({ p: [0.95, 1.35, -1.75], c: [0.9, 1.9, 1.1], r: 1.3 });
  }
  if (base === 12) { // bank B: the alarm flashes red, a globe over the counter
    const on = Math.floor(u / 4) % 2 ? 0.25 : 1;
    out.push({ p: [BANK2[0] + 4.5, 3.0, -2.4], c: [3.5 * on, 0.25 * on, 0.2 * on], r: 6 });
    out.push({ p: [BANK2[0] - 0.6, 2.35, -1.2], c: [2.4, 1.9, 1.2], r: 3.2 });
  }
  if (base === 13) { // the TV's cold flicker on the family, a warm lamp far behind
    out.push({ p: T(0, 0.9, -2.2), c: [0.8, 1.3, 2.8].map((v) => v * flick(u, 3, 0.16)) as V3, r: 4.2 });
    out.push({ p: T(2.4, 1.5, -2.4), c: [2.6, 1.8, 0.8], r: 3 });
  }
  if (base === 14) { // the TV room, then his flat at night: red and blue police lights through the window
    const tv = u < W(14, 93) - 2;
    if (tv) { out.push({ p: T(0, 0.9, -2.2), c: [0.8, 1.3, 2.8].map((v) => v * flick(u, 3, 0.16)) as V3, r: 4.2 }); out.push({ p: T(2.4, 1.5, -2.4), c: [2.6, 1.8, 0.8], r: 3 }); }
    else { const ph = Math.floor(u / 4) % 2; out.push({ p: [ARREST[0] + 1.2, 1.6, ARREST[2] - 1.6], c: ph ? [3.4, 0.3, 0.3] : [0.3, 0.6, 3.6], r: 4.5 }); out.push({ p: F(-1.7, 1.85, 0.55), c: [2.2, 1.7, 1.0], r: 2.6 }); }
  }
  if (base === 15) { // the hot bulb over the table, a cold glow from the mirror
    out.push({ p: Q(0, 1.85, 0), c: [3.8, 3.2, 2.1].map((v) => v * flick(u, 5, 0.03)) as V3, r: 2.8 });
    out.push({ p: Q(-0.2, 1.6, -2.2), c: [0.4, 0.7, 0.9], r: 2.5 });
  }
  if (base === 16 || base === 27) { // the green banker's lamp on the desk, the low sun through the window
    out.push({ p: OF(0.5, 1.05, -0.95), c: [0.9, 2.4, 1.2], r: 1.8 }); out.push({ p: OF(2.2, 1.6, -0.6), c: [3.0, 2.0, 1.0], r: 3.8 });
  }
  if (base === 18 || base === 20) { // daylight from the tall windows across the tiers
    out.push({ p: HA(-3.8, 2.4, 2.8), c: [2.0, 1.9, 1.6], r: 5.5 });
  }
  if (base >= 21 && base <= 25) { // the bar: a pink spot on the stage, a cyan wash sweeping, warm candles
    const on = base === 21 && u < W(21, 157) - 4 ? 0.3 : 1, sw = Math.sin(u * 0.08);
    out.push({ p: BR(0.2, 2.6, -1.2), c: [3.2 * on, 0.8 * on, 2.4 * on], r: 3.6 });
    out.push({ p: BR(1.6 * sw, 2.4, 0.8), c: [0.4 * on, 2.2 * on, 2.6 * on], r: 4.5 });
    out.push({ p: BR(-1.2, 1.0, 1.2), c: [2.4, 1.4, 0.6], r: 2.5 });
  }
  if (base >= 2 && base <= 9 && !CARDS.has(base)) {
    // the flat: the mustard floor lamp (warm), the TV (cold blue, flickering), the kitchen pendant (warm)
    out.push({ p: F(2.15, 1.55, -2.55), c: [3.2, 2.1, 0.9].map((v) => v * flick(u, 4, 0.03)) as V3, r: 3.6 });
    out.push({ p: F(2.2, 0.85, -0.6), c: [0.7, 1.2, 2.6].map((v) => v * flick(u, 3, 0.14)) as V3, r: 3.4 });
    out.push({ p: F(-1.7, 1.85, 0.55), c: [2.6, 2.0, 1.2], r: 2.6 });
  }
  return out;
};
export const charAmb = (light: Light) => (light === "lamp" || light === "night" || light === "neon" ? 0.5 : 1);
