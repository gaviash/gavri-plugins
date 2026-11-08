// "He Won Olympic Gold on Rat Poison": the 1904 Olympic marathon, told through Thomas Hicks alone. Script and sources: ~/claude-server/marathon-short/SCRIPT.md.
// Every shot starts on a word of the chosen voice take (words.ts, generated): a take change only reruns gen_words.py.
// Places are far apart in one world. The lens mostly looks +z, so world +x is screen LEFT and runners heading -x go screen RIGHT.
import { getInputProps } from "remotion";
import { WF, XW, TOTAL as TOT } from "./words";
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
export const LAB: V3 = [0, 1.6, -2000];      // the X-ray insert: a card that fills the frame

// ---------------- shots: each starts on a word ----------------
export type Light = "day" | "golden" | "lamp";
export type ShotDef = { id: number; base: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const G = { sunAz: 125, sunEl: 13 };
// film = list of shots; each starts on a word and plays one scene (its camera in CAMS, its action in cast.ts), a scene can be played twice
const DAY_STAND = { sunAz: 150, sunEl: 42 }, CAR_SUN = { sunAz: 215, sunEl: 40 }, ROOM = { sunAz: 165, sunEl: 28 };
const DEFS: [number, number, Light, { sunAz?: number; sunEl?: number }?][] = [
  [-1, 3, "golden", G], [3, 43, "day", DAY_STAND], [5, 23, "golden", G], [7, 50, "golden", G], // this man won Olympic gold / on rat poison / he jolts
  [8, 20, "golden", G],                                                           // his name is Thomas Hicks
  [13, 4, "day", DAY_STAND], [20, 5, "day"], [22, 6, "day", { sunAz: 110 }], [24, 44, "day", { sunAz: 140, sunEl: 40 }], // the race: heat, dust, the well
  [27, 19, "golden", G], [31, 46, "golden", G],                                   // in the lead / barely runs
  [36, 21, "day", { sunAz: 120, sunEl: 34 }],                                                          // water? no
  [44, 22, "golden", G], [1000, 70, "lamp", G], [1008, 71, "lamp", G], [1018, 72, "golden", G], [50, 23, "golden", G], [53, 46, "golden", G],            // rat poison, tiny dose, keeps him going
  [57, 24, "golden", G], [62, 25, "golden", G],                                   // lie down? no
  [65, 26, "golden", G], [71, 49, "golden", G], [74, 27, "golden", G],                                   // the other runner, Hicks almost collapses
  [77, 7, "day", { sunAz: 140, sunEl: 40 }], [82, 1, "day", CAR_SUN],             // a cheat: he rode in a car
  [87, 47, "golden", G], [97, 46, "golden", G],                                   // hears he's out, runs again
  [101, 28, "golden", G], [103, 29, "golden", G],                                 // more poison, brandy
  [105, 30, "golden", G], [108, 31, "golden", G],                                 // twenty miles away
  [114, 48, "golden", { sunAz: 140, sunEl: 20 }], [120, 32, "golden", { sunAz: 140, sunEl: 20 }], // the stadium, he wins
  [126, 33, "golden", { sunAz: 140, sunEl: 20 }],                                 // the trophy, too weak
  [137, 37, "golden", G], [144, 38, "lamp", ROOM], [147, 39, "lamp", { sunAz: 165, sunEl: 40 }], [150, 40, "lamp", ROOM], [152, 41, "lamp", { sunAz: 165, sunEl: 40 }], // the book, the quotation
];
export const SHOTS: ShotDef[] = DEFS.map(([w, base, light, sun], i) => ({ id: i + 1, base, a: w < 0 ? 0 : (w >= 1000 ? XW[w - 1000] : WF[w]) - 2, b: 0, light, ...(sun ?? {}) }));
SHOTS[3].a = WF[7] + 14; // the jolt comes after "poison", in the silence
SHOTS.push({ id: SHOTS.length + 1, base: 42, a: WF[WF.length - 1] + 36, b: TOTAL, light: "golden", sunAz: 140, sunEl: 20 }); // the empty road, after the quotation has been read
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
// the thumbnail, off the timeline: inputProps {"thumb":true}
export const THUMB = SHOTS.length + 1;
SHOTS.push({ id: THUMB, base: 60, a: 3000, b: 3001, light: "golden", sunAz: 150, sunEl: 22 });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const OUT_TOTAL = TOTAL;
export const FLASH_OUT = -100;
// shots entered through a crossfade, with both cameras still moving (bases)
const XFADE_IN = new Set([38, 70, 72]), XF = 8;
export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  if ((getInputProps() as { thumb?: boolean }).thumb) return [{ id: THUMB, alpha: 1, lf: 3000 }];
  const s = shotAt(F);
  const next = SHOTS[s.id];
  if (next && next.id !== THUMB && XFADE_IN.has(next.base) && F >= next.a - XF / 2) return [{ id: s.id, alpha: 1, lf: F }, { id: next.id, alpha: smooth((F - (next.a - XF / 2)) / XF), lf: F }];
  const prev = SHOTS[s.id - 2];
  if (prev && XFADE_IN.has(s.base) && F < s.a + XF / 2) return [{ id: prev.id, alpha: 1, lf: F }, { id: s.id, alpha: smooth((F - (s.a - XF / 2)) / XF), lf: F }];
  return [{ id: s.id, alpha: 1, lf: F }];
};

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
/** a reveal: one move of about 23 frames, from one image to a different one, starting at `s`; before and after it a very slow push-in */
const rv = (p0: V3, l0: V3, p1: V3, l1: V3, f0 = 40, f1 = f0, s = 0, dur = 23, push = 0.0016, roll = 0) => (u: number): Cam => {
  const k = glide((u - s) / dur), pos = mx(p0, p1, k), look = mx(l0, l1, k), a = Math.max(0, u) * push;
  return { pos: mx(pos, look, a), look, fov: f0 + (f1 - f0) * k, roll };
};
const off = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
// the punch-in on the vial lands one word after the shot's start
const PUNCH23 = (_u: number, d: number) => Math.min(d - 8, 9);
const CAMS: Record<number, (u: number, d: number) => Cam> = {
  1: (u) => { const x = car1(u), k = glide(u / 26); return { pos: [x - 3.3 - 0.5 * k, 0.5 + 0.28 * k, -1.35 - 0.2 * k], look: [x - 1.2 + 1.3 * k, 0.95 + 0.42 * k, -0.15], fov: 50, roll: 0 }; }, // low by the brass lamps, then up to the cheat
  3: mv(off(EVE, 0.3, 1.5, -3.2), off(EVE, 0.12, 1.44, 0.3), off(EVE, 0.15, 1.5, -2.9), off(EVE, 0.1, 1.46, 0.3), 36),
  4: mv(off(STAD, 5, 1.4, -9.5), off(STAD, 2, 2.2, 3), off(STAD, 2.8, 1.2, -7), off(STAD, 1.6, 1.9, 3), 42, 40),
  5: mv([3.05, 1.45, 0.7], [2.5, 1.5, 3.4], [2.85, 1.45, 1.0], [2.5, 1.62, 3.4], 40),
  6: (u) => ({ pos: [-9 - 0.02 * u, 1.3, -3.2], look: [0 - 0.05 * u, 1.4, 0.6], fov: 42, roll: 0 }),
  7: rv([-3.3, 0.42, -0.55], [-0.55, 0.85, 0.72], [-2.85, 0.82, -1.25], [0.5, 1.32, 0.75], 50, 46, 2, 26), // low by the brass lamps, then up to the man in the seat
  19: mv(off(EVE, -23.0, 2.1, -6.5), off(EVE, -18.3, 1.15, 0), off(EVE, -19.9, 1.45, -4.6), off(EVE, -18.8, 1.15, 0), 40, 38),
  20: mv(off(EVE, 1.2, 1.5, -3.4), off(EVE, 0, 1.45, 0), off(EVE, 0.6, 1.5, -2.9), off(EVE, 0.1, 1.55, 0), 36),
  21: rv(off(EVE, -3.7, 1.3, 0.35), off(EVE, 0.3, 1.5, 0.3), off(EVE, -3.2, 1.25, 0.15), off(EVE, -0.1, 1.42, -0.02), 40, 40, 2, 26), // over the aide's shoulder, along the road
  22: mv(off(EVE, 0.95, 1.5, -3.6), off(EVE, 0.32, 1.32, 0.4), off(EVE, 0.6, 1.5, -3.2), off(EVE, 0.32, 1.38, 0.4), 38),
  23: rv(off(EVE, 0.8, 1.3, -1.7), off(EVE, 0.75, 1.42, 0.4), off(EVE, -0.3, 1.08, -0.6), off(EVE, 0.28, 1.3, 0.5), 44, 46, 0, 24), // from Lucas to the vial, the lens low, Hicks soft behind it
  24: rv(off(EVE, -7.7, 0.3, -1.2), off(EVE, -6.0, 0.3, 0.15), off(EVE, -8.1, 0.46, -1.7), off(EVE, -5.78, 1.2, 0.04), 46, 46, 4, 30), // low at his knees, up to the face, the road running away behind
  25: rv(off(EVE, -8.1, 0.5, -1.7), off(EVE, -5.78, 1.25, 0.04), off(EVE, -8.35, 0.75, -1.95), off(EVE, -5.72, 1.35, 0.1), 46, 46, 0, 22),
  26: (u) => ({ pos: [EVE[0] - 8.2 - 0.03 * u, 1.25, -4.9], look: [EVE[0] - 9.2 - 0.03 * u, 1.25, 0.3], fov: 40, roll: 0 }),
  27: mv(off(EVE, -10.0, 1.4, -3.5), off(EVE, -10.05, 1.15, 0), off(EVE, -10.2, 1.35, -3.2), off(EVE, -10.1, 1.0, 0), 38),
  28: mv(off(EVE, 0.95, 1.5, -3.6), off(EVE, 0.32, 1.32, 0.4), off(EVE, 0.6, 1.5, -3.2), off(EVE, 0.32, 1.38, 0.4), 38),
  29: mv(off(EVE, 6.36, 1.5, -2.1), off(EVE, 6.28, 1.46, 0.2), off(EVE, 6.3, 1.5, -1.8), off(EVE, 6.28, 1.48, 0.2), 38),
  30: (u) => ({ pos: [EVE[0] - 14 + 0.12 * Math.sin(u * 0.2), 1.6, -2.1], look: [EVE[0] - 14, 1.55, 0], fov: 36, roll: 0.05 * Math.sin(u * 0.13) }),
  31: mv(off(EVE, -14.05, 1.5, -5.6), off(EVE, -14.2, 1.85, 0), off(EVE, -13.85, 1.5, -5.2), off(EVE, -14.2, 1.95, 0), 42),
  32: mv(off(STAD, -1.5, 1.35, -4.4), off(STAD, 0.1, 1.2, 0.5), off(STAD, -1.3, 1.3, -3.9), off(STAD, -0.2, 1.2, 0.5), 40),
  33: rv(off(STAD, -12.2, 1.28, 4.1), off(STAD, -11.0, 1.62, 6.5), off(STAD, -11.7, 1.2, 3.55), off(STAD, -10.7, 1.45, 6.5), 44, 42, 6, 28), // the gold in the foreground, then Hicks past it
  37: mv(off(EVE, 0.72, 1.55, -1.9), off(EVE, 0.72, 1.5, 0.4), off(EVE, 0.72, 1.55, -1.4), off(EVE, 0.72, 1.5, 0.4), 36),
  70: (u) => { const k = glide(u / 60); return { pos: [LAB[0] + 0.02 * k, LAB[1] + 0.1 - 0.14 * k, LAB[2] - 4.6 + 0.3 * k], look: [LAB[0], LAB[1] + 0.1 - 0.14 * k, LAB[2]], fov: 40, roll: 0 }; }, // on the head and arm, slowly down the nerves
  71: (u) => { const k = glide(u / 26); return { pos: [LAB[0], LAB[1] - 0.04 + 0.04 * k, LAB[2] - 4.3 - 0.3 * k], look: [LAB[0], LAB[1] - 0.04 + 0.04 * k, LAB[2]], fov: 40, roll: 0.012 * Math.sin(u * 2.4) * k }; }, // back to the whole body, shaking
  72: rv(off(EVE, 1.55, 1.25, -2.6), off(EVE, 0.95, 1.45, 0.6), off(EVE, 1.0, 1.2, -2.15), off(EVE, 0.85, 1.42, 0.8), 42, 42, 0, 22), // Lucas and Hicks: why?
  38: rv(off(DESK, 0.52, 0.98, -1.38), off(DESK, 0.32, 0.98, -0.7), off(DESK, 0.62, 1.04, -1.7), off(DESK, 0.2, 1.2, 0.2), 42, 44, 0, 14), // from the vial on the desk, up to the man writing
  39: mv(off(DESK, 0.12, 1.75, -0.4), off(DESK, 0.08, 0.81, -0.32), off(DESK, 0.09, 1.6, -0.38), off(DESK, 0.08, 0.81, -0.32), 40),
  40: rv(off(DESK, 1.3, 1.05, -2.3), off(DESK, 0.1, 1.45, 0.6), off(DESK, 0.95, 1.1, -1.75), off(DESK, 0.02, 1.5, 0.7), 46, 44, 0, 26),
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
const DOF: Record<number, number> = { 1: 9, 3: 13, 4: 0, 5: 14, 6: 4, 7: 9, 19: 0, 20: 11, 21: 8, 22: 11, 23: 15, 24: 13, 25: 12, 26: 6, 27: 13, 28: 11, 29: 12, 30: 13, 31: 8, 32: 7, 33: 12, 37: 14, 38: 13, 39: 6, 40: 10, 41: 5, 42: 0, 43: 7, 44: 9, 46: 8, 47: 9, 48: 7, 49: 12, 50: 13, 60: 12 };
// where the lens focuses, base by base (default: the camera's look target)
const FOCUS: Record<number, (u: number) => V3> = {
  40: () => [DESK[0], 1.45, DESK[2] + 0.85],
  23: () => [EVE[0] + 0.33, 1.42, 0.2],
  33: () => [STAD[0] - 10.4, 1.3, STAD[2] + 6.4],
  38: (u) => { const k = glide(u / 14); return mx([DESK[0] + 0.32, 0.95, DESK[2] - 0.72], [DESK[0], 1.4, DESK[2] + 0.85], k); },
};
export const dofAt = (id: number) => { const s = S(id), fn = FOCUS[s.base]; return { cInf: DOF[s.base] ?? 0, focus: fn ? (f: number) => fn(f - s.a) : undefined as undefined | ((f: number) => V3) }; };
// ---------------- local lights: lamp, window, neon (world.ts sends them to the shaders). Warm values can exceed 1 ----------------
export type Loc = { p: V3; c: V3; r: number };
const DESK_LAMP: Loc = { p: [DESK[0] + 0.72, 1.34, DESK[2] - 0.15], c: [3.6, 2.0, 0.78], r: 7.5 };
const DESK_WINDOW: Loc = { p: [DESK[0], 2.3, DESK[2] + 2.4], c: [0.25, 0.42, 1.05], r: 4.5 };
export const localsAt = (base: number): Loc[] => (base === 38 || base === 39 || base === 40 || base === 41 ? [DESK_LAMP, DESK_WINDOW] : []);
export const charAmb = (light: Light) => (light === "lamp" ? 0.5 : 1);

