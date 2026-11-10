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
export type Light = "day" | "golden" | "lamp" | "heat" | "dusk";
export type ShotDef = { id: number; w: number; base: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const G = { sunAz: -32, sunEl: 11 }; // a low sun ahead of the lens: warm ground, long shadows coming toward us
// film = list of shots; each starts on a word and plays one scene (its camera in CAMS, its action in cast.ts), a scene can be played twice
const DAY_STAND = { sunAz: 150, sunEl: 42 }, CAR_SUN = { sunAz: 215, sunEl: 40 }, ROOM = { sunAz: 165, sunEl: 28 };
const HOT = { sunAz: 118, sunEl: 58 }, EV = { sunAz: -32, sunEl: 8 }, STAD_G = { sunAz: -40, sunEl: 13 };
const DEFS: [number, number, Light, { sunAz?: number; sunEl?: number }?][] = [
  [-1, 3, "golden", G], [3, 43, "day", DAY_STAND], [5, 53, "golden", G], // this man won Olympic gold / on rat poison: the vial, then Hicks jolts
  [8, 20, "heat", HOT],                                                           // his name is Thomas Hicks
  [13, 4, "day", DAY_STAND], [20, 5, "heat", HOT], [22, 6, "heat", HOT], [24, 44, "heat", HOT], // the race: heat, dust, the well
  [27, 19, "golden", EV], [31, 51, "golden", G],                                  // in the lead / barely runs
  [36, 21, "heat", { sunAz: 120, sunEl: 34 }],                                    // water? no
  [44, 22, "golden", G], [1000, 70, "lamp", G], [1008, 71, "lamp", G], [1018, 72, "golden", G], [50, 23, "golden", G], [53, 46, "golden", G], // rat poison, the X-ray, why, a tiny dose, power
  [57, 24, "golden", G], [62, 25, "golden", G],                                   // lie down? no
  [65, 26, "golden", G], [71, 49, "golden", G], [74, 27, "golden", G],            // the other runner, Hicks almost collapses
  [77, 7, "day", { sunAz: 140, sunEl: 40 }], [82, 1, "day", CAR_SUN],             // a cheat: he rode in a car
  [87, 47, "golden", G], [97, 52, "golden", G],                                   // hears he's out, runs again
  [101, 28, "dusk", EV], [103, 29, "dusk", EV],                                   // more poison, brandy
  [105, 31, "dusk", EV],                                                           // his lost face, then the bubble: twenty miles away
  [114, 48, "golden", STAD_G], [120, 32, "golden", STAD_G],                       // the stadium, he wins
  [126, 33, "golden", STAD_G],                                                    // the trophy, too weak
  [137, 37, "dusk", EV], [144, 38, "lamp", ROOM], [152, 41, "lamp", { sunAz: 165, sunEl: 40 }], // one move at the desk: the vial, Lucas, his book; then the quotation
];
export const SHOTS: ShotDef[] = DEFS.map(([w, base, light, sun], i) => ({ id: i + 1, w, base, a: w < 0 ? 0 : (w >= 1000 ? XW[w - 1000] : WF[w]) - 2, b: 0, light, ...(sun ?? {}) }));
SHOTS.push({ id: SHOTS.length + 1, w: 9999, base: 42, a: WF[WF.length - 1] + 36, b: TOTAL, light: "dusk", sunAz: 140, sunEl: 14 }); // the empty road, after the quotation has been read
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
// the thumbnail, off the timeline: inputProps {"thumb":true}
export const THUMB = SHOTS.length + 1;
SHOTS.push({ id: THUMB, w: -9, base: 60, a: 3000, b: 3001, light: "golden", sunAz: 150, sunEl: 22 });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const OUT_TOTAL = TOTAL;
export const FLASH_OUT = -100;
// shots entered through a crossfade, with both cameras still moving (bases)
// shots entered through a moving crossfade, by their first word (stable when shots are merged); the rest are cuts kept for a shock or a gag
const XFADE_W = new Set([3, 5, 8, 13, 20, 22, 24, 27, 36, 1000, 1018, 57, 65, 77, 87, 101, 105, 114, 126, 137, 152, 9999]), XF = 8;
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
/** several reveals in one shot: poses P[0..n], move j goes from P[j] to P[j+1] starting at S[j][0] for S[j][1] frames; a slow push after the last */
const chain = (P: [V3, V3, number][], S: [number, number][], push = 0.0012) => (u: number): Cam => {
  let pos = P[0][0], look = P[0][1], fov = P[0][2];
  S.forEach(([s, d], j) => { const k = glide((u - s) / d); if (k > 0) { pos = mx(pos, P[j + 1][0], k); look = mx(look, P[j + 1][1], k); fov = fov + (P[j + 1][2] - fov) * k; } });
  const ls = S[S.length - 1], a = Math.max(0, u - ls[0] - ls[1]) * push + Math.min(Math.max(0, u), S[0][0]) * push * 0.8; // never still: also push while waiting for the first move
  return { pos: mx(pos, look, a), look, fov, roll: 0 };
};
// the punch-in on the vial lands one word after the shot's start
const PUNCH23 = (_u: number, d: number) => Math.min(d - 8, 9);
const CAMS: Record<number, (u: number, d: number) => Cam> = {
  1: (u) => { const x = car1(u), k = glide(u / 26); return { pos: [x - 3.3 - 0.5 * k, 0.5 + 0.28 * k, -1.35 - 0.2 * k], look: [x - 1.2 + 1.3 * k, 0.95 + 0.42 * k, -0.15], fov: 50, roll: 0 }; }, // low by the brass lamps, then up to the cheat
  3: rv(off(EVE, -1.25, 1.0, -2.05), off(EVE, 0.3, 1.42, 0.2), off(EVE, -1.05, 0.95, -1.8), off(EVE, 0.28, 1.46, 0.25), 40),
  4: rv(off(STAD, 9.6, 0.55, -1.9), off(STAD, 6.6, 0.95, 0.1), off(STAD, 10.6, 1.6, -3.6), off(STAD, 3.2, 1.6, 0.9), 44, 44, 0, 30), // down the start line: the nearest runner big, the row running away to the starter and the stand
  5: rv([2.3, 1.62, 2.35], [2.7, 1.6, 3.4], [1.85, 1.4, 1.75], [2.45, 1.42, 3.7], 38, 46, 4, 26), // from the 90 on the scale to the man melting beside it
  6: rv([-6.6, 0.45, -1.2], [0.5, 1.0, 0.7], [-7.2, 0.68, -1.6], [-0.6, 1.25, 0.7], 44, 42, 0, 26), // low in the road, the runners walking into the car's dust
  7: rv([3.9, 0.7, -2.9], [1.4, 0.75, 0.0], [3.3, 1.15, -2.5], [1.2, 1.15, 0.5], 46, 44, 4, 30), // three-quarter from the rear on the near side: he climbs over the side into the back seat
  19: rv(off(EVE, -31, 6.6, -7.2), off(EVE, -18.2, 1.0, 1.0), off(EVE, -25, 1.9, -2.9), off(EVE, -18.4, 1.3, 0), 38, 40, 0, 34),
  20: rv(off(EVE, -1.55, 0.32, -0.3), off(EVE, 1.25, 0.32, 0.1), off(EVE, -1.75, 0.7, -0.45), off(EVE, 1.0, 1.38, 0.1), 46, 42, 6, 30), // from his shuffling feet up to the face, on his name
  21: rv(off(EVE, -1.2, 1.5, -3.3), off(EVE, 0.1, 1.25, 0.5), off(EVE, -1.0, 1.45, -2.9), off(EVE, 0.05, 1.3, 0.5), 44, 44, 0, 30), // over the aide's shoulder: Hicks asks him, face to face
  22: rv(off(EVE, -1.35, 1.02, -2.35), off(EVE, 0.28, 1.4, 0.35), off(EVE, -1.1, 1.08, -1.85), off(EVE, 0.28, 1.46, 0.35), 42, 42, 0, 18),
  53: chain([[off(EVE, 0.8, 1.3, -1.7), off(EVE, 0.75, 1.42, 0.4), 44], [off(EVE, -0.3, 1.08, -0.6), off(EVE, 0.28, 1.3, 0.5), 46], [off(EVE, 2.1, 1.3, -0.4), off(EVE, 1.45, 1.45, 2.2), 40]], [[0, 22], [24, 12]]), // Lucas to the vial, then over to Hicks as it hits him
  23: rv(off(EVE, 0.8, 1.3, -1.7), off(EVE, 0.75, 1.42, 0.4), off(EVE, -0.3, 1.08, -0.6), off(EVE, 0.28, 1.3, 0.5), 44, 46, 0, 24), // from Lucas to the vial, the lens low, Hicks soft behind it
  24: rv(off(EVE, -6.35, 0.42, 2.7), off(EVE, -6.05, 0.45, 0), off(EVE, -6.55, 0.95, 3.35), off(EVE, -6.1, 1.05, 0), 46, 46, 4, 30), // from the far verge, low at his knees, then up: the three of them in depth, Lucas nearest
  25: rv(off(EVE, -6.6, 0.98, 3.4), off(EVE, -6.1, 1.08, 0), off(EVE, -6.7, 1.1, 3.6), off(EVE, -6.1, 1.15, 0), 46, 44, 0, 22),
  26: (u) => { const x = EVE[0] - 9.25 - RUN * 0.3 * u - 1.0 * glide((u - 8) / 40); return { pos: [x + 0.5, 0.95, -3.3], look: [x, 1.05, 0.2], fov: 56, roll: 0 }; }, // side on, tracking Hicks: the other runner comes from behind him and passes
  27: rv(off(EVE, -10.2, 0.95, -4.3), off(EVE, -10.35, 1.1, 0.4), off(EVE, -10.3, 0.8, -3.7), off(EVE, -10.35, 0.95, 0.4), 46, 44, 0, 24), // side on: Hicks watches him run off screen right, then his knees go
  28: rv(off(EVE, -1.35, 1.02, -2.35), off(EVE, 0.28, 1.4, 0.35), off(EVE, -1.1, 1.08, -1.85), off(EVE, 0.28, 1.46, 0.35), 42, 42, 0, 14),
  29: rv(off(EVE, 5.45, 1.02, -1.95), off(EVE, 6.42, 1.42, 0.1), off(EVE, 5.7, 1.12, -1.6), off(EVE, 6.38, 1.45, 0.1), 44, 44, 0, 14),
  30: (u) => ({ pos: [EVE[0] - 15.5 + 0.12 * Math.sin(u * 0.2), 0.9, -1.55], look: [EVE[0] - 14, 1.55, 0], fov: 40, roll: 0.05 * Math.sin(u * 0.13) }),
  31: rv(off(EVE, -15.9, 0.95, -2.2), off(EVE, -14.05, 1.45, 0), off(EVE, -16.5, 0.6, -3.4), off(EVE, -14.2, 2.0, 0), 40, 44, 16, 28), // on his lost face first, then down and back as the bubble grows over him
  32: rv(off(STAD, -3.5, 0.5, -1.35), off(STAD, 0.5, 1.2, 0.1), off(STAD, -3.1, 0.68, -1.75), off(STAD, 0.2, 1.42, 0.1), 42, 42, 0, 26),
  33: rv(off(STAD, -12.2, 1.28, 4.1), off(STAD, -11.0, 1.62, 6.5), off(STAD, -11.7, 1.2, 3.55), off(STAD, -10.7, 1.45, 6.5), 44, 42, 6, 28), // the gold in the foreground, then Hicks past it
  37: chain([[off(EVE, -0.2, 1.15, -1.75), off(EVE, 0.72, 1.5, 0.4), 42], [off(EVE, -0.02, 1.18, -1.42), off(EVE, 0.72, 1.5, 0.4), 42], [off(EVE, 0.2, 1.3, -0.62), off(EVE, 0.31, 1.27, 0.32), 40]], [[0, 22], [28, 20]]), // Lucas, then in on the vial: it carries us to the vial on his desk
  70: (u) => { const k = glide(u / 60); return { pos: [LAB[0], LAB[1] + 0.06 - 0.08 * k, LAB[2] - 4.6 + 0.1 * k], look: [LAB[0], LAB[1] + 0.06 - 0.08 * k, LAB[2]], fov: 40, roll: 0 }; }, // a slow push down the nerves, the label always in frame
  71: (u) => { const k = glide(u / 40); return { pos: [LAB[0], LAB[1] - 0.02 + 0.02 * k, LAB[2] - 4.5 - 0.08 * k], look: [LAB[0], LAB[1] - 0.02 + 0.02 * k, LAB[2]], fov: 40, roll: 0.012 * Math.sin(u * 2.4) * k }; }, // carries on from 70, easing back to the whole body as it locks
  72: rv(off(EVE, 1.35, 1.3, -2.4), off(EVE, 0.5, 1.32, 0.35), off(EVE, 0.85, 1.27, -1.55), off(EVE, 0.4, 1.26, 0.32), 42, 40, 0, 26), // the question lands on the vial, Lucas looking at it
  38: chain([[off(DESK, 0.4, 0.95, -1.08), off(DESK, 0.27, 0.92, -0.72), 42], [off(DESK, 0.62, 1.04, -1.7), off(DESK, 0.2, 1.2, 0.2), 44], [off(DESK, 0.05, 1.42, -1.0), off(DESK, -0.08, 1.02, 0.45), 46]], [[0, 14], [17, 24]]), // the vial on the desk, up to Lucas, then down to his book
  39: mv(off(DESK, 0.12, 1.75, -0.4), off(DESK, 0.08, 0.81, -0.32), off(DESK, 0.09, 1.6, -0.38), off(DESK, 0.08, 0.81, -0.32), 40),
  40: rv(off(DESK, 1.3, 1.05, -2.3), off(DESK, 0.1, 1.45, 0.6), off(DESK, 0.95, 1.1, -1.75), off(DESK, 0.02, 1.5, 0.7), 46, 44, 0, 26),
  41: mv(off(DESK, -0.43, 1.74, -0.63), off(DESK, -0.43, 0.81, -0.6), off(DESK, -0.43, 1.62, -0.62), off(DESK, -0.43, 0.81, -0.6), 44),
  42: rv(off(STAD, -11.55, 1.02, 3.0), off(STAD, -10.45, 1.25, 6.4), off(STAD, -11.3, 1.08, 3.55), off(STAD, -10.5, 1.22, 6.4), 42, 40, 0, 30), // keeps the trophy on the armrest in frame
  60: () => ({ pos: [EVE[0] + 0.14, 1.5, -1.2], look: [EVE[0] + 0.2, 1.5, 0.5], fov: 46, roll: 0 }),
  49: rv(off(EVE, -14.6, 0.9, -1.95), off(EVE, -11.5, 1.32, -0.55), off(EVE, -14.1, 1.0, -1.75), off(EVE, -11.6, 1.5, -0.65), 42, 40, 0, 14),
  50: rv(off(EVE, -1.1, 1.08, -1.95), off(EVE, 0.28, 1.48, 0.3), off(EVE, -0.92, 1.05, -1.6), off(EVE, 0.22, 1.56, 0.3), 42),
  43: rv(off(STAD, 1.0, 0.62, -2.75), off(STAD, 0.15, 2.0, 2), off(STAD, 0.72, 0.72, -2.1), off(STAD, 0.15, 2.28, 2), 46, 46, 0, 22),
  44: rv([-56.4, 0.62, -0.9], [-59.9, 1.1, 3.1], [-56.9, 0.72, -0.2], [-59.8, 1.35, 2.8], 42, 42, 0, 24),
  46: (u) => { const x = EVE[0] - 28 - RUN * 0.6 * u; return { pos: [x - 3.3, 0.72, -1.55], look: [x + 0.25, 1.22, 0.05], fov: 42, roll: 0 }; },
  51: (u) => { const x = EVE[0] - 28 - RUN * 0.6 * u; return { pos: [x - 0.25, 0.5, -3.0], look: [x - 0.35, 1.05, 0], fov: 46, roll: 0.03 }; }, // low and side on, tilted a little: the road edge and grass slide past under him
  52: rv(off(EVE, 3.3, 1.0, -1.9), off(EVE, -1.2, 1.15, 0.2), off(EVE, 2.7, 1.1, -1.6), off(EVE, -4.2, 1.2, 0.3), 44, 42, 4, 30), // behind the aide: Hicks sets off down the road, away from us
  47: rv(off(EVE, -2.7, 1.2, -2.3), off(EVE, -0.2, 1.35, 0.25), off(EVE, -2.3, 1.18, -1.95), off(EVE, -0.15, 1.38, 0.3), 44, 42, 0, 26), // three-quarter: the aide turned to Hicks, telling him
  48: (u) => { const x = STAD[0] + 7 - RUN * 0.55 * u; return { pos: [x + 5.4, 1.35, STAD[2] - 2.3], look: [x - 3.5, 1.2, STAD[2] + 1.6], fov: 44, roll: 0 }; }, // behind him on the track: the finish posts and the full stand ahead
};
export const kickAt = (id: number, u: number) => {
  // brief impacts: the starter's pistol, the engine dying, the tape
  const K: Record<number, [number, number][]> = { 4: [[28, 1.1]] };
  let a = 0;
  for (const [u0, g] of K[S(id).base] ?? []) { const n = u - u0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
// the reference keeps people smaller in the frame, with the place around them: most shots sit this much further back
const BACK = 1.42, CLOSE = new Set([53, 4, 5, 6, 20, 21, 24, 25, 27, 47, 48, 23, 26, 31, 51, 52, 39, 41, 49, 70, 71, 72, 37, 50]); // inserts and the close-ups that carry a gag stay where they are
/** full-frame card inserts (no orbit: they push and drift instead) */
const CARDS = new Set<number>([]);
/** never still: every 3D shot slowly orbits its subject, about 7 degrees over the shot (centred on mid-shot), alternating direction */
const orbit = (c: Cam, base: number, u: number, d: number, amt = 0.12): Cam => {
  if (CARDS.has(base)) return c;
  const ang = (base % 2 ? 1 : -1) * amt * (u / Math.max(30, d) - 0.5), dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(ang) - dz * Math.sin(ang), c.pos[1], c.look[2] + dx * Math.sin(ang) + dz * Math.cos(ang)] };
};
export const camAt = (id: number, f: number): Cam => {
  const s = S(id), u = f - s.a, c0 = orbit(CAMS[s.base](u, Math.max(1, s.b - s.a)), s.base, u, s.b - s.a), a = kickAt(id, u);
  const k = CLOSE.has(s.base) ? 1 : BACK, c = { ...c0, pos: [c0.look[0] + (c0.pos[0] - c0.look[0]) * k, c0.look[1] + (c0.pos[1] - c0.look[1]) * k, c0.look[2] + (c0.pos[2] - c0.look[2]) * k] as V3 };
  if (!a) return c;
  return { ...c, look: [c.look[0], c.look[1] + 0.02 * a, c.look[2]], roll: c.roll + a * 0.005 };
};

// ---------------- lens blur per shot (px at 1080 wide): close-ups blurred, wides sharp ----------------
const DOF: Record<number, number> = { 53: 15, 1: 9, 3: 13, 4: 0, 5: 14, 6: 4, 7: 9, 19: 0, 20: 11, 21: 8, 22: 11, 23: 15, 24: 12, 25: 10, 26: 6, 27: 13, 28: 11, 29: 12, 30: 13, 31: 8, 32: 7, 33: 12, 37: 14, 38: 13, 39: 6, 40: 10, 41: 5, 42: 7, 43: 7, 44: 9, 46: 8, 47: 9, 48: 7, 49: 12, 50: 13, 60: 2 };
// where the lens focuses, base by base (default: the camera's look target)
const FOCUS: Record<number, (u: number) => V3> = {
  42: () => [STAD[0] - 10.4, 1.25, STAD[2] + 6.4],
  40: () => [DESK[0], 1.45, DESK[2] + 0.85],
  23: () => [EVE[0] + 0.33, 1.42, 0.2],
  53: (u) => mx([EVE[0] + 0.33, 1.42, 0.2], [EVE[0] + 1.5, 1.45, 2.2], glide((u - 24) / 12)),
  33: () => [STAD[0] - 10.4, 1.3, STAD[2] + 6.4],
  38: (u) => { const k = glide(u / 14), k2 = glide((u - 17) / 24); return mx(mx([DESK[0] + 0.32, 0.93, DESK[2] - 0.72], [DESK[0], 1.4, DESK[2] + 0.85], k), [DESK[0] - 0.3, 0.84, DESK[2] + 0.04], k2); }, // vial, Lucas, then his book
};
export const dofAt = (id: number) => { const s = S(id), fn = FOCUS[s.base]; return { cInf: DOF[s.base] ?? 0, focus: fn ? (f: number) => fn(f - s.a) : undefined as undefined | ((f: number) => V3) }; };
// ---------------- local lights: lamp, window, neon (world.ts sends them to the shaders). Warm values can exceed 1 ----------------
export type Loc = { p: V3; c: V3; r: number };
const DESK_LAMP: Loc = { p: [DESK[0] + 0.72, 1.34, DESK[2] - 0.15], c: [3.6, 2.0, 0.78], r: 7.5 };
const DESK_WINDOW: Loc = { p: [DESK[0], 2.3, DESK[2] + 2.4], c: [0.32, 0.55, 1.35], r: 4.5 };
/** storm lightning: 1 on the flash frame, .5 on the next, 0 otherwise; about one flash every 34 frames, jittered.
 *  Bridge.tsx lays a brief blue-white screen veil on storm shots (the toon shader ignores the hemisphere light). */
export const flashAt = (f: number) => { const k = Math.floor(f / 34), st = Math.floor((Math.sin(k * 91.7) * 0.5 + 0.5) * 24), p = f % 34; return p === st ? 1 : p === st + 1 ? 0.5 : 0; };
/** a living flame or bulb: multiply a light colour by flick(u, i, 0.04-0.08); lights on a moving object add its offset to p */
export const flick = (u: number, i: number, k: number) => 1 + k * (0.6 * Math.sin(u * 0.9 + i * 2.1) + 0.4 * Math.sin(u * 2.7 + i));
export const localsAt = (base: number, u = 0): Loc[] => (base === 38 || base === 39 || base === 40 || base === 41 ? [{ ...DESK_LAMP, c: DESK_LAMP.c.map((v) => v * flick(u, 0, 0.04)) as V3 }, DESK_WINDOW] : []);

/** items appearing in a cascade (numbers lighting up, coins popping on a map): appearance 0..1 of item i of a cascade
 *  starting at frame u0, one item every `gap` frames (2-3), each popping in over `dur` frames */
export const cascade = (u: number, u0: number, i: number, gap = 2.5, dur = 5) => Math.min(1, Math.max(0, (u - u0 - i * gap) / dur));

/** camera on the words: path position 0..1 at time t, reaching key i of the path exactly at beat time T[i]
 *  (T from words.json: the word that names the subject). Monotone cubic, zero speed at the first and last key. */
export const warpU = (T: number[], t: number) => {
  const n = T.length; if (t <= T[0]) return 0; if (t >= T[n - 1]) return 1;
  const sec: number[] = []; for (let i = 0; i < n - 1; i++) sec.push((1 / (n - 1)) / (T[i + 1] - T[i]));
  const m = [0]; for (let i = 1; i < n - 1; i++) m.push((2 * sec[i - 1] * sec[i]) / (sec[i - 1] + sec[i])); m.push(0);
  let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * (i / (n - 1)) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * ((i + 1) / (n - 1)) + (x3 - x2) * h * m[i + 1];
};
export const charAmb = (light: Light) => (light === "lamp" ? 0.5 : 1);

