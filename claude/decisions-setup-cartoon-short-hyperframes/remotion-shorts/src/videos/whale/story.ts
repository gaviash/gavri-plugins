// Timeline of the whale short: shots timed to the voice words (~/whale-short/voice/words.json), the story physics
// (the blast, the blubber chunks, the bulldozer) and the camera grammar of the bridge short (references/reports/
// motion.md): smootherstep glides 18-40 f, big reframes are cuts, every hold creeps in, 7-frame flip kicks on impacts.
export const FPS = 30;
export const TOTAL = 2090;
export const D0 = 0; // the beach is the ground plane (build.ts house() and cast.ts stand on D0)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- places ----------------
export const WHALE: V3 = [0, 0, 20];          // belly centre on the sand, body along x (head +x), sea toward +z
export const WHALE_L = 14, WHALE_H = 3.2;      // 45 ft, back ~3.2 m over the sand
export const CRATES: V3 = [-4.2, 0, 15.2];     // twenty cases, stacked against the landward flank
export const SHORE = 40;                       // waterline (z); wet sand from 33
export const ENGINEER: V3 = [-2.6, 0, 12.4];
export const WALTER: V3 = [1.0, 0, 12.2];
export const CAR: V3 = [36, 0, -26];          // Walter's Oldsmobile in the dirt lot behind the dunes
export const WALTER_CAR: V3 = [33.4, 0, -24.6];
export const DUNE_Z = -38;                     // crowd on the dune crest
export const CAMERAMAN: V3 = [4.2, 0, -37.2];
export const KID_AT: V3 = [44, 0, -37];        // ketchup kid in the lot
export const BOSS0: V3 = [-48, 0, -84];        // the boss, off hunting in the pines
export const PARK: V3 = [-34, 0, -78];         // Exploding Whale Memorial Park (sign centre)
export const DOZER0: V3 = [-13, 0, 20];        // bulldozer start (pushes +x into the whale)
/** dune height: one long crest at z = -38 west of the lot, fading out over x 14..24 so the lot stays flat */
export const duneY = (x: number, z: number) => 4.2 * Math.exp(-(((z - DUNE_Z) / 9.5) ** 2)) * (1 - smooth((x - 14) / 10)) * (1 - smooth((-x - 70) / 20));

// ---------------- story physics (t = film time in seconds) ----------------
export const T_BOOM = 912 / FPS;     // "boom" (913) lands 1 f after the blast
export const T_REPLAY = 1700 / FPS;  // "So all that power went up": the blast again, slow
export const T_CRUSH = 1091 / FPS;   // the big chunk lands on the Oldsmobile ("Oldsmobile" 1093)
const G = 9.8;
export type Chunk = { p0: V3; land: V3; t0: number; T: number; s: number; spin: V3 };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** blubber chunks: launched from the whale's back at the blast, each lands on a chosen spot at a chosen time
 *  (ballistic in y with real gravity: apex = g T^2 / 8 over the chord). Groups: beach, crowd, lot, the car. */
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  const add = (land: V3, T: number, s: number, i: number) => out.push({
    p0: [WHALE[0] + (hh(i, 1) - 0.5) * 6, WHALE_H * 0.8, WHALE[2] + (hh(i, 2) - 0.5) * 1.5], land, t0: T_BOOM + 0.03 * hh(i, 3), T, s,
    spin: [(hh(i, 4) - 0.5) * 9, (hh(i, 5) - 0.5) * 9, (hh(i, 6) - 0.5) * 9] });
  for (let i = 0; i < 26; i++) { const a = hh(i, 7) * Math.PI * 2, d = 6 + 26 * hh(i, 8); add([WHALE[0] + Math.cos(a) * d, 0, WHALE[2] + Math.sin(a) * d * 0.7], 1.6 + 2.2 * hh(i, 9), 0.18 + 0.4 * hh(i, 10), i); }
  for (let i = 0; i < 14; i++) { const x = -12 + 22 * hh(i + 40, 7), z = DUNE_Z + 6 - 12 * hh(i + 40, 8); add([x, duneY(x, z), z], 2.0 + 1.6 * hh(i + 40, 9), 0.3 + 0.35 * hh(i + 40, 10), i + 40); }
  for (let i = 0; i < 12; i++) add([26 + 22 * hh(i + 80, 7), 0, -14 - 22 * hh(i + 80, 8)], 3.4 + 0.9 * hh(i + 80, 9), 0.35 + 0.4 * hh(i + 80, 10), i + 80);
  return out;
})();
/** the 300-lb piece that finds the car: straight down out of the sky, last 1.1 s */
export const CAR_CHUNK: Chunk = { p0: [CAR[0] + 2, 40, CAR[2] + 4], land: [CAR[0] - 0.1, 1.2, CAR[2]], t0: T_CRUSH - 1.1, T: 1.1, s: 0.62, spin: [1.2, 2.0, 0.6] };
/** where a chunk is at time t (null before launch); after landing it rests, squashed */
export const chunkAt = (c: Chunk, t: number): { p: V3; landed: boolean } | null => {
  const tc = t - c.t0;
  if (tc < 0) return null;
  const u = Math.min(1, tc / c.T);
  const p: V3 = [c.p0[0] + (c.land[0] - c.p0[0]) * u, c.p0[1] + (c.land[1] - c.p0[1]) * u + 0.5 * G * c.T * c.T * u * (1 - u), c.p0[2] + (c.land[2] - c.p0[2]) * u];
  return { p, landed: u >= 1 };
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "none" | "town" | "dune" | "lot" | "park";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; sunAz?: number; sunEl?: number };
const live = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 118, light: "day", crowd: "none", tau: (t) => T_BOOM - 3 + t * 0.2 },   // hook: whale + the cases, before the blast
  { id: 2, a: 118, b: 285, light: "day", crowd: "none", tau: () => 0 },                      // aerial: beach, dunes, town
  { id: 3, a: 285, b: 365, light: "day", crowd: "town", tau: () => 0 },                      // eight tons, smells worse
  { id: 4, a: 365, b: 445, light: "day", crowd: "none", tau: () => 0 },                      // the highway engineer
  { id: 5, a: 445, b: 489, light: "day", crowd: "none", tau: live },                          // his boss went hunting
  { id: 6, a: 489, b: 572, light: "day", crowd: "none", tau: () => 0 },                      // the plan
  { id: 7, a: 572, b: 624, light: "day", crowd: "none", tau: () => 0 },                      // the seagulls
  { id: 8, a: 624, b: 764, light: "day", crowd: "none", tau: () => 0 },                      // Walter: twenty sticks
  { id: 9, a: 764, b: 806, light: "day", crowd: "none", tau: () => 0 },                      // twenty cases
  { id: 10, a: 806, b: 889, light: "day", crowd: "dune", tau: () => 0 },                     // crowds, news camera
  { id: 11, a: 889, b: 963, light: "day", crowd: "dune", tau: live },                        // boom, the whale goes up
  { id: 12, a: 963, b: 1053, light: "day", crowd: "dune", tau: live },                       // blubber rain: crowd, lot
  { id: 13, a: 1053, b: 1194, light: "day", crowd: "lot", tau: live },                       // the Oldsmobile
  { id: 14, a: 1194, b: 1241, light: "day", crowd: "dune", tau: live },                      // luckily
  { id: 15, a: 1241, b: 1319, light: "day", crowd: "none", tau: live },                      // most of the whale still there
  { id: 16, a: 1319, b: 1399, light: "day", crowd: "none", tau: live },                      // the seagulls leave
  { id: 17, a: 1399, b: 1482, light: "day", crowd: "none", tau: () => 0 },                   // "You see": the cases under the flank
  { id: 18, a: 1482, b: 1607, light: "day", crowd: "lot", tau: live },                       // ketchup
  { id: 19, a: 1607, b: 1777, light: "day", crowd: "none", tau: (t) => T_BOOM + (t - T_REPLAY) * 0.45 }, // the replay
  { id: 20, a: 1777, b: 1918, light: "golden", crowd: "none", tau: live },                   // bury them where they land
  { id: 21, a: 1918, b: TOTAL, light: "golden", crowd: "park", tau: live },                  // the park
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 5: 8, 6: 8, 18: 8, 19: 8, 20: 8, 21: 8 };
export const FLASH_AT = 118;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- pauses (Gavri 2026-11-03: breathing room between sentences) ----------------
// [story frame, added frames]. On a shot's first frame: the outgoing shot runs on for n frames (no freeze). Inside a
// shot: story time runs at 0.4x over n/0.6 frames centred on the gap (no freeze, no jump). whale_audio.py and
// make_pauses.py parse this line: keep it on one line.
export const PAUSES: [number, number][] = [[118, 10], [285, 6], [365, 8], [489, 8], [624, 8], [764, 10], [806, 6], [889, 12], [963, 8], [1053, 6], [1112, 10], [1194, 15], [1241, 8], [1319, 8], [1399, 12], [1482, 10], [1521, 8], [1576, 6], [1607, 10], [1658, 10], [1691, 10], [1777, 12], [1918, 10]];
const CUT = new Set(SHOTS.map((s) => s.a));
/** output frame of story frame o */
export const outOf = (o: number) => {
  let x = o;
  for (const [p, n] of PAUSES) {
    if (CUT.has(p)) { if (o >= p) x += n; }
    else { const l0 = p - n / 3; x += o <= l0 ? 0 : o >= p + n / 3 ? n : 1.5 * (o - l0); }
  }
  return x;
};
export const OUT_TOTAL = TOTAL + PAUSES.reduce((a, [, n]) => a + n, 0);
/** shot id's own clock (story frame) at output frame F: keeps running past its b during a cut pause / crossfade */
export const localOf = (id: number, F: number) => {
  const sh = SHOTS[id - 1];
  let x = F - (outOf(sh.a) - sh.a), c = 0;
  for (const [p, n] of PAUSES) {
    if (CUT.has(p) || p <= sh.a || p >= sh.b) continue;
    const W = n / 0.6, xs = p - n / 3 + c;
    if (x < xs) return x - c;
    if (x < xs + W) return p - n / 3 + 0.4 * (x - xs);
    c += n;
  }
  return x - c;
};
export const FLASH_OUT = outOf(118);
export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id], A = outOf(s.a);
    if (x && F >= A - x / 2 && F < A + x / 2) return [{ id: s.id - 1, alpha: 1, lf: localOf(s.id - 1, F) }, { id: s.id, alpha: (F - (A - x / 2) + 1) / (x + 1), lf: localOf(s.id, F) }];
  }
  let id = 1;
  for (const s of SHOTS) if (F >= outOf(s.a)) id = s.id;
  return [{ id, alpha: 1, lf: localOf(id, F) }];
};

/** the whale per shot: intact / blown (lift = how far the blast has thrown it, torn = what is left) / buried */
export type WhaleState = { intact: boolean; blast: number; torn: number; sink: number; tb: number };
export const whaleState = (id: number, t: number): WhaleState => {
  const s = SHOTS[id - 1], tau = s.tau(t);
  if (id === 20) return { intact: false, blast: 0, torn: 1, sink: 0, tb: 99 }; // stays put: the dozer's sand covers it (world.ts)
  if (id === 21) return { intact: false, blast: 0, torn: 0, sink: 1, tb: 99 };
  if (id === 11 || id === 12 || id === 13 || id === 14 || id === 15 || id === 16 || id === 19) {
    const tb = tau - T_BOOM;
    return tb < 0 ? { intact: true, blast: 0, torn: 0, sink: 0, tb } : { intact: false, blast: clamp01(tb / 1.4), torn: 1, sink: 0, tb };
  }
  return { intact: true, blast: 0, torn: 0, sink: 0, tb: -99 };
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0 (bridge story.ts): ~rate per frame, `punch` raises it for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const at = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];
const dy = (x: number, z: number) => duneY(x, z);

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => dolly([7.5, 1.7, 7.5], [1.5, 1.7, 19], pushK(f, 0, 0.0025), { fov: 44 }) },                       // the whale, eye level
    { f: 66, dur: 30, s: (f) => dolly([0.2, 1.0, 9.8], at(CRATES, 0, 0.8, 0), pushK(f, 66, 0.003, 0.006, 30), { fov: 40, roll: 0.04 }) }, // "half a ton of dynamite"
  ],
  2: [
    { f: 114, s: (f) => zoom([34, 26, 92], [0, 1, 5], 44, pushK(f, 114, 0.0018)) },                                    // from over the surf
    { f: 240, dur: 26, s: (f) => zoom([34, 26, 92], [-6, 4, -70], 40, pushK(f, 240, 0.0015, 0.005, 30)) },              // "small Oregon town"
  ],
  3: [
    { f: 285, s: (f) => dolly([4.2, 1.0, 12.6], [0.5, 1.6, 20], pushK(f, 285, 0.0025), { fov: 42 }) },
    { f: 325, dur: 24, s: (f) => dolly([3.2, 1.2, 14.0], [0.6, 2.2, 20], pushK(f, 325, 0.002, 0.006, 30), { fov: 40, roll: -0.04 }) }, // "smells worse"
  ],
  4: [{ f: 365, s: (f) => dolly(at(ENGINEER, 1.1, 1.55, -4.6), at(ENGINEER, 0, 1.45, 0), pushK(f, 365, 0.0025), { fov: 40 }) }],
  5: [{ f: 441, s: (f) => dolly(at(BOSS0, 7.5, 1.6, -2), at(BOSS0, -1.5, 1.2, -1), pushK(f, 441, 0.0025), { fov: 40 }) }],
  6: [
    { f: 485, s: (f) => dolly(at(ENGINEER, 0.5, 1.6, -3.0), at(ENGINEER, 0, 1.55, 0), pushK(f, 485, 0.0025), { fov: 38 }) },
    { f: 538, dur: 20, s: rolled((f) => dolly(at(ENGINEER, 0.4, 1.6, -2.4), at(ENGINEER, 0, 1.6, 0), pushK(f, 538, 0.002, 0.006, 30), { fov: 36 }), 0.04) }, // "pieces"
  ],
  7: [{ f: 572, s: (f) => dolly([3.4, 1.0, 11.5], [0.8, 3.4, 20], pushK(f, 572, 0.0028), { fov: 42, roll: -0.03 }) }],
  8: [
    { f: 624, s: (f) => dolly(at(WALTER, -0.6, 1.55, -4.2), at(WALTER, 0, 1.5, 0), pushK(f, 624, 0.0022), { fov: 40 }) },
    { f: 716, dur: 24, s: (f) => dolly(at(WALTER, -0.4, 1.6, -3.0), at(WALTER, 0.15, 1.65, 0), pushK(f, 716, 0.002, 0.006, 32), { fov: 38, roll: 0.035 }) }, // "twenty sticks"
  ],
  9: [{ f: 764, s: (f) => dolly([-1.2, 1.4, 10.4], at(CRATES, 0, 0.75, 0), pushK(f, 764, 0.002, 0.007, 32), { fov: 40, roll: -0.04 }) }], // "twenty cases"
  10: [
    { f: 806, s: (f) => dolly([7, dy(0, -27) + 5.2, -26], [-1, dy(-1, DUNE_Z) + 1.6, DUNE_Z], pushK(f, 806, 0.0022), { fov: 44 }) },
    { f: 850, cut: true, s: (f) => dolly(at(CAMERAMAN, 2.6, dy(4, -34) + 1.5, 3.6), at(CAMERAMAN, 0, dy(4.2, -37.2) + 1.25, 0), pushK(f, 850, 0.0028), { fov: 40 }) }, // "news camera"
  ],
  11: [
    { f: 889, s: (f) => dolly([-8.0, 2.0, -2.0], [-1.0, 2.2, 20], pushK(f, 889, 0.003), { fov: 42 }) },                // the whale broadside, the cases in front
    { f: 916, dur: 34, s: (f) => dolly([-13.0, 5.5, -10.0], [-1.0, 8.0, 20], pushK(f, 916, 0.001), { fov: 48 }) },       // "the whale goes up": crane back and up after it
  ],
  12: [
    { f: 963, s: (f) => dolly([7.0 - 0.06 * (f - 963), dy(2, -25) + 4.2, -25.0], [-0.5, dy(-0.5, DUNE_Z) + 1.3, DUNE_Z], 1, { fov: 48 }) }, // the crowd, chunks raining in: truck left
    { f: 1020, cut: true, s: (f) => dolly([23.0, 6.0, -8.5], [35.5, 0.4, -27], pushK(f, 1020, 0.0025), { fov: 46 }) },     // "the parking lot": from above the cars
  ],
  13: [
    { f: 1053, s: (f) => dolly([30.4, 1.55, -18.6], [34.6, 1.0, -25.6], pushK(f, 1053, 0.0022), { fov: 42 }) },
    { f: 1112, cut: true, s: (f) => dolly(at(WALTER_CAR, -2.6, 1.7, 4.8), [34.8, 1.25, -25.4], pushK(f, 1112, 0.0025, 0.005, 30), { fov: 40 }) }, // "He'd bought it": Walter + the crushed roof
  ],
  14: [{ f: 1194, s: (f) => dolly([3.0 - 0.04 * (f - 1194), dy(2.4, -27) + 2.6, -27.0], [-0.5, dy(-0.5, DUNE_Z) + 1.4, DUNE_Z], 1, { fov: 46 }) }],
  15: [{ f: 1241, s: (f) => zoom([-12, 9.5, -18], [0, 1.0, 20], 40, pushK(f, 1241, 0.0018, 0.005, 30)) }],
  16: [{ f: 1319, s: (f) => dolly([-2, 1.3, 2], [8, 9, 60], pushK(f, 1319, 0.0012), { fov: 46, roll: 0.03 }) }],
  17: [
    { f: 1399, s: (f) => dolly([-10.0, 1.4, 5.0], [-3.6, 1.6, 16], pushK(f, 1399, 0.003), { fov: 46 }) },               // the cases under the flank
    { f: 1446, dur: 34, s: (f) => dolly([-8.0, 3.2, 3.0], [-3.6, 3.6, 16], 1, { fov: 52 }) },                          // "easiest way out": crane up with the arrow
  ],
  18: [
    { f: 1478, s: (f) => dolly(at(KID_AT, 0.7, 1.0, 3.6), at(KID_AT, 0, 0.75, 0), pushK(f, 1478, 0.0025), { fov: 40 }) },
    { f: 1577, cut: true, s: (f) => dolly(at(KID_AT, 0.45, 0.55, 1.7), at(KID_AT, 0, 0.6, 0), pushK(f, 1577, 0.002, 0.006, 26), { fov: 38, roll: 0.04 }) }, // "up your leg"
  ],
  19: [
    { f: 1603, s: (f) => dolly([-3.0, 1.1, -3.0], [0, 1.5, 20], pushK(f, 1603, 0.0035), { fov: 50 }) },                  // low: the sand pushes back
    { f: 1652, dur: 26, s: (f) => dolly([-3.0, 1.8, -1.0], [0, 6.0, 20], 1, { fov: 50 }) },                              // tilt up: "the air above didn't"
    { f: 1690, dur: 30, s: (f) => dolly([-5.0, 3.0, -7.0], [0, 6.5, 20], 1, { fov: 52 }) },                             // pull back: all the power goes up
    { f: 1722, dur: 50, s: (f) => dolly([-5.0, 3.0, -7.0], [0, 11.0, 20], 1, { fov: 54 }) },                            // follow the whale up
  ],
  20: [
    { f: 1773, s: (f) => dolly([-21.0, 8.5, 10.0], [-5.0, 0.5, 21], pushK(f, 1773, 0.0018), { fov: 48 }) },           // the whale's tail + the dozer beside it (lens looks out to sea: +x is screen left)
    { f: 1883, cut: true, s: (f) => dolly([-16.5, 2.6, 13.0], [-10.6, 1.0, 20], pushK(f, 1883, 0.0025, 0.005, 26), { fov: 44 }) }, // "Bury them": the blade drops its sand on the mound
  ],
  21: [
    { f: 1914, s: (f) => dolly(at(PARK, 2.5, 2.2, 13), at(PARK, 0, 1.6, 0), pushK(f, 1914, 0.0016), { fov: 44 }) },
    { f: 2030, dur: 34, s: (f) => dolly(at(PARK, 0.8, 1.9, 6.0), at(PARK, 0, 1.75, 0), pushK(f, 2030, 0.0022), { fov: 40 }) }, // "Exploding Whale Memorial Park"
  ],
};

// impact kicks (flip sign every frame, decay in 7 f): the blast, the car, the replay blast
const KICKS: [number, number][] = [[T_BOOM, 2.2], [T_BOOM + 0.25, 1.0], [T_CRUSH, 1.6], [1700 / FPS, 1.2]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12 },                                              // hook: the whale's flank sharp, sea soft
  { f: 66, dur: 30, cInf: 14, focus: () => at(CRATES, 0, 0.8, 0) }, // the cases
  { f: 118, cInf: 0 },                                             // aerial (establishing)
  { f: 285, cInf: 13 },                                            // whale CU
  { f: 365, cInf: 12, focus: () => at(ENGINEER, 0, 1.6, 0) },      // engineer MS
  { f: 445, cInf: 10, focus: () => at(BOSS0, -1.5, 1.4, -1) },     // boss in the pines
  { f: 489, cInf: 13, focus: () => at(ENGINEER, 0, 1.6, 0) },
  { f: 572, cInf: 10 },                                            // gulls on the back
  { f: 624, cInf: 12, focus: () => at(WALTER, 0, 1.6, 0) },
  { f: 764, cInf: 14, focus: () => at(CRATES, 0, 0.75, 0) },
  { f: 806, cInf: 0 },                                             // crowd wide, the blast, the rain: kept readable
  { f: 850, cInf: 11, focus: () => [CAMERAMAN[0], duneY(4.2, -37.2) + 1.5, CAMERAMAN[2]] },
  { f: 889, cInf: 0 },
  { f: 1112, cInf: 12, focus: () => at(WALTER_CAR, 0, 1.65, 0) },  // Walter at the car, deadpan
  { f: 1194, cInf: 10, focus: () => [-0.5, duneY(-0.5, DUNE_Z) + 1.6, DUNE_Z] },
  { f: 1241, cInf: 0 },                                            // the beach after, gulls leaving
  { f: 1399, cInf: 10 },                                           // cases under the flank
  { f: 1482, cInf: 12, focus: () => at(KID_AT, 0, 0.9, 0) },       // ketchup kid
  { f: 1577, cInf: 14, focus: () => at(KID_AT, 0, 0.5, 0) },
  { f: 1607, cInf: 8 },                                            // the replay (low, wide)
  { f: 1777, cInf: 0 },                                            // golden bulldozer
  { f: 1883, cInf: 7 },
  { f: 1918, cInf: 0 },                                            // the park
  { f: 2030, dur: 34, cInf: 9, focus: () => at(PARK, 0, 1.6, 0) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects (bridge story.ts contract): visible while a <= f < b, inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 806, b: 850, kit: "grass_large", pos: [5.2, duneY(5.2, -28.6), -28.6], s: 0.9, yaw: 0.3 },   // dune grass, crowd wide
  { a: 1053, b: 1112, kit: "plant_bushDetailed", pos: [31.2, 0, -20.4], s: 0.8, yaw: 0.6 },         // lot edge, car wide
  { a: 1918, b: 2030, kit: "plant_bushDetailed", pos: [PARK[0] + 3.4, 0, PARK[2] + 8.6], s: 1.1, yaw: 0.4 }, // park
];
