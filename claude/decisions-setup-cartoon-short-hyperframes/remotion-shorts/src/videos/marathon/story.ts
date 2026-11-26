// "He Won Olympic Gold on Rat Poison": the 1904 Olympic marathon, told through Thomas Hicks alone. Script and sources: ~/claude-server/marathon-short/SCRIPT.md.
// Every shot starts on a word of the chosen voice take (words.ts, generated): a take change only reruns gen_words.py.
// Places are far apart in one world. The lens mostly looks +z, so world +x is screen LEFT and runners heading -x go screen RIGHT.
import { getInputProps } from "remotion";
import { WF, TOTAL as TOT } from "./words";
export const FPS = 30;
export const TOTAL = TOT;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const segT = (t: number, f0: number, f1: number) => smooth((t - f0 / FPS) / ((f1 - f0) / FPS));
export const duneY = (_x: number, _z: number) => 0; // build.ts contract (coast, unused here)
export const PARK: V3 = [0, 0, 5000]; export const BOSS0: V3 = [0, 0, 5000];

// ---------------- places ----------------
export const ROAD_W = 7;                     // the road runs along x at z 0
export const WELL: V3 = [-60, 0, 3.2];       // the one well on the road
export const EVE: V3 = [300, 0, 0];          // the stretch Hicks runs at golden hour
export const STAD: V3 = [0, 0, -760];        // finish line on the stadium track, track along x, stand toward +z
export const DESK: V3 = [0, 0, -1300];       // Lucas's study

// ---------------- shots: each starts on a word ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; base: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const G = { sunAz: 125, sunEl: 13 };
// film = list of shots; each starts on a word and plays one scene (its camera in CAMS, its action in cast.ts), a scene can be played twice
const DAY_STAND = { sunAz: 150, sunEl: 42 }, CAR_SUN = { sunAz: 215, sunEl: 40 }, ROOM = { sunAz: 165, sunEl: 28 };
const DEFS: [number, number, Light, { sunAz?: number; sunEl?: number }?][] = [
  [-1, 3, "golden", G], [3, 43, "day", DAY_STAND], [5, 23, "golden", G], [7, 50, "golden", G], // this man won Olympic gold / on rat poison / he jolts
  [8, 20, "golden", G],                                                           // his name is Thomas Hicks
  [13, 4, "day", DAY_STAND], [20, 5, "day"], [22, 6, "day", { sunAz: 110 }], [24, 44, "day", { sunAz: 140, sunEl: 40 }], // the race: heat, dust, the well
  [27, 19, "golden", G], [31, 46, "golden", G],                                   // in the lead / barely runs
  [36, 21, "golden", G],                                                          // water? no
  [44, 22, "golden", G], [50, 23, "golden", G], [53, 46, "golden", G],            // rat poison, tiny dose, keeps him going
  [57, 24, "golden", G], [62, 25, "golden", G],                                   // lie down? no
  [65, 26, "golden", G], [71, 49, "golden", G], [74, 27, "golden", G],                                   // the other runner, Hicks almost collapses
  [77, 7, "day", { sunAz: 140, sunEl: 40 }], [82, 1, "day", CAR_SUN],             // a cheat: he rode in a car
  [87, 47, "golden", G], [97, 46, "golden", G],                                   // hears he's out, runs again
  [101, 28, "golden", G], [103, 29, "golden", G],                                 // more poison, brandy
  [105, 30, "golden", G], [108, 31, "golden", G],                                 // twenty miles away
  [114, 48, "golden", { sunAz: 140, sunEl: 20 }], [120, 32, "golden", { sunAz: 140, sunEl: 20 }], // the stadium, he wins
  [126, 33, "golden", { sunAz: 140, sunEl: 20 }],                                 // the trophy, too weak
  [137, 37, "golden", G], [144, 38, "golden", ROOM], [147, 39, "golden", { sunAz: 165, sunEl: 40 }], [150, 40, "golden", ROOM], [152, 41, "golden", { sunAz: 165, sunEl: 40 }], // the book, the quotation
];
export const SHOTS: ShotDef[] = DEFS.map(([w, base, light, sun], i) => ({ id: i + 1, base, a: w < 0 ? 0 : WF[w] - 2, b: 0, light, ...(sun ?? {}) }));
SHOTS[3].a = WF[7] + 14; // the jolt comes after "poison", in the silence
SHOTS.push({ id: SHOTS.length + 1, base: 42, a: WF[WF.length - 1] + 36, b: TOTAL, light: "golden", sunAz: 140, sunEl: 20 }); // the empty road, after the quotation has been read
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
// the thumbnail, off the timeline: inputProps {"thumb":true}
export const THUMB = SHOTS.length + 1;
SHOTS.push({ id: THUMB, base: 60, a: 3000, b: 3001, light: "golden", sunAz: 150, sunEl: 22 });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const OUT_TOTAL = TOTAL;
export const FLASH_OUT = -100;
export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => (
  (getInputProps() as { thumb?: boolean }).thumb ? [{ id: THUMB, alpha: 1, lf: 3000 }] : [{ id: shotAt(F).id, alpha: 1, lf: F }]);

// ---------------- motion shared by camera and cast ----------------
export const S = (id: number) => SHOTS[id - 1];
export const U = (id: number, f: number) => f - S(id).a;
export const RUN = 2.7 / FPS;  // m per frame
/** Lorz's car in the hook, shot 1: drives at the lens along the road */
export const car1 = (u: number) => 6 - 0.15 * u;

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const mx = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
/** a gentle move through the whole shot, lateral parallax by default */
const mv = (p0: V3, l0: V3, p1: V3, l1: V3, f0 = 40, f1 = f0, roll = 0) => (u: number, d: number): Cam => {
  const k = glide(u / d) * 0.6 + clamp01(u / d) * 0.4;
  return { pos: mx(p0, p1, k), look: mx(l0, l1, k), fov: f0 + (f1 - f0) * k, roll };
};
const off = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
// the punch-in on the vial lands one word after the shot's start
const PUNCH23 = (_u: number, d: number) => Math.min(d - 8, 9);
const CAMS: Record<number, (u: number, d: number) => Cam> = {
  1: (u) => { const x = car1(u); return { pos: [x - 6.0 + 0.03 * u, 1.05, -3.3], look: [x + 0.2, 1.42, -0.2], fov: 40, roll: 0 }; },
  3: mv(off(EVE, 0.3, 1.5, -3.2), off(EVE, 0.12, 1.44, 0.3), off(EVE, 0.15, 1.5, -2.9), off(EVE, 0.1, 1.46, 0.3), 36),
  4: mv(off(STAD, 5, 1.4, -9.5), off(STAD, 2, 2.2, 3), off(STAD, 2.8, 1.2, -7), off(STAD, 1.6, 1.9, 3), 42, 40),
  5: mv([3.05, 1.45, 0.7], [2.5, 1.5, 3.4], [2.85, 1.45, 1.0], [2.5, 1.62, 3.4], 40),
  6: (u) => ({ pos: [-9 - 0.02 * u, 1.3, -3.2], look: [0 - 0.05 * u, 1.4, 0.6], fov: 42, roll: 0 }),
  7: mv([1.5, 1.35, -5.6], [1.0, 1.3, 0.4], [1.2, 1.35, -5.2], [1.05, 1.35, 0.4], 38),
  19: mv(off(EVE, -23.0, 2.1, -6.5), off(EVE, -18.3, 1.15, 0), off(EVE, -19.9, 1.45, -4.6), off(EVE, -18.8, 1.15, 0), 40, 38),
  20: mv(off(EVE, 1.2, 1.5, -3.4), off(EVE, 0, 1.45, 0), off(EVE, 0.6, 1.5, -2.9), off(EVE, 0.1, 1.55, 0), 36),
  21: mv(off(EVE, -1.0, 1.45, -3.9), off(EVE, -0.5, 1.35, 0.3), off(EVE, -0.25, 1.45, -3.6), off(EVE, -0.6, 1.45, 0.3), 40),
  22: mv(off(EVE, 0.95, 1.5, -3.6), off(EVE, 0.32, 1.32, 0.4), off(EVE, 0.6, 1.5, -3.2), off(EVE, 0.32, 1.38, 0.4), 38),
  23: (u, d) => { const p = PUNCH23(u, d); return u < p ? mv(off(EVE, 0.62, 1.5, -1.25), off(EVE, 0.46, 1.42, 0.35), off(EVE, 0.52, 1.5, -1.0), off(EVE, 0.44, 1.42, 0.35), 36)(u, Math.max(1, p)) : mv(off(EVE, 0.28, 1.34, -0.8), off(EVE, 0.26, 1.28, 0.35), off(EVE, 0.27, 1.34, -0.65), off(EVE, 0.26, 1.28, 0.35), 34)(u - p, Math.max(1, d - p)); },
  24: mv(off(EVE, -6.6, 0.9, -3.2), off(EVE, -6.0, 0.9, 0), off(EVE, -6.5, 0.78, -2.6), off(EVE, -6.0, 0.78, 0), 40),
  25: mv(off(EVE, -6.1, 1.4, -4.5), off(EVE, -6.0, 1.1, 0), off(EVE, -6.35, 1.4, -4.2), off(EVE, -6.05, 1.25, 0), 40),
  26: (u) => ({ pos: [EVE[0] - 8.2 - 0.03 * u, 1.25, -4.9], look: [EVE[0] - 9.2 - 0.03 * u, 1.25, 0.3], fov: 40, roll: 0 }),
  27: mv(off(EVE, -10.0, 1.4, -3.5), off(EVE, -10.05, 1.15, 0), off(EVE, -10.2, 1.35, -3.2), off(EVE, -10.1, 1.0, 0), 38),
  28: mv(off(EVE, 0.95, 1.5, -3.6), off(EVE, 0.32, 1.32, 0.4), off(EVE, 0.6, 1.5, -3.2), off(EVE, 0.32, 1.38, 0.4), 38),
  29: mv(off(EVE, 6.36, 1.5, -2.1), off(EVE, 6.28, 1.46, 0.2), off(EVE, 6.3, 1.5, -1.8), off(EVE, 6.28, 1.48, 0.2), 38),
  30: (u) => ({ pos: [EVE[0] - 14 + 0.12 * Math.sin(u * 0.2), 1.6, -2.1], look: [EVE[0] - 14, 1.55, 0], fov: 36, roll: 0.05 * Math.sin(u * 0.13) }),
  31: mv(off(EVE, -14.05, 1.5, -5.6), off(EVE, -14.2, 1.85, 0), off(EVE, -13.85, 1.5, -5.2), off(EVE, -14.2, 1.95, 0), 42),
  32: mv(off(STAD, -1.5, 1.35, -4.4), off(STAD, 0.1, 1.2, 0.5), off(STAD, -1.3, 1.3, -3.9), off(STAD, -0.2, 1.2, 0.5), 40),
  33: mv(off(STAD, -10.2, 1.45, 1.9), off(STAD, -10.75, 1.05, 6.4), off(STAD, -10.55, 1.4, 3.2), off(STAD, -10.75, 1.15, 6.4), 40),
  37: mv(off(EVE, 0.72, 1.55, -1.9), off(EVE, 0.72, 1.5, 0.4), off(EVE, 0.72, 1.55, -1.4), off(EVE, 0.72, 1.5, 0.4), 36),
  38: mv(off(DESK, 1.6, 1.5, -3.6), off(DESK, 0, 1.15, 0.2), off(DESK, 1.0, 1.45, -3.2), off(DESK, 0, 1.2, 0.2), 40),
  39: mv(off(DESK, 0.12, 1.75, -0.4), off(DESK, 0.08, 0.81, -0.32), off(DESK, 0.09, 1.6, -0.38), off(DESK, 0.08, 0.81, -0.32), 40),
  40: mv(off(DESK, -0.5, 1.55, -2.0), off(DESK, 0, 1.45, 0.25), off(DESK, -0.2, 1.55, -1.6), off(DESK, 0.05, 1.5, 0.25), 38),
  41: mv(off(DESK, -0.43, 1.74, -0.63), off(DESK, -0.43, 0.81, -0.6), off(DESK, -0.43, 1.62, -0.62), off(DESK, -0.43, 0.81, -0.6), 44),
  42: mv(off(STAD, -10.6, 1.4, 2.7), off(STAD, -10.68, 1.3, 6.4), off(STAD, -10.6, 1.4, 3.3), off(STAD, -10.68, 1.25, 6.4), 38), // the last image: Hicks in his chair, the gold beside him
  60: () => ({ pos: [EVE[0] + 0.05, 1.5, -2.35], look: [EVE[0] + 0.03, 1.55, 0.3], fov: 40, roll: 0 }),
  49: mv(off(EVE, -11.2, 1.5, -2.9), off(EVE, -11.6, 1.45, 0), off(EVE, -11.5, 1.5, -2.5), off(EVE, -11.75, 1.5, 0), 38),
  50: mv(off(EVE, 0.35, 1.5, -2.8), off(EVE, 0.28, 1.46, 0.3), off(EVE, 0.3, 1.5, -2.5), off(EVE, 0.26, 1.5, 0.3), 36),
  43: mv(off(STAD, 1.0, 1.25, -4.4), off(STAD, 0.15, 2.05, 2), off(STAD, 0.5, 1.2, -3.6), off(STAD, 0.15, 2.15, 2), 42), // the gold, high up, the stand behind
  44: mv([-58.2, 1.35, -1.4], [-59.9, 1.05, 3.2], [-58.9, 1.35, -1.1], [-60.0, 1.1, 3.2], 40), // the one well
  46: (u) => { const x = EVE[0] - 28 - RUN * 0.6 * u; return { pos: [x + 0.2, 1.05, -3.6], look: [x - 0.1, 1.15, 0], fov: 40, roll: 0 }; }, // tracking beside Hicks
  47: mv(off(EVE, -0.2, 1.45, -3.6), off(EVE, -0.5, 1.4, 0.3), off(EVE, -0.5, 1.45, -3.3), off(EVE, -0.52, 1.46, 0.3), 38),
  48: (u) => { const x = STAD[0] + 7 - RUN * 0.55 * u; return { pos: [x - 1.6, 1.35, STAD[2] - 4.0], look: [x - 0.2, 1.45, STAD[2] + 0.8], fov: 40, roll: 0 }; },
};
export const kickAt = (id: number, u: number) => {
  // brief impacts: the starter's pistol, the engine dying, the tape
  const K: Record<number, [number, number][]> = { 4: [[28, 1.1]] };
  let a = 0;
  for (const [u0, g] of K[S(id).base] ?? []) { const n = u - u0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const s = S(id), u = f - s.a, c = CAMS[s.base](u, Math.max(1, s.b - s.a)), a = kickAt(id, u);
  if (!a) return c;
  return { ...c, look: [c.look[0], c.look[1] + 0.02 * a, c.look[2]], roll: c.roll + a * 0.005 };
};

// ---------------- lens blur per shot (px at 1080 wide): close-ups blurred, wides sharp ----------------
const DOF: Record<number, number> = { 1: 7, 3: 13, 4: 0, 5: 14, 6: 4, 7: 9, 19: 0, 20: 11, 21: 9, 22: 11, 23: 15, 24: 11, 25: 9, 26: 6, 27: 13, 28: 11, 29: 12, 30: 13, 31: 8, 32: 7, 33: 9, 37: 14, 38: 8, 39: 6, 40: 10, 41: 5, 42: 0, 43: 7, 44: 9, 46: 8, 47: 9, 48: 7, 49: 12, 50: 13, 60: 12 };
export const dofAt = (id: number) => ({ cInf: DOF[S(id).base] ?? 0, focus: undefined as undefined | ((f: number) => V3) });

