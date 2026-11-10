// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** runners: bare limbs in this colour, short trousers, number on the jersey */
  limb?: string; shorts?: string; bib?: string;
  /** costume details: coat lapels over a shirt and tie, watch chain, breast pocket, coloured piping on a singlet */
  lapels?: boolean; shirt?: string; tie?: string; chain?: string; pocket?: boolean; trim?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];
// whale short cast
export const ENGINEER_O: Outfit = { jacket: "#dfe6ee", pants: "#4a5160", boots: "#4a3426", hat: "hardhat", cap: "#f2c230", skin: "#f5c9a0", build: "stout" };
export const WALTER_O: Outfit = { jacket: "#6b7a45", pants: "#4f4a3c", boots: "#3a2c22", hat: "cap", cap: "#56603a", moustache: "#5a3b2a", skin: SKIN };
export const BOSS_O: Outfit = { jacket: "#c4473a", pants: "#4a4136", boots: "#3a2c22", hat: "cap", cap: "#f08a2c", rifle: true, skin: "#ecd0b6" };
export const CAMMAN_O: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2e2a36", hat: "cap", cap: "#2b2b33", skin: "#c99067" };

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  // 1970: mustard / brown / orange / teal knits, denim, long hair or a cap (V2 top hats + bonnets read as a fairy tale)
  const coats = ["#c9962e", "#8a5a3a", "#d9713a", "#2f7a78", "#b8453c", "#6d8a3a"];
  const hair = ["#5a3b2a", "#2a201a", "#c8903a", "#7a4a2a"];
  const o: Outfit = { jacket: coats[v % 6], pants: v % 3 === 2 ? "#5a4636" : "#3d5a8a", boots: "#4a3426", skin: SKINS[v % 4], hat: "hair", hair: hair[v % 4] };
  if (v % 2) return { ...o, dress: ["#e0a43a", "#c25a7a", "#3f8fa8"][v % 3] };
  return v % 4 === 0 ? { ...o, hat: "cap", cap: ["#2f5f8a", "#b8453c"][(v >> 2) % 2], moustache: "#4a3426" } : o;
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "gulp";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  gulp: { eye: ["squeeze", "squeeze"], brow: [-2, 1], mouth: "o" }, // drinking from a held bottle: mouth open on the neck
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

let GAZE = 0; // vertical gaze for the next face (-1 down .. 1 up), set by bodyFront
const eye = (p: Pen, kind: EyeK, x: number, ey0: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u, ey = ey0 - GAZE * 4 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "hardhat") {
    const yb = crown + 0.3 * HH, col = o.cap ?? "#f2c230";
    const dome = R(ellPts(cx, yb, 0.47 * W, 0.36 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.47 * W, 0.35);
    p.poly(dome, null, ow);
    p.stroke(R([[cx, yb - 0.34 * HH], [cx, yb - 0.03 * HH]]), 2.4 * u, shade(col, 0.72));
    const [bx, by] = R([[cx + (side ? 8 * u : 0), yb]])[0];
    p.ell(bx, by, 0.57 * W, 0.05 * HH, shade(col, 0.88), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "boater") { // flat straw hat with a ribbon
    const yb = crown + 0.2 * HH, ht = 0.26 * HH, wb = 0.36 * W, col = "#e8cf8a";
    const body = R([...sag(yb, wb).reverse(), [cx - wb, yb - ht], [cx + wb, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.09 * HH], [cx + wb + 4 * u, yb - 0.09 * HH]]), o.cap ?? "#3a3550", 0.12 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.56 * W, 0.055 * HH, col, ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bowler") { // rounded felt crown, curled brim
    const yb = crown + 0.22 * HH, wb = 0.34 * W, col = o.cap ?? "#2e2a36";
    const dome: P2[] = []; for (let i = 0; i <= 24; i++) { const th = Math.PI * (i / 24); dome.push([cx - wb * Math.cos(th), yb - 0.58 * HH * Math.sin(th) ** 0.8]); }
    const body = R(dome);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.08 * HH], [cx + wb + 4 * u, yb - 0.08 * HH]]), "#b98a2f", 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.48 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "picture") { // a lady's wide 1904 hat with flowers
    const yb = crown + 0.2 * HH, wb = 0.3 * W, col = o.cap ?? "#c9587a";
    const [bx, by] = R([[cx, yb]])[0];
    p.ell(bx, by, 0.74 * W, 0.11 * HH, col, ow, 0, 360, (a * 180) / Math.PI);
    p.ell(bx, by - 0.14 * HH, wb, 0.2 * HH, shade(col, 0.88), ow);
    for (const dx of [-0.22, 0.02, 0.26]) p.ell(bx + dx * W, by - 0.08 * HH, 7 * u, 7 * u, dx > 0.2 ? "#fff3b0" : "#fbf8f1", 1.4 * u);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | "sticks" | "clipboard" | "vial" | "egg" | "peach" | "sponge" | "notebook" | "bottle" | "board4" | "quill" | "hold" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type Pose = "armsUp" | "shrug" | "crossed" | "point" | "hips" | "nose" | "cheer" | "offer" | "grip" | "lift" | "cheek" | "temple" | "thumb" | "belly";
export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** body acting (V4): pose blended in by poseK 0..1 from the hanging arms; gaze = vertical eye direction */
  pose?: Pose; poseK?: number; gaze?: number;
  /** pose "temple": phase of the cuckoo swirl, in radians (e.g. f * 0.3) */
  swirl?: number;
  /** knees giving way 0..1 */
  sag?: number;
  /** pose "grip": how far below shoulder level the hand lands, in head heights */
  gripY?: number;
  /** drawn from behind: no face, no clothing front, hair on the back of the head */
  back?: boolean;
  /** held vial or bottle: tilt in degrees (top goes screen right), cork off when tilted; sitting: arm reaching out 0..1 */
  propTilt?: number; reachK?: number;
  /** drinking: the vial or bottle is drawn on this face, its neck on the mouth, its body going up and away to screen left (keep tilt and headTilt 0) */
  sip?: "vial" | "bottle"; sipAng?: number; sipK?: number; sipOut?: number;
  /** prop "hold": the raised hand comes down and in by this much (0..1), carrying back what it held */
  holdDrop?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

const s0 = (f: number) => 2 * f;
export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, pose, poseK = 1, gaze = 0, sag = 0, propTilt = 0, reachK = 0, back = false, gripY = 0 } = opts;
  GAZE = gaze;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob + sag * 0.42 * HH;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 3.8 * u;
  const legCol = o.limb ?? mix(o.pants, INK, 0.55), armCol = o.limb ?? mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16 + sag * 24 * u), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  if (o.shorts && mode !== "sit") { const y0 = hipY - 0.06 * HH, y1 = hipY + 0.32 * HH; p.poly([[300 - 27 * u, y0], [300 + 27 * u, y0], [300 + 31 * u, y1], [300 + 4 * u, y1], [300, y0 + 0.18 * HH], [300 - 4 * u, y1], [300 - 31 * u, y1]], o.shorts, 3 * u); }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; finger?: boolean; thumb?: boolean; swirl?: boolean };
  const arms: Arm[] = [];
  if (mode === "sit" && reachK > 0) { const S = sh(1), Hn: [P2, P2, P2] = [S, [tcx + 1.1 * T.a + 6 * u, S[1] + 0.4 * HH], [tcx + 1.2 * T.a + 10 * u, torsoBot + 0.04 * HH]]; arms.push({ pts: [sh(-1), [tcx - (1.1 * T.a + 6 * u), sh(-1)[1] + 0.4 * HH], [tcx - (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false }); arms.push({ pts: [S, lerp2(Hn[1], [tcx + 1.15 * T.a + 14 * u, S[1] + 0.08 * HH], reachK), lerp2(Hn[2], [tcx + 1.3 * T.a + 30 * u, S[1] + 0.05 * HH], reachK)], front: false }); }
  else if (mode === "sit" && wave !== undefined) { const S = sh(1); arms.push({ pts: [sh(-1), [tcx - (1.1 * T.a + 6 * u), sh(-1)[1] + 0.4 * HH], [tcx - (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false }); arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false }); }
  else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (pose) {
    // both arms posed; k blends from hanging (anticipation / recovery)
    const k = clamp(poseK, 0, 1);
    for (const side of [-1, 1]) {
      const S = sh(side), Hn = hang(side, 0), sd = side;
      let E: P2, Hd: P2, front = false;
      switch (pose) {
        case "armsUp": E = [tcx + sd * (1.1 * T.a + 14 * u), S[1] - 0.38 * HH]; Hd = [tcx + sd * 0.3 * T.a, crown - 0.02 * HH]; break; // protecting the head
        case "lift": E = [tcx + sd * (1.15 * T.a + 12 * u), S[1] - 0.42 * HH]; Hd = [tcx + sd * 0.36 * T.a, crown - 0.62 * HH]; break; // both hands up together, holding something over the head
        case "cheer": E = [tcx + sd * (1.2 * T.a + 16 * u), S[1] - 0.4 * HH]; Hd = [tcx + sd * (1.3 * T.a + 26 * u), crown - 0.3 * HH]; break;
        case "shrug": E = [tcx + sd * (1.2 * T.a + 8 * u), S[1] + 0.32 * HH]; Hd = [tcx + sd * (1.35 * T.a + 28 * u), S[1] + 0.12 * HH]; break;
        case "crossed": E = [tcx + sd * (1.05 * T.a + 2 * u), S[1] + 0.42 * HH]; Hd = [tcx - sd * 0.45 * T.a, S[1] + 0.3 * HH]; front = true; break;
        case "hips": E = [tcx + sd * (1.4 * T.a + 16 * u), S[1] + 0.3 * HH]; Hd = [tcx + sd * 0.95 * T.a, torsoBot - 0.28 * HH]; break;
        case "point": if (side > 0) { E = [tcx + 1.3 * T.a + 20 * u, S[1] - 0.08 * HH]; Hd = [tcx + 1.5 * T.a + 44 * u, S[1] - 0.26 * HH]; } else { E = Hn[1]; Hd = Hn[2]; } break;
        case "grip": if (side > 0) { E = [tcx + 1.15 * T.a + 14 * u, S[1] + 0.22 * HH + gripY * HH * 0.5]; Hd = [tcx + 1.5 * T.a + 44 * u, S[1] + 0.03 * HH + gripY * HH]; } else { E = Hn[1]; Hd = Hn[2]; } break; // a hand on someone's shoulder
        case "offer": if (side > 0) { E = [tcx + 1.2 * T.a + 10 * u, S[1] + 0.35 * HH]; Hd = [tcx + 1.25 * T.a + 34 * u, S[1] + 0.62 * HH]; } else { E = Hn[1]; Hd = Hn[2]; } break; // holding something out, low
        case "nose": if (side > 0) { E = [tcx + 1.05 * T.a + 6 * u, S[1] - 0.05 * HH]; Hd = [tcx + 0.1 * T.a, chin - 0.32 * HH]; front = true; } else { E = Hn[1]; Hd = Hn[2]; } break; // pinching his nose
        // one-handed gestures (right arm), the left arm hangs
        case "cheek": if (side > 0) { E = [tcx + 1.1 * T.a + 16 * u, S[1] + 0.05 * HH]; Hd = [300 + H.a + 2 * u, hc + 0.25 * H.b]; } else { E = Hn[1]; Hd = Hn[2]; } break; // hand on the cheek: embarrassed, dreamy, "oh no"
        case "temple": if (side > 0) { E = [tcx + 1.1 * T.a + 26 * u, S[1] + 0.05 * HH]; Hd = [300 + H.a + 16 * u, hc - 0.1 * HH]; } else { E = Hn[1]; Hd = Hn[2]; } break; // finger at the temple: "he's crazy" (+ swirl)
        case "thumb": if (side > 0) { E = [tcx + 1.1 * T.a + 20 * u, S[1] + 0.12 * HH]; Hd = [tcx + 1.1 * T.a + 44 * u, S[1] - 0.12 * HH]; } else { E = Hn[1]; Hd = Hn[2]; } break; // thumbs up
        case "belly": E = [tcx + sd * (1.1 * T.a + 8 * u), S[1] + 0.45 * HH]; Hd = [tcx + sd * 0.25 * T.a, torsoBot - 0.35 * HH]; front = true; break; // both hands on the belly: sick, full, laughing
      }
      const g = side > 0 && k > 0.6;
      arms.push({ pts: [S, lerp2(Hn[1], E!, k), lerp2(Hn[2], Hd!, k)], front: front && k > 0.5, finger: g && (pose === "point" || pose === "temple"), thumb: g && pose === "thumb", swirl: g && pose === "temple" });
    }
  } else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (prop === "sticks") { // raised hand showing a small bundle
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 8 * u, S[1] - 0.2 * HH], [tcx + 1.1 * T.a + 12 * u, S[1] - 0.62 * HH]], front: true });
    } else if (prop === "clipboard" || prop === "notebook") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.45 * T.a, S[1] + 0.42 * HH]], front: true });
    } else if (prop === "hold" || prop === "vial" || prop === "egg" || prop === "peach" || prop === "sponge" || prop === "bottle" || prop === "quill") { // held up beside the chin, well in view
      const S = sh(1), dr = prop === "hold" ? opts.holdDrop ?? 0 : 0;
      arms.push({ pts: [S, [tcx + 1.15 * T.a + 10 * u - 6 * u * dr, S[1] + 0.3 * HH + 0.25 * HH * dr], [tcx + 1.2 * T.a + 18 * u - 14 * u * dr, S[1] - 0.25 * HH + 0.75 * HH * dr]], front: true });
    } else if (prop === "board4") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 8 * u, S[1] - 0.2 * HH], [tcx + 1.1 * T.a + 12 * u, S[1] - 0.62 * HH]], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = hx - a.pts[1][0], dy = hy - a.pts[1][1], l = Math.hypot(dx, dy) || 1; p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); } // index finger along the forearm
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - tcx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (back) { p.stroke([[tcx, chin + 0.02 * HH], [tcx, torsoBot]], 1.6 * u, mix(o.jacket, INK, 0.45)); return; } // the back seam
      if (o.lapels) {
        const nk = chin - 0.04 * HH, vb = chin + 0.72 * HH, sw = 0.34 * T.a;
        p.poly([[tcx - sw, nk], [tcx + sw, nk], [tcx, vb]], o.shirt ?? "#f4efe0", 0);
        if (o.tie) p.poly([[tcx - 3 * u, nk], [tcx + 3 * u, nk], [tcx + 5 * u, nk + 0.42 * HH], [tcx, nk + 0.58 * HH], [tcx - 5 * u, nk + 0.42 * HH]], o.tie, 1.1 * u);
        const lap = mix(o.jacket, INK, 0.22);
        for (const s of [-1, 1]) { p.poly([[tcx + s * sw, nk - 0.03 * HH], [tcx + s * (sw + 15 * u), nk + 0.2 * HH], [tcx + s * 6 * u, nk + 0.32 * HH], [tcx, vb]], lap, 1.2 * u); }
        for (let i = 0; i < 2; i++) { const y = vb + 0.06 * HH + i * 0.2 * HH; p.dot(tcx + s0(facing) * u, y, 3 * u, INK); p.dot(tcx + s0(facing) * u, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
        if (o.pocket) p.stroke([[tcx + 0.42 * T.a, chin + 0.42 * HH], [tcx + 0.78 * T.a, chin + 0.39 * HH]], 1.8 * u, mix(o.jacket, INK, 0.5));
        if (o.chain) p.stroke(curve([tcx + 2 * u, vb + 0.1 * HH], [tcx + 0.42 * T.a, vb + 0.34 * HH], [tcx + 0.72 * T.a, vb + 0.14 * HH]), 1.5 * u, o.chain);
        return;
      }
      if (o.trim) { // running singlet: piped neck and arm holes
        p.stroke(curve([tcx - 0.42 * T.a, chin - 0.02 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.42 * T.a, chin - 0.02 * HH]), 3 * u, o.trim);
        for (const s of [-1, 1]) p.stroke(curve([tcx + s * 0.62 * T.a, chin], [tcx + s * 0.62 * T.a, chin + 0.26 * HH], [tcx + s * 0.98 * T.a, chin + 0.42 * HH]), 3 * u, o.trim);
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.bib) { bibAt(p, o.bib, tcx, chin + 0.5 * HH, u); return; }
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "sticks") {
      for (const k of [-1, 0, 1]) p.poly(rrect(hx + k * 7 * u - 3.5 * u, hy - 34 * u, hx + k * 7 * u + 3.5 * u, hy + 6 * u, 2 * u), "#c8363a", 1.6 * u);
      p.stroke([[hx, hy - 34 * u], [hx + 4 * u, hy - 46 * u]], 1.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "clipboard") {
      p.poly(rrect(hx - 16 * u, hy - 30 * u, hx + 16 * u, hy + 12 * u, 3 * u), "#b98a55", 2 * u);
      p.poly(rrect(hx - 12 * u, hy - 24 * u, hx + 12 * u, hy + 8 * u, u), "#f4f1ea", 1.2 * u);
      for (let k = 0; k < 4; k++) p.stroke([[hx - 8 * u, hy - 17 * u + k * 6 * u], [hx + 8 * u, hy - 17 * u + k * 6 * u]], 1.2 * u, "#8a8f98");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "notebook") {
      p.poly(rrect(hx - 15 * u, hy - 26 * u, hx + 15 * u, hy + 10 * u, 2 * u), "#f4efd9", 2 * u);
      for (let k = 0; k < 4; k++) p.stroke([[hx - 10 * u, hy - 19 * u + k * 6 * u], [hx + 10 * u, hy - 19 * u + k * 6 * u]], 1.2 * u, "#5a6a8a");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "vial") {
      p.g.save(); p.g.translate(hx, hy); p.g.rotate(rad(propTilt)); p.g.translate(-hx, -hy);
      p.poly(rrect(hx - 13 * u, hy - 46 * u, hx + 13 * u, hy + 6 * u, 5 * u), "#b9e2d2", 2.4 * u);
      p.poly(rrect(hx - 12 * u, hy - 8 * u, hx + 12 * u, hy + 5 * u, 4 * u), "#5fbf8f", 0);
      if (propTilt < 20) p.poly(rrect(hx - 6 * u, hy - 58 * u, hx + 6 * u, hy - 45 * u, u), "#8a5a34", 2 * u); else p.poly(rrect(hx - 5 * u, hy - 54 * u, hx + 5 * u, hy - 45 * u, u), "#b9e2d2", 2 * u);
      // the label: a rat, crossed out, so the picture says "rat poison" at phone size
      p.poly(rrect(hx - 12 * u, hy - 38 * u, hx + 12 * u, hy - 10 * u, u), "#fbf8ef", 1.4 * u);
      p.ell(hx - 1 * u, hy - 24 * u, 7 * u, 4.5 * u, "#4a4048", 0); p.ell(hx + 6 * u, hy - 25 * u, 3.6 * u, 3 * u, "#4a4048", 0); p.ell(hx + 5 * u, hy - 29 * u, 1.8 * u, 1.8 * u, "#4a4048", 0);
      p.stroke([[hx - 8 * u, hy - 23 * u], [hx - 11 * u, hy - 20 * u]], 1.2 * u, "#4a4048");
      p.stroke([[hx - 10 * u, hy - 34 * u], [hx + 10 * u, hy - 14 * u]], 1.8 * u, "#d8362f");
      p.g.restore();
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "egg") {
      p.ell(hx, hy - 15 * u, 11 * u, 14 * u, "#fbf4e2", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "peach") {
      p.ell(hx, hy - 14 * u, 13 * u, 13 * u, "#f59a5b", 2.2 * u);
      p.ell(hx - 4 * u, hy - 18 * u, 5 * u, 5 * u, "#ffc08a", 0);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "sponge") {
      p.poly(rrect(hx - 15 * u, hy - 22 * u, hx + 15 * u, hy + 2 * u, 6 * u), "#e8c75e", 2.2 * u);
      for (const [dx, dy] of [[-7, -14], [5, -9], [-2, -5], [8, -16]] as const) p.dot(hx + dx * u, hy + dy * u, 1.6 * u, "#b8923a");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "bottle") {
      p.g.save(); p.g.translate(hx, hy); p.g.rotate(rad(propTilt)); p.g.translate(-hx, -hy);
      p.poly(rrect(hx - 15 * u, hy - 44 * u, hx + 15 * u, hy + 10 * u, 4 * u), "#6a3a1c", 2.4 * u);
      p.poly(rrect(hx - 6 * u, hy - 66 * u, hx + 6 * u, hy - 42 * u, u), "#6a3a1c", 2.2 * u);
      p.poly(rrect(hx - 14 * u, hy - 32 * u, hx + 14 * u, hy - 8 * u, u), "#f2e6c4", 1.2 * u);
      p.g.save(); p.g.fillStyle = INK; p.g.font = `bold ${6.6 * u}px "Liberation Serif", serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("BRANDY", hx, hy - 20 * u); p.g.restore();
      p.g.restore();
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "quill") {
      p.stroke([[hx, hy + 8 * u], [hx + 14 * u, hy - 40 * u]], 2 * u, INK);
      p.poly([[hx + 8 * u, hy - 16 * u], [hx + 22 * u, hy - 50 * u], [hx + 10 * u, hy - 46 * u]], "#f4f1ea", 1.6 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "board4") {
      p.poly(rrect(hx - 16 * u, hy - 104 * u, hx + 40 * u, hy - 44 * u, 3 * u), "#f4efd9", 2.6 * u); p.stroke([[hx, hy], [hx + 4 * u, hy - 46 * u]], 4 * u, "#8a6a48");
      p.g.save(); p.g.fillStyle = INK; p.g.font = `bold ${46 * u}px "Liberation Serif", serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("4", hx + 12 * u, hy - 73 * u); p.g.restore();
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  if (o.hat && !back) p.clip(hp, () => { const gr = p.g.createLinearGradient(0, crown, 0, hc + 0.05 * H.b); gr.addColorStop(0, "rgba(70,50,130,.42)"); gr.addColorStop(0.72, "rgba(70,50,130,.32)"); gr.addColorStop(1, "rgba(70,50,130,0)"); p.g.fillStyle = gr; p.g.fillRect(0, crown - 20, 600, hc + 0.05 * H.b - crown + 20); }); // the shadow of the hat or hair falls on the head
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  if (back) { // the back of the head: hair down to the neck under the cap, no face
    const hairCol = o.hair ?? "#4a3a2a";
    p.clip(hp, () => { p.poly(hp.filter(([, y]) => y < hc + 0.72 * H.b), hairCol, 0); for (let i = -3; i <= 3; i++) p.stroke(curve([300 + i * 10 * u, hc - 0.5 * H.b], [300 + i * 13 * u, hc], [300 + i * 11 * u, hc + 0.62 * H.b]), 1.4 * u, mix(hairCol, INK, 0.35)); });
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  } else faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
  const sa = arms.find((a) => a.swirl);
  if (sa && !back) { // "cuckoo" swirl by the temple; animate it with opts.swirl (phase in radians)
    const [hx, hy] = sa.pts[2], ph = opts.swirl ?? 0, pts: P2[] = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, WHITE); p.stroke(pts, 1.4 * u, INK);
  }
  if (opts.sip && !back) drawSip(p, opts.sip, 300 + 8 * u * facing, hc + 20 * u, u, opts.sipAng ?? 110, opts.sipK ?? 1, opts.sipOut ?? 0);
};
/** a held vial / bottle that pivots about the holder's hand B: upright at k 0, at k 1 tipped by ang degrees with its neck on the mouth (mx, my).
 *  Drawn on the drinker's card the whole time, so its size and the contact never jump (110: body up and to screen left) */
const drawSip = (p: Pen, kind: "vial" | "bottle", mx: number, my: number, u: number, ang: number, k: number, out = 0) => {
  const L = (kind === "vial" ? 56 : 64) * u, a = rad(ang), bx = mx - L * Math.sin(a), by = my + L * Math.cos(a);
  p.g.save(); p.g.translate(-70 * u * out, 80 * u * out); // taken away: back toward the giver and down, clear of the face before the reaction
  p.g.translate(bx, by); p.g.rotate(rad(ang * (0.72 + 0.28 * k))); p.g.translate(-bx, -by); // never upright: it stays low in the hand, only tipping up onto the lips
  if (kind === "vial") {
    const hx = bx, hy = by;
    p.poly(rrect(hx - 13 * u, hy - 46 * u, hx + 13 * u, hy + 6 * u, 5 * u), "#b9e2d2", 2.4 * u);
    p.poly(rrect(hx - 12 * u, hy - 8 * u, hx + 12 * u, hy + 5 * u, 4 * u), "#5fbf8f", 0);
    p.poly(rrect(hx - 5 * u, hy - 56 * u, hx + 5 * u, hy - 45 * u, u), "#b9e2d2", 2 * u);
    p.poly(rrect(hx - 12 * u, hy - 38 * u, hx + 12 * u, hy - 10 * u, u), "#fbf8ef", 1.4 * u);
    p.ell(hx - 1 * u, hy - 24 * u, 7 * u, 4.5 * u, "#4a4048", 0); p.ell(hx + 6 * u, hy - 25 * u, 3.6 * u, 3 * u, "#4a4048", 0); p.ell(hx + 5 * u, hy - 29 * u, 1.8 * u, 1.8 * u, "#4a4048", 0);
    p.stroke([[hx - 10 * u, hy - 34 * u], [hx + 10 * u, hy - 14 * u]], 1.8 * u, "#d8362f");
  } else {
    const hx = bx, hy = by;
    p.poly(rrect(hx - 15 * u, hy - 44 * u, hx + 15 * u, hy + 10 * u, 4 * u), "#6a3a1c", 2.4 * u);
    p.poly(rrect(hx - 6 * u, hy - 64 * u, hx + 6 * u, hy - 42 * u, u), "#6a3a1c", 2.2 * u);
    p.poly(rrect(hx - 14 * u, hy - 32 * u, hx + 14 * u, hy - 8 * u, u), "#f2e6c4", 1.2 * u);
    p.g.save(); p.g.fillStyle = INK; p.g.font = `bold ${6.6 * u}px "Liberation Serif", serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("BRANDY", hx, hy - 20 * u); p.g.restore();
  }
  p.g.restore();
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** lean of the whole upper body, degrees: staggering */
  tilt?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1, tilt = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 3.8 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = o.limb ?? mix(o.pants, INK, 0.55), farCol = o.limb ? mix(o.limb, INK, 0.25) : mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase) + tilt; // 7 deg at contact, 1 deg at passing, plus any stagger
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = o.limb ?? mix(o.jacket, INK, 0.5), farArm = o.limb ? mix(o.limb, INK, 0.25) : mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  if (o.shorts) { const y0 = hipY - 0.06 * HH, y1 = hipY + 0.3 * HH; p.poly([[300 - 22 * u, y0], [300 + 22 * u, y0], [300 + 30 * u, y1], [300 - 24 * u, y1]], o.shorts, 3 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.bib) { bibAt(p, o.bib, tcx + 0.15 * T.a, chin + 0.5 * HH, u); return; }
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- whale short effects ----------------
/** seagull on a 400 x 220 canvas: flap 0 (wings up) .. 1 (down); perched = wings folded */
export const fxGull = (p: Pen, flap: number, perched = false) => {
  const cx = 200, cy = 130, wy = perched ? 0 : -70 + 120 * flap;
  if (!perched) for (const s of [-1, 1]) {
    p.line([[cx + s * 20, cy - 4], [cx + s * 95, cy + wy * 0.55 - 10], [cx + s * 185, cy + wy]], "#f4f4f2", 22);
    p.stroke([[cx + s * 140, cy + wy * 0.8 - 6], [cx + s * 185, cy + wy]], 10, "#3a3d47");
  }
  p.ell(cx, cy, 62, 30, "#f7f7f5", 8);
  if (perched) p.ell(cx - 8, cy - 4, 46, 20, "#a9b0ba", 6);
  p.ell(cx + 62, cy - 28, 26, 24, "#f7f7f5", 8);
  p.poly([[cx + 84, cy - 30], [cx + 118, cy - 24], [cx + 84, cy - 18]], "#f2b630", 5);
  p.dot(cx + 68, cy - 34, 5);
  if (perched) for (const dx of [-12, 12]) p.stroke([[cx + dx, cy + 26], [cx + dx, cy + 62]], 6, "#e89a3a");
};
/** three wavy stink lines on a 300 x 420 canvas, rising with t */
export const fxStink = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const x0 = 70 + k * 80, ph = t * 6 + k * 2.1, pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const y = 400 - i * 26 - (t * 60) % 26; pts.push([x0 + 16 * Math.sin(ph + i * 0.8), y]); }
    p.line(pts, "#a9c86a", 12);
  }
};
/** ketchup jet up the leg on a 300 x 500 canvas; t 0..1 */
export const fxSquirt = (p: Pen, t: number) => {
  const h = 460 * Math.min(1, t * 2.2), R = "#d8302c";
  if (h > 10) p.line([[150, 480], [146, 480 - h * 0.5], [156, 480 - h]], R, 22);
  for (let i = 0; i < 6; i++) { const u = t - i * 0.05; if (u <= 0) continue; const a = rad(-120 + i * 13), d = 60 + 300 * u; p.ell(150 + Math.cos(a) * d * 0.4, 480 - 460 * Math.min(1, u * 2) + 60 * u * u, 10, 13, R, 5); }
};
/** a flat ketchup packet (top-down) on a 220 x 140 canvas, burst = 0..1 */
export const fxPacket = (p: Pen, burst: number) => {
  p.poly(rrect(20, 26, 200, 114, 16), "#d8302c", 8);
  p.poly(rrect(40, 44, 110, 64, 6), "#f2d7a0", 0);
  if (burst > 0) p.ell(110, 70, 70 + 60 * burst, 40 + 30 * burst, "#c42622", 6);
};
/** chunky up arrow on a 200 x 400 canvas */
export const fxArrow = (p: Pen, col: string) => p.poly([[100, 14], [186, 140], [134, 140], [134, 386], [66, 386], [66, 140], [14, 140]], col, 12);
/** motion-designed arrow on a 200 x 400 canvas: grows from its tail (g 0..1), light chevrons stream to the tip (ph 0..1) */
export const fxArrowGo = (p: Pen, col: string, g: number, ph: number) => {
  if (g < 0.03) return;
  const tail = 390, len = 376 * g, hd = Math.min(130, len * 0.6), tip = tail - len;
  const pts: P2[] = [[100, tip], [190, tip + hd], [136, tip + hd], [136, tail], [64, tail], [64, tip + hd], [10, tip + hd]];
  p.poly(pts, col, 0);
  const G = p.g; G.save(); p.path(pts, true); G.clip();
  for (let k = -1; k < 6; k++) { const y = tail - (k + ph) * 80; p.poly([[0, y + 26], [100, y - 34], [200, y + 26], [200, y + 52], [100, y - 8], [0, y + 52]], "rgba(255,255,255,0.42)", 0); }
  G.restore();
  p.poly(pts, null, 13);
};
/** blubber splatter (top-down) on a 300 x 300 canvas */
export const fxSplat = (p: Pen, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = 90 + 45 * rnd(seed, i) * (i % 2); pts.push([150 + Math.cos(a) * r, 150 + Math.sin(a) * r * 0.8]); }
  p.poly(pts, "#d6958d", 7);
  for (let i = 0; i < 6; i++) { const a = rnd(seed, 40 + i) * 7, d = 120 + 20 * rnd(seed, 50 + i); p.ell(150 + Math.cos(a) * d, 150 + Math.sin(a) * d * 0.8, 9, 7, "#d6958d", 5); }
};
/** soft grey-beige smoke puff on a 300 x 300 canvas; t 0..1 (see-through card) */
export const fxSmoke = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) {
    // opaque cartoon puffs (they must write depth so the world ink stays behind them); they shrink away instead of fading
    const a = rad(150 + i * 50), d = 30 + 60 * t, r = (60 + 22 * (i % 2)) * (0.75 + 0.35 * t) * (1 - clamp((t - 0.6) / 0.4, 0, 1) ** 1.5);
    if (r > 1) p.ell(150 + d * Math.cos(a), 160 + d * 0.5 * Math.sin(a), r, r * 0.82, i % 2 ? "#d6ccbe" : "#bab2aa", 0);
  }
};
/** text-free memorial sign on an 840 x 560 canvas: a whale under a big yellow burst, confetti-like flecks of blubber */
export const fxWhaleSign = (p: Pen) => {
  p.poly(rrect(14, 14, 826, 546, 44), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 826, 546, 44), null, 14);
  p.poly(rrect(44, 44, 796, 516, 30), null, 6);
  // burst behind the whale's back
  const c: P2 = [430, 230], pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 80 : 190; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.85]); }
  p.poly(pts, "#ffd23f", 10);
  // whale silhouette: body, tail flukes, a tiny eye and a happy little spout
  p.poly([[150, 420], [210, 330], [330, 300], [560, 300], [640, 330], [660, 400], [620, 440], [300, 450]], "#4f6a8c", 12);
  p.poly([[150, 420], [96, 360], [118, 420], [92, 470]], "#4f6a8c", 10);
  p.dot(590, 360, 10);
  p.arc(600, 395, 26, 12, 20, 160, 7);
  for (const [x, y] of [[250, 140], [640, 150], [700, 230], [180, 230], [560, 90]] as P2[]) p.ell(x, y, 16, 12, "#d6958d", 5);
};

// ---------------- V4 effects ----------------
/** thought bubble on a 600 x 520 canvas: the engineer's plan, tiny chunks and a happy gull eating one (t 0..1 grows) */
export const fxThought = (p: Pen, t: number) => {
  if (t <= 0.02) return;
  const k = Math.min(1, t);
  for (const [x, y, r] of [[120, 470, 16], [170, 420, 26]] as const) p.ell(x, y, r * k, r * k, "#ffffff", 7);
  const pts: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = (1 + 0.09 * Math.cos(9 * a)) * k; pts.push([330 + Math.cos(a) * 230 * r, 210 + Math.sin(a) * 170 * r]); }
  p.poly(pts, "#ffffff", 9);
  if (k < 0.7) return;
  for (let i = 0; i < 9; i++) p.ell(220 + (i % 3) * 38 + 10 * (i % 2), 250 + Math.floor(i / 3) * 26, 13, 10, "#d6958d", 4); // tiny pieces
  // the gull: body, beak on a piece
  p.ell(420, 230, 52, 34, "#f4f4f4", 6); p.ell(460, 196, 26, 24, "#f4f4f4", 6);
  p.poly([[482, 200], [520, 214], [482, 214]], "#f2a93b", 4); p.dot(466, 190, 5);
  p.poly([[380, 214], [330, 180], [400, 232]], "#c9d1d8", 5);
};
/** a memo sheet fluttering on a 200 x 260 canvas (ph 0..1 flutter) */
export const fxPaper = (p: Pen, ph: number) => {
  const b = 14 * Math.sin(ph * Math.PI * 2);
  p.poly([[30, 30 + b * 0.3], [170, 20 - b * 0.3], [176, 230 + b * 0.2], [24, 240 - b * 0.2]], "#f7f4ec", 7);
  for (let i = 0; i < 5; i++) p.stroke([[50, 70 + i * 32], [150, 66 + i * 32]], 6, "#8a8f98");
};
/** metal crash on a 500 x 500 canvas: jagged white-yellow star, bolts flying out (t 0..1) */
export const fxCrash = (p: Pen, t: number) => {
  const c = 250, e = 1 - (1 - t) ** 3, pts: P2[] = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = (i % 2 ? 70 : 190 + 30 * Math.sin(i * 2.7)) * (0.5 + 0.5 * e) * (1 - 0.3 * t); pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r]); }
  if (t < 0.85) p.poly(pts, t < 0.4 ? "#ffffff" : "#ffe28a", 9);
  for (let i = 0; i < 6; i++) { const a = rad(i * 60 + 20), d = 80 + 170 * e; p.poly(rrect(c + Math.cos(a) * d - 10, c + Math.sin(a) * d - 10, c + Math.cos(a) * d + 10, c + Math.sin(a) * d + 10, 4), "#9aa0a8", 5); }
};
/** blast shockwave on a 500 x 500 canvas: a fat ring that races out and thins (t 0..1) */
export const fxShock = (p: Pen, t: number) => {
  const r = 40 + 200 * (1 - (1 - t) ** 2), w = 46 * (1 - t);
  if (w > 2) p.arc(250, 250, r, r, 0, 360, w * 0.5, "#ffffff"); // laid flat on the sand
};
/** organic splash on a 400 x 300 canvas: drops thrown up and out (t 0..1) */
export const fxDrops = (p: Pen, t: number, col = "#d6958d") => {
  for (let i = 0; i < 9; i++) {
    const a = rad(-160 + i * 17.5), v = 150 + 40 * (i % 3), x = 200 + Math.cos(a) * v * t, y = 260 + Math.sin(a) * v * t + 260 * t * t;
    const r = (14 + 6 * (i % 2)) * (1 - 0.6 * t);
    if (r > 2 && y < 300) p.ell(x, y, r, r * 1.2, col, 5);
  }
};
/** four-point sparkle on a 200 x 200 canvas (t 0..1 pulses) */
export const fxGlint = (p: Pen, t: number) => {
  const s = Math.sin(Math.PI * t), r = 90 * s, w = 16 * s;
  if (r < 3) return;
  p.poly([[100, 100 - r], [100 + w, 100 - w], [100 + r, 100], [100 + w, 100 + w], [100, 100 + r], [100 - w, 100 + w], [100 - r, 100], [100 - w, 100 - w]], "#ffffff", 6);
};
/** the ad's mascot on a 500 x 420 canvas: a grinning cartoon whale giving a fin-up (wave 0..1) */
export const fxMascot = (p: Pen, wave: number) => {
  p.ell(250, 250, 200, 120, "#4f86d9", 9);
  p.poly([[60, 250], [10, 180], [20, 300]], "#4f86d9", 8);
  p.ell(250, 300, 150, 52, "#cfe2f7", 0);
  p.ell(350, 210, 16, 20, "#ffffff", 5); p.dot(354, 214, 8);
  p.arc(360, 270, 60, 30, 20, 160, 9);
  const a = rad(-50 + 30 * wave); p.poly(rotPts([[230, 210], [250, 90], [290, 200]], a, 250, 210), "#4f86d9", 8);
  p.poly([[250, 130], [260, 90], [240, 92]], "#ffffff", 0);
};
/** a broken arrow piece on a 120 x 120 canvas (shattered blocked arrows) */
export const fxShard = (p: Pen, v: number, col: string) => {
  const pts: P2[] = [[20, 30], [100, 14 + 10 * (v % 3)], [88, 100], [30, 92 - 8 * (v % 2)]];
  p.poly(pts, col, 9);
};
/** packed-sand pressure marks on a 400 x 160 canvas: chevrons pointing up (ph 0..1 slides them up) */
export const fxPress = (p: Pen, ph: number) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = 50 + i * 100, y = 120 - j * 60 - ph * 30;
    p.line([[x - 34, y + 18], [x, y - 10], [x + 34, y + 18]], "#7a4e26", 14);
  }
};
/** the charge glow on a 300 x 300 canvas (k 0..1 pulse) */
export const fxGlow = (p: Pen, k: number) => {
  for (let i = 4; i >= 1; i--) p.ell(150, 150, 30 * i + 20 * k, 22 * i + 14 * k, ["#fff6c8", "#ffd36b", "#ff9a3c", "#e2572c"][i - 1], 0);
};


// ---------------- marathon 1904 ----------------
const bibAt = (p: Pen, n: string, x: number, y: number, u: number) => {
  const w = 24 * u, h = 17 * u;
  p.poly(rrect(x - w, y - h, x + w, y + h, 2 * u), "#fbf8ef", 1.6 * u);
  const [px, py] = p.P(x, y), g = p.g;
  g.save(); g.translate(px, py); if (p.rot) g.rotate(p.rot[0]);
  g.fillStyle = INK; g.font = `bold ${26 * u}px "Liberation Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 0, 1.5 * u); g.restore();
};
/** opaque road dust puff: ochre lumps that shrink out with age (alpha-test, so it writes depth) */
export const fxDust = (p: Pen, t: number, seed = 0) => {
  const k = 1 - t, c = ["#e5cf9e", "#d9bd86", "#ecdcb4"][seed % 3];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + seed, d = 62 * (0.45 + 0.55 * t);
    p.ell(150 + Math.cos(a) * d, 150 + Math.sin(a) * d * 0.7, (44 + (i % 3) * 10) * k + 6, (40 + (i % 2) * 10) * k + 6, i % 2 ? c : shade(c, 0.93), 0);
  }
  p.ell(150, 150, 60 * k + 8, 54 * k + 8, c, 0);
};
export const fxPeach = (p: Pen) => {
  p.ell(100, 106, 76, 74, "#f59a5b", 8); p.ell(70, 80, 26, 24, "#ffc08a", 0); p.ell(132, 124, 26, 28, "#e0704a", 0);
  p.stroke([[100, 36], [110, 16]], 8, "#5a3b2a"); p.ell(130, 26, 22, 10, "#5f9a4a", 4, 0, 360, -20);
};
export const fxSweat = (p: Pen) => { p.poly([[50, 6], [78, 56], [76, 80], [50, 94], [24, 80], [22, 56]], "#9fdcf5", 7); p.ell(40, 62, 8, 12, "#e8f8ff", 0); };
export const fxHat = (p: Pen, col: string) => { p.ell(100, 92, 90, 20, col, 8); p.ell(100, 66, 50, 34, shade(col, 0.9), 8); p.stroke([[52, 78], [148, 78]], 12, "#3a3550"); };
export const fxTrophy = (p: Pen) => {
  const c = "#f0c33e", d = "#c9952a";
  p.poly([[70, 30], [230, 30], [214, 150], [176, 196], [124, 196], [86, 150]], c, 9);
  p.poly([[96, 40], [130, 40], [122, 150], [108, 150]], "#ffe58a", 0);
  for (const s of [-1, 1]) p.arc(150 + s * 92, 80, 38, 44, s < 0 ? 90 : -90, s < 0 ? 270 : 90, 14, d);
  p.poly([[132, 196], [168, 196], [172, 262], [128, 262]], d, 8); p.poly([[92, 262], [208, 262], [220, 296], [80, 296]], "#7a4a24", 9);
};
/** the thermometer board, mercury rising to 90 with u 0..1 */
export const fxThermo = (p: Pen, u: number) => {
  p.poly([[30, 10], [170, 10], [170, 590], [30, 590]], "#fbf3dc", 9);
  for (let i = 0; i <= 10; i++) { const y = 500 - i * 42; p.stroke([[70, y], [i % 2 ? 90 : 104, y]], i % 2 ? 4 : 6); if (i % 2 === 0) { const g = p.g; g.fillStyle = INK; g.font = "bold 22px 'Liberation Sans', sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(String(i * 10), 110, y); } }
  const top = 500 - (20 + 70 * u) / 10 * 42;
  p.poly([[50, 40], [66, 40], [66, 520], [50, 520]], "#ffffff", 5);
  p.poly([[52, top], [64, top], [64, 524], [52, 524]], "#e0352b", 0);
  p.ell(58, 540, 22, 22, "#e0352b", 6);
  { const g = p.g; g.fillStyle = INK; g.font = "bold 40px 'Liberation Sans', sans-serif"; g.fillText("°F", 104, 52); }
};
export const fxBubble20 = (p: Pen, u: number) => {
  // thought bubble with the road stretching away and a sign: FINISH 20 MILES (Lucas p. 53)
  p.g.save();
  p.ell(300, 210, 280, 190, "#fbf8ef", 10);
  p.ell(150, 430, 34, 26, "#fbf8ef", 8); p.ell(90, 490, 18, 14, "#fbf8ef", 6);
  p.poly([[100, 370], [500, 370], [316, 214], [284, 214]], "#d9bd86", 0);
  const sw = 225 - 95 * u, sy = 42 + 70 * u, sh = 172 - 72 * u;
  p.poly([[292, sy + sh], [308, sy + sh], [308, sy + sh + 50], [292, sy + sh + 50]], "#7a5236", 4);
  p.poly([[300 - sw, sy], [300 + sw, sy], [300 + sw, sy + sh], [300 - sw, sy + sh]], "#f4e3b0", 7);
  const g = p.g; g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold ${sw * 0.3}px "Liberation Sans", sans-serif`; g.fillText("FINISH", 300, sy + sh * 0.3);
  g.font = `bold ${sw * 0.3}px "Liberation Sans", sans-serif`; g.fillText("20 MILES", 300, sy + sh * 0.72);
  g.restore();
};
export const QUOTE_LINES = [[0, 1, 2], [3, 4], [5, 6]];
/** the page: the quotation written word by word, n words visible */
export const QUOTE = ["Drugs", "are", "of", "much", "benefit", "to", "athletes."];
export const fxPage = (p: Pen, n: number) => {
  const g = p.g;
  g.fillStyle = "#f6edd6"; g.fillRect(0, 0, 900, 1200);
  g.strokeStyle = "rgba(120,90,60,.35)"; g.lineWidth = 3; g.strokeRect(40, 40, 820, 1120);
  g.fillStyle = "rgba(90,70,50,.35)"; for (const y of [130, 190, 250, 950, 1010, 1070]) g.fillRect(90, y, y % 3 ? 720 : 600, 12);
  g.fillStyle = "#1c1630"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = "italic 92px 'Liberation Serif', serif";
  const L = QUOTE_LINES; let y = 470;
  for (const line of L) { let x = 90; for (const i of line) { if (i < n) g.fillText(QUOTE[i], x, y); x += g.measureText(QUOTE[i] + " ").width; } y += 140; }
};
export const fxCover = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#6a2a2e"; g.fillRect(0, 0, 900, 1200);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(50, 50, 800, 1100); g.lineWidth = 3; g.strokeRect(70, 70, 760, 1060);
  g.fillStyle = "#f0d27a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 92px 'Liberation Serif', serif"; g.fillText("THE", 450, 300); g.fillText("OLYMPIC", 450, 420); g.fillText("GAMES", 450, 540);
  g.font = "bold 150px 'Liberation Serif', serif"; g.fillText("1904", 450, 720);
};
export const fxFlag = (p: Pen, w: number) => {
  const g = p.g;
  for (let i = 0; i < 7; i++) { const y0 = i * 28, off = (x: number) => Math.sin(x * 0.02 + w) * 7; g.fillStyle = i % 2 ? "#fbf8ef" : "#c8363a"; g.beginPath(); for (let x = 0; x <= 300; x += 15) g.lineTo(x, y0 + off(x)); for (let x = 300; x >= 0; x -= 15) g.lineTo(x, y0 + 30 + off(x)); g.fill(); }
  g.fillStyle = "#26406e"; g.fillRect(0, -4, 120, 90);
};
export const fxQuill = (p: Pen) => {
  p.poly([[100, 396], [84, 300], [62, 140], [90, 20], [128, 90], [132, 230], [112, 310]], "#f6f3ea", 7);
  p.stroke([[100, 396], [96, 60]], 5, "#b8ad96");
};
/** the thumbnail's vial, drawn big: the label must read at the size of a thumb */
export const fxVialBig = (p: Pen) => {
  p.poly([[60, 110], [240, 110], [262, 150], [262, 530], [238, 570], [62, 570], [38, 530], [38, 150]], "#c9efe0", 12);
  p.poly([[50, 470], [250, 470], [250, 530], [232, 558], [68, 558], [50, 530]], "#3fbf7f", 0);
  p.poly([[100, 40], [200, 40], [200, 112], [100, 112]], "#b9efd9", 10);
  p.poly([[44, 190], [256, 190], [256, 450], [44, 450]], "#fbf8ef", 8);
  p.ell(138, 330, 66, 42, "#3a3038", 0); p.ell(208, 318, 34, 28, "#3a3038", 0); p.ell(196, 280, 16, 16, "#3a3038", 0); p.dot(218, 312, 4, "#fbf8ef");
  p.stroke([[80, 340], [50, 372]], 9, "#3a3038");
  p.stroke([[64, 216], [238, 424]], 18, "#d8362f");
};

/** the X-ray insert (720 x 1280): Hicks's bones, the brakes on his nerves giving way, then every muscle locked. brake, nerve, lock, lungs 0..1; pulse 0..1 runs along the nerves; jit = shaking */
export const fxXray = (p: Pen, brake: number, nerve: number, pulse: number, lock: number, lungs: number, jit: number) => {
  const g = p.g, CW = 720, CH = 1280, CY = "#9fe6ff", BONE = "#e8f7ff", HOT = "#ffd23f", RED = "#ff4a3a";
  const bg = g.createRadialGradient(360, 560, 40, 360, 640, 860); bg.addColorStop(0, "#14407e"); bg.addColorStop(0.6, "#0b2352"); bg.addColorStop(1, "#050d26");
  g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = "rgba(120,190,255,.09)"; g.lineWidth = 2; for (let x = 40; x < CW; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CH); g.stroke(); } for (let y = 40; y < CH; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
  g.strokeStyle = CY; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
  for (const [x, y, a, b] of [[44, 150, 1, 1], [676, 150, -1, 1], [44, 1130, 1, -1], [676, 1130, -1, -1]]) { g.beginPath(); g.moveTo(x, y + b * 60); g.lineTo(x, y); g.lineTo(x + a * 60, y); g.stroke(); }
  g.save(); g.translate(360 + jit * 7, 0); g.translate(-360, 0);
  const line = (pts: number[][], w: number, c: string, a = 1) => { g.save(); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
  const glow = (c: string, b: number) => { g.shadowColor = c; g.shadowBlur = b; };
  // the body: a pale blue ghost
  g.save(); glow(CY, 16); g.fillStyle = "rgba(120,190,255,.16)"; g.strokeStyle = CY; g.lineWidth = 4;
  g.beginPath(); g.ellipse(360, 300, 136, 128, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(360, 610, 128, 195, 0, 0, 7); g.fill(); g.stroke();
  for (const s of [-1, 1]) { line([[360 + s * 112, 490], [360 + s * 190, 640], [360 + s * 214, 780]], 28, "rgba(120,190,255,.2)"); line([[360 + s * 62, 780], [360 + s * 72, 950], [360 + s * 74, 1090]], 30, "rgba(120,190,255,.2)"); }
  g.restore();
  // muscles lock: red-hot masses, drawn under the bones
  if (lock > 0) { g.save(); g.globalAlpha = lock; glow(RED, 26); g.fillStyle = "#ff5a3a"; for (const s of [-1, 1]) { for (const [x, y, a, b] of [[196, 640, 26, 92], [226, 766, 18, 60], [72, 900, 24, 90], [76, 1030, 16, 56], [78, 500, 42, 30]]) { g.beginPath(); g.ellipse(360 + s * (x as number), y as number, a as number, b as number, s * 0.12, 0, 7); g.fill(); } } g.restore(); }
  // lungs
  const lk = 1 - 0.3 * lungs; g.save(); glow(lungs > 0.5 ? RED : CY, 14); g.fillStyle = lungs > 0.5 ? "rgba(255,110,90,.55)" : "rgba(170,225,255,.32)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(360 + s * 58, 560, 44 * lk, 92 * lk, s * 0.1, 0, 7); g.fill(); } g.restore();
  // bones
  g.save(); glow(BONE, 8); g.fillStyle = BONE; g.strokeStyle = BONE;
  g.beginPath(); g.ellipse(360, 285, 84, 92, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(312, 360); g.lineTo(408, 360); g.lineTo(392, 412); g.lineTo(328, 412); g.closePath(); g.fill();
  g.fillStyle = "#0b2352"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(360 + s * 36, 282, 26, 30, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(360, 318); g.lineTo(346, 346); g.lineTo(374, 346); g.closePath(); g.fill();
  g.fillStyle = BONE; for (let i = -2; i <= 2; i++) { g.fillStyle = "#0b2352"; g.fillRect(360 + i * 14 - 1.5, 372, 3, 36); }
  g.fillStyle = "#fff"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(360 + s * 36 + jit * 4, 284 - lock * 3, 8 + lock * 3, 8 + lock * 3, 0, 0, 7); g.fill(); }
  line([[360, 420], [360, 760]], 15, BONE);
  for (let i = 0; i < 6; i++) { const y = 470 + i * 38; for (const s of [-1, 1]) { g.lineWidth = 8; g.beginPath(); g.moveTo(360, y); g.quadraticCurveTo(360 + s * 96, y - 14, 360 + s * 92, y + 26); g.stroke(); } }
  for (const s of [-1, 1]) { g.lineWidth = 15; line([[360 + s * 40, 790], [360 + s * 62, 950]], 14, BONE); line([[360 + s * 62, 950], [360 + s * 72, 1098]], 12, BONE); line([[360 + s * 112, 480], [360 + s * 190, 640]], 11, BONE); line([[360 + s * 190, 640], [360 + s * 214, 780]], 9, BONE); line([[360 - 92, 480], [360 + 92, 480]], 9, BONE); g.beginPath(); g.ellipse(360 + s * 30, 772, 44, 26, s * 0.3, 0, 7); g.fill(); }
  g.restore();
  // nerves: dim until the brakes go, then they burn from the spine outward
  const paths = [[[360, 430], [360, 760]], [[360, 470], [470, 480], [552, 640], [574, 790]], [[360, 470], [250, 480], [168, 640], [146, 790]], [[360, 760], [420, 950], [432, 1100]], [[360, 760], [300, 950], [288, 1100]]];
  for (const P0 of paths) { const seg = P0; line(seg, 5, "rgba(255,210,63,.25)");
    const L = seg.slice(1).reduce((a, q2, i) => a + Math.hypot(q2[0] - seg[i][0], q2[1] - seg[i][1]), 0);
    const lit = (d: number) => { const out: number[][] = [seg[0]]; let r = d * L; for (let i = 1; i < seg.length; i++) { const a = seg[i - 1], b = seg[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (r >= l) { out.push(b); r -= l; } else { out.push([a[0] + (b[0] - a[0]) * (r / l), a[1] + (b[1] - a[1]) * (r / l)]); break; } } return out; };
    if (nerve > 0) { g.save(); glow(HOT, 22); line(lit(nerve), 8, HOT); g.restore();
      const tip = lit(Math.min(1, nerve * ((pulse * 0.85) + 0.15))).slice(-1)[0]; g.save(); glow("#fff", 26); g.fillStyle = "#fff"; g.beginPath(); g.arc(tip[0], tip[1], 11, 0, 7); g.fill(); g.restore(); } }
  // before: a calm signal travels the arm, stopped by the brake
  if (nerve === 0) { const k = pulse, x0 = 360 + (512 - 360) * k, y0 = 470 + (562 - 470) * k * k; g.save(); glow(CY, 18); g.fillStyle = CY; g.beginPath(); g.arc(x0, y0, 9, 0, 7); g.fill(); g.restore(); }
  // the brake: a clamp on the nerve in the arm
  if (brake < 1) { const bx0 = 512, by0 = 562; for (const s of [-1, 1]) { g.save(); g.globalAlpha = 1 - brake ** 3; g.translate(bx0 + s * 30 + brake * (70 + s * 50), by0 + 520 * brake * brake); g.rotate(0.45 + s * brake * 1.6); glow(RED, 18); g.fillStyle = RED; g.strokeStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.roundRect(-20, -46, 40, 92, 10); g.fill(); g.stroke(); g.restore(); } }
  g.restore();
  // labels: part of the insert, short and dry
  const tag = (txt: string, x: number, y: number, c: string, sz: number, a = 1) => { g.save(); g.globalAlpha = a; g.font = `bold ${sz}px "Liberation Sans", sans-serif`; g.textBaseline = "middle"; const w = g.measureText(txt).width; g.fillStyle = "rgba(5,13,38,.82)"; g.beginPath(); g.roundRect(x - 14, y - sz * 0.74, w + 28, sz * 1.48, 8); g.fill(); g.fillStyle = c; g.fillText(txt, x, y); g.restore(); };
  tag("X-RAY  /  RUNNER No. 20", 70, 118, CY, 32);
  if (lock === 0) { tag(brake < 0.5 ? "BRAKES: ON" : "BRAKES: GONE", 150, 186, brake < 0.5 ? CY : RED, 54); }
  else tag("MUSCLES: ALL ON", 150, 186, RED, 50, lock);
  if (lungs > 0) tag("BREATHING: BLOCKED", 100, 1160, HOT, 50, lungs);
};

/** soft radial halo for a verdict or a light (300 x 300 card, place it with soft: true): rgb 0-255, alpha a at the centre */
export const fxHalo = (p: Pen, rgb: [number, number, number], a: number) => {
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, r = g.createRadialGradient(150, 150, 0, 150, 150, 150);
  r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(0.45, `rgba(${c},${a * 0.45})`); r.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 300, 300);
};

/** a light running along a path ("highlight inside the matter"): pts in card units, k 0..1 = how far the light has run.
 *  Soft wide glow + bright core, with a hot head at the front. Draw it on the object's own card or an fx card above it. */
/** a key line that stays alive once drawn (the yellow sides of Fram's cross-section): a glow pulsing under it and a white glint
 *  running along it about once a second. pts in card units, already cut to how far the line is drawn; t = frame * 0.05.
 *  The card must redraw every frame: put t in its cache key. */
export const fxShine = (p: Pen, pts: [number, number][], t: number, col = "#ffd23f", rgb: [number, number, number] = [255, 214, 90], w = 12) => {
  if (pts.length < 2) return;
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, pu = 0.8 + 0.2 * Math.sin(t * 9);
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [k, a] of [[5.3, 0.22], [3.3, 0.4], [2, 0.7]]) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = `rgba(${c},${a * pu})`; g.lineWidth = w * k; g.stroke(); }
  g.restore(); p.line(pts, col, w);
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * ((t * 0.6) % 1); let i = 1; while (i < pts.length - 1 && L[i] < T) i++;
  const f = (T - L[i - 1]) / (L[i] - L[i - 1] || 1), gx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, gy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f, R = w * 4;
  const r = g.createRadialGradient(gx, gy, 0, gx, gy, R); r.addColorStop(0, "rgba(255,255,240,0.95)"); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(gx - R, gy - R, 2 * R, 2 * R);
};

export const fxTrail = (p: Pen, pts: [number, number][], k: number, rgb: [number, number, number] = [255, 214, 120]) => {
  if (k <= 0 || pts.length < 2) return;
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const end = L[L.length - 1] * Math.min(1, k); let hx = pts[0][0], hy = pts[0][1];
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { if (L[i] <= end) { g.lineTo(pts[i][0], pts[i][1]); hx = pts[i][0]; hy = pts[i][1]; } else { const f = (end - L[i - 1]) / (L[i] - L[i - 1]); hx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f; hy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f; g.lineTo(hx, hy); break; } } };
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, a] of [[34, 0.18], [18, 0.35], [7, 0.95]] as [number, number][]) { path(); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.stroke(); }
  const r = g.createRadialGradient(hx, hy, 0, hx, hy, 40); r.addColorStop(0, "rgba(255,255,240,0.95)"); r.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = r; g.fillRect(hx - 40, hy - 40, 80, 80); g.restore();
};

/** a pencil that enters a map or a page (120 x 420 card, tip at the bottom centre). Move its card every frame along
 *  key points timed on the words (tap: a small dip of the tip on each key); a camera looking +z flips screen x. */
export const fxPencil = (p: Pen) => {
  p.poly([[40, 20], [80, 20], [80, 330], [60, 405], [40, 330]], "#f2c23a", 7);
  p.poly([[40, 330], [80, 330], [60, 405]], "#f3dcb0", 6); p.poly([[52, 375], [68, 375], [60, 405]], "#2a2230", 4);
  p.poly([[40, 20], [80, 20], [80, 60], [40, 60]], "#d98c9a", 6); p.poly([[40, 60], [80, 60], [80, 78], [40, 78]], "#b8b8c0", 5);
};
