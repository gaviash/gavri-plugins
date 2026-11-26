// Timeline of "Why He Put a Coat on Ice" (Frederic Tudor): shots timed to ~/ice-short/voice/words.json (story frames,
// before pauses). Places are far apart in one world; the lens mostly looks +z, so world +x is screen LEFT.
export const FPS = 30;
export const TOTAL = 1975;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** 0 -> 1 between story frames f0 and f1 (smoothstep), t in seconds */
export const segT = (t: number, f0: number, f1: number) => smooth((t - f0 / FPS) / ((f1 - f0) / FPS));

// ---------------- places ----------------
export const SHORE = 40;                        // quay edge / waterline (z)
export const BOS: V3 = [0, 0, 0];               // Boston quay, snow
export const MAR: V3 = [400, 0, 0];             // Martinique quay, hard sun
export const CAL: V3 = [760, 0, 0];             // Calcutta veranda, golden
export const SHIP_B: V3 = [6, 0, 47];           // the brig at the Boston quay, hull along x
export const SHIP_M: V3 = [410, 0, 50];         // the same brig at Martinique
export const HOIST: V3 = [1.6, 0, 37.4];        // the block being hoisted
export const TUDOR_B: V3 = [-3.2, 0, 30.5];
export const READER: V3 = [-1.4, 0, 27.0];      // the Bostonian who reads the notice (and slips)
export const READER2: V3 = [-3.2, 0, 27.6];
export const TUDOR_M: V3 = [401.15, 0, 30.5];
export const BLOCK_M: V3 = [399.6, 0, 31.0];    // the block on the Martinique quay
// rooms and stages sit far inland; each is a box the lens looks into along +z
export const CELL: V3 = [-300, 0, -300];
export const WORK: V3 = [-420, 0, -300];
export const COAT: V3 = [-540, 0, -300];        // warm neutral stage: the coat gag and the explanation
export const HOLD: V3 = [-660, 0, -300];        // cutaway of the hold
export const HOUSE: V3 = [-780, 0, -300];       // cutaway of the ice house
export const POND: V3 = [-130, 0, -70];          // the frozen pond, Boston
export const STORE: V3 = [-300, 0, -440];       // Calcutta storage room
export const SHOP: V3 = [-420, 0, -440];        // the shop counter
export const RICH: V3 = [-540, 0, -440];        // Tudor and his coins
export const PAGE_Y = 1.6;
export const GAZETTE: V3 = [-300, PAGE_Y, -620]; // printed pages, unlit planes
export const MAP: V3 = [-330, PAGE_Y, -620];
export const LEDGER: V3 = [-360, PAGE_Y, -620];
export const QUOTE: V3 = [-390, PAGE_Y, -620];
export const OLDPAPER: V3 = [-420, PAGE_Y, -620];
export const MAP2: V3 = [-450, PAGE_Y, -620];    // the plan: only Boston and the Caribbean

// ---------------- word cues (story frames) ----------------
export const W = {
  sixth: 125, noJoke: 283, slippery: 344, proves: 394, heads: 496, floor: 514, money: 528, three: 595, heavy: 620,
  profits: 647, debts: 673, prison: 808, selling: 742, rice: 917, wheat: 935, coal: 961, coat: 1061, sawdust: 1074, bark: 1117, hay: 1124,
  double: 1156, slows: 1261, keeps: 1299, tropical: 1354, ice: 1387, equator: 1577, twice: 1590, about: 1639, reach: 1664, sales: 1700,
  report: 1730, rich: 1868, makes: 1849, winter: 1900, no: 1937,
} as const;

// ---------------- shots ----------------
export type Light = "day" | "golden" | "winter";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number };
const live = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 107, light: "winter", tau: live },     // hook: the brig, the block on the hoist
  { id: 2, a: 107, b: 197, light: "winter", tau: live },   // Tudor, twenty-two, very pleased
  { id: 3, a: 197, b: 302, light: "day", tau: live },      // the printed notice: NO JOKE.
  { id: 4, a: 302, b: 413, light: "winter", tau: live },   // Bostonians read it; "slippery": one of them slips
  { id: 5, a: 413, b: 557, light: "day", tau: live },      // Martinique: the pose holds, the block does not
  { id: 6, a: 557, b: 647, light: "day", tau: live },      // Havana: three ships, three red tokens
  { id: 7, a: 647, b: 694, light: "day", tau: live },      // the ledger
  { id: 8, a: 694, b: 821, light: "day", tau: live },      // debtors' prison
  { id: 9, a: 821, b: 985, light: "day", tau: live },      // the workshop: rice, chaff, coal dust
  { id: 10, a: 985, b: 1074, light: "day", tau: live },    // the coat
  { id: 11, a: 1074, b: 1202, light: "day", tau: live },   // sawdust, bark and hay, double walls
  { id: 12, a: 1202, b: 1401, light: "day", tau: live },   // the explanation
  { id: 13, a: 1401, b: 1639, light: "day", tau: live },   // the voyage on the map, the counter
  { id: 14, a: 1639, b: 1692, light: "day", tau: live }, // about a hundred tons in storage
  { id: 15, a: 1692, b: 1730, light: "day", tau: live }, // sales start slowly
  { id: 16, a: 1730, b: 1824, light: "day", tau: live },   // the printed report
  { id: 17, a: 1824, b: 1883, light: "golden", tau: live }, // a cold drink, then the coins
  { id: 18, a: 1883, b: 1937, light: "day", tau: live },   // selling winter to the tropics
  { id: 19, a: 1937, b: TOTAL, light: "day", tau: live },  // NO JOKE.
  // the opening's new shots run on their own clock (see OPEN): frames 3000+ never reach the v1 timeline
  { id: 20, a: 3000, b: 3200, light: "winter", tau: live }, // Boston's ponds freeze solid
  { id: 21, a: 3000, b: 3200, light: "day", tau: live },    // the Caribbean is hot all year
  { id: 22, a: 3000, b: 3200, light: "day", tau: live },    // cut it here, ship it there
  { id: 23, a: 3000, b: 3200, light: "day", tau: live },    // sell them winter
];
/** crossfades (frames) at place/time changes; printed pages are hard cuts */
export const XFADE: Record<number, number> = { 10: 8, 11: 8, 12: 8, 14: 8, 18: 8 }; // no fade across an edit-list join
export const FLASH_AT = -100;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- pauses (Gavri 2026-11-03: breathing room between sentences) ----------------
// [story frame, added frames]; pauses.py and make_pauses.py parse this line: keep it on one line.
export const PAUSES: [number, number][] = [[107,14],[197,6],[302,8],[380,10],[413,6],[451,12],[493,8],[525,24],[557,18],[581,8],[595,12],[620,12],[647,18],[670,12],[694,14],[734,8],[821,22],[874,14],[914,8],[935,6],[955,6],[985,16],[1045,18],[1074,36],[1117,12],[1156,12],[1202,22],[1221,10],[1258,14],[1295,12],[1348,8],[1401,22],[1444,8],[1555,8],[1607,12],[1639,8],[1692,20],[1730,12],[1824,24],[1883,18],[1937,26]];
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
// the edit list (see ~/ice-short/open/assemble.py). "b": [output frame, "b", base from, base to], a range of the PAUSES timeline; "c": [output frame, "c", shot, shot clock, clock rate, frames]
export const EDL: (string | number)[][] = [[0, "c", 3, 281, 1, 28], [28, "c", 1, 0, 1.4444444444444444, 72], [100, "c", 2, 107, 1, 105], [205, "c", 20, 3000, 1, 74], [279, "c", 21, 3000, 1, 67], [346, "c", 22, 3000, 1, 89], [435, "c", 23, 3000, 1, 46], [481, "c", 5, 478, 0.4878048780487805, 41], [522, "c", 5, 498, 0.625, 48], [570, "c", 5, 528, 1.0625, 32], [602, "b", 1031, 1098], [669, "c", 9, 885, 1.032258064516129, 31], [700, "c", 9, 917, 0.75, 24], [724, "c", 9, 935, 1.04, 25], [749, "c", 9, 961, 0.5454545454545454, 44], [793, "b", 1242, 1827], [1378, "c", 13, 1450, 1.1134751773049645, 141], [1519, "b", 2061, 2173], [1631, "b", 2342, 2539]];
export const CUE = { here: 32, ship: 58, there: 66, winter: 13, solid: 28, hot: 25 }; // frames after the shot's own start
export const OUT_TOTAL = 1828;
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
const layersOld = (F: number): { id: number; alpha: number; lf: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id], A = outOf(s.a);
    if (x && F >= A - x / 2 && F < A + x / 2) return [{ id: s.id - 1, alpha: 1, lf: localOf(s.id - 1, F) }, { id: s.id, alpha: (F - (A - x / 2) + 1) / (x + 1), lf: localOf(s.id, F) }];
  }
  let id = 1;
  for (const s of SHOTS) if (F >= outOf(s.a)) id = s.id;
  return [{ id, alpha: 1, lf: localOf(id, F) }];
};

export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  let g = EDL[0];
  for (const x of EDL) if (F >= (x[0] as number)) g = x;
  const u = F - (g[0] as number);
  // a base piece starts just before its first word, so its first frames can still belong to a removed shot: hold the last frame
  if (g[1] === "b" && u < 2 && g[0] !== 0) return layersAt((g[0] as number) - 1);
  if (g[1] === "b") return layersOld((g[2] as number) + u);
  return [{ id: g[2] as number, alpha: 1, lf: (g[3] as number) + u * (g[4] as number) }];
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
// (lens looking +z: world +x is screen LEFT)
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly([-11.0, 2.0, 15.5], [-1.2, 7.2, 46], pushK(f, 0, 0.0003), { fov: 62 }) }],
  2: [{ f: 103, s: (f) => dolly(at(TUDOR_B, -0.9, 1.5, -4.2), at(TUDOR_B, 0.3, 1.55, 0), pushK(f, 103, 0.0022), { fov: 40 }) }],
  3: [{ f: 197, s: (f) => dolly(at(GAZETTE, 0, 0, -3.95), at(GAZETTE, 0, 0, 0), 1, { fov: 42 }) }],
  4: [{ f: 302, s: (f) => dolly(at(READER, -0.9, 1.5, -6.6), at(READER, -0.9, 1.3, 0), pushK(f, 302, 0.0012), { fov: 42 }) }],
  5: [
    { f: 409, s: (f) => dolly(at(BLOCK_M, 0.72, 1.5, -8.3), at(BLOCK_M, 0.72, 1.45, 0), pushK(f, 409, 0.0012), { fov: 44 }) },
    { f: 525, dur: 18, s: () => dolly(at(TUDOR_M, -0.55, 0.95, -4.4), at(TUDOR_M, -0.55, 0.85, 0), 1, { fov: 42 }) }, // "the money": down to the puddle and his purse
  ],
  6: [{ f: 557, s: (f) => dolly(at(MAP, 0, 0, -3.95), at(MAP, 0, 0, 0), 1, { fov: 42 }) }],
  7: [{ f: 647, s: (f) => dolly(at(LEDGER, 0, 0, -3.95), at(LEDGER, 0, 0, 0), 1, { fov: 42 }) }],
  8: [{ f: 690, s: (f) => dolly(at(CELL, 0, 1.45, -4.4), at(CELL, 0, 1.4, 1.5), pushK(f, 690, 0.0014), { fov: 42 }) }],
  9: [
    { f: 817, s: (f) => dolly(at(WORK, -0.32, 1.75, -6.7), at(WORK, -0.32, 1.35, 0.5), pushK(f, 817, 0.0007), { fov: 42 }) },
  ],
  10: [
    { f: 981, s: (f) => dolly(at(COAT, -0.24, 1.3, -7.2), at(COAT, -0.24, 1.2, 0), pushK(f, 981, 0.0007), { fov: 42 }) },
    { f: W.coat, cut: true, s: (f) => dolly(at(COAT, -0.1, 1.25, -7.2), at(COAT, -0.1, 1.2, 0), pushK(f, W.coat, 0.0004), { fov: 42 }) }, // the punch: a held frame
  ],
  11: [
    { f: 1070, s: (f) => dolly(at(HOLD, 0, 1.9, -9.4), at(HOLD, 0, 1.5, 0), pushK(f, 1070, 0.0009), { fov: 40 }) },
    { f: W.bark, cut: true, s: (f) => dolly(at(HOLD, 0, 2.0, -12.6), at(HOLD, 0, 1.75, 0), pushK(f, W.bark, 0.0009), { fov: 40 }) },
    { f: W.double, cut: true, s: (f) => dolly(at(HOUSE, 0, 3.4, -20.5), at(HOUSE, 0, 3.6, 0), pushK(f, W.double, 0.0009), { fov: 42 }) },
  ],
  12: [
    { f: 1198, s: (f) => dolly(at(COAT, 2.75, 1.3, -5.6), at(COAT, 2.75, 1.15, 0), pushK(f, 1198, 0.0005), { fov: 42 }) }, // Tudor in a coat: heat leaving
    { f: W.tropical - 12, dur: 30, s: (f) => dolly(at(COAT, 0.2, 1.1, -6.2), at(COAT, 0.2, 1.0, 0), pushK(f, W.tropical - 12, 0.0005), { fov: 42 }) }, // to the block
  ],
  13: [{ f: 1401, s: (f) => dolly(at(MAP, 0, 0, -3.95), at(MAP, 0, 0, 0), 1, { fov: 42 }) }],
  14: [{ f: 1635, s: (f) => dolly(at(STORE, -0.9, 1.9, -10.5), at(STORE, -0.9, 2.1, 0), pushK(f, 1635, 0.0012), { fov: 44 }) }],
  15: [{ f: 1692, s: (f) => dolly(at(SHOP, 0.35, 1.55, -4.7), at(SHOP, 0.35, 1.75, 0), pushK(f, 1692, 0.001), { fov: 42 }) }],
  16: [{ f: 1730, s: (f) => dolly(at(QUOTE, 0, 0, -3.95), at(QUOTE, 0, 0, 0), 1, { fov: 42 }) }],
  17: [
    { f: 1820, s: (f) => dolly(at(CAL, 0.1, 1.45, 25.2), at(CAL, 0.1, 1.3, 31), pushK(f, 1820, 0.001), { fov: 42 }) },
    { f: W.makes, cut: true, s: (f) => dolly(at(RICH, 0.4, 1.5, -5.6), at(RICH, 0.4, 1.35, 0), pushK(f, W.makes, 0.0015), { fov: 42 }) },
  ],
  18: [{ f: 1879, s: (f) => dolly(at(BLOCK_M, 0.5, 1.7, -8.0), at(BLOCK_M, 0.5, 2.1, 0), pushK(f, 1879, 0.0012), { fov: 46 }) }],
  20: [{ f: 3000, s: (f) => dolly(at(POND, -0.2, 1.9, -7.0), at(POND, -0.2, 1.75, 0), pushK(f, 3000, 0.0009), { fov: 44 }) }],
  21: [{ f: 3000, s: (f) => dolly(at(MAR, -3.2, 1.3, 20.5), at(MAR, -3.6, 3.5, 40), pushK(f, 3000, 0.0012), { fov: 56 }) }],
  22: [{ f: 3000, s: () => dolly(at(MAP2, 0, 0, -3.95), at(MAP2, 0, 0, 0), 1, { fov: 42 }) }],
  23: [{ f: 3000, s: (f) => dolly(at(BLOCK_M, 0.72, 1.55, -8.0), at(BLOCK_M, 0.72, 1.75, 0), pushK(f, 3000, 0.0012), { fov: 44 }) }],
  19: [{ f: 1937, s: (f) => dolly(at(OLDPAPER, 0, 0, -3.95), at(OLDPAPER, 0, 0, 0), 1, { fov: 42 }) }],
};

// impact kicks (flip sign every frame, decay in 7 f): the notice, the coat, the prison door, the final notice
const KICKS: [number, number][] = [[W.noJoke / FPS, 1.0], [W.prison / FPS, 0.9], [W.coat / FPS, 0.6], [W.no / FPS, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = id === 18 ? 0 : kickAt(T(f)); // shot 18 runs on through the pause: the last hit belongs to shot 19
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
  { f: 0, cInf: 0 },
  { f: 107, cInf: 12, focus: () => at(TUDOR_B, 0, 1.6, 0) },
  { f: 197, cInf: 0 },
  { f: 302, cInf: 10, focus: () => at(READER, 0, 1.5, 0) },
  { f: 413, cInf: 7, focus: () => at(BLOCK_M, 0, 1.2, 0) },
  { f: 525, dur: 18, cInf: 10, focus: () => at(TUDOR_M, 0, 0.5, 0) },
  { f: 557, cInf: 0 },
  { f: 694, cInf: 6, focus: () => at(CELL, 0, 1.5, 1.5) },
  { f: 821, cInf: 8, focus: () => at(WORK, 0.5, 1.2, 0.5) },
  { f: 985, cInf: 0 },
  { f: 1639, cInf: 6, focus: () => at(STORE, 0, 1.2, 0) },
  { f: 1692, cInf: 8, focus: () => at(SHOP, 0, 1.6, 0) },
  { f: 1730, cInf: 0 },
  { f: 1824, cInf: 9, focus: () => at(CAL, 0.4, 1.3, 31) },
  { f: W.makes, cInf: 8, focus: () => at(RICH, 0.4, 1.4, 0) },
  { f: 1883, cInf: 0 },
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

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
