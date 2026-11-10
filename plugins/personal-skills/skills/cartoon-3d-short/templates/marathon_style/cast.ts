// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  fxXray, Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxGlint, fxSmoke, fxStars, Outfit, Expr, FrontOpts, SideOpts, Pose, Prop,
  fxDust, fxSweat, fxHat, fxQuill, fxVialBig, fxTrophy, fxThermo, fxBubble20, fxPage, fxCover, QUOTE, QUOTE_LINES, SKIN, mix,
} from "./toon";
import { LAB, FPS, S, V3, clamp01, smooth, RUN, car1, WELL, EVE, STAD, DESK } from "./story";
import { XW, WF } from "./words";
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
  tint?: [number, number, number, number]; // verdict tint: rgb + amount 0..1 (gold win, green failure, red anger, blue fear)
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
let LNAME: "day" | "golden" | "lamp" | "heat" | "dusk" = "day";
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
const CONTACT: Record<"day" | "golden" | "lamp" | "heat" | "dusk", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], lamp: [0.2, 0.2, 0.32], heat: [0.22, 0.2, 0.32], dusk: [0.2, 0.18, 0.34] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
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

let measureCtx: CanvasRenderingContext2D | null = null;
const MEASURE = () => { if (!measureCtx) { measureCtx = document.createElement("canvas").getContext("2d")!; measureCtx.font = "italic 92px 'Liberation Serif', serif"; } return measureCtx; };
// ---------------- the marathon, shot by shot ----------------
export type Prop3D = { kind: "vial" | "trophy"; x: number; y: number; z: number; rz?: number; ry?: number; open?: boolean; scale?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; props?: Prop3D[] };
export type CarPose = { kind: "lorz" | "lucas" | "red"; x: number; z: number; dist: number; bounce?: number };

const LORZ: Outfit = { jacket: "#2f8f6a", pants: "#2f4a86", boots: "#3a2c22", hat: "hair", hair: "#4a3020", skin: "#fff3e6", limb: "#fff3e6", trim: "#f4e3b0", shorts: "#2f4a86", bib: "31" };
const hicks = (g: number): Outfit => ({ jacket: "#bcd6e8", pants: "#7a1f2a", boots: "#2e2a36", hat: "hair", hair: "#6a4a2a", moustache: "#5a3b2a", limb: mix("#fff3e6", "#c8c8b8", g * 0.6), skin: mix("#fff3e6", "#c8c8b8", g), shorts: "#7a1f2a", bib: "20", trim: "#7a1f2a" });
const LUCAS: Outfit = { jacket: "#3b3560", pants: "#2e2a3a", boots: "#2a2430", hat: "bowler", moustache: "#2f2118", buttons: "#e8c45a", cap: "#26222e", skin: "#fbeadb", lapels: true, shirt: "#f4efe0", tie: "#8a2f2a", chain: "#e8c45a", pocket: true };
const AIDE: Outfit = { jacket: "#e8dcc0", pants: "#5a4a3a", boots: "#3a2c22", hat: "cap", cap: "#5a6a8a", skin: "#f7e6d6", hair: "#5a3b2a", lapels: true, shirt: "#8a9ab8", tie: "#3a4a6a", pocket: true };
const DRIVER: Outfit = { jacket: "#b79a6a", pants: "#4f4a3c", boots: "#3a2c22", hat: "cap", cap: "#5a4a3a", moustache: "#5a3b2a", skin: "#fbeadb" };
const OFFICIAL: Outfit = { jacket: "#2e3a5a", pants: "#2a2f3a", boots: "#2a2430", hat: "boater", cap: "#c8363a", moustache: "#4a3020", skin: "#ecd0b6" };
const SORGE: Outfit[] = ["#e2453c", "#3f8f5a", "#e6b23c", "#3f6fb5", "#8e5ab5", "#f08a2c"].map((c, i) => ({ jacket: c, pants: "#3a3550", boots: "#3a2c22", hat: "hair", hair: ["#4a3020", "#241a14", "#7a5a30"][i % 3], limb: ["#ffe2c2", "#ecd0b6", "#c99067", "#f5c9a0", "#ffe2c2", "#ecd0b6"][i], skin: ["#ffe2c2", "#ecd0b6", "#c99067", "#f5c9a0", "#ffe2c2", "#ecd0b6"][i], shorts: ["#f4f1ea", "#3a3550", "#7a1f2a", "#f4f1ea", "#3a3550", "#2f4a86"][i], bib: String(7 + i * 4) }));
const WOMEN = ["#c9587a", "#5a8fc0", "#e8a23c", "#7fae5f"];
const FOLK1904: Outfit[] = [
  { jacket: "#3a4a6a", pants: "#2e2a36", boots: "#2a2430", hat: "boater", cap: "#c8363a", moustache: "#4a3020", skin: "#ffe2c2" },
  { jacket: "#e8dcc0", pants: "#7a6a54", boots: "#3a2c22", hat: "boater", cap: "#26406e", skin: "#ecd0b6" },
  { jacket: "#8a4a3a", pants: "#3a3550", boots: "#2a2430", hat: "bowler", cap: "#3a3028", skin: "#f5c9a0", moustache: "#3a2a1c" },
  { jacket: WOMEN[0], pants: "#4a3a4a", boots: "#2a2430", hat: "picture", cap: "#f4e3b0", dress: WOMEN[0], skin: "#ffe2c2" },
  { jacket: "#f4f1ea", pants: "#3a3550", boots: "#2a2430", hat: "picture", cap: WOMEN[1], dress: WOMEN[1], skin: "#ecd0b6" },
  { jacket: "#5a7a4a", pants: "#3a3550", boots: "#2a2430", hat: "boater", cap: "#f08a2c", skin: "#c99067" },
  { jacket: WOMEN[2], pants: "#4a3a4a", boots: "#2a2430", hat: "picture", cap: "#c9587a", dress: WOMEN[2], skin: "#f5c9a0" },
  { jacket: "#26406e", pants: "#2e2a36", boots: "#2a2430", hat: "bowler", cap: "#6a4a2a", skin: "#ffe2c2" },
];
const fk = (i: number) => i % FOLK1904.length;

/** standing front card with a contact blob */
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (p[1] < 0.05) blob(out, p[0], p[1], p[2], scale);
};

/** side-view (or front, when coming at the lens) running card: the feet follow the distance covered */
const runner = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, dir: number, dist: number, t: number, expr: Expr = "nervous", stride = 1.25, scale = 1, tilt = 0, y = 0) => {
  const view = viewOf(cam, x, z, dir, 0), ph = q(((Math.abs(dist) / (1.6 * stride)) % 1 + 1) % 1, 24);
  out.places.push(person(cam, { i, o, okey }, x, y, z, view, { mode: "march", phase: ph, expr, blink: lidAt(t, i), tilt, lift: 40 }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: stride * view.fs, tilt }, scale));
  if (y < 0.05) blob(out, x, 0, z, scale);
};
/** sitting in a car: the panels hide the legs */
const seated = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, x: number, z: number, fo: FrontOpts, t: number, y = 0.72) =>
  out.places.push(person(cam, { i, o, okey }, x, y, z, { side: false, mirror: false }, { mode: "sit", blink: lidAt(t, i), ...fo }, {}, 1));

/** road dust: opaque puffs that hold depth, each born where its source passed */
const puff = (out: Stage, x: number, y: number, z: number, age: number, size: number, seed: number) => {
  const a = q(clamp01(age), 16);
  out.fx.push({ key: `dust${a}|${seed % 3}`, cw: 300, ch: 300, draw: (p) => fxDust(p, a, seed), x, y, z, w: size, h: size });
};
const dustTrail = (out: Stage, posAt: (u: number) => number, z: number, u: number, n = 7, size = 1.5, spread = 10) => {
  for (let k = 0; k < n; k++) {
    const b = Math.floor(u / spread) - k, born = b * spread, age = (u - born) / (spread * n);
    puff(out, posAt(born) + 1.7, 0.35 + age * 1.1, z + (hh(b + 9, 3) - 0.5) * 0.9, age, size * (0.75 + age * 0.9), Math.abs(b));
  }
};
const steam = (out: Stage, x: number, z: number, u: number) => {
  for (let k = 0; k < 3; k++) { const a = ((u * 0.05 + k / 3) % 1), s = q(a, 16); out.fx.push({ key: `smoke${s}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, s), x: x + 1.25, y: 1.6 + a * 0.9, z, w: 0.25 + a * 0.5, h: 0.25 + a * 0.5 }); }
};
const sweat = (out: Stage, x: number, y: number, z: number, u: number, side = 1, size = 0.1) => {
  const a = (u * 0.06) % 1;
  out.fx.push({ key: "sweat", cw: 100, ch: 100, draw: (p) => fxSweat(p), x: x + side * (0.14 + a * 0.15), y: y + 0.05 - a * a * 0.3, z, w: size, h: size });
};
const flash = (out: Stage, x: number, y: number, z: number, u: number, u0: number, size = 1.2) => {
  const a = (u - u0) / 5;
  if (a < 0 || a >= 1) return;
  const k = q(a, 8);
  out.fx.push({ key: `flash${k}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, k, "#fff3b0", 10, 40, 230), x, y, z, w: size, h: size });
};
/** stand crowd: rows on the steps behind the track */
const crowd = (cam: CamInfo, out: Stage, t: number, u: number, mood: "calm" | "cheer" | "turn" | "clap", cx = 0) => {
  const rows = 6, per = 15;
  for (let r = 0; r < rows; r++) for (let c = 0; c < per; c++) {
    const i = r * per + c, x = STAD[0] + cx - 13 + c * 1.85 + (r % 2) * 0.8 + (hh(i, 5) - 0.5) * 0.4, y = 0.52 + r * 0.62, z = STAD[2] + 7.8 + r * 1.15;
    const cheer = mood === "cheer" || mood === "clap";
    const o = FOLK1904[fk(i * 3 + r)];
    let expr: Expr = (["smile", "grin", "smile_closed", "neutral"] as Expr[])[i % 4], pose: Pose | undefined, poseK = 1, look = 0, tilt = 0;
    if (cheer) { expr = i % 3 ? "laugh" : "grin"; if (i % 2) { pose = "cheer"; poseK = q(0.75 + 0.25 * Math.sin(t * 7 + i), 8); } }
    if (mood === "turn") {
      // the news runs along the row: heads turn one after another, the cheering dies
      const tu = u - 4 - Math.abs(c - 7) * 2 - r * 2;
      expr = tu > 0 ? (i % 3 ? "neutral" : "stern") : "grin"; look = tu > 0 ? (c < 7 ? -1 : 1) * clamp01(tu / 6) : 0;
    }
    stand(cam, out, i + 300, o, `f${fk(i * 3 + r)}`, [x, y, z], { expr, pose, poseK, look, tilt }, t);
  }
};

/** the cars of the film, per scene */
export const carsAt = (base: number, u: number): CarPose[] => {
  switch (base) {
    case 1: return [{ kind: "lorz", x: car1(u), z: -0.2, dist: 0.15 * u, bounce: Math.sin(u * 0.7) * 0.012 }];
    case 6: return [{ kind: "lucas", x: 8 - 0.16 * u, z: 1.4, dist: 0.16 * u }, { kind: "red", x: 12 - 0.16 * u, z: -1.0, dist: 0.16 * u }];
    case 7: return [{ kind: "lorz", x: 0.85, z: 0.75, dist: 0 }];
    case 3: case 50: case 22: case 23: case 28: case 37: case 60: return [{ kind: "lucas", x: EVE[0] + 2.5, z: 2.6, dist: 0 }];
    case 19: return [{ kind: "lucas", x: EVE[0] - 13.5, z: 0.4, dist: 0 }];
    case 21: case 47: return [{ kind: "lucas", x: EVE[0] + 1.8, z: 1.5, dist: 0 }];
    case 29: return [{ kind: "lucas", x: EVE[0] + 6.6, z: 1.0, dist: 0 }];
    default: return [];
  }
};
/** the finish tape: whole until Hicks breaks it */
/** the finish tape droops in two pieces once Hicks goes through it: 0 whole .. 1 fallen */
export const tapeAt = (base: number, u: number, contact: number) => (base === 48 ? 0 : base === 32 ? smooth((u - contact) / 8) : -1);
export const tapeContact = (id: number) => { const s = S(id); return Math.max(14, WF[123] - s.a) - 4; };
const TROPHY_Y0 = 0.86, TROPHY_DY = 0.98; // trophy base: hands at chest, then raised over the head (pose "lift")
const hatRain = (out: Stage, u: number) => { for (let k = 0; k < 9; k++) { const up = (u * 0.022 + hh(k, 8)) % 1, col = ["#e8cf8a", "#3a3550", "#c9587a"][k % 3]; out.fx.push({ key: `hat${k % 3}`, cw: 200, ch: 130, draw: (p) => fxHat(p, col), x: STAD[0] - 6 + k * 1.4, y: 2.5 + Math.sin(up * Math.PI) * 4.5, z: STAD[2] + 7 + (k % 3), w: 0.55, h: 0.36, rot: u * 0.1 + k }); } };

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const sh = S(id), base = sh.base;
  LNAME = sh.light;
  const t = f / FPS, u = f - sh.a, out: Stage = { places: [], fx: [] };
  findSun(cam, SUN);
  const W = (w: number) => WF[w] - sh.a; // shot-local frame of word w
  const flipLast = () => { out.places[out.places.length - 1].mirror = true; };
  switch (base) {
    case 1: { // the cheat, sitting in a car, waving at the runners on foot
      const x = car1(u);
      seated(cam, out, 1, LORZ, "lorz", x + 0.72, -0.2, { expr: "grin", wave: q(Math.sin(u * 0.42), 8), look: 0 }, t, 0.92); flipLast();
      seated(cam, out, 2, DRIVER, "driver", x - 0.32, -0.2, { expr: "neutral" }, t);
      dustTrail(out, car1, -0.2, u, 7, 1.7);
      // positions projected on the first framing: Lorz stays clear at centre, the runners sit either side of him
      const r1 = car1(0) - 0.26 - RUN * u, r2 = car1(0) + 1.2 - RUN * u;
      runner(cam, out, 3, SORGE[0], "r0", r1, -1.37, -1, RUN * u, t, "pained");
      runner(cam, out, 4, SORGE[2], "r2", r2, 1.2, -1, RUN * u + 0.5, t, "nervous");
      sweat(out, r1, 1.65, -1.37, u);
      break;
    }
    case 3: case 50: case 22: case 28: {
      // Lucas, the vial at Hicks's lips; Hicks jolts when it lands
      const hx = EVE[0] + 0.25, hz = 0.55; // Hicks stands behind Lucas, so the vial in Lucas's hand crosses in front of his mouth
      const give = base === 3 ? -20 : base === 50 ? -6 : base === 22 ? W(46) : W(101);
      const weak = base === 28; // the second dose: he can hardly stand, the jolt comes late and small
      const gv = smooth((u - give + 2) / 8), jolt = (base === 3 ? 0 : clamp01((u - give - (weak ? 22 : 18)) / 4) * (1 - clamp01((u - give - 30) / 16))) * (weak ? 0.35 : 1);
      const back0 = base === 3 ? 0 : clamp01((u - give - 10) / 8), drinking = gv > 0.25 && back0 < 0.6; // the mouth opens before the neck lands and closes once it has gone
      const hEx: Expr = jolt > (weak ? 0.2 : 0.05) ? "shock" : drinking ? "gulp" : weak ? "pained" : "dazed";
      // the vial is drawn on Hicks's card the whole shot, pivoting about Lucas's hand: upright, tipped onto his lips, upright again. He holds still while it touches
      const sk = q(gv * (1 - back0), 24), still = q(smooth(gv * 1.4) * (1 - back0), 12);
      out.places.push(person(cam, { i: 10, o: hicks(0.5), okey: "h5" }, hx, 0, hz, { side: false, mirror: false }, { mode: "stand", expr: hEx, tilt: (weak ? 12 : 7 + 3 * Math.sin(u * 0.16)) * (1 - jolt) * (1 - still), headTilt: 0, sag: weak ? 0.55 : 0.3, blink: lidAt(t, 10), lift: 30, sip: "vial", sipK: sk, sipOut: q(back0, 16) }, {}, 1));
      blob(out, hx, 0, hz);
      if (jolt > 0.05 && !weak) { const a = q((u * 0.09) % 1, 8); out.fx.push({ key: `stars${a}`, cw: 300, ch: 300, draw: (p) => fxStars(p, a), x: hx, y: 1.95, z: hz - 0.1, w: 0.5, h: 0.5 }); }
      const back = base === 3 ? 0 : clamp01((u - give - 10) / 8);
      stand(cam, out, 11, LUCAS, "lucas", [EVE[0] + 0.72 - 0.26, 0, 0.02], { expr: u > give + 12 && base !== 3 ? "smile_closed" : "neutral", prop: "hold", holdDrop: q(back0, 16), look: 0.5, tilt: 4 * gv * (1 - back) }, t);
      if (base === 22 || base === 28) stand(cam, out, 12, AIDE, "aide", [EVE[0] + 1.6, 0, 1.6], { expr: "nervous", look: -0.6 }, t);
      sweat(out, hx, 1.7, hz, u, 1, 0.09);
      break;
    }
    case 43: { // the gold, held up high, the whole stand cheering
      crowd(cam, out, t, u, "cheer");
      const up = 0.65 + 0.35 * smooth(u / 8); // already lifting as the shot fades in
      stand(cam, out, 14, OFFICIAL, "off", [STAD[0] + 0.15, 0, STAD[2] + 0.5], { expr: "grin", pose: "lift", poseK: up }, t);
      (out.props ??= []).push({ kind: "trophy", x: STAD[0] + 0.15, y: TROPHY_Y0 + TROPHY_DY * up, z: STAD[2] + 0.42, scale: 1.35 }); // the base rides in both hands
      const g = q(((u * 0.08) % 1), 12);
      out.fx.push({ key: `glint${g}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, g), x: STAD[0] - 0.05, y: 2.6, z: STAD[2] + 0.3, w: 0.3, h: 0.3 });
      break;
    }
    case 70: case 71: {
      const brake = base === 70 ? clamp01((u - (XW[4] - sh.a)) / 8) : 1, lock = base === 71 ? clamp01((u - (XW[12] - sh.a)) / 6) : 0, lungs = base === 71 ? clamp01((u - (XW[15] - sh.a)) / 6) : 0;
      const nerve = base === 70 ? q(clamp01((u - (XW[5] - sh.a)) / 20), 16) : 1, pulse = q((u * 0.11) % 1, 12), jit = base === 71 ? q(lock * Math.sin(u * 2.4), 4) : 0;
      const b2 = q(brake, 8), l2 = q(lock, 6), l3 = q(lungs, 6);
      out.fx.push({ key: `xray|${b2}|${nerve}|${pulse}|${l2}|${l3}|${jit}`, cw: 720, ch: 1280, draw: (p) => fxXray(p, b2, nerve, pulse, l2, l3, jit), x: LAB[0], y: LAB[1], z: LAB[2], w: 2.0, h: 3.56 });
      break;
    }
    case 72: case 23: case 37: case 53: {
      const hasDrop = base === 23 && W(51) >= 0 && W(51) < sh.b - sh.a;
      if (base === 23 || base === 72 || base === 53 || base === 37) { const th = hasDrop ? 2.25 * smooth((u - W(51)) / 7) : -0.08; (out.props ??= []).push({ kind: "vial", x: EVE[0] + 0.375 + Math.sin(th) * 0.13, y: 1.24 - Math.cos(th) * 0.13, z: 0.32, rz: th, open: hasDrop && u >= W(51) }); } // turns about the point the hand holds
      stand(cam, out, 11, LUCAS, "lucas", [EVE[0] + 0.72, 0, 0.4], { propTilt: hasDrop ? q(100 * smooth((u - W(51)) / 5), 12) : 0, expr: base === 37 ? (u > W(140) ? "smile_closed" : "neutral") : "neutral", prop: "hold", gaze: base === 37 ? 0 : base === 72 ? -0.5 : -0.3, look: base === 37 ? 0 : base === 72 ? 0.85 : 0.3 + 0.2 * Math.sin(u * 0.14), tilt: base === 72 || base === 53 ? 0 : 3 * Math.sin(u * 0.11), headTilt: base === 37 ? 5 * smooth((u - W(140)) / 8) : 0 }, t);
      const jolt = base === 53 ? clamp01((u - 35) / 4) * (1 - clamp01((u - 45) / 8)) : 0; // the hook: it hits him
      out.places.push(person(cam, { i: 10, o: hicks(0.5), okey: "h5" }, EVE[0] + 1.5, 0.1 * jolt, 2.2, { side: false, mirror: false }, { mode: "stand", expr: base === 53 && u >= 35 ? "shock" : "dazed", tilt: 7 * (1 - jolt), blink: lidAt(t, 10) }, {}, 1));
      if (base === 53 && u >= 35) { const a = q((u * 0.09) % 1, 8); out.fx.push({ key: `stars${a}`, cw: 300, ch: 300, draw: (p) => fxStars(p, a), x: EVE[0] + 1.5, y: 2.1, z: 2.1, w: 0.5, h: 0.5 }); }
      if (hasDrop) { const a = clamp01((u - W(51) - 8) / 12); if (a > 0 && a < 1) out.fx.push({ key: "drop", cw: 100, ch: 100, draw: (p) => fxSweat(p), x: EVE[0] + 0.375 - Math.sin(2.25) * 0.14, y: 1.24 + Math.cos(2.25) * 0.14 - 0.02 - a * a * 0.42, z: 0.3, w: 0.05, h: 0.05 }); }
      const g = q(((u * 0.05) % 1), 12);
      out.fx.push({ key: `glint${g}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, g), x: EVE[0] + 0.32, y: 1.68, z: 0.3, w: hasDrop ? 0.001 : 0.06, h: hasDrop ? 0.001 : 0.06 });
      break;
    }
    case 20: {
      const d = RUN * 0.3 * u;
      out.places.push(person(cam, { i: 10, o: hicks(0.4), okey: "h4" }, EVE[0] + 1.3 - d, 0, 0.1, { side: false, mirror: false }, { mode: "stroll", phase: q((d / 1.2) % 1, 24), expr: "pained", tilt: 5, blink: lidAt(t, 10), lift: 26 }, {}, 1));
      blob(out, EVE[0] + 1.3 - d, 0, 0.1);
      sweat(out, EVE[0] + 1.3 - d, 1.75, 0.1, u, 1, 0.1);
      break;
    }
    case 4: {
      crowd(cam, out, t, u, "calm");
      const fire = u >= 28;
      for (let k = 0; k < 12; k++) {
        const x0 = STAD[0] + 7 - k * 1.05, dd = fire ? RUN * 1.1 * (u - 28) : 0, z = STAD[2] - 0.6 + (k % 3) * 0.8;
        if (!fire) stand(cam, out, 20 + k, SORGE[k % 6], `r${k % 6}`, [x0, 0, z], { expr: "stern", tilt: 8, lift: 0 }, t);
        else runner(cam, out, 20 + k, SORGE[k % 6], `r${k % 6}`, x0 - dd, z, -1, dd + k * 0.2, t, "stern");
      }
      stand(cam, out, 40, OFFICIAL, "off", [STAD[0] + 1.6, 0, STAD[2] + 2.4], { expr: "stern", pose: "cheer", poseK: smooth((u - 8) / 8) }, t); // the starter at the end of the row, pistol up
      flash(out, STAD[0] + 1.25, 2.15, STAD[2] + 2.3, u, 28, 0.9);
      if (fire && u < 50) { const a = q((u - 28) / 22, 16); out.fx.push({ key: `smoke${a}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, a), x: STAD[0] + 1.2, y: 2.2 + 0.6 * a, z: STAD[2] + 2.3, w: 0.4 + 0.8 * a, h: 0.4 + 0.8 * a }); }
      break;
    }
    case 5: {
      const a = q(smooth(u / 24), 30);
      out.fx.push({ key: `thermo${a}`, cw: 200, ch: 600, draw: (p) => fxThermo(p, a), x: 2.7, y: 1.55, z: 3.42, w: 0.42, h: 1.26 });
      stand(cam, out, 41, FOLK1904[1], "f1", [2.12, 0, 3.75], { expr: "pained", wave: q(Math.sin(u * 0.7), 8) }, t); // fanning himself right beside the scale
      break;
    }
    case 6: {
      const P = (x0: number, z: number, k: number, e: Expr) => runner(cam, out, 43 + k, SORGE[k % 6], `r${k % 6}`, x0 - RUN * u, z, -1, RUN * u + k * 0.31, t, e);
      P(-1.6, 1.2, 0, "pained"); P(-0.4, -0.3, 1, "pained"); P(1.5, 2.0, 2, "nervous"); P(3.0, 0.4, 3, "pained"); P(5.0, 1.0, 4, "nervous");
      // the nearest runner walks into it and pinches his nose
      out.places.push(person(cam, { i: 49, o: SORGE[5], okey: "r5" }, -1.2 - RUN * 0.6 * u, 0, 0.05, { side: false, mirror: false }, { mode: "stroll", phase: q(((RUN * 0.6 * u) / 1.2) % 1, 24), expr: "pained", pose: "nose", poseK: smooth((u - 6) / 6), blink: lidAt(t, 49), lift: 26 }, {}, 1));
      blob(out, -1.2 - RUN * 0.6 * u, 0, 0.05);
      dustTrail(out, (v) => 8 - 0.16 * v, 1.6, u, 10, 2.6, 3);
      // a thin veil of dust between us and the runners, drifting: they walk through the air, not past a few puffs
      for (let k = 0; k < 3; k++) { const vx = -2.5 + k * 2.2 - 0.02 * u; out.fx.push({ key: "veil", cw: 300, ch: 300, draw: (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 10, 150, 150, 150); gr.addColorStop(0, "rgba(232,208,160,0.26)"); gr.addColorStop(1, "rgba(232,208,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, x: vx, y: 1.0 + 0.2 * k, z: -0.55 + 0.3 * k, w: 3.6, h: 2.2, soft: true }); }
      for (let k = 0; k < 16; k++) { const a = (u * 0.014 + hh(k, 4)) % 1; puff(out, -4 + k * 0.75 - 0.03 * u, (k % 3 ? 0.15 : 0.7) + a * 1.3, 0.2 + (k % 5) * 0.55, a, 0.9 + a * 1.3, k); }
      break;
    }
    case 44: { // the one well: a runner gets a last drop out of the bucket, the next one waits, tongue out
      const [wx, , wz] = WELL, tip = smooth((u - 8) / 8);
      const hold = 0.62 + 0.38 * tip, rz = wz - 1.3; // both hands on the bucket, lifted over the head, then tipped
      stand(cam, out, 43, SORGE[1], "r1", [wx + 0.5, 0, rz], { expr: u < 20 ? "pained" : "shock", pose: "lift", poseK: hold, headTilt: -10 * tip, gaze: 0.9 }, t);
      out.fx.push({ key: "bucket", cw: 200, ch: 200, draw: (p) => { p.poly([[40, 50], [160, 50], [142, 170], [58, 170]], "#8a6a48", 9); p.ell(100, 50, 60, 18, "#3a2c22", 7); p.arc(100, 50, 66, 44, 180, 360, 6); }, x: wx + 0.5, y: 0.98 + 0.98 * hold, z: rz - 0.08, w: 0.4, h: 0.4, rot: -2.3 * tip });
      stand(cam, out, 44, SORGE[3], "r3", [wx - 0.95, 0, wz - 1.2], { expr: "pained", tilt: 6, look: 0.6 }, t);
      const a = clamp01((u - 14) / 9); if (a > 0 && a < 1) out.fx.push({ key: "drop", cw: 100, ch: 100, draw: (p) => fxSweat(p), x: wx + 0.5, y: 1.85 - a * 0.42, z: rz - 0.1, w: 0.06, h: 0.06 });
      sweat(out, wx + 0.5, 1.75, rz, u, 1, 0.09);
      break;
    }
    case 19: {
      const d = RUN * 0.45 * u, x = EVE[0] - 18 - d;
      runner(cam, out, 10, hicks(0.3), "h3", x, 0, -1, d, t, "pained", 0.9);
      steam(out, EVE[0] - 13.5, 0.4, u);
      break;
    }
    case 46: { // tracking beside Hicks: staggering / jolted by the dose / running again
      const going = W(54) > -60 && W(54) < 60, again = W(98) > -60 && W(98) < 60;
      const sp = going ? 1.5 : again ? 1.25 : 0.6, x = EVE[0] - 28 - RUN * 0.6 * u - RUN * (sp - 0.6) * u * 0.2, d = RUN * (0.6 + (sp - 0.6) * 0.2) * u; // the legs follow the distance really covered
      const k = Math.sin(u * 0.2);
      runner(cam, out, 10, hicks(going ? 0.55 : again ? 0.6 : 0.45), going ? "h55" : again ? "h6" : "h45", x, 0, -1, d, t, going ? "grin" : again ? "grin" : "pained", going ? 1.3 : again ? 1.2 : 0.75, 1, going ? 12 * (1 - smooth(u / 24)) * Math.sin(u * 0.5) : again ? 0 : 8 * k);
      sweat(out, x, 1.72, 0, u, 1, 0.09);
      break;
    }
    case 21: { // "water?" "no": over the aide's shoulder. Hicks reaches for the canteen; the aide pulls it back and shakes his head
      const ask = W(37) - 4, nope = W(40) + 2, back = smooth((u - nope) / 6);
      stand(cam, out, 10, hicks(0.45), "h45", [EVE[0] + 0.15, 0, 0.45], { facing: -1, expr: u < nope ? "pained" : "shock", tilt: 6, pose: "point", poseK: smooth((u - ask) / 7) * (1 - 0.7 * back), look: -0.5, gaze: -0.2 }, t);
      const shake = u >= nope - 2 && u < nope + 20 ? Math.sin((u - nope) * 0.8) : 0;
      stand(cam, out, 12, AIDE, "aide", [EVE[0] - 0.86, 0, -1.02], { back: true, pose: "point", poseK: back, headTilt: 14 * shake, tilt: -6 * back }, t); flipLast(); // a hand up: no
      break;
    }
    case 24: case 25: {
      const k = base === 24 ? smooth((u - 2) / 26) : 1 - smooth((u - 2) / 13);
      const dx = EVE[0] - 6.0;
      stand(cam, out, 10, hicks(0.55), "h55", [dx, 0, 0], { expr: base === 24 ? "pained" : "dazed", sag: (base === 24 ? 1.5 * k : 0.25 + 1.25 * k), tilt: base === 24 ? 12 * k : 6 + 6 * Math.sin(u * 0.15), gaze: -0.5, pose: base === 24 ? "offer" : undefined, poseK: base === 24 ? k : 0 }, t);
      const lift = base === 25 ? 1 : smooth((u - 28) / 8);
      const inK = base === 25 ? 0 : 1 - smooth((u - 16) / 11); // they walk in from outside the frame
      if (base === 25 || u > 16) { const sagNow = base === 24 ? 1.5 * k : 0.25 + 1.25 * k, off2 = 0.67 + 1.0 * inK, gy = 0.42 * sagNow; stand(cam, out, 12, AIDE, "aide", [dx + 0.654 * off2 + 0.4, 0, -0.756 * off2], { facing: 1, expr: "stern", pose: "grip", poseK: lift, gripY: gy, look: 0.4, tilt: 4 * lift }, t); flipLast(); stand(cam, out, 11, LUCAS, "lucas", [dx - 0.654 * off2 - 0.28, 0, 0.756 * off2], { facing: 1, expr: "neutral", pose: "grip", poseK: lift, gripY: gy, look: 0.4, tilt: 4 * lift }, t); }
      break;
    }
    case 26: {
      // side on: Hicks shuffles; the other runner comes up from behind on the near side and passes him
      const hd = RUN * 0.3 * u, hx = EVE[0] - 9.2 - hd;
      const ld = RUN * 1.15 * u, lx = EVE[0] - 7.0 - ld, past = lx < hx;
      runner(cam, out, 10, hicks(0.6), "h6", hx, 0.2, -1, hd, t, past ? "shock" : "dazed", 0.8, 1, 6);
      runner(cam, out, 1, LORZ, "lorz", lx, -0.45, -1, ld, t, "grin", 1.25);
      out.fx.push({ key: "sw", cw: 100, ch: 100, draw: (p) => fxSweat(p), x: hx + 0.2, y: 1.8, z: 0.2, w: 0.09, h: 0.09 });
      break;
    }
    case 49: { // "looking brand new": the runner, big, bright, grinning; Hicks soft behind him
      out.places.push(person(cam, { i: 1, o: LORZ, okey: "lorz" }, EVE[0] - 11.62 - 0.006 * u, 0, -0.7, { side: false, mirror: false }, { mode: "march", phase: q((u * 0.055) % 1, 24), expr: u < 16 ? "grin" : "laugh", look: u < 16 ? -0.7 : 0, blink: lidAt(t, 1), lift: 40, wave: u > 14 && u < 30 ? q(Math.sin((u - 14) * 0.4), 8) : undefined }, {}, 1)); // a glance back at Hicks, then one cheeky wave
      blob(out, EVE[0] - 11.62, 0, -0.7);
      out.places.push(person(cam, { i: 10, o: hicks(0.6), okey: "h6" }, EVE[0] - 8.9, 0, -0.15, { side: false, mirror: false }, { mode: "stand", expr: "shock", tilt: 10, sag: 0.3, blink: lidAt(t, 10) }, {}, 1));
      break;
    }
    case 27: { // Hicks watches him go (screen right), stops dead, then the knees give
      const col = smooth((u - W(76) + 6) / 16), see = smooth(u / 8);
      stand(cam, out, 10, hicks(0.65), "h65", [EVE[0] - 10.0, 0, 0], { facing: -1, expr: u < 8 ? "dazed" : "shock", look: 0.9 * see, tilt: 4 + 16 * col, sag: 1.4 * col, headTilt: -6 * col, pose: "point", poseK: smooth((u - 10) / 8) * (1 - col) }, t);
      runner(cam, out, 1, LORZ, "lorz", EVE[0] - 10.7 - RUN * 1.35 * u, 0.9, -1, RUN * 1.35 * u, t, "grin", 1.4);
      break;
    }
    case 7: { // the cheat: cramps, then he climbs into the car
      const cl = 6, up = smooth((u - cl) / 14), inCar = u > cl + 14;
      if (!inCar) stand(cam, out, 1, LORZ, "lorz", [1.5 + up * 0.07, up * 0.31 + 0.22 * Math.sin(Math.PI * up), -0.55 + up * 1.3], { expr: u < cl ? "pained" : "grin", tilt: (1 - up) * -14, sag: (1 - up) * 0.3, pose: "hips", poseK: 1 - up }, t);
      else seated(cam, out, 1, LORZ, "lorz", 1.57, 0.75, { expr: "grin" }, t, 0.92);
      seated(cam, out, 2, DRIVER, "driver", 0.55, 0.75, { expr: "smile", wave: u < cl ? q(Math.sin(u * 0.4), 8) : undefined }, t);
      runner(cam, out, 3, SORGE[1], "r1", 5.0 - RUN * u, 2.4, -1, RUN * u, t, "pained");
      break;
    }
    case 51: { // "but he can barely run": seen from the far side, staggering, the legs following the distance really covered
      const d = RUN * 0.6 * u, x = EVE[0] - 28 - d, k = Math.sin(u * 0.2);
      runner(cam, out, 10, hicks(0.45), "h45", x, 0, -1, d, t, "pained", 0.75, 1, 8 * k);
      sweat(out, x, 1.72, 0, u, 1, 0.09);
      break;
    }
    case 52: { // he sets off again: from behind, down the road, the aide cheering him on in the foreground
      const go = smooth((u - 3) / 10), d = RUN * 1.15 * Math.max(0, u - 4) * go, x = EVE[0] - 0.1 - d;
      out.places.push(person(cam, { i: 10, o: hicks(0.6), okey: "h6" }, x, 0, 0.3, { side: false, mirror: false }, { mode: "march", phase: q(((d / 1.6) % 1 + 1) % 1, 24), back: true, blink: 0, lift: 40 }, {}, 1));
      blob(out, x, 0, 0.3);
      stand(cam, out, 12, AIDE, "aide", [EVE[0] + 0.55, 0, 1.25], { facing: 1, expr: "grin", pose: "cheer", poseK: q(0.7 + 0.3 * Math.sin(u * 0.5), 8), look: -0.5 }, t);
      break;
    }
    case 47: { // the aide, turned to Hicks, tells him: that man is out. Hicks looks at him, his head comes up, then the smile
      const told = W(93), k = smooth((u - told) / 8), up = smooth((u - told + 6) / 10);
      stand(cam, out, 10, hicks(0.55), "h55", [EVE[0] - 0.1, 0, 0.35], { facing: -1, expr: k > 0.5 ? "relief_open" : "dazed", sag: 0.5 * (1 - up), tilt: 9 * (1 - up), headTilt: -6 * (1 - up), look: 0.7, gaze: 0.3 * up }, t);
      stand(cam, out, 12, AIDE, "aide", [EVE[0] - 0.52, 0, -0.66], { facing: 1, expr: "grin", pose: "point", poseK: smooth((u - 4) / 7), look: 0.8, tilt: 6 + 3 * Math.sin(u * 0.3) }, t); flipLast();
      break;
    }
    case 29: {
      steam(out, EVE[0] + 6.6, 1.0, u + 40);
      const pour = smooth((u - 3) / 6) * (1 - smooth((u - 20) / 6));
      stand(cam, out, 12, AIDE, "aide", [EVE[0] + 6.62, 0, -0.35], { expr: "neutral", prop: "hold", holdDrop: q(smooth((u - 20) / 6), 16), gaze: -0.2, look: 0.5 }, t);
      stand(cam, out, 10, hicks(0.75), "h75", [EVE[0] + 6.29, 0, 0.32], { expr: pour > 0.35 ? "gulp" : u >= 22 && u < 34 ? "shock" : "dazed", sag: 0.3, tilt: 6 * (1 - pour), headTilt: 0, sip: "bottle", sipAng: 100, sipK: q(pour, 24), sipOut: q(smooth((u - 20) / 6), 16) }, t); // behind the bottle, mouth open on it
      break;
    }
    case 30: {
      const k = Math.sin(u * 0.16);
      stand(cam, out, 10, hicks(0.8), "h8", [EVE[0] - 14, 0, 0], { expr: "dazed", tilt: 6 * k, headTilt: 5 * k, look: k * 0.6 }, t);
      break;
    }
    case 31: {
      const a = q(smooth((u - 14) / 36), 24), k = Math.sin(u * 0.13);
      out.places.push(person(cam, { i: 10, o: hicks(0.8), okey: "h8" }, EVE[0] - 14, 0, 0, { side: false, mirror: false }, { mode: "stroll", phase: q((u * 0.03) % 1, 24), expr: "dazed", tilt: 8 * k, blink: lidAt(t, 10), lift: 26 }, {}, 1));
      blob(out, EVE[0] - 14, 0, 0);
      out.fx.push({ key: `bub${a}`, cw: 600, ch: 520, draw: (p) => fxBubble20(p, a), x: EVE[0] - 14.3, y: 2.72, z: -0.1, w: 1.55, h: 1.34 });
      break;
    }
    case 48: { // he reaches the stadium: the stand on its feet
      crowd(cam, out, t, u, "clap", -2);
      const d = RUN * 0.55 * u, x = STAD[0] + 7 - d;
      out.places.push(person(cam, { i: 10, o: hicks(0.85), okey: "h85" }, x, 0, STAD[2], { side: false, mirror: false }, { mode: "march", phase: q(((d / (1.6 * 0.85)) % 1 + 1) % 1, 24), back: true, tilt: 7 * Math.sin(u * 0.15), blink: 0, lift: 30 }, {}, 1)); // from behind, staggering toward the line
      blob(out, x, 0, STAD[2]);
      break;
    }
    case 32: { // he crosses the line, the aide catches him, hats in the air
      crowd(cam, out, t, u, u > W(123) ? "cheer" : "clap");
      if (u > W(123)) hatRain(out, u - W(123));
      const stop = Math.max(14, W(123)), d = Math.min(u, stop) * 0.05;
      if (u < stop) runner(cam, out, 10, hicks(0.9), "h9", STAD[0] + 1.0 - d, STAD[2], -1, d, t, "dazed", 0.7);
      else stand(cam, out, 10, hicks(0.9), "h9", [STAD[0] + 1.0 - d, 0, STAD[2]], { expr: "dazed", sag: 0.5 + 0.7 * smooth((u - stop - 6) / 14), tilt: 9 + 8 * smooth((u - stop - 6) / 14) }, t);
      // the aide steps in and his hand lands on Hicks's shoulder before the knees go
      const catchK = smooth((u - stop + 4) / 8);
      stand(cam, out, 12, AIDE, "aide", [STAD[0] - 1.3 + 0.5 * catchK, 0, STAD[2] + 0.2], { expr: "nervous", pose: "grip", poseK: catchK, gripY: 0.25 + 0.3 * smooth((u - stop - 6) / 14), look: 0.5, tilt: 5 * catchK }, t); flipLast();
      break;
    }
    case 33: { // the trophy is held out to him; he tries, the arm falls, he slumps
      const cx = STAD[0] - 10.4, cz = STAD[2] + 6.4, tryA = W(132), tryB = W(135) + 8, slump = smooth((u - tryB) / 12);
      out.places.push(person(cam, { i: 10, o: hicks(0.9), okey: "h9" }, cx, 0.5, cz, { side: false, mirror: false }, { mode: "sit", expr: u > tryB ? "pained" : "dazed", tilt: 6 + 4 * Math.sin(u * 0.14) + 16 * slump, headTilt: 6 * Math.sin(u * 0.2), blink: lidAt(t, 10), gaze: -0.3, reachK: q(smooth((u - tryA) / 10) * (1 - smooth((u - tryB + 8) / 8)), 12) }, {}, 1));
      stand(cam, out, 12, AIDE, "aide", [cx + 0.42, 0.24, cz + 0.95], { expr: "nervous", prop: "sponge", look: 0.6, tilt: 6 * Math.sin(u * 0.5) }, t);
      const go = smooth((u - W(127)) / 10);
      stand(cam, out, 14, OFFICIAL, "off", [cx - 0.93 - 0.35 * (1 - go) - 0.3 * slump, 0.24, cz - 0.1], { facing: 1, expr: u < tryB ? "smile" : "nervous", pose: "offer", poseK: 0.5 + 0.5 * go, look: 0.5 }, t); flipLast();
      (out.props ??= []).push({ kind: "trophy", x: cx - 0.52 - 0.35 * (1 - go) - 0.3 * slump, y: 0.9, z: cz - 0.16 });
      for (let k = 0; k < 12; k++) { const r2 = k >= 6, fk2 = (k + 3) % FOLK1904.length; stand(cam, out, 70 + k, FOLK1904[fk2], `f${fk2}`, [cx - 3.0 + (k % 6) * 1.15 + (r2 ? 0.55 : 0), r2 ? 1.1 : 0.5, cz + (r2 ? 3.0 : 2.0)], { expr: (k === 1 || k === 4) && u > tryB + 4 ? "shock" : k % 3 ? "neutral" : "smile_closed", pose: k === 1 && u > tryB + 6 ? "armsUp" : undefined, poseK: smooth((u - tryB - 6) / 6) }, t); } // only two witnesses react, late
      break;
    }
    case 38: { // at his desk, pleased with himself; his finished book lies in front of him
      out.places.push(person(cam, { i: 11, o: LUCAS, okey: "lucas" }, DESK[0], 0.12, DESK[2] + 0.85, { side: false, mirror: false }, { mode: "stand", expr: u > 45 ? "smile_closed" : "neutral", gaze: u > 14 ? -0.6 : 0, look: 0.2, pose: "grip", poseK: smooth((u - 20) / 10), gripY: 1.25, blink: lidAt(t, 11), tilt: 6 * smooth((u - 14) / 10), headTilt: u > 45 ? 6 * smooth((u - 45) / 8) : 0 }, {}, 1));
      out.fx.push({ key: "cover", cw: 900, ch: 1200, draw: (p) => fxCover(p), x: DESK[0] - 0.3, y: 0.822, z: DESK[2] + 0.04, w: 0.3, h: 0.4, flat: true, rot: Math.PI });
      break;
    }
    case 39: {
      out.fx.push({ key: "cover", cw: 900, ch: 1200, draw: (p) => fxCover(p), x: DESK[0] + 0.08, y: 0.822, z: DESK[2] - 0.32, w: 0.3, h: 0.4, flat: true, rot: Math.PI });
      break;
    }
    case 41: {
      const n = QUOTE.filter((_, i) => u >= WF[152 + i] - sh.a).length;
      out.fx.push({ key: `page${n}`, cw: 900, ch: 1200, draw: (p) => fxPage(p, n), x: DESK[0] - 0.45, y: 0.822, z: DESK[2] - 0.6, w: 0.42, h: 0.56, flat: true, rot: Math.PI });
      // the quill's tip sits on the last letter written; it only wiggles while a word is being written
      const last = Math.max(0, n - 1), g = MEASURE();
      let lx = 90, ly = 470;
      QUOTE_LINES.forEach((line, li) => line.forEach((i, k) => { if (i === last) { ly = 470 + li * 140; lx = 90 + g.measureText(line.slice(0, k + 1).map((j) => QUOTE[j]).join(" ")).width; } }));
      const since = u - (WF[152 + last] - sh.a), wg = n > 0 && since < 14 ? 8 * Math.sin(u * 1.1) : 0, dip = n > 0 && since < 14 ? 0 : 0.012;
      out.fx.push({ key: "quill", cw: 200, ch: 400, draw: (p) => fxQuill(p), x: DESK[0] - 0.45 + ((450 - lx - wg) / 900) * 0.42 - 0.074, y: 0.835, z: DESK[2] - 0.6 + ((600 - ly) / 1200) * 0.56 + 0.042 + dip, w: 0.05, h: 0.17, rot: -1.05 });
      break;
    }
    case 60: { // the thumbnail: Lucas tipping the rat-poison vial into Hicks's mouth, Hicks wide-eyed, the gold trophy in front
      const hx = EVE[0] + 0.25, hz = 0.55;
      stand(cam, out, 11, LUCAS, "lucas", [EVE[0] + 0.72, 0, 0.02], { expr: "smile_closed", prop: "hold", look: 0.5, blink: 0 }, 0);
      out.places.push(person(cam, { i: 10, o: hicks(0.45), okey: "h45" }, hx, 0, hz, { side: false, mirror: false }, { mode: "stand", expr: "shock", sag: 0.3, blink: 0, sip: "vial" }, {}, 1));
      sweat(out, hx - 0.33, 1.72, hz, 2, 1, 0.09);
      (out.props ??= []).push({ kind: "trophy", x: EVE[0] - 0.22, y: 0.82, z: -0.62, scale: 0.95 });
      break;
    }
    case 42: {
      const cx = STAD[0] - 10.4, cz = STAD[2] + 6.4, a = q((u * 0.05) % 1, 8);
      out.places.push(person(cam, { i: 10, o: hicks(0.9), okey: "h9" }, cx, 0.5, cz, { side: false, mirror: false }, { mode: "sit", expr: "dazed", tilt: 16 + 4 * Math.sin(u * 0.1), headTilt: 5 * Math.sin(u * 0.13), blink: lidAt(t, 10), gaze: 0 }, {}, 1));
      out.fx.push({ key: `stars${a}`, cw: 300, ch: 300, draw: (p) => fxStars(p, a), x: cx - 0.02, y: 1.6, z: cz - 0.45, w: 0.36, h: 0.36 });
      (out.props ??= []).push({ kind: "trophy", x: cx + 0.5, y: 0.92, z: cz - 0.22 }); // standing on the chair's armrest
      break;
    }
  }
  return out;
};
