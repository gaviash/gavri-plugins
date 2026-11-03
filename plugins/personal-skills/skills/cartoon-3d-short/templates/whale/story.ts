// V4 timeline of the whale short: shots timed to ~/whale-short/v4/voice/words.json (story frames, before pauses),
// the story physics (the blast, the blubber chunks, the one chunk that flies from the beach onto Walter's car, the
// bulldozer) and the camera grammar of the bridge short: smootherstep glides 18-40 f, big reframes are cuts, every
// hold creeps in, 7-frame flip kicks on impacts. PLAN: ~/whale-short/PLAN_V4.md.
// These camera paths belong to this example; adapt reveals, holds and impacts using references/STAGING.md.
export const FPS = 30;
export const TOTAL = 1935;
export const D0 = 0; // the beach is the ground plane (build.ts house() and cast.ts stand on D0)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** 0 -> 1 between story frames f0 and f1 (smoothstep), t in seconds */
export const segT = (t: number, f0: number, f1: number) => smooth((t - f0 / FPS) / ((f1 - f0) / FPS));

// ---------------- places ----------------
export const WHALE: V3 = [0, 0, 20];          // belly centre on the sand, body along x (head +x), sea toward +z
export const WHALE_L = 14, WHALE_H = 3.2;      // 45 ft, back ~3.2 m over the sand
export const CRATES: V3 = [-4.2, 0, 15.2];     // twenty cases, stacked against the landward flank
export const SHORE = 40;                       // waterline (z); wet sand from 33
export const ENGINEER: V3 = [-2.6, 0, 12.4];
export const WALTER: V3 = [1.0, 0, 12.2];
export const PASSER: V3 = [-3.0, 0, 9.5];        // in front of the tail, near the lens: big enough to read, the whale towering behind       // a passer-by beside the tail (scale + the smell), inside the broadside frame     // a passer-by beside the tail (scale + the smell)
export const CAR: V3 = [36, 0, -26];          // Walter's Oldsmobile in the dirt lot behind the dunes
export const WALTER_CAR: V3 = [33.4, 0, -24.6];
export const DUNE_Z = -38;                     // crowd on the dune crest
export const CAMERAMAN: V3 = [4.2, 0, -37.2];
export const KID_AT: V3 = [44, 0, -37];        // ketchup kid in the lot
export const BOSS0: V3 = [-48, 0, -84];        // the boss, off hunting in the pines
export const PARK: V3 = [-34, 0, -78];         // Exploding Whale Memorial Park (sign centre)
export const DOZER0: V3 = [-13, 0, 20];        // bulldozer lane (pushes +x into the whale)
export const AD: V3 = [140, 0, -140];          // "Get a whale of a deal": a 1970 car-ad stage far from everything
/** dune height: one long crest at z = -38 west of the lot, fading out over x 14..24 so the lot stays flat */
export const duneY = (x: number, z: number) => 4.2 * Math.exp(-(((z - DUNE_Z) / 9.5) ** 2)) * (1 - smooth((x - 14) / 10)) * (1 - smooth((-x - 70) / 20));

// ---------------- story physics (t = story time in seconds) ----------------
export const T_BOOM = 725 / FPS;     // "boom" (725)
export const T_UP = 760 / FPS;       // "up." (760): the whale's lift peaks on the word
export const T_CRUSH = 913 / FPS;    // "landed" (913): the chunk lands on the Oldsmobile
export const T_REPLAY = 1553 / FPS;  // "went up" (1550-1558): the blast again, slower
export const REPLAY_RATE = 0.75;
/** whale lift (m) at tb seconds after the blast: rises to its peak on "up", drops back in 0.6 s */
export const liftAt = (tb: number) => {
  const up = T_UP - T_BOOM, H = 3.6;
  if (tb < 0) return 0;
  if (tb < up) return Math.sin((Math.PI / 2) * (tb / up)) * H;
  if (tb < up + 0.6) return Math.cos((Math.PI / 2) * ((tb - up) / 0.6)) * H;
  return 0;
};
const G = 9.8;
export type Chunk = { p0: V3; land: V3; t0: number; T: number; s: number; spin: V3 };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** blubber chunks: launched from the whale's back at the blast, each lands on a chosen spot at a chosen time
 *  (ballistic in y with real gravity: apex = g T^2 / 8 over the chord). Groups: beach, crowd, lot. */
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  const add = (land: V3, T: number, s: number, i: number) => out.push({
    p0: [WHALE[0] + (hh(i, 1) - 0.5) * 6, WHALE_H * 0.8, WHALE[2] + (hh(i, 2) - 0.5) * 1.5], land, t0: T_BOOM + 0.03 * hh(i, 3), T, s,
    spin: [(hh(i, 4) - 0.5) * 9, (hh(i, 5) - 0.5) * 9, (hh(i, 6) - 0.5) * 9] });
  for (let i = 0; i < 26; i++) { const a = hh(i, 7) * Math.PI * 2, d = 6 + 26 * hh(i, 8); add([WHALE[0] + Math.cos(a) * d, 0, WHALE[2] + Math.sin(a) * d * 0.7], 1.6 + 2.2 * hh(i, 9), 0.18 + 0.4 * hh(i, 10), i); }
  // the crowd: lands while the crowd ducks ("rain on the crowd", 772-815)
  for (let i = 0; i < 14; i++) { const x = -12 + 22 * hh(i + 40, 7), z = DUNE_Z + 6 - 12 * hh(i + 40, 8); add([x, duneY(x, z), z], 2.0 + 1.4 * hh(i + 40, 9), 0.3 + 0.35 * hh(i + 40, 10), i + 40); }
  for (let i = 0; i < 12; i++) add([26 + 22 * hh(i + 80, 7), 0, -14 - 22 * hh(i + 80, 8)], 3.4 + 0.9 * hh(i + 80, 9), 0.35 + 0.4 * hh(i + 80, 10), i + 80);
  return out;
})();
/** the ~300 lb piece: leaves the whale at the blast, flies over the dune crowd (shot 12 follows it) and lands on the
 *  Oldsmobile's roof on "landed" */
export const CAR_CHUNK: Chunk = { p0: [WHALE[0] + 1, WHALE_H, WHALE[2] - 0.5], land: [CAR[0] - 0.1, 1.2, CAR[2]], t0: T_BOOM, T: T_CRUSH - T_BOOM, s: 0.62, spin: [1.2, 2.0, 0.6] };
/** where a chunk is at time t (null before launch); after landing it rests, squashed */
export const chunkAt = (c: Chunk, t: number): { p: V3; landed: boolean; u: number } | null => {
  const tc = t - c.t0;
  if (tc < 0) return null;
  const u = Math.min(1, tc / c.T);
  const p: V3 = [c.p0[0] + (c.land[0] - c.p0[0]) * u, c.p0[1] + (c.land[1] - c.p0[1]) * u + 0.5 * G * c.T * c.T * u * (1 - u), c.p0[2] + (c.land[2] - c.p0[2]) * u];
  return { p, landed: u >= 1, u };
};
/** the burial (shot 21): two dozer pushes; the mound grows when each load arrives ("Bury them" 1696) */
export const BURY = { p1: [1608, 1648], back: [1653, 1668], p2: [1674, 1714], m1: [1643, 1658], m2: [1708, 1723] } as const;
/** the park sign's cloth slides off on "They picked" (1843) */
export const UNVEIL: [number, number] = [1843, 1858];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "none" | "town" | "dune" | "lot" | "park";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; sunAz?: number; sunEl?: number };
const live = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 122, light: "day", crowd: "none", tau: () => 0 },          // hook: the whale's head, then the pile of cases
  { id: 2, a: 122, b: 277, light: "day", crowd: "none", tau: () => 0 },        // 1970, its size (a passer-by), the smell
  { id: 3, a: 277, b: 332, light: "day", crowd: "none", tau: () => 0 },        // the job lands on the engineer (a memo flies in)
  { id: 4, a: 332, b: 383, light: "day", crowd: "none", tau: live },           // his boss went hunting, whistling
  { id: 5, a: 383, b: 463, light: "day", crowd: "none", tau: () => 0 },        // the plan: thought bubble
  { id: 6, a: 463, b: 513, light: "day", crowd: "none", tau: () => 0 },        // the seagulls, very interested
  { id: 7, a: 513, b: 612, light: "day", crowd: "none", tau: () => 0 },        // Walter: twenty sticks
  { id: 8, a: 612, b: 645, light: "day", crowd: "none", tau: () => 0 },        // twenty cases pile up
  { id: 9, a: 645, b: 648, light: "day", crowd: "none", tau: () => 0 },        // Walter's face (runs on through the pause)
  { id: 10, a: 648, b: 707, light: "day", crowd: "dune", tau: () => 0 },       // crowds gather, the news camera
  { id: 11, a: 707, b: 772, light: "day", crowd: "dune", tau: live },          // boom, the whale goes up
  { id: 12, a: 772, b: 847, light: "day", crowd: "dune", tau: live },          // rain on the crowd; one chunk flies on
  { id: 13, a: 847, b: 970, light: "day", crowd: "lot", tau: live },           // the man who warned them + his car
  { id: 14, a: 970, b: 1046, light: "day", crowd: "none", tau: live },         // the "whale of a deal" ad
  { id: 15, a: 1046, b: 1052, light: "day", crowd: "lot", tau: live },         // back to the crushed car (runs on)
  { id: 16, a: 1052, b: 1099, light: "day", crowd: "dune", tau: live },        // luckily
  { id: 17, a: 1099, b: 1180, light: "day", crowd: "none", tau: live },        // most of the whale still there
  { id: 18, a: 1180, b: 1261, light: "day", crowd: "none", tau: live },        // the seagulls leave
  { id: 19, a: 1261, b: 1438, light: "day", crowd: "lot", tau: () => 0 },      // ketchup
  { id: 20, a: 1438, b: 1595, light: "day", crowd: "none", tau: (t) => (t < T_REPLAY ? T_BOOM - 1 : T_BOOM + (t - T_REPLAY) * REPLAY_RATE) }, // the diagram, then the replay
  { id: 21, a: 1595, b: 1726, light: "golden", crowd: "none", tau: live },     // bury them where they land
  { id: 22, a: 1726, b: TOTAL, light: "golden", crowd: "park", tau: live },    // the park
];
/** shot groups used by world.ts */
export const CRATE_SHOTS = new Set([1, 7, 8, 10, 11, 20]);
export const CHUNK_SHOTS = new Set([11, 12, 13, 15, 16, 17, 18, 20]);
export const CAR_SHOTS = new Set([13, 15, 19]);
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 19: 8, 20: 8, 21: 8, 22: 8 };
export const FLASH_AT = 122;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- pauses (Gavri 2026-11-03: breathing room between sentences) ----------------
// [story frame, added frames]. On a shot's first frame: the outgoing shot runs on for n frames (no freeze). Inside a
// shot: story time runs at 0.4x over n/0.6 frames centred on the gap (no freeze, no jump). pauses.py and
// make_pauses.py parse this line: keep it on one line. Few pauses before the boom (it must land by ~25 s).
export const PAUSES: [number, number][] = [[122, 6], [383, 4], [612, 4], [648, 12], [707, 8], [772, 6], [887, 10], [970, 8], [1052, 15], [1099, 6], [1180, 6], [1261, 12], [1320, 6], [1362, 6], [1438, 10], [1499, 6], [1527, 8], [1595, 12], [1726, 10]];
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
export const FLASH_OUT = outOf(FLASH_AT);
export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id], A = outOf(s.a);
    if (x && F >= A - x / 2 && F < A + x / 2) return [{ id: s.id - 1, alpha: 1, lf: localOf(s.id - 1, F) }, { id: s.id, alpha: (F - (A - x / 2) + 1) / (x + 1), lf: localOf(s.id, F) }];
  }
  let id = 1;
  for (const s of SHOTS) if (F >= outOf(s.a)) id = s.id;
  return [{ id, alpha: 1, lf: localOf(id, F) }];
};

/** the whale per shot: intact / blown (tb = story seconds since the blast) / buried */
export type WhaleState = { intact: boolean; blast: number; torn: number; sink: number; tb: number };
export const whaleState = (id: number, t: number): WhaleState => {
  const s = SHOTS[id - 1], tau = s.tau(t);
  if (id === 21) return { intact: false, blast: 0, torn: 1, sink: 0, tb: 99 }; // stays put: the dozer's sand covers it (world.ts)
  if (id === 22) return { intact: false, blast: 0, torn: 0, sink: 1, tb: 99 };
  if (CHUNK_SHOTS.has(id)) {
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
/** push-in factor since f0: ~rate per frame, `punch` raises it for the first n frames */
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
const at = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];
const dy = (x: number, z: number) => duneY(x, z);
/** camera that tracks the car chunk across the sky from the dune crest (shot 12, "the parking lot") */
const chase = (f: number): Shot => {
  const c = chunkAt(CAR_CHUNK, T(f)) ?? { p: CAR_CHUNK.p0 };
  // ride along just behind the chunk: it stays big in the frame, the dunes and the lot slide by below, ahead
  return { pos: [c.p[0] - 5.5, c.p[1] + 3.5, c.p[2] + 6.5], look: [c.p[0] + 5, c.p[1] - 9, c.p[2] - 7], fov: 58 };
};
// (lens looking +z: world +x is screen LEFT)
const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => dolly([-13.0, 4.5, 3.0], [-0.5, 1.6, 20], pushK(f, 0, 0.0025), { fov: 46 }) },                     // the whole whale on the beach, the cases at its flank
    { f: 74, dur: 34, s: (f) => dolly([-7.0, 2.0, 9.0], at(CRATES, 0, 0.7, 0), pushK(f, 74, 0.002, 0.005, 30), { fov: 44, roll: 0.03 }) }, // "half a ton of dynamite": push in to the pile
  ],
  2: [
    { f: 118, s: (f) => dolly([-2.2, 1.7, -3.0], [-2.2, 2.6, 20], pushK(f, 118, 0.0022), { fov: 52 }) },                  // broadside: the passer-by is tiny beside it
    { f: 220, dur: 30, s: (f) => dolly(at(PASSER, 0.6, 1.5, -3.6), at(PASSER, -0.6, 1.4, 0), 1, { fov: 44, roll: -0.03 }) }, // "rotting": his nose
  ],
  3: [
    { f: 277, s: (f) => dolly(at(ENGINEER, 1.1, 1.55, -4.2), at(ENGINEER, 0, 1.45, 0), pushK(f, 277, 0.0025, 0.006, 26), { fov: 40 }) },
  ],
  4: [{ f: 328, s: (f) => dolly(at(BOSS0, 7.0, 1.6, -2), at(BOSS0, -1.2, 1.2, -1), pushK(f, 328, 0.0025), { fov: 40 }) }],
  5: [
    { f: 379, s: (f) => dolly(at(ENGINEER, 0.2, 1.6, -4.4), at(ENGINEER, 0.3, 1.5, 0), pushK(f, 379, 0.002), { fov: 44 }) },  // room above him for the bubble
    { f: 420, dur: 30, s: (f) => dolly(at(ENGINEER, 0.1, 2.0, -5.2), at(ENGINEER, 0.4, 2.1, 0), 1, { fov: 46 }) },          // "pieces so small": up into the bubble
  ],
  6: [{ f: 463, s: (f) => dolly([0.6, 3.9, 15.4], [-0.6, 3.6, 19.7], pushK(f, 463, 0.0035), { fov: 44, roll: -0.03 }) }],    // gulls on the back, close
  7: [
    { f: 513, s: (f) => dolly(at(WALTER, -0.6, 1.55, -4.0), at(WALTER, 0, 1.5, 0), pushK(f, 513, 0.0022), { fov: 40 }) },
    { f: 575, cut: true, s: (f) => dolly(at(WALTER, 0.1, 1.75, -3.1), at(WALTER, 0.25, 1.8, 0), pushK(f, 575, 0.002, 0.006, 26), { fov: 42 }) }, // "twenty sticks": the little bundle
  ],
  8: [
    { f: 612, s: (f) => dolly(at(CRATES, 0.3, 1.2, -4.6), at(CRATES, 0, 0.55, 0.3), 1, { fov: 44 }) },
    { f: 614, dur: 30, s: (f) => dolly(at(CRATES, 0.6, 2.3, -7.6), at(CRATES, 0, 0.8, 0.3), 1, { fov: 46 }) },           // pull back as the stack keeps growing
  ],
  9: [{ f: 645, s: (f) => dolly(at(WALTER, -0.1, 1.55, -2.7), at(WALTER, 0, 1.55, 0), pushK(f, 645, 0.0015), { fov: 38 }) }], // his face
  10: [
    { f: 648, s: (f) => dolly([2.0, dy(2, -28.0) + 2.4, -28.0], [-4.5, dy(-4.5, DUNE_Z) + 1.5, DUNE_Z], pushK(f, 648, 0.0022), { fov: 52 }) },
    { f: 671, cut: true, s: (f) => dolly(at(CAMERAMAN, 2.6, dy(4, -34) + 1.5, 3.6), at(CAMERAMAN, 0, dy(4.2, -37.2) + 1.25, 0), pushK(f, 671, 0.0028), { fov: 40 }) }, // "a news camera"
  ],
  11: [
    { f: 707, s: (f) => dolly([-8.0, 2.0, -2.0], [-1.0, 2.2, 20], pushK(f, 707, 0.003), { fov: 44 }) },                    // the whale broadside, the cases in front
    { f: 728, dur: 32, s: (f) => dolly([-13.0, 5.5, -10.0], [-1.0, 7.0, 20], 1, { fov: 50 }) },                            // "the whale goes up": crane back and up with it
  ],
  12: [
    { f: 772, s: (f) => dolly([5.0 - 0.05 * (f - 772), dy(2, -30) + 2.6, -30.0], [-2.5, dy(-0.5, DUNE_Z) + 1.6, DUNE_Z], 1, { fov: 48 }) }, // chunks rain, the crowd ducks
    { f: 815, cut: true, s: chase },                                                                                      // one chunk flies on, over the dunes
  ],
  13: [
    { f: 847, s: (f) => dolly(at(WALTER_CAR, -3.2, 1.5, 5.6), [35.0, 1.6, -25.4], pushK(f, 847, 0.002), { fov: 46 }) },   // Walter and his long new sedan
    { f: 900, dur: 14, s: (f) => dolly(at(WALTER_CAR, -3.6, 1.3, 6.4), [35.0, 2.6, -25.4], 1, { fov: 50 }) },            // tilt up: it's coming
    { f: 916, dur: 20, s: (f) => dolly(at(WALTER_CAR, -2.6, 1.6, 4.6), [34.6, 1.3, -25.2], pushK(f, 916, 0.0025), { fov: 42 }) }, // after: Walter, the roof
  ],
  14: [{ f: 970, s: (f) => dolly(at(AD, 1.2 - 0.01 * (f - 970), 2.2, 9.5), at(AD, -0.8, 1.3, 0), pushK(f, 970, 0.0022), { fov: 46 }) }], // the ad
  15: [{ f: 1046, s: (f) => dolly(at(WALTER_CAR, -2.2, 1.7, 4.0), [34.4, 1.4, -25.0], pushK(f, 1046, 0.0015), { fov: 40 }) }],
  16: [{ f: 1052, s: (f) => dolly([3.0 - 0.04 * (f - 1052), dy(2.4, -28.5) + 2.2, -28.5], [-0.5, dy(-0.5, DUNE_Z) + 1.2, DUNE_Z], 1, { fov: 46 }) }],
  17: [{ f: 1099, s: (f) => dolly([-12.5, 2.4, 3.0], [-4.5, 1.6, 13], pushK(f, 1099, 0.0022), { fov: 48 }) }],
  18: [{ f: 1180, s: (f) => dolly([-2, 1.3, 2], [8, 9, 60], pushK(f, 1180, 0.0012), { fov: 48, roll: 0.03 }) }],
  19: [
    { f: 1257, s: (f) => dolly(at(KID_AT, 1.6, 0.45, 1.4), at(KID_AT, 0.05, 0.35, 0.1), pushK(f, 1257, 0.0015), { fov: 40 }) },   // low, from the side: the foot and the packet
    { f: 1405, dur: 22, s: (f) => dolly(at(KID_AT, 1.9, 0.9, 2.2), at(KID_AT, 0.05, 0.75, 0), 1, { fov: 44 }) },                 // "up your leg": tilt up the leg to his face
  ],
  20: [
    { f: 1434, s: (f) => dolly([-4.6, 1.0, 5.0], [-4.2, 1.2, 16], pushK(f, 1434, 0.003), { fov: 52 }) },                 // ground level: the charge under the belly, centred
    { f: 1500, dur: 26, s: (f) => dolly([-4.6, 1.4, 3.0], [-3.6, 6.5, 16], 1, { fov: 54 }) },                             // "the air didn't": the empty sky above
    { f: 1528, dur: 26, s: (f) => dolly([-6.0, 3.0, -4.0], [-3.0, 6.0, 18], 1, { fov: 54 }) },                            // "so the power went up"
    { f: 1560, dur: 40, s: (f) => dolly([-6.0, 3.0, -4.0], [-1.5, 9.0, 20], 1, { fov: 56 }) },                            // follow the whale up
  ],
  21: [
    { f: 1591, s: (f) => dolly([-24.0, 7.0, 12.5], [-8.0, 0.6, 21], pushK(f, 1591, 0.0018), { fov: 50 }) },               // along the whale from the tail, the dozer in front
    { f: 1694, cut: true, s: (f) => dolly([-19.5, 3.4, 11.5], [-10.8, 1.0, 20], pushK(f, 1694, 0.0025, 0.005, 26), { fov: 46 }) }, // "Bury them"
  ],
  22: [
    { f: 1722, s: (f) => dolly(at(PARK, 1.5, 2.3, 12.5), at(PARK, 0, 1.5, 0), pushK(f, 1722, 0.0018), { fov: 50 }) },      // shorter arrival
    { f: 1790, dur: 50, s: (f) => dolly(at(PARK, 1.0, 2.0, 8.5), at(PARK, 0, 1.6, 0), 1, { fov: 46 }) },                     // creep in while they vote
    { f: 1850, dur: 40, s: (f) => dolly(at(PARK, 0.5, 1.85, 4.6), at(PARK, 0, 1.75, 0), pushK(f, 1850, 0.0022), { fov: 40 }) }, // the reveal, push in
  ],
};

// impact kicks (flip sign every frame, decay in 7 f): the blast, the car, the replay blast
const KICKS: [number, number][] = [[T_BOOM, 2.2], [T_BOOM + 0.25, 1.0], [T_CRUSH, 1.8], [T_REPLAY, 1.2]];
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
  { f: 0, cInf: 12 },                                              // hook: the head sharp, sea soft
  { f: 74, dur: 30, cInf: 14, focus: () => at(CRATES, 0, 1.0, 0) }, // the cases
  { f: 122, cInf: 5, focus: () => at(PASSER, 0, 1.4, 0) },        // broadside + passer-by: him sharp, the whale behind
  { f: 220, dur: 30, cInf: 12, focus: () => at(PASSER, 0, 1.6, 0) },
  { f: 277, cInf: 12, focus: () => at(ENGINEER, 0, 1.6, 0) },      // engineer MS
  { f: 332, cInf: 10, focus: () => at(BOSS0, -1.5, 1.4, -1) },     // boss in the pines
  { f: 383, cInf: 11, focus: () => at(ENGINEER, 0, 1.6, 0) },
  { f: 463, cInf: 10 },                                            // gulls on the back
  { f: 513, cInf: 12, focus: () => at(WALTER, 0, 1.6, 0) },
  { f: 612, cInf: 12, focus: () => at(CRATES, 0, 1.0, 0) },
  { f: 645, cInf: 14, focus: () => at(WALTER, 0, 1.75, 0) },
  { f: 648, cInf: 0 },                                             // crowd wide, the blast, the rain: kept readable
  { f: 671, cInf: 11, focus: () => [CAMERAMAN[0], duneY(4.2, -37.2) + 1.5, CAMERAMAN[2]] },
  { f: 707, cInf: 0 },
  { f: 847, cInf: 8, focus: () => at(WALTER_CAR, 0, 1.6, 0) },     // Walter at the car
  { f: 970, cInf: 9, focus: () => at(AD, 0, 1.0, 0) },             // the ad
  { f: 1046, cInf: 12, focus: () => at(WALTER_CAR, 0, 1.65, 0) },
  { f: 1052, cInf: 8, focus: () => [-0.5, duneY(-0.5, DUNE_Z) + 1.4, DUNE_Z] },
  { f: 1099, cInf: 0 },                                            // the beach after, gulls leaving
  { f: 1261, cInf: 12, focus: () => at(KID_AT, 0.05, 0.3, 0.1) },  // ketchup: the foot
  { f: 1405, dur: 22, cInf: 12, focus: () => at(KID_AT, 0, 0.8, 0) },
  { f: 1438, cInf: 6 },                                            // the diagram (low, wide)
  { f: 1595, cInf: 0 },                                            // golden bulldozer
  { f: 1694, cInf: 7 },
  { f: 1726, cInf: 0 },                                            // the park
  { f: 1850, dur: 40, cInf: 9, focus: () => at(PARK, 0, 1.6, 0) },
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
  { a: 648, b: 671, kit: "grass_large", pos: [5.2, duneY(5.2, -28.6), -28.6], s: 0.9, yaw: 0.3 },   // dune grass, crowd wide
  { a: 1726, b: 1850, kit: "plant_bushDetailed", pos: [PARK[0] + 3.0, 0, PARK[2] + 7.0], s: 1.0, yaw: 0.4 }, // park
];
