// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxArrowGo, fxDrops, fxSmoke, Outfit, Expr, FrontOpts, SideOpts, INK } from "./toon";
import { FPS, SHOTS, V3, clamp01, segT, W, TUDOR_B, READER, READER2, TUDOR_M, BLOCK_M, CELL, WORK, COAT, HOLD, STORE, SHOP, RICH, CAL, MAP, HOIST, POND, MAR, MAP2, CUE, Light } from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: Light = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = {};
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<Light, [number, number, number]> = { winter: [0.22, 0.24, 0.38], day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME !== "golden") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the Tudor short, shot by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const L2 = LEAD;
const F = (fr: number) => fr / FPS - L2; // a word's frame -> reaction time (0-3 f early)
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  blob(out, p[0], p[1], p[2], scale);
};
const TUDOR: Outfit = { jacket: "#2f4a6b", pants: "#d8cfae", boots: "#2e2a36", hat: "tophat", buttons: "#d9c48a", skin: "#ffe2c2" };
const TUDOR_C: Outfit = { ...TUDOR, jacket: "#7a4a2e", buttons: "#e0c25a" }; // the same man, in the coat of the gag
const BOS1: Outfit = { jacket: "#8a3b34", pants: "#3d3a46", boots: "#2e2a36", hat: "tophat", moustache: "#4a3020", skin: "#f5c9a0" };
const BOS2: Outfit = { jacket: "#3f6a5a", pants: "#4a4136", boots: "#2e2a36", hat: "cap", cap: "#33404f", skin: "#ecd0b6" };
const VENDOR: Outfit = { jacket: "#e9e0c8", pants: "#5a4a3a", boots: "#3a2c22", hat: "hair", hair: "#3a2c22", skin: "#f5c9a0", buttons: "#8a7a5a" };
const RESIDENT: Outfit = { jacket: "#f0e9d8", pants: "#e3d9c0", boots: "#5a3b2a", hat: "tophat", moustache: "#6a4a2a", skin: "#ffe2c2", buttons: "#b0a080" };
const SERVER: Outfit = { jacket: "#f4f1e6", pants: "#f4f1e6", boots: "#3a2c22", hat: "hair", hair: "#1f1a18", skin: "#b5835a", buttons: "#b0a080" };
const up = (cam: CamInfo) => tmp.set(0, 1, 0).clone();
/** a point on the screen plane through p: dx to the right of the lens, dy up */
const on = (cam: CamInfo, p: V3, dx: number, dy: number, toLens = 0.25): V3 => {
  const d = tmp.set(cam.pos.x - p[0], 0, cam.pos.z - p[2]).normalize();
  return [p[0] + cam.right.x * dx + d.x * toLens, p[1] + dy, p[2] + cam.right.z * dx + d.z * toLens];
};
/** falling snow around the lens' focus: small opaque cards, seeded and wrapped */
const snow = (cam: CamInfo, out: Stage, t: number, c: V3, n = 46, vol = 7, k = 1) => {
  for (let i = 0; i < n; i++) {
    const hgt = 7, y = ((hh(i, 1) * hgt - t * (0.55 + 0.4 * hh(i, 2))) % hgt + hgt) % hgt, sw = 0.25 * Math.sin(t * (0.6 + hh(i, 3)) + i);
    const s = 0.045 + 0.06 * hh(i, 4), fx0 = c[0] + (hh(i, 5) - 0.5) * vol + sw, fz0 = c[2] + (hh(i, 6) - 0.5) * vol;
    if (Math.hypot(fx0 - cam.pos.x, fz0 - cam.pos.z) < 3.2) continue; // a flake on the lens would be a huge white disc
    out.fx.push({ key: "snow", cw: 64, ch: 64, draw: (p) => p.ell(32, 32, 26, 26, "#ffffff", 0), x: fx0, y, z: fz0, w: s * k, h: s * k });
  }
};
/** page coordinates -> world (the lens looks +z at the pages: page u grows toward world -x) */
const pg = (P: V3, u: number, v: number): V3 => [P[0] - (u - 0.5) * 1.75, P[1] + (0.5 - v) * 3.1, P[2] - 0.03];
const shipIcon = (p: Pen, tokenOn = false) => {
  p.poly([[40, 120], [160, 120], [140, 158], [60, 158]], "#6b432a", 7);
  p.stroke([[100, 120], [100, 30]], 7);
  p.poly([[104, 34], [156, 104], [104, 104]], "#f3e9d2", 6); p.poly([[96, 44], [52, 104], [96, 104]], "#f3e9d2", 6);
  void tokenOn;
};
const route = (q: number) => { // Boston -> down the Atlantic -> round the Cape -> up to Calcutta (crosses the equator, v = .5, twice)
  const P = [[0.2, 0.135], [0.32, 0.3], [0.37, 0.5], [0.43, 0.72], [0.56, 0.85], [0.68, 0.72], [0.76, 0.5], [0.8, 0.28]];
  const out: number[][] = []; const n = (P.length - 1) * q, k = Math.floor(n);
  for (let i = 0; i <= k && i < P.length; i++) out.push(P[i]);
  if (k < P.length - 1) out.push([P[k][0] + (P[k + 1][0] - P[k][0]) * (n - k), P[k][1] + (P[k + 1][1] - P[k][1]) * (n - k)]);
  return out;
};
const backOut = (u: number) => { const c = 1.9, x = u - 1; return 1 + (c + 1) * x ** 3 + c * x ** 2; };
const pop = (out: Stage, t: number, t0: number, p: V3, s: number, col = "#ffd23f") => {
  if (t < t0 || t > t0 + 0.3) return;
  const u = q((t - t0) / 0.3, 30); out.fx.push({ key: `popb${col}${u}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, u, col), x: p[0], y: p[1], z: p[2], w: s, h: s });
};
const counter = (out: Stage, n: string, p: V3, w: number, k = 1) => {
  out.fx.push({ key: `count${n}`, cw: 520, ch: 180, draw: (pn) => {
    const g = pn.g; pn.poly([[10, 10], [510, 10], [510, 170], [10, 170]], "#f3ead6", 10);
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 92px 'Liberation Serif','DejaVu Serif',serif"; g.fillText(`${n} tons`, 260, 94);
  }, x: p[0], y: p[1], z: p[2], w: w * k, h: (w * k * 180) / 520 });
};
/** heat as arrows on the screen plane around c. `inward`: heat comes in from outside; otherwise it leaves. The coat SLOWS
 *  it: each arrow crawls near the surface; every third one still gets through (insulation slows heat, it does not stop it). */
const heat = (out: Stage, cam: CamInfo, t: number, c: V3, inward: boolean, rx: number, ry: number, t0: number, w: number, slowFrom: number, keepFrom = 99, n = 9) => {
  if (t < t0) return;
  const k0 = clamp01((t - t0) / 0.3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.35, leak = i % 3 === 0, ph = (t * 0.33 + hh(i, 2)) % 1;
    const slow = t >= slowFrom, u = slow && !leak ? 1 - (1 - ph) ** 3 : ph; // non-leaking arrows brake hard and crawl
    const keep = t >= keepFrom && !leak, reach = keep ? 0.25 : slow && !leak ? 0.62 : 1, x = inward ? 1 - u * reach : u * reach; // x: 0 at the surface .. 1 far out
    const R = 1 + 0.9 * x, dx = Math.cos(a) * rx * R, dy = Math.sin(a) * ry * R;
    const pos = on(cam, c, dx, dy, 0.9); if (pos[1] < 0.22) continue; // an arrow must not sink into the floor
    const rot = a - Math.PI / 2 + (inward ? Math.PI : 0), g = q(k0, 10), ph2 = q(ph, 8), fade = Math.sin(Math.PI * ph) ** 0.5;
    out.fx.push({ key: `ag|#f08a2c|${g}|${ph2}`, cw: 200, ch: 400, draw: (pn) => fxArrowGo(pn, "#f08a2c", g, ph2), x: pos[0], y: pos[1], z: pos[2], w: w * fade * k0 * (keep ? 0.55 : 1), h: 2 * w * fade * k0 * (keep ? 0.55 : 1), rot });
  }
};

/** everything with a face (and every flat effect) in shot `id` at time t (story seconds) */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1]; LNAME = s.light; findSun(cam, SUN);
  const ramp = (f0: number, d = 0.2) => clamp01((t - F(f0)) / d);
  void up; void backOut; void BOS2;
  switch (id) {
    case 1: snow(cam, out, t, [HOIST[0] - 8, 0, 20], 60, 14); stand(cam, out, 1, TUDOR, "tudor", [-5.9, 0, 24.0], { expr: "grin", prop: "clipboard", gaze: 0.8, look: -0.5 }, t); break;
    case 2: snow(cam, out, t, TUDOR_B, 40, 7); { const k = ramp(150, 0.3); stand(cam, out, 1, TUDOR, "tudor", TUDOR_B, { expr: k > 0.5 ? "grin" : "smile", pose: "hips", poseK: k, tilt: -3 * k }, t); } break;
    case 3: break;
    case 4: {
      snow(cam, out, t, READER, 40, 7);
      const sl = segT(t, W.slippery - 2, W.slippery + 5), rec = segT(t, W.slippery + 20, W.slippery + 34), x = READER[0] - 0.85 * sl;
      stand(cam, out, 2, BOS1, "bos1", [x, 0, READER[2]], { expr: sl > 0.1 && rec < 0.5 ? "shock" : t < F(W.slippery) ? "grin" : "nervous", prop: sl > 0.1 && rec < 1 ? null : "clipboard", pose: sl > 0.05 ? "armsUp" : undefined, poseK: sl * (1 - rec), tilt: 15 * sl * (1 - rec), gaze: t < F(W.slippery) ? -0.5 : 0 }, t);
      stand(cam, out, 3, BOS2, "bos2", READER2, { expr: t > F(W.proves) ? "grin" : "smile_closed", look: sl > 0.1 ? 0.7 : -0.5, gaze: t > F(W.proves) ? 0 : -0.3, pose: t > F(W.proves) ? "crossed" : undefined, poseK: ramp(W.proves) }, t);
      break;
    }
    case 5: {
      const down = t > F(W.floor + 6), late = t > F(W.money);
      const lensLook = t > F(545);
      stand(cam, out, 1, TUDOR, "tudor", TUDOR_M, { expr: lensLook ? "stern" : down ? "nervous" : "grin", pose: "hips", poseK: 1 - ramp(W.money, 0.3) * 0.6, gaze: lensLook ? 0 : down ? -1 : 0, look: lensLook ? 0 : down ? 0.5 : 0 }, t);
      if (t > F(W.heads)) for (let n = 0; n < 2; n++) { const u = q((t * 1.4 + n * 0.5) % 1, 16); const p = on(cam, BLOCK_M, (n ? -0.4 : 0.45), 0.4, 0.8); out.fx.push({ key: `drops${u}b`, cw: 400, ch: 300, draw: (pn) => fxDrops(pn, u, "#7ec8ec"), x: p[0], y: 0.12, z: p[2], w: 0.8, h: 0.6 }); }
      if (late) for (let n = 0; n < 5; n++) { // his money goes with it: coins drop one by one from his pocket into the puddle
        const t0 = (W.money + 2 + n * 6) / FPS, u = (t - t0) / 0.38; if (u < 0) continue;
        const p = on(cam, TUDOR_M, 0.33 - n * 0.05, 0, 0.5);
        if (u < 1) out.fx.push({ key: "coinfx", cw: 90, ch: 90, draw: (pn) => pn.ell(45, 45, 34, 34, "#e2b93f", 7), x: p[0], y: 1.0 - u * u * 0.95, z: p[2], w: 0.11, h: 0.11, rot: u * 6 });
        else if (u < 1.8) { const v = q((u - 1) / 0.8, 12); out.fx.push({ key: `dropsC${v}`, cw: 400, ch: 300, draw: (pn) => fxDrops(pn, v, "#7ec8ec"), x: p[0], y: 0.1, z: p[2], w: 0.42, h: 0.32 }); }
      }
      break;
    }
    case 6: {
      const q1 = q(segT(t, 557, 590), 40), pts = route(1).slice(0, 2);
      out.fx.push({ key: `line6|${q1}`, cw: 700, ch: 1240, draw: (pn) => {
        const a = [0.16, 0.135], b = [0.2, 0.325], x = a[0] + (b[0] - a[0]) * q1, y = a[1] + (b[1] - a[1]) * q1;
        pn.g.setLineDash([24, 14]); pn.g.strokeStyle = "#e0352b"; pn.g.lineWidth = 11; pn.g.lineCap = "round"; pn.g.beginPath(); pn.g.moveTo(a[0] * 700 + 80, a[1] * 1240); pn.g.quadraticCurveTo(0.32 * 700, 0.23 * 1240, x * 700 + 45, y * 1240); pn.g.stroke(); pn.g.setLineDash([]);
      }, x: pg(MAP, 0.5, 0.5)[0], y: MAP[1], z: MAP[2] - 0.02, w: 1.75, h: 3.1 });
      void pts;
      for (let n = 0; n < 3; n++) { // three ships, one per beat of "Three shiploads"; a red token under each on "Heavy losses"
        const t0 = F(W.three + n * 6), u = clamp01((t - t0) / 0.14); if (u <= 0) continue;
        const p = pg(MAP, 0.3, 0.235 + n * 0.075), k = q(backOut(u), 30);
        out.fx.push({ key: "ship", cw: 200, ch: 180, draw: (pn) => shipIcon(pn), x: p[0], y: p[1], z: p[2], w: 0.27 * k, h: 0.24 * k });
        const t1 = F(W.heavy + n * 3), v = clamp01((t - t1) / 0.14); if (v > 0) { const kk = q(backOut(v), 30); out.fx.push({ key: "token", cw: 120, ch: 120, draw: (pn) => { pn.ell(60, 60, 48, 48, "#e0352b", 8); pn.g.fillStyle = "#fff"; pn.g.textAlign = "center"; pn.g.textBaseline = "middle"; pn.g.font = "bold 70px sans-serif"; pn.g.fillText("-", 60, 54); }, x: p[0] - 0.17, y: p[1] - 0.03, z: p[2], w: 0.13 * kk, h: 0.13 * kk }); }
      }
      break;
    }
    case 7: break;
    case 8: { const c: V3 = [CELL[0], 0, CELL[2] + 1.0], slam = t > F(W.prison);
      stand(cam, out, 1, TUDOR, "tudor", c, { expr: slam ? "stern" : "smile_closed", prop: "clipboard", gaze: slam ? 0 : -0.5, look: slam ? 0 : -0.2 }, t);
      break; }
    case 9: { const c: V3 = [WORK[0] - 0.95, 0, WORK[2] - 0.7], coal = t > F(W.coal);
      const look = t > F(W.rice) ? 0.75 : 0;
      stand(cam, out, 1, TUDOR, "tudor", c, { expr: coal ? "dazed" : t > F(W.rice) ? "neutral" : "stern", prop: "clipboard", look, gaze: t > F(W.rice) ? -0.2 : 0.3, headTilt: t < F(W.rice) ? 4 : 0 }, t);
      if (t > F(W.coal)) for (let k = 0; k < 5; k++) { // a soft black puff: opaque cards that shrink out, so they write depth
        const u = clamp01((t - W.coal / FPS) / 0.9), a = k * 1.3, age = q(0.2 + u * 0.7, 20);
        if (u < 1) out.fx.push({ key: `smoke${age}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, age), x: WORK[0] + 0.45 + Math.cos(a) * 0.5 * (0.5 + u), y: 1.45 + 0.7 * u + 0.1 * k, z: WORK[2] - 0.3, w: 0.6 * (1 - 0.5 * u), h: 0.6 * (1 - 0.5 * u) });
      }
      break; }
    case 10: { const c: V3 = [COAT[0] - 1.25, 0, COAT[2] - 0.2], coat = t >= W.coat / FPS, shr = ramp(1013, 0.3) * (1 - ramp(W.coat - 10, 0.2));
      const lens = t > (W.coat + 12) / FPS;
      stand(cam, out, 1, TUDOR, "tudor", c, { expr: lens ? "neutral" : coat ? "smile_closed" : shr > 0.2 ? "nervous" : "neutral", look: lens ? 0 : 0.8, pose: shr > 0.02 ? "shrug" : undefined, poseK: shr * 0.7 }, t);
      break; }
    case 11: {
      const f = t * FPS; // sawdust pours in from above, then the frames are held
      if (f > W.sawdust && f < W.bark) for (let k = 0; k < 16; k++) { const u = (t * 1.3 + hh(k, 1)) % 1; out.fx.push({ key: "dust", cw: 48, ch: 48, draw: (p) => p.ell(24, 24, 18, 18, "#e0b566", 0), x: HOLD[0] + (k % 2 ? 0.64 : -0.64) + (hh(k, 2) - 0.5) * 0.14, y: 3.4 - 2.3 * u, z: HOLD[2] - 0.55, w: 0.07, h: 0.07 }); }
      break; }
    case 12: {
      const f = t * FPS, tudor: V3 = [COAT[0] + 2.75, 0, COAT[2] - 0.2], ice = f >= W.tropical - 12;
      stand(cam, out, 1, TUDOR_C, "tudorC", tudor, { expr: f < W.slows ? "smile_closed" : "neutral", pose: f > W.keeps && f < W.tropical ? "crossed" : undefined, poseK: 1, look: ice ? -0.8 : 0 }, t);
      if (f < W.tropical) heat(out, cam, t, [tudor[0], 1.05, tudor[2]], false, 0.42, 0.72, F(1221), 0.17, F(W.slows), F(W.keeps));
      if (f >= W.tropical - 6) heat(out, cam, t, [COAT[0] + 0.2, 0.85, COAT[2]], true, 0.9, 0.95, F(W.tropical), 0.2, F(W.tropical));
      if (f > W.tropical + 12) { const u = q((t * 0.9) % 1, 20); const p = on(cam, [COAT[0] + 0.2, 0, COAT[2]], 0.5, 0.0, 1.1); out.fx.push({ key: `dropsW${u}`, cw: 400, ch: 300, draw: (pn) => fxDrops(pn, u, "#7ec8ec"), x: p[0], y: 0.14, z: p[2], w: 0.42, h: 0.32 }); }
      break; }
    case 13: {
      const f = t * FPS, ql = q(segT(t, 1461, 1625), 60), pts = route(ql); // the ship moves on the words
      out.fx.push({ key: `line13|${ql}`, cw: 700, ch: 1240, draw: (pn) => { const g = pn.g; g.setLineDash([24, 14]); g.strokeStyle = "#e0352b"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * 700, v * 1240) : g.moveTo(u * 700, v * 1240))); g.stroke(); g.setLineDash([]); }, x: MAP[0], y: MAP[1], z: MAP[2] - 0.02, w: 1.75, h: 3.1 });
      const tip = pts[pts.length - 1], sp = pg(MAP, tip[0], tip[1] - 0.045);
      out.fx.push({ key: "ship", cw: 200, ch: 180, draw: (pn) => shipIcon(pn), x: sp[0], y: sp[1], z: sp[2], w: 0.36, h: 0.32 });
      // the hold loses about 55 tons by Diamond Harbour (1836 report): the counter only drops, and stops above 100 here
      const n = String(Math.max(125, 180 - 2 * Math.round(27.5 * segT(t, 1532, 1625))));
      if (f >= 1507) counter(out, n, pg(MAP, 0.27, 0.86), 0.74);
      // each crossing fires when the ship is really on the equator: invert the route's easing
      for (const u0 of [2 / 7, 6 / 7]) { let f0 = 1461; while (f0 < 1625 && segT(f0 / FPS, 1461, 1625) < u0) f0++; const p = route(u0), e = p[p.length - 1]; pop(out, t, f0 / FPS, pg(MAP, e[0], e[1]), 0.5, "#ffffff"); }
      break; }
    case 14: {
      const k = q(segT(t, 1639, 1672), 30), n = t > F(W.reach) + 0.2 ? "~100" : String(125 - 5 * Math.round(5 * k));
      const c: V3 = [STORE[0], 0, STORE[2]];
      counter(out, n, [c[0] - 0.9, 4.4, c[2] + 0.9], 2.5, 1);
      stand(cam, out, 4, VENDOR, "vendor", [c[0] - 2.4, 0, c[2] + 0.9], { expr: "smile_closed", look: 0.6, gaze: 0.2, pose: "hips", poseK: 1 }, t);
      break; }
    case 15: {
      stand(cam, out, 4, VENDOR, "vendor", [SHOP[0], 0, SHOP[2] + 0.6], { expr: "neutral", pose: "crossed", poseK: ramp(1712, 0.25), look: Math.sin(t * 1.6) > 0.7 ? -0.8 : Math.sin(t * 1.6) < -0.7 ? 0.8 : 0 }, t);
      const sec = Math.floor(t * 2) / 2;
      out.fx.push({ key: `clock${sec}`, cw: 300, ch: 300, draw: (pn) => { pn.ell(150, 150, 130, 130, "#fbf6e8", 11); pn.stroke([[150, 150], [150, 70]], 11); const a = sec * 1.05; pn.stroke([[150, 150], [150 + Math.sin(a) * 104, 150 - Math.cos(a) * 104]], 7); }, x: SHOP[0] + 1.25, y: 3.0, z: SHOP[2] + 2.3, w: 0.8, h: 0.8 });
      break; }
    case 16: break;
    case 17: {
      const f = t * FPS;
      if (f < W.makes) {
        const c: V3 = [CAL[0] + 1.0, 0.03, 31];
        stand(cam, out, 5, RESIDENT, "res", c, { expr: "smile", gaze: -0.3, look: -0.7 }, t);
        stand(cam, out, 6, SERVER, "srv", [CAL[0] - 0.9, 0.03, 31.4], { expr: "neutral" }, t);
        const g = on(cam, [CAL[0] + 0.1, 0, 31], 0, 0, 0.1);
        out.fx.push({ key: "glass", cw: 200, ch: 300, draw: (pn) => { pn.poly([[42, 30], [158, 30], [140, 280], [60, 280]], "#d7eef8", 8); pn.poly([[66, 110], [132, 110], [127, 176], [72, 176]], "#ffffff", 6); pn.poly([[80, 170], [122, 170], [118, 232], [84, 232]], "#ffffff", 6); }, x: g[0], y: 1.14, z: g[2], w: 0.27, h: 0.4 });
      } else {
        stand(cam, out, 1, TUDOR, "tudor", [RICH[0] + 0.4, 0, RICH[2] + 0.2], { expr: t > F(W.rich) ? "grin" : "smile_closed", pose: "hips", poseK: ramp(W.makes, 0.25) }, t);
      }
      break; }
    case 18: {
      const f = t * FPS; snow(cam, out, t, BLOCK_M, f > W.winter - 6 ? 60 : 0, 9);
      stand(cam, out, 1, TUDOR, "tudor", TUDOR_M, { expr: "smile_closed", pose: "crossed", poseK: 1, gaze: f > W.winter ? 0.4 : 0 }, t);
      break; }
    case 19: break;
    case 24: { // the thumbnail: sun, snow, a very pleased Tudor presenting his block in a coat
      const sun: V3 = on(cam, [BLOCK_M[0] + 0.62, 7.0, BLOCK_M[2] + 12], 3.9, 0, 0);
      out.fx.push({ key: "sunthumb", cw: 700, ch: 700, draw: (pn) => { pn.g.translate(100, 100); fxBurst(pn, 0.45, "#ffcf3f", 14, 90, 225); pn.ell(250, 250, 92, 92, "#fff0a8", 9); pn.g.setTransform(1, 0, 0, 1, 0, 0); }, x: sun[0], y: sun[1], z: sun[2], w: 5.2, h: 5.2 });
      stand(cam, out, 1, TUDOR, "tudor", [TUDOR_M[0] - 0.1, 0, TUDOR_M[2] - 0.5], { expr: "grin", pose: "point", poseK: 1, look: 0.6, gaze: 0.1 }, t, 1);
      snow(cam, out, t, [BLOCK_M[0] + 0.5, 0, BLOCK_M[2] - 0.7], 90, 6.5, 0.8);
      break; }
    case 20: { // Boston's ponds freeze solid: the saw goes through the ice; Tudor counts blocks
      snow(cam, out, t, POND, 46, 8);
      stand(cam, out, 1, TUDOR, "tudor", [POND[0] + 0.72, 0, POND[2] - 0.6], { expr: "grin", prop: "clipboard", look: -0.5, gaze: -0.2 }, t);
      const wk: V3 = [POND[0] - 1.0, 0, POND[2] - 0.4]; stand(cam, out, 2, BOS2, "bos2", wk, { expr: "smile_closed", gaze: -0.6, look: 0.2 }, t);
      break; }
    case 21: { // the Caribbean is hot all year: a big sun, someone fanning himself
      const c: V3 = [MAR[0] - 3.2, 0, 26.5], hotK = clamp01((t - (3000 + CUE.hot) / FPS + L2) / 0.2), sun: V3 = on(cam, [MAR[0] - 3.5, 8.2, 48], -0.6, 0, 0);
      const u = q((t * 0.5) % 1, 20); out.fx.push({ key: `sunfx${u}`, cw: 500, ch: 500, draw: (pn) => { fxBurst(pn, 0.42 + 0.06 * Math.sin(u * 6.283), "#ffcf3f", 14, 90, 225); pn.ell(250, 250, 92, 92, "#fff0a8", 9); }, x: sun[0], y: sun[1], z: sun[2], w: 9, h: 9 });
      stand(cam, out, 2, BOS2, "bos2", c, { expr: "pained", wave: q(0.45 * Math.sin(t * 13), 16), gaze: 0.3 }, t);
      if (hotK > 0) for (const [dx, ph] of [[-0.32, 0], [0.32, 0.4]] as const) { const v = q((t * 1.5 + ph) % 1, 16); const p = on(cam, c, dx, 1.74 - 0.5 * v, 0.2); out.fx.push({ key: `sweat${Math.round(v * 3)}`, cw: 80, ch: 120, draw: (pn) => pn.poly([[40, 8], [66, 70], [40, 108], [14, 70]], "#8fd0ff", 7), x: p[0], y: p[1], z: p[2], w: 0.1, h: 0.15 }); }
      break; }
    case 22: { // cut it here (a block at Boston), ship it there (the line down to the Caribbean)
      const f = (t * FPS) - 3000, k = q(clamp01((f - CUE.ship) / (CUE.there + 10 - CUE.ship)), 40), bk = clamp01((f - CUE.here + 3) / 5);
      if (bk > 0) { const p = pg(MAP2, 0.27, 0.115), m = backOut(bk); out.fx.push({ key: "miniIce", cw: 160, ch: 160, draw: (pn) => pn.poly([[22, 44], [100, 28], [140, 56], [140, 124], [58, 140], [22, 112]], "#cfeefa", 9), x: p[0], y: p[1], z: p[2], w: 0.3 * m, h: 0.3 * m }); }
      out.fx.push({ key: `line22|${k}`, cw: 700, ch: 1240, draw: (pn) => { const g = pn.g, x0 = 0.28 * 700, y0 = 0.15 * 1240, x1 = 0.3 * 700, y1 = 0.355 * 1240, xc = 0.46 * 700, yc = 0.25 * 1240; g.setLineDash([24, 14]); g.strokeStyle = "#e0352b"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 30 && i / 30 <= k + 1e-6; i++) { const u = i / 30; g.lineTo((1 - u) ** 2 * x0 + 2 * (1 - u) * u * xc + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * yc + u * u * y1); } g.stroke(); g.setLineDash([]); }, x: MAP2[0], y: MAP2[1], z: MAP2[2] - 0.02, w: 1.75, h: 3.1 });
      if (k > 0) { const u = k, X = (1 - u) ** 2 * 0.28 + 2 * (1 - u) * u * 0.46 + u * u * 0.3, Y = (1 - u) ** 2 * 0.15 + 2 * (1 - u) * u * 0.25 + u * u * 0.355, p = pg(MAP2, X, Y - 0.035); out.fx.push({ key: "ship", cw: 200, ch: 180, draw: (pn) => shipIcon(pn), x: p[0], y: p[1], z: p[2], w: 0.3, h: 0.27 }); }
      break; }
    case 23: { // sell them winter: the plan on the quay, the sign drops on the word and it snows on one block in the sun
      const on_ = t * FPS >= 3000 + CUE.winter - 2;
      stand(cam, out, 1, TUDOR, "tudor", TUDOR_M, { expr: on_ ? "grin" : "smile", pose: "point", poseK: clamp01((t * FPS - 3000) / 6), look: 0.6 }, t);
      if (on_) snow(cam, out, t, BLOCK_M, 34, 3.5);
      break; }
  }
  return out;
};
export { FPS };
