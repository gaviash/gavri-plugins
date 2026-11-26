// "He Heated His Kitchen With an Open Fridge" (invented story). Script, sources, shot plan: ~/claude-server/fridge-short/
// (SCRIPT.md, PLAN.md, words_index.txt). Every shot starts on a word of the chosen voice take (words.ts).
// The kitchen is at the origin: back wall at z -2.4 (window on its right), camera usually on the +z side looking -z,
// so screen right = +x. The fridge stands at FRIDGE, front toward +z, its back 0.5 m off the back wall.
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
export const KIT: V3 = [0, 0, 0];
export const FRIDGE: V3 = [-1.2, 0, -1.5];   // fridge 1 (the hero fridge), base centre
export const FRIDGE2: V3 = [0.4, 0, -0.95];  // the old fridge from the garage, dragged into the middle of the kitchen (shots 8-19)
export const HERO: V3 = [-0.3, 0, -0.5];   // where he stands in front of the open fridge
export const BACK_Z = -2.4;                   // back wall plane (inside face)
export const WIN_X0 = 0.5, WIN_X1 = 2.4, WIN_Y0 = 0.95, WIN_Y1 = 2.2; // the window in the back wall (wide: the fridge goes through it on its side)
export const GARAGE: V3 = [60, 0, 0];
export const XRAY: V3 = [0, 1.6, -500];       // inserts: cards that fill the frame
export const FW = 0.82, FD = 0.72, FH = 1.78; // fridge size (m)

// ---------------- shots: each starts on a word ----------------
export type Light = LName;
export type ShotDef = { id: number; w: number; base: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const DEFS: [number, number, Light, { sunAz?: number; sunEl?: number }?][] = [
  [-1, 1, "heat", { sunAz: 125, sunEl: 55 }],  // he HEATED his whole kitchen with an open FRIDGE
  [9, 2, "heat", { sunAz: 125, sunEl: 55 }],   // the hottest day of the summer... like an OVEN
  [24, 3, "heat", { sunAz: 160, sunEl: 50 }],  // he YANKS the door open (seen from inside the fridge)
  [39, 4, "heat", { sunAz: 125, sunEl: 55 }],  // cold air over his toes, ten GLORIOUS seconds, it WORKS
  [52, 5, "heat", { sunAz: 125, sunEl: 55 }],  // an hour later, the thermometer has gone UP
  [66, 6, "heat", { sunAz: 125, sunEl: 55 }],  // clearly, one fridge is not enough
  [72, 7, "lamp"],                              // the garage: he drags in the old fridge
  [82, 8, "heat", { sunAz: 125, sunEl: 55 }],  // and opens it TOO
  [86, 9, "heat", { sunAz: 125, sunEl: 55 }],  // both FREEZERS, he climbs inside, feet in the BUTTER
  [97, 10, "night"],                            // the motors hum all night
  [102, 11, "golden", { sunAz: 20, sunEl: 8 }], // by morning, the butter has MELTED
  [108, 12, "heat", { sunAz: 125, sunEl: 55 }], // how can a cold machine make a kitchen HOTTER?
  [117, 13, "day"],                             // X-ray: a fridge doesn't make cold, it moves HEAT
  [127, 14, "day"],                             // X-ray: grabs the heat inside, out the coils at the BACK
  [143, 15, "day"],                             // X-ray: door open, from the kitchen and right back IN
  [159, 16, "heat", { sunAz: 125, sunEl: 60 }], // sweeping crumbs from one side to the OTHER (top view)
  [172, 17, "lamp"],                            // the compressor runs nonstop, ELECTRICITY, extra heat
  [186, 18, "heat", { sunAz: 125, sunEl: 55 }], // his two fridges? two very expensive HEATERS
  [193, 19, "heat", { sunAz: 125, sunEl: 55 }], // he unplugs the spare and shoves the fridge's back out the WINDOW
  [207, 20, "heat", { sunAz: 125, sunEl: 55 }], // he seals the gap
  [211, 21, "summer"], // outside: now the heat goes OUTSIDE (sun behind the lens, screen left: a lit facade, raking shadows)
  [216, 22, "summer"],   // congratulations... the ugliest one ever
];
export const SHOTS: ShotDef[] = DEFS.map(([w, base, light, sun], i) => ({ id: i + 1, w, base, a: w < 0 ? 0 : WF[w] - 2, b: 0, light, ...(sun ?? {}) }));
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
export const THUMB = SHOTS.length + 1;
SHOTS.push({ id: THUMB, w: -9, base: 1, a: 3000, b: 3001, light: "heat", sunAz: 125, sunEl: 55 });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 2];
export const OUT_TOTAL = TOTAL;
// moving crossfades, keyed by the shot's first word; the rest are cuts (YANKS, the garage, the X-ray, congratulations)
const XFADE_W = new Set([9, 39, 52, 66, 82, 86, 97, 102, 127, 143, 159, 172, 186, 193, 207, 211]), XF = 8;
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
/** frame of word w in the film */
export const WFr = (w: number) => WF[w];
export const flashAt = (_f: number) => 0;
/** a living flame or bulb: multiply a light colour by flick(u, i, 0.04-0.08) */
export const flick = (u: number, i: number, k: number) => 1 + k * (0.6 * Math.sin(u * 0.9 + i * 2.1) + 0.4 * Math.sin(u * 2.7 + i));
/** items appearing in a cascade: appearance 0..1 of item i starting at u0, one every `gap` frames, each over `dur` */
export const cascade = (u: number, u0: number, i: number, gap = 2.5, dur = 5) => Math.min(1, Math.max(0, (u - u0 - i * gap) / dur));
/** 0 -> 1 smoothly from u0 over n frames */
export const K = (u: number, u0: number, n: number) => smooth((u - u0) / n);
/** a quick overshoot pop 0 -> 1.15 -> 1 over n frames */
export const pop = (u: number, u0: number, n = 8) => { const x = clamp01((u - u0) / n); return x <= 0 ? 0 : x < 0.7 ? (x / 0.7) * 1.15 : 1.15 - 0.15 * ((x - 0.7) / 0.3); };

// ---- the fridge state (world.ts poses the doors and glows, cast.ts the mist): film frame -> values ----
/** main door angle (rad, 0 shut .. ~1.9 wide open) of fridge 1 */
export const door1At = (f: number) => {
  if (f < WF[1]) return 0.35 + 1.45 * smooth(f / 9); // already swinging on frame 0: wide open by the strong word
  return 1.8 + 0.04 * Math.sin(f * 0.07);
};
/** freezer door (top) angle */
export const freezer1At = (f: number) => (f < WF[88] - 3 ? 0 : 1.6 * smooth((f - WF[88] + 3) / 5));
/** the old fridge's doors */
export const door2At = (f: number) => (f < WF[85] - 4 ? 0 : 1.75 * smooth((f - WF[85] + 4) / 7));
export const freezer2At = (f: number) => (f < WF[88] - 1 ? 0 : 1.6 * smooth((f - WF[88] + 1) / 5));
/** back-grille heat glow 0..1 (drives the emissive coils, the wall glow and the shimmer) */
export const heatAt = (f: number) => {
  if (f < WF[1] - 3) return 0.25;
  if (f < 900) return 0.55 + 0.45 * smooth((f - WF[1] + 3) / 4) * (f < WF[1] + 40 ? 1 : 0.8);
  return 0.85;
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const mx = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const off = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** a reveal: one move of `dur` frames from one image to another starting at s, then a very slow push-in */
const rv = (p0: V3, l0: V3, p1: V3, l1: V3, f0 = 40, f1 = f0, s = 0, dur = 23, push = 0.0014, roll = 0) => (u: number): Cam => {
  const k = glide((u - s) / dur), pos = mx(p0, p1, k), look = mx(l0, l1, k), a = Math.max(0, u - s - dur) * push + Math.min(Math.max(0, u), s) * push * 0.8;
  return { pos: mx(pos, look, a), look, fov: f0 + (f1 - f0) * k, roll };
};
/** several reveals: poses P[j] = [pos, look, fov]; move j goes P[j] -> P[j+1] from frame St[j][0] over St[j][1] frames */
const chain = (P: [V3, V3, number][], St: [number, number][], push = 0.0012) => (u: number): Cam => {
  let pos = P[0][0], look = P[0][1], fov = P[0][2];
  St.forEach(([s, d], j) => { const k = glide((u - s) / d); if (k > 0) { pos = mx(pos, P[j + 1][0], k); look = mx(look, P[j + 1][1], k); fov = fov + (P[j + 1][2] - fov) * k; } });
  const ls = St[St.length - 1], a = Math.max(0, u - ls[0] - ls[1]) * push + Math.min(Math.max(0, u), St[0][0]) * push * 0.8; // never still
  return { pos: mx(pos, look, a), look, fov, roll: 0 };
};
/** a card insert that fills the frame: steady push, gentle lateral drift */
const card = (C: V3, d0 = 4.6, d1 = 4.2, dx = 0.05) => (u: number, d: number): Cam => { const x = Math.min(1, Math.max(0, u / Math.max(30, d))), k = 0.75 * x + 0.25 * glide(x); return { pos: [C[0] + dx * (1 - 2 * k), C[1], C[2] + d0 - (d0 - d1) * k], look: [C[0], C[1], C[2]], fov: 40, roll: 0 }; };
/** punch zoom: fov multiplier dropping over 4 frames at u0, then held (pass the shot-local frame) */
const punch = (u: number, u0: number, k = 0.8) => 1 - (1 - k) * glide((u - u0) / 4);
/** a camera with a punch zoom on frame u0() */
const pz = (fn: (u: number, d: number) => Cam, u0: () => number, k: number) => (u: number, d: number): Cam => { const c = fn(u, d); return { ...c, fov: c.fov * punch(u, u0(), k) }; };
const W = (base: number, w: number) => WU(idOf(base), w);
const F1: V3 = FRIDGE, H: V3 = HERO;
// built lazily: the word frames of a shot need SHOTS first
let CAMS: Record<number, (u: number, d: number) => Cam> | null = null;
const cams = (): Record<number, (u: number, d: number) => Cam> => CAMS ??= {
  // the hook in 3 images: close past the door on him yanking it (punch on HEATED) / wide on "kitchen": the sun-baked room,
  // the glow behind the fridge / on FRIDGE+ the cat on top of the fridge, punch zoom on its face
  1: (u) => {
    const w4 = W(1, 4) - 2, w8 = W(1, 8) + 12;
    if (u < w4) { const n = u, pz = punch(u, W(1, 1) - 3, 0.84); const k = glide((u - W(1, 1) + 3) / 5); return { pos: [-0.62 - 0.004 * n + 0.42 * k, 1.42 + 0.12 * k, 1.15 - 0.012 * n], look: mx([-0.92, 1.18, -1.0], [-0.42, 1.55, -0.6], k), fov: 50 * pz, roll: 0 }; }
    { const k = glide((u - w4) / 16), n = Math.max(0, u - w4 - 16); return { pos: mx([-0.2, 1.54, 0.9], [0.7 - 0.006 * n, 1.36, 2.1 - 0.01 * n], k), look: mx([-0.42, 1.55, -0.6], [-0.85, 1.1, -1.3], k), fov: 50 + 2 * k, roll: 0 }; }
    void w8;
  },
  // 2: the window and the gloating sun (HOTTEST) -> down to him wilting by the stove; OVEN: a punch in
  2: pz(chain([[[1.0, 1.55, -0.55], [1.6, 1.72, BACK_Z], 44], [[0.75, 1.5, 0.85], [-0.12, 1.3, -1.15], 42]], [[W(2, 16) - 8, 24]]), () => W(2, 23) - 3, 0.82),
  // 3: from inside the fridge, between the shelves: the door flies open on YANKS, a push in on PLANTS
  3: chain([[[F1[0] - 0.22, 1.2, F1[2] + 0.3], [H[0], 1.45, H[2]], 60], [[0.6, 1.15, 2.0], [H[0], 0.85, H[2]], 48]], [[W(3, 32) - 20, 1]]), // a cut (no flying through him) to the wide for PLANTS
  // 4: low on his toes in the pouring mist -> up to his blissful face (TEN, GLORIOUS) -> back a little for the cheer on WORKS
  4: chain([[off(H, 0.55, 0.3, 0.8), off(H, 0, 0.15, 0), 46], [off(H, 0.4, 1.45, 1.7), off(H, 0, 1.42, 0), 44], [off(H, 0.65, 1.25, 2.35), off(H, 0, 1.1, 0), 46]], [[W(4, 46) - 14, 22], [W(4, 51) - 6, 14]]),
  // 5: the racing clock -> the thermometer and his waiting finger -> punch on UP -> back for the slump on DOWN
  5: chain([[[1.3, 2.2, -1.35], [1.5, 2.4, BACK_Z], 34], [[1.25, 1.55, 0.5], [0.4, 1.5, -2.0], 42], [[0.35, 1.75, -0.6], [0.2, 1.7, -2.2], 40], [[1.0, 1.55, 1.2], [0.45, 1.45, -1.7], 44]], [[W(5, 57) - 10, 22], [W(5, 63) - 6, 8], [W(5, 64) - 4, 14]]),
  // 6: his face, one finger -> closer on ENOUGH -> he turns and heads off
  6: chain([[off(H, 1.1, 1.5, 2.0), off(H, 0, 1.4, 0), 44], [off(H, 0.8, 1.55, 1.6), off(H, -0.15, 1.6, 0), 42], [off(H, 1.2, 1.45, 2.0), off(H, 0.5, 1.3, 0), 46]], [[W(6, 67) - 6, 16], [W(6, 71) + 10, 18]]),
  // 7: tracking the drag across the garage, rising a little
  7: (u) => { const x2 = GARAGE[0] + 0.6 - 0.018 * u; return { pos: [x2 + 0.7, 1.3, 2.9], look: [x2 - 0.5, 0.95, -0.2], fov: 50, roll: 0 }; },
  // 8: oblique on both fridges and him
  8: rv([-1.3, 1.7, 3.0], [-0.3, 1.0, -0.9], [-1.2, 1.6, 2.8], [-0.3, 1.0, -0.9], 54, 54, 0, 30), // from the handle side: his hand on it stays visible
  // 9: high wide on both freezers bursting -> low on him climbing in -> close on the butter
  9: chain([[[-0.2, 2.15, 2.65], [-0.45, 1.1, -1.1], 54], [[-0.65, 1.3, 1.6], [-1.15, 0.95, -1.05], 50], [[-0.95, 1.0, 0.5], [-1.5, 0.62, -0.88], 46]], [[W(9, 89) - 6, 20], [W(9, 96) - 14, 8]]),
  // 10: MOTORS: a glimpse of the humming compressor behind the wall, then the sleeper
  10: (u) => u < 16 ? { pos: [-0.75 + 0.004 * u, 0.55, -3.3 + 0.008 * u], look: [-1.1, 0.35, -1.95], fov: 46, roll: 0 } : rv([0, 1.45, 1.8], [-1.4, 1.0, -0.9], [-0.2, 1.4, 1.6], [-1.4, 1.0, -0.9], 48, 48, 0, 40)(u - 16),
  11: chain([[[0, 1.55, 1.8], [-1.4, 0.9, -0.9], 48], [[-1.0, 0.8, 0.1], [-1.6, 0.38, -0.86], 40], [[-0.2, 1.5, 1.6], [-1.4, 0.9, -0.9], 48]], [[W(11, 107) - 12, 6], [W(11, 107) + 12, 8]]), // MELTED: in on the butter, back to his face
  // 12: front on him, hand in the cold -> high on the hot gap behind the fridge for HOTTER
  // 12: front on him, hand in the cold -> through the wall to the blazing coils behind -> HOTTER+7: cut back to his face
  12: (u) => { const cut = W(12, 116) + 7; if (u >= cut) { const n = u - cut; return { pos: [0.45 - 0.003 * n, 1.45, 0.3 - 0.006 * n], look: [-0.7, 1.3, -1.4], fov: 44, roll: 0 }; }
    if (u >= 35) { const n = u - 35; return { pos: [-0.6 - 0.004 * n, 1.5, -4.4 + 0.01 * n], look: [-0.95, 1.1, -1.9], fov: 50, roll: 0 }; } // cut (not a fly-through) to the coils behind the wall
    return { pos: [0.45 - 0.002 * u, 1.45, 0.3 - 0.004 * u], look: [-0.7, 1.3, -1.4], fov: 44, roll: 0 }; },
  13: card(XRAY, 5.1, 4.85, 0.06),
  14: card(XRAY, 5.05, 4.8, -0.06),
  15: card(XRAY, 4.85, 5.1, 0.05),
  // 16: high oblique, tracking the crumbs across the floor
  16: (u) => { const s1 = W(16, 171) - 2, hx = -1.3 + 2.4 * smooth((u - 6) / (s1 - 6)) - 0.62, cx = hx + 0.10 - 0.125 * smooth((u - s1) / 10); return { pos: [cx + 0.25, 2.7, 1.25], look: [cx - 0.05, 0.6, -0.65], fov: 50, roll: 0 }; },
  // 17: the compressor in the gap -> the socket and the cord (ELECTRICITY) -> up on the flaring coils (EXTRA HEAT)
  17: chain([[[-0.75, 0.55, -3.3], [-1.1, 0.35, -1.95], 46], [[-0.15, 0.7, -3.2], [-0.95, 0.25, -2.2], 48], [[-0.9, 1.3, -3.9], [-1.2, 0.95, -1.9], 48]], [[W(17, 180) - 22, 14], [W(17, 184) - 8, 16]]),
  // 18: wide on both fridges -> in on him for EXPENSIVE; punch on HEATERS
  18: pz(chain([[[1.4, 1.8, 2.4], [-0.5, 1.1, -1.2], 54], [[0.2, 1.55, 1.65], [-0.35, 1.4, -0.6], 44]], [[W(18, 191) - 6, 20]]), () => W(18, 192) - 3, 0.85),
  // 19: the plug -> the shove across -> the window
  // 19: low on the plug and the spare -> one continuous shot following the push from behind his shoulder, to the window
  19: (u) => { const sv = W(19, 199), wn = W(19, 205), t = smooth((u - sv + 2) / (wn - sv + 2)), fx1 = F1[0] + (1.45 - F1[0]) * t, k = glide((u - sv + 21) / 15); // starts with his run
    const P0: Cam = { pos: [0.0, 1.4, 1.0], look: [1.85, 0.8, -1.1], fov: 54, roll: 0 }, p1: V3 = [0.25 * fx1 - 0.45, 2.3, 1.7], l1: V3 = [fx1 - 0.6, 1.05, -1.8]; // from the left wall along the back wall: the spare stays out of the line
    const run = Math.sin(Math.PI * k), lf = smooth((u - sv - 2) / 12), tip = 0.2 * Math.sin(Math.PI * lf);
    const go = smooth((u - sv + 18) / 12), hx = 1.56 + (F1[0] - 0.80 - 1.56) * go, hz = -1.42 + (-0.95 + 1.42) * go + 0.45 * Math.sin(Math.PI * go), me: V3 = [hx, 1.1, hz]; // the runner // the run: wider and aimed between him and his goal; the tip: aim left at his hands
    return { pos: mx(off(P0.pos, 0.003 * u, 0, -0.004 * u), p1, k), look: mx(off(mx(P0.look, l1, k), -tip - 0.4 * lf, 0, 0), me, run), /* lying: aim left with him as he steps back to push */ fov: 54 + 10 * run, roll: 0 }; }, // during the run the lens follows him
  20: rv([1.0, 1.65, 1.65], [1.35, 1.3, -2.3], [1.05, 1.6, 1.35], [1.35, 1.3, -2.3], 54, 52, 0, 30),
  // 21: outside, the fridge's back in the window -> rise with the hot arrow on OUTSIDE
  21: chain([[[3.0, 1.6, -6.4], [1.45, 1.5, BACK_Z], 50], [[2.6, 2.4, -7.2], [1.45, 1.7, BACK_Z], 50]], [[W(21, 215) - 10, 20]]),
  // 22: him on the lawn by his window-fridge -> pull back to the neighbour's AC -> wider for UGLIEST
  22: chain([[[2.5, 1.55, -7.0], [2.3, 1.35, -3.0], 46], [[2.75, 2.0, -11.0], [2.75, 1.6, -3.0], 60], [[2.3, 1.8, -8.2], [1.95, 1.35, -2.9], 54]], [[W(22, 221) - 14, 24], [W(22, 224) - 12, 26]]),
};
let KICKS: Record<number, [number, number][]> | null = null;
export const kickAt = (id2: number, u: number) => {
  const s = S(id2), K2 = KICKS ??= { 1: [[W(1, 1) + 1, 1.4]], 3: [[W(3, 26), 1]], 4: [[W(4, 51) - 1, 0.6]], 5: [[W(5, 63), 1]], 8: [[W(8, 85), 0.7]], 9: [[W(9, 96), 1]], 12: [[W(12, 116), 1]],
    17: [[W(17, 176), 0.6], [W(17, 184), 0.8]], 18: [[W(18, 192), 1.2]], 19: [[W(19, 205), 1.2]], 21: [[W(21, 215), 0.8]] };
  let a = 0;
  for (const [u0, g] of K2[s.base] ?? []) { const n = u - u0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
const CARDS = new Set([13, 14, 15]);
/** never still: every 3D shot slowly orbits its subject, about 7 degrees over the shot, alternating direction */
const orbit = (c: Cam, base: number, u: number, d: number): Cam => {
  if (CARDS.has(base) || base === 12 || base === 16) return c;
  const ang = (base % 2 ? 1 : -1) * 0.12 * (u / Math.max(30, d) - 0.5), dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(ang) - dz * Math.sin(ang), c.pos[1], c.look[2] + dx * Math.sin(ang) + dz * Math.cos(ang)] };
};
export const camAt = (id2: number, f: number): Cam => {
  const s = S(id2), u = f - s.a, c = orbit(cams()[s.base](u, Math.max(1, s.b - s.a)), s.base, u, s.b - s.a), a = kickAt(id2, u);
  if (!a) return c;
  return { ...c, look: [c.look[0], c.look[1] + 0.012 * a, c.look[2]], roll: c.roll + a * 0.012 };
};

// ---------------- lens blur per shot (px at 1080 wide) ----------------
const DOF: Record<number, number> = { 1: 14, 2: 10, 3: 6, 4: 2, 5: 12, 6: 12, 7: 8, 8: 4, 9: 8, 10: 6, 11: 10, 12: 6, 16: 0, 17: 12, 18: 6, 19: 8, 20: 10, 21: 6, 22: 5 };
const FOCUS: Record<number, (u: number) => V3> = {
  1: (u) => (u < W(1, 4) - 2 ? [H[0], 1.45, H[2]] : [-0.8, 1.2, -1.2]),
};
export const dofAt = (id2: number) => { const s = S(id2), fn = FOCUS[s.base]; return { cInf: DOF[s.base] ?? 0, focus: fn ? (f: number) => fn(f - s.a) : undefined as undefined | ((f: number) => V3) }; };

// ---------------- local lights (world.ts sends them to the shaders) ----------------
export type Loc = { p: V3; c: V3; r: number };
/** the open fridge's cold interior light, the hot glow off the back grille, the oven */
export const localsAt = (base: number, u = 0, f = 0): Loc[] => {
  const out: Loc[] = [];
  const kitchen = base <= 12 || base >= 16 && base <= 20;
  if (kitchen && base !== 7 && base !== 17) {
    const d = base === 1 ? door1At(f) : 1.8;
    if (d > 0.3) out.push({ p: [F1[0] + 0.1, 1.25, F1[2] + FD / 2 + 0.25], c: [0.9, 1.6, 2.4].map((v) => v * Math.min(1, (d - 0.3) / 0.8) * flick(u, 1, 0.03)) as V3, r: 2.6 });
    const h = base === 1 ? heatAt(f) : 0.85;
    out.push({ p: [F1[0], 0.9, BACK_Z + 0.12], c: [3.2 * h, 1.1 * h, 0.35 * h].map((v) => v * flick(u, 2, 0.06)) as V3, r: 2.2 });
  }
  if (base === 7) out.push({ p: [GARAGE[0] + 0.8, 2.3, GARAGE[2] - 1.2], c: [2.6, 2.2, 1.6], r: 6 });
  if (base === 21 || base === 22) out.push({ p: [1.45, 1.35, BACK_Z - 0.55], c: [3.0, 1.15, 0.38].map((v) => v * flick(u, 4, 0.06)) as V3, r: 2.8 }); // the hot coils light the facade orange
  if (base === 17) out.push({ p: [F1[0], 0.6, BACK_Z + 0.15], c: [3.0, 1.0, 0.3].map((v) => v * flick(u, 3, 0.08)) as V3, r: 2.0 });
  return out;
};
export const charAmb = (light: Light) => (light === "lamp" || light === "night" ? 0.5 : 1);
