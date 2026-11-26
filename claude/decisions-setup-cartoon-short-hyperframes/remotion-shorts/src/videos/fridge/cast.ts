import type { LName } from "./lights";
// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxGlint, fxStars, fxHat, fxDrops, fxCrash, fxBurst, fxShock, fxDust, fxPuff, fxArrowGo, Outfit, Expr, FrontOpts, SideOpts, Pose } from "./toon";
import { FPS, S, V3, clamp01, smooth, WU, WF, FRIDGE, HERO, FH, FD, FW, BACK_Z, door1At, door2At, heatAt, pop, K as KS, camAt, glide as glide2, XRAY, GARAGE, FRIDGE2, WIN_X0, WIN_X1, WIN_Y0, WIN_Y1 } from "./story";
import { fxQuestion, fxHalo, fxCreakLines as fxCreakLinesF } from "./framfx";
import { fxCat, fxMist, fxFlake, fxHeat, fxHotStar, fxColdStar, fxDrop, fxShockLines, fxGlowSoft, fxSunFace, fxBroom, fxTimer, fxNewspaper, fxZzz, fxButterSplat, fxYDrop, fxMark, fxBill, fxConf, fxBulbIdea, fxPulse, fxCrumb, fxWallet, fxXray, fxRays } from "./fridgefx";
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
let LNAME: LName = "day";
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
const CONTACT: Record<LName, [number, number, number]> = { summer: [0.18, 0.2, 0.34], day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], lamp: [0.2, 0.2, 0.32], heat: [0.22, 0.2, 0.32], dusk: [0.2, 0.18, 0.34], night: [0.16, 0.18, 0.34], storm: [0.2, 0.2, 0.32], snow: [0.3, 0.36, 0.52] };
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
// ---------------- the fridge short, shot by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
/** him: stout, white vest stained with sweat, orange shorts, bare arms and legs, flip-flops, a quiff and a moustache */
const HERO_O: Outfit = { jacket: "#f7f4ec", pants: "#f08a2c", boots: "#3fa8c8", hat: "hair", hair: "#4a2c1a", moustache: "#4a2c1a", skin: "#f5c9a0", limb: "#f5c9a0", shorts: "#f08a2c", build: "stout", trim: "#e8dcc0", vest: true, hairCut: 0.27 };
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  blob(out, p[0], p[1], p[2], scale);
};
const K = (u: number, u0: number, n: number) => smooth((u - u0) / n);
const F1 = FRIDGE, H = HERO;
/** standing head height minus sitting head height of the hero card (m): the tuck keeps his head still, then settles */
const SIT_DROP = 0.4;
/** the door opening of fridge 1 (centre, front plane) */
const DOOR_C: V3 = [F1[0], 0.75, F1[2] + FD / 2 + 0.02];
/** cold mist pouring out of an open fridge and rolling over the floor toward +z: one puff every 3 frames, each lives 45 */
const mist = (out: Stage, f: number, c: V3, amount: number, n = 16, spread = 0.32, ymax = 1.0) => {
  if (amount <= 0.02) return;
  for (let k = 0; k < n; k++) {
    const born = Math.floor(f / 3) * 3 - k * 3, age = f - born; if (age < 0 || age > 45) continue;
    const s = born * 0.37, x0 = c[0] + spread * Math.sin(s * 7.1), y0 = 0.2 + ymax * hh(born, 4), life = age / 45;
    const y = Math.max(0.15, y0 - 0.9 * life * life - 0.1 * life), z = c[2] + 0.12 + 1.3 * life + 0.3 * life * hh(born, 5), w = 0.5 + 1.0 * life;
    const a = q(Math.min(1, 1.3 * amount * Math.min(1, age / 6) * (1 - life) ** 0.9), 6); if (a <= 0) continue;
    out.fx.push({ key: `mist${born % 5}|${a}`, cw: 256, ch: 256, draw: (p) => fxMist(p, born % 5, a), x: x0 + 0.2 * life * Math.sin(s), y, z, w, h: w * 0.75, soft: true });
  }
};
/** heat ripples rising from the gap between the fridge's back and the wall, plus the hot glow on the wall */
const heatRise = (out: Stage, f: number, amount: number, c: V3 = [F1[0], 0, BACK_Z + 0.28]) => {
  if (amount <= 0.05) return;
  const a = q(Math.min(1, amount), 6);
  for (let k = 0; k < 3; k++) { const ph = q(((f * 0.02 + k / 3) % 1), 12); out.fx.push({ key: `heat${ph}|${a}`, cw: 200, ch: 400, draw: (p) => fxHeat(p, ph, a), x: c[0] - 0.3 + k * 0.3, y: FH - 0.1 + 0.5 * ((f * 0.01 + k / 3) % 1), z: c[2], w: 0.5, h: 1.0, soft: true }); }
  out.fx.push({ key: `glowR|${a}`, cw: 300, ch: 300, draw: (p) => fxGlowSoft(p, [255, 110, 40], 0.75 * a), x: c[0], y: 1.0, z: BACK_Z + 0.06, w: 2.2, h: 2.6, soft: true });
};
/** a sweat drop that pops off a head and falls: born at frame f0 at head point h (world), flying sideways sd */
const sweat = (out: Stage, f: number, f0: number, hp: V3, sd: number, k = 0) => {
  const n = f - f0; if (n < 0 || n > 20) return;
  const x = hp[0] + sd * 0.012 * n, y = hp[1] + 0.03 * n - 0.0045 * n * n, s = 0.09 * Math.min(1, n / 3 + 0.3);
  out.fx.push({ key: "drop", cw: 100, ch: 100, draw: fxDrop, x, y, z: hp[2] + 0.05, w: s, h: s, rot: -sd * 0.4 + k * 0.1 });
};


// ---- shorthands for shots 2-22 ----
/** an effect card */
const P = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h = w, rot = 0, soft = false, flat = false) => { out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft, flat }); };
/** the hero standing (or sitting) at p: returns his placement (to mirror or tint) */
const hero = (cam: CamInfo, out: Stage, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  const o = Object.fromEntries(Object.entries(fo).filter(([, v]) => v !== undefined)) as FrontOpts;
  stand(cam, out, 1, HERO_O, "hero", p, o, t, scale);
  return out.places[out.places.length - 1];
};
/** a ray burst popping at u0 (12 frames): gold = win, red-orange = heat, cyan = cold */
const burst = (out: Stage, u: number, u0: number, c: V3, size: number, col: string, n = 12) => { const k = u - u0; if (k < 0 || k >= n) return; const s = q(k / n, 12); P(out, `burst${col}|${s}`, 500, 500, (p) => fxRays(p, s, col), c[0], c[1], c[2], size * (0.6 + 0.6 * s), size * (0.6 + 0.6 * s), k * 0.03, true); };
/** a four-point sparkle on a shiny thing, from u0 for n frames */
const glint = (out: Stage, u: number, u0: number, c: V3, size: number, n = 10) => { const k = u - u0; if (k < 0 || k >= n) return; const s = q(k / n, 10); P(out, `glint${s}`, 200, 200, (p) => fxGlint(p, s), c[0], c[1], c[2], size, size, 0.4); };
/** a "!" or "?" that pops at u0 and keeps wobbling */
const mark = (out: Stage, u: number, u0: number, ch: string, c: V3, size: number) => { if (u < u0) return; const a = q(clamp01((u - u0) / 7), 10); P(out, `qm${ch}${a}`, 300, 400, (p) => fxQuestion(p, a, ch), c[0], c[1], c[2], size, size * 1.33, 0.15 + 0.06 * Math.sin(u * 0.7)); };
/** snowflakes bursting out of an opening at u0 */
const flakes = (out: Stage, f: number, u: number, u0: number, c: V3, n = 10) => { const m0 = u - u0; if (m0 < 0) return; for (let k = 0; k < n; k++) { const m = m0 - (k % 4); if (m < 0 || m > 26) continue; const a = (k / n) * Math.PI * 2, v = 0.03 + 0.02 * hh(k, 8); P(out, `flake${k % 3}`, 120, 120, (p) => fxFlake(p, k % 3), c[0] + Math.cos(a) * v * m * 1.3, c[1] + Math.sin(a) * v * m - 0.0012 * m * m, c[2] + 0.15 + 0.02 * m, 0.08, 0.08, m * 0.2 + f * 0); } };
/** steam squiggles rising off a hot head */
const steam = (out: Stage, f: number, hd: V3, a: number) => { const st = q(Math.min(1, a), 4); for (let k = 0; k < 2; k++) { const ph = q(((f * 0.05 + k / 2) % 1), 8); P(out, `steamH${ph}|${st}`, 200, 400, (p) => fxHeat(p, ph, st), hd[0] - 0.1 + k * 0.2, hd[1] + 0.35, hd[2], 0.24, 0.5, 0, true); } };

/** where world point C falls on a standing card at p (it faces the camera about y), in the card's 600 x 1000 design units:
 *  the hand target for FrontOpts.handAt / SideOpts.hand, so a hand lands on a prop */
const onCard = (cam: CamInfo, p: V3, C: V3, scale = 1, mirror = false): [number, number] => {
  const O = cam.pos, fx0 = O.x - p[0], fz0 = O.z - p[2], fl = Math.hypot(fx0, fz0) || 1, fx = fx0 / fl, fz = fz0 / fl;
  const den = (C[0] - O.x) * fx + (C[2] - O.z) * fz, tt = den ? ((p[0] - O.x) * fx + (p[2] - O.z) * fz) / den : 1;
  const X: V3 = [O.x + tt * (C[0] - O.x), O.y + tt * (C[1] - O.y), O.z + tt * (C[2] - O.z)], dx = (X[0] - p[0]) * cam.right.x + (X[2] - p[2]) * cam.right.z;
  return [300 + (mirror ? -dx : dx) / SU / scale, 975 - (X[1] - p[1]) / SU / scale];
};
/** a point on an effect card (centre c, screen rotation rot), offset (lx, ly) metres along the card's own axes */
const cardPt = (cam: CamInfo, c: V3, rot: number, lx: number, ly: number): V3 => { const a = lx * Math.cos(rot) - ly * Math.sin(rot), b = lx * Math.sin(rot) + ly * Math.cos(rot); return [c[0] + a * cam.right.x, c[1] + b, c[2] + a * cam.right.z]; };
/** a power cord between two world points: a dark stretched card lying along their on-screen direction */
const cordFx = (out: Stage, cam: CamInfo, A: V3, B: V3, w = 0.03, sag = 0) => {
  // project both ends onto the plane through their midpoint facing the lens, so the card's ends land exactly on them
  const O = cam.pos, M = new THREE.Vector3((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2), fw = M.clone().sub(O).normalize(), dm = M.clone().sub(O).dot(fw);
  const pr = (P0: V3) => { const v = new THREE.Vector3(...P0).sub(O); return O.clone().add(v.multiplyScalar(dm / Math.max(1e-3, v.dot(fw)))); };
  const a = pr(A), b = pr(B), up = new THREE.Vector3().crossVectors(cam.right, fw).normalize().negate(), dv = b.clone().sub(a), dx = dv.dot(cam.right), dy = dv.dot(up), len = Math.hypot(dx, dy);
  if (len < 0.01) return; const h = Math.max(w, sag + w), c = a.clone().add(b).multiplyScalar(0.5), hp = 64 * h / w;
  P(out, `cord|${q(sag / w, 4)}`, 256, Math.round(32 * h / w), (p) => { const y0 = 16, y1 = 16 + (hp - 32) * 1.6; p.stroke([[6, y0], [128, y1], [250, y0]].map(([x, y], i, arr) => i === 1 ? [x, y] : [x, y]) as [number, number][], 12, "#26242c"); }, c.x, c.y - (h - w) / 2, c.z, len, h, Math.atan2(dy, dx)); };
const ry = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
/** the spare's main-door handle in the world (mirrored group, yaw -0.35, door open by ang) */
const f2Handle = (ang: number): V3 => { const h = ry([FW - 0.07, 1.01, 0.1], -ang), l: V3 = [-(-FW / 2 + h[0]), 0.06 + h[1], FD / 2 + h[2]], w = ry(l, -0.35); return [FRIDGE2[0] + w[0], w[1], FRIDGE2[2] + w[2]]; };
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const sh = S(id), base = sh.base;
  LNAME = sh.light;
  const t = f / FPS, u = f - sh.a, out: Stage = { places: [], fx: [] };
  findSun(cam, SUN);
  const W = (w: number) => WU(id, w);
  const head: V3 = [H[0], 1.72, H[2]];
  switch (base) {
    case 1: { // he yanks the door; HEATED: the back of the fridge flares; FRIDGE: the cold bursts out; the cat on top, eyes popping
      // the acting arc (Gavri): happy and carefree while he yanks the door; on HEATED (w1) the heat hits him: eyes pop, jaw drops,
      // arms fly up, he jolts back, turns red, sweat bursts off him, steam rises; then he stays dismayed, slumped, dripping
      const hit = W(1) - 1, yank = u < hit, jolt = u >= hit && u < hit + 10 ? Math.sin((u - hit) * 0.9) * Math.exp(-(u - hit) / 5) : 0;
      const shockK = K(u, hit, 3), slump = K(u, hit + 22, 12), tr = u >= hit && u < hit + 18 ? 0.01 * Math.sin(u * 3.1) : 0;
      stand(cam, out, 1, HERO_O, "hero", [H[0] + tr + 0.04 * jolt, H[1], H[2] + 0.06 * shockK], {
        expr: yank ? "grin" : u < hit + 24 ? "shock" : "pained", facing: 1, look: yank ? 0.6 : 0.2,
        pose: yank ? "grip" : slump > 0.5 ? "shrug" : "armsUp", poseK: yank ? 1 : slump > 0.5 ? 0.6 * slump : shockK,
        ...(!yank && u < hit + 24 ? { blink: 0 } : {}), gripY: 0.85, tilt: yank ? 8 - 4 * (u / hit) : -9 * shockK * (1 - slump) + 3 * slump + 4 * jolt, headTilt: yank ? 2 : -5 * (1 - slump) + 6 * slump, sag: 0.3 * slump }, t);
      const me = out.places[out.places.length - 1];
      me.mirror = true; // drawn facing right, mirrored: he faces the fridge (screen left), the gripping arm reaches the handle
      if (!yank) me.tint = [1, 0.42, 0.28, q(0.45 * shockK, 10)]; // the heat turns him red in 3 frames
      // the heat hits: a burst of sweat off his head, shock lines and a "!" over him, steam squiggles rising off him
      for (let k = 0; k < 8; k++) sweat(out, f, sh.a + hit + (k % 4), [head[0] + (k % 2 ? 0.12 : -0.12), head[1] + 0.02 * (k % 3), head[2]], k % 2 ? 1.3 : -1.3, k);
      for (let k = 0; k < 4; k++) sweat(out, f, sh.a + hit + 26 + k * 9, [head[0] + (k % 2 ? 0.1 : -0.1), head[1] - 0.05, head[2]], k % 2 ? 1 : -1, k);
      if (!yank) { const s2 = q(clamp01((u - hit) / 5), 5); if (u < hit + 26) out.fx.push({ key: `shockL${s2}`, cw: 400, ch: 400, draw: (p) => fxShockLines(p, s2), x: head[0], y: head[1] + 0.02, z: head[2] + 0.05, w: 0.62, h: 0.62 });
        const a2 = q(clamp01((u - hit) / 7), 10); out.fx.push({ key: `qm!${a2}`, cw: 300, ch: 400, draw: (p) => fxQuestion(p, a2, "!"), x: head[0] - 0.24, y: head[1] + 0.2, z: head[2] + 0.12, w: 0.13, h: 0.17, rot: 0.2 + 0.05 * Math.sin(u * 0.7) });
        const st = q(Math.min(1, (u - hit) / 6), 4); for (let k = 0; k < 2; k++) { const ph = q(((f * 0.05 + k / 2) % 1), 8); out.fx.push({ key: `steamH${ph}|${st}`, cw: 200, ch: 400, draw: (p) => fxHeat(p, ph, st), x: head[0] - 0.1 + k * 0.2, y: head[1] + 0.35, z: head[2], w: 0.24, h: 0.5, soft: true }); } }
      // the yank: speed streaks trailing the door's free edge for the first frames
      if (u < 12) for (let k = 0; k < 4; k++) { const a = door1At(f) - 0.08 * k, ex = F1[0] - FW / 2 + 0.78 * Math.cos(a), ez = F1[2] + FD / 2 + 0.78 * Math.sin(a); out.fx.push({ key: "streak", cw: 64, ch: 256, draw: (p) => p.line([[32, 20], [32, 236]], "#ffffff", 14), x: ex + 0.05 * k, y: 0.5 + 0.28 * k, z: ez - 0.04 * k, w: 0.05, h: 0.3, rot: 1.2, soft: false }); }
      // the cold: mist from the moment the door opens, a cold star and flakes on FRIDGE
      mist(out, f, DOOR_C, Math.min(1, door1At(f) / 1.2) * (u > W(8) - 2 ? 1.2 : 0.85), 16);
      { const n = u - W(8) + 2; if (n >= 0 && n < 12) { const s = q(n / 12, 12); out.fx.push({ key: `hotStar${s}`, cw: 300, ch: 300, draw: (p) => fxHotStar(p, s), x: F1[0] + 0.5, y: FH + 0.1, z: F1[2] - 0.15, w: 0.5 + 1.1 * s, h: 0.5 + 1.1 * s, rot: n * 0.06 }); }
        if (n >= 0) for (let k = 0; k < 12; k++) { const m = n - (k % 4); if (m < 0 || m > 28) continue; const a = (k / 12) * Math.PI * 2, v = 0.035 + 0.02 * hh(k, 8); out.fx.push({ key: `flake${k % 3}`, cw: 120, ch: 120, draw: (p) => fxFlake(p, k % 3), x: DOOR_C[0] + Math.cos(a) * v * m * 1.4, y: 1.0 + Math.sin(a) * v * m - 0.0012 * m * m, z: DOOR_C[2] + 0.2 + 0.02 * m, w: 0.09, h: 0.09, rot: m * 0.2 }); } }
      // the heat: the coils flare on HEATED (world.ts), a hot star at the back corner, ripples and a red glow on the wall
      heatRise(out, f, heatAt(f));
      { const n = u - W(1) + 3; if (n >= 0 && n < 12) { const s = q(n / 12, 12); out.fx.push({ key: `hotStar${s}`, cw: 300, ch: 300, draw: (p) => fxHotStar(p, s), x: F1[0] + 0.5, y: FH + 0.05 + 0.1 * s, z: F1[2] - 0.15, w: 0.4 + 0.8 * s, h: 0.4 + 0.8 * s, rot: n * 0.08 }); } }
      // the cat asleep on top of the fridge (it is warm up there), eyes popping on FRIDGE, a jump and a "!"
      { const shock = u >= W(8) + 6, jump = shock ? 0.09 * Math.sin(Math.min(Math.PI, (u - W(8) - 6) * 0.35)) : 0, tr = 0.012 * (shock && u < W(8) + 22 ? Math.sin(u * 2.6) : 0);
        const tl = q(((f * 0.02) % 1), 12);
        out.fx.push({ key: `cat${shock ? 2 : 0}|${tl}`, cw: 300, ch: 300, draw: (p) => fxCat(p, shock ? 2 : 0, tl), x: F1[0] + 0.12 + tr, y: FH + 0.2 + jump, z: F1[2] + 0.12, w: 0.42, h: 0.42 });
        if (shock) { const a = q(clamp01((u - W(8) - 6) / 8), 10); out.fx.push({ key: `qm!${a}`, cw: 300, ch: 400, draw: (p) => fxQuestion(p, a, "!"), x: F1[0] + 0.32, y: FH + 0.62 + jump, z: F1[2] + 0.12, w: 0.24, h: 0.32, rot: 0.15 + 0.06 * Math.sin(u * 0.7) });
          const s = q(clamp01((u - W(8) - 6) / 6), 6); out.fx.push({ key: `shockL${s}`, cw: 400, ch: 400, draw: (p) => fxShockLines(p, s), x: F1[0] + 0.12, y: FH + 0.25 + jump, z: F1[2] + 0.14, w: 0.75, h: 0.75 }); } }
      break;
    }
    case 2: { // the hottest day: the sun gloats through the window (HOTTEST), he wilts, fanning with a newspaper; OVEN: framed as if cooking
      const sx = 2.6, sy = 1.72, sz = -6.2, hp = q(pop(u, W(11) - 3, 9), 20);
      P(out, `sun|${q(((u * 0.012) % (Math.PI / 6)), 30)}`, 400, 400, (p) => fxSunFace(p, (u * 0.012) % (Math.PI / 6)), sx, sy, sz, 1.1 + 0.5 * hp, 1.1 + 0.5 * hp, 0.04 * Math.sin(u * 0.2));
      burst(out, u, W(11) - 3, [sx, sy, sz + 0.1], 2.6, "#ffb02e", 12);
      for (let k = 0; k < 3; k++) { const ph = q(((f * 0.03 + k / 3) % 1), 12); P(out, `heat${ph}|0.8`, 200, 400, (p) => fxHeat(p, ph, 0.8), 1.0 + 0.45 * k, 1.25, BACK_Z + 0.25, 0.4, 0.8, 0, true); }
      const H2: V3 = [-0.12, 0, -1.15], hd: V3 = [H2[0], 1.72, H2[2]], cook = u >= W(23) - 3, droop = K(u, W(20) - 6, 10);
      const fan = Math.sin(u * 0.75) * (1 - 0.6 * droop);
      const pc: V3 = [hd[0] + 0.36, 1.32 + 0.05 * fan, hd[2] + 0.08], pr = -0.5 + 0.55 * fan - 0.6 * droop, grip = cardPt(cam, pc, pr, -0.06, -0.16);
      const me = hero(cam, out, H2, { expr: cook ? "dazed" : u < W(19) ? "pained" : "nervous", facing: 1, look: cook ? 0 : -0.3, pose: "offer", poseK: 1, handAt: onCard(cam, H2, grip), tilt: cook ? -4 * droop : 0, headTilt: 6 * droop, sag: 0.25 * droop, gaze: cook ? 0 : u < W(16) + 6 ? 0.4 : 0 }, t);
      if (cook) me.tint = [1, 0.45, 0.25, q(0.4 * K(u, W(23) - 3, 4), 10)];
      P(out, "paper", 200, 260, fxNewspaper, pc[0], pc[1], pc[2], 0.3, 0.39, pr);
      for (let k = 0; k < 7; k++) sweat(out, f, sh.a + 34 + k * 10, [hd[0] + (k % 2 ? 0.12 : -0.12), hd[1], hd[2]], k % 2 ? 1 : -1, k);
      steam(out, f, hd, cook ? 1 : 0.5);
      break;
    }
    case 3: { // seen from inside the fridge: he grips, YANKS (light floods him), PLANTS himself with a hop, arms wide, blissful
      const yk = W(26) - 2, hop = u >= W(32) - 8 && u < W(32) ? Math.sin(((u - W(32) + 8) / 8) * Math.PI) * 0.09 : 0, land = K(u, W(32), 3) * (1 - K(u, W(32) + 5, 6));
      const done = u >= W(32) + 4, wide = K(u, W(33), 8);
      const me = hero(cam, out, [H[0], hop, H[2]], {
        expr: u < yk ? "stern" : u < W(32) - 8 ? "relief_open" : done ? (wide > 0.5 ? "smile_closed" : "laugh") : "grin", facing: 0, look: 0,
        pose: u < yk + 3 ? "grip" : done ? "armsUp" : "cheer", poseK: u < yk + 3 ? 1 : done ? 0.55 + 0.25 * wide : 0.8, gripY: 1.2,
        tilt: u < yk ? -6 : u < yk + 6 ? 10 * Math.sin((u - yk) * 0.6) : 0, sag: 0.2 * land, headTilt: done ? 4 * Math.sin(u * 0.1) : 0 }, t);
      me.tint = [0.75, 0.95, 1.2, q(0.25 * K(u, yk, 4), 10)]; // the fridge light floods him cold blue
      burst(out, u, yk, [H[0], 1.45, H[2] + 0.2], 1.6, "#bff0ff", 10);
      if (u >= W(32)) { const s = q(clamp01((u - W(32)) / 10), 10); P(out, `shockR${s}`, 500, 500, (p) => fxShock(p, s), H[0], 0.02, H[2], 1.2, 1.2, 0, false, true); }
      mist(out, f, DOOR_C, K(u, yk, 8), 14);
      flakes(out, f, u, yk, [H[0] - 0.2, 1.2, H[2] - 0.5], 10);
      break;
    }
    case 4: { // cold mist pours over his toes, he shivers with joy; TEN: the timer to the lens; GLORIOUS: gold halo; WORKS: cheer, gold burst
      const tenU = W(47), gl = W(48), wk = W(51);
      // the timer: from his hand toward the lens on TEN, held there, brought back before WORKS (his hand carries it)
      let TP: V3 | null = null, tk = 0;
      if (u >= tenU - 8 && u < wk - 7) { tk = glide2(clamp01((u - tenU + 8) / 9)) * (1 - glide2(clamp01((u - wk + 13) / 6))); const c = camAt(id, f), hp: V3 = [H[0] + 0.3, 1.25, H[2] + 0.1];
        const dl = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]), aim: V3 = [c.pos[0] + 0.65 * (c.look[0] - c.pos[0]) / dl + 0.04 * cam.right.x, c.pos[1] + 0.65 * (c.look[1] - c.pos[1]) / dl - 0.12, c.pos[2] + 0.65 * (c.look[2] - c.pos[2]) / dl + 0.04 * cam.right.z];
        TP = [hp[0] + (aim[0] - hp[0]) * tk, hp[1] + (aim[1] - hp[1]) * tk, hp[2] + (aim[2] - hp[2]) * tk]; }
      const me = hero(cam, out, [H[0] + (u > 18 && u < 44 ? 0.006 * Math.sin(u * 2.4) : 0), 0, H[2]], {
        expr: u < 18 ? "relief" : u < gl - 2 ? "smile_closed" : u < wk - 2 ? "laugh" : "grin", facing: 0, look: 0.1,
        pose: u < tenU - 6 ? "shrug" : u < wk - 2 ? "offer" : "cheer", handAt: TP && u >= tenU - 8 && u < wk - 7 ? onCard(cam, H, TP) : undefined, poseK: u < tenU - 6 ? 0.3 + 0.2 * Math.sin(u * 0.08) : u < wk - 2 ? K(u, tenU - 6, 5) : pop(u, wk - 3, 7),
        tilt: u < tenU - 6 ? 3 * Math.sin(u * 0.15) : 0, headTilt: u >= gl - 2 && u < wk ? -6 : 0, gaze: u < 40 ? 0.6 : 0 }, t);
      const g = K(u, gl - 3, 5); if (g > 0) me.tint = [1.15, 0.95, 0.45, q(0.3 * g, 10)];
      if (g > 0) P(out, `halo|${q(g, 8)}`, 400, 400, (p) => fxHalo(p, [255, 210, 63], 0.9 * g), H[0], 1.72, H[2] - 0.12, 1.0 + 0.08 * Math.sin(u * 0.2), 1.0 + 0.08 * Math.sin(u * 0.2), 0, true);
      // mist: the pour over his feet (low, dense), plus the door's
      mist(out, f, DOOR_C, 0.25, 6, 0.32, 0.5); mist(out, f, [H[0] - 0.05, 0, H[2] - 0.45], 0.18, 4, 0.35, 0.1); // light: his feet and toes stay readable
      { const u0 = W(41) - 3; if (u >= u0 && u < u0 + 40) for (let k = 0; k < 5; k++) { const n = u - u0, a = q(0.8 * Math.min(1, n / 5) * (1 - n / 40), 6); P(out, `mist${k}|${a}`, 256, 256, (p) => fxMist(p, k, a), H[0] - 0.9 + 0.035 * n + 0.22 * k, 0.07, H[2] + 0.1 - 0.05 * k, 0.5, 0.3, 0, true); } } // POURS: a cold layer rolls across his feet
      flakes(out, f, u, 6, [H[0], 0.12, H[2] + 0.05], 8); for (let k = 0; k < 4; k++) glint(out, u, 10 + k * 7, [H[0] + (k % 2 ? 0.14 : -0.14), 0.06, H[2] + 0.12], 0.1, 8); // frost sparkling on his toes
      // the timer, thrust from his hand to the lens on TEN
      if (TP) { const gq = q(clamp01((u - gl + 3) / 8), 8); P(out, `timer|${gq}`, 300, 300, (p) => fxTimer(p, 10, gq), TP[0], TP[1], TP[2], 0.2 - 0.06 * tk, 0.2 - 0.06 * tk, 0.1 * Math.sin(u * 0.5) * tk); } // the same path as his hand, there and back
      for (let k = 0; k < 5; k++) glint(out, u, gl - 2 + k * 3, [H[0] + 0.35 * Math.cos(k * 1.9), 1.6 + 0.3 * Math.sin(k * 2.3), H[2] + 0.1], 0.18, 9);
      burst(out, u, wk - 3, [H[0], 1.6, H[2] - 0.05], 1.7, "#ffd23f", 12);
      if (u >= wk - 2) mark(out, u, wk - 2, "!", [H[0] + 0.3, 2.05, H[2] + 0.05], 0.22);
      break;
    }
    case 5: { // the clock races; the thermometer: his finger waits, UP: the mercury shoots, his eyes follow; NOT DOWN: he jabs down, it stays, he slumps
      const H5: V3 = [0.68, 0, -1.55], hd: V3 = [H5[0], 1.72, H5[2]], up = W(63), dn = W(65);
      for (let k = 0; k < 3; k++) { const s = q(((u * 0.08 + k / 3) % 1), 10); if (u < 34) P(out, `clockArc${s}`, 300, 300, (p) => fxCreakLinesF(p, s), 1.5, 2.43, BACK_Z + 0.12, 0.62, 0.62, k * 2.1, true); }
      const me = hero(cam, out, H5, { expr: u < up - 3 ? "smile" : u < W(64) ? "shock" : u < dn + 6 ? "nervous" : "pained", facing: 1, look: -0.5,
        pose: u < dn - 2 ? "point" : "shrug", poseK: u < up + 10 ? 0.9 : u < dn - 2 ? 0.9 : Math.max(0.2, 0.9 - 0.7 * K(u, dn + 8, 10)),
        tilt: u >= W(64) - 2 && u < dn + 4 ? 6 * Math.sin((u - W(64)) * 0.9) : 0, gaze: u < up - 4 ? 0.3 : u < W(64) ? -0.7 : u < dn + 4 ? 0.6 : 0.2, sag: 0.25 * K(u, dn + 6, 10), headTilt: 8 * K(u, dn + 6, 10) }, t);
      me.mirror = true;
      if (u >= up) me.tint = [1, 0.5, 0.35, q(0.3 * K(u, up, 4), 10)];
      { const n = u - up + 6; if (n >= 0 && n < 9) glint(out, u, up - 6, [0.27, 1.35 + 0.08 * n, BACK_Z + 0.08], 0.16, 9); }
      burst(out, u, up, [0.36, 1.95, BACK_Z + 0.1], 0.6, "#ff5a2a", 11);
      if (u >= up + 1) mark(out, u, up + 1, "!", [hd[0] - 0.22, hd[1] + 0.22, hd[2] + 0.1], 0.14);
      for (let k = 0; k < 3; k++) sweat(out, f, sh.a + dn + 4 + k * 8, [hd[0] + (k % 2 ? 0.1 : -0.1), hd[1], hd[2]], k % 2 ? 1 : -1, k);
      break;
    }
    case 6: { // ONE: one finger up, a "1"; ENOUGH: a bright idea flashes on his face, a "2" slams in, he grins and turns for the garage
      const one = W(67), en = W(71), go = en + 10;
      const me = hero(cam, out, [H[0] + 0.4 * K(u, go, 14), 0, H[2]], { expr: u < one - 2 ? "pained" : u < en - 2 ? "stern" : "grin", facing: u < go ? 1 : -1, look: u < go ? -0.3 : 0.6,
        pose: u < go ? "point" : "hips", poseK: u < go ? K(u, one - 5, 5) : 0.6, gaze: u < go ? 0.5 : 0, tilt: u < en ? 0 : 5 * Math.sin((u - en) * 0.5) * Math.exp(-(u - en) / 10), back: u >= go + 6 }, t);
      me.mirror = u < go;
      if (u >= one - 2) { const s = u < en - 2 ? "1" : "2", k = pop(u, s === "1" ? one - 2 : en - 2, 7); P(out, `mk${s}|${q(k, 10)}`, 300, 400, (p) => fxMark(p, s, k), H[0] - 0.4, 1.95, H[2] + 0.05, 0.26, 0.35, 0.1 * Math.sin(u * 0.4)); }
      if (u >= en - 3) { const g = q(clamp01((u - en + 3) / 10), 10); if (g < 1) glint(out, u, en - 3, [H[0] - 0.06, 1.78, H[2] + 0.1], 0.3, 10); }
      burst(out, u, en - 2, [H[0] - 0.32, 2.05, H[2]], 0.9, "#ffd23f", 10);
      steam(out, f, [H[0], 1.72, H[2]], 0.4);
      mist(out, f, DOOR_C, 0.7, 10);
      break;
    }
    case 7: { // the garage: he hauls the old fridge, leaning back, straining; dust puffs at its feet; OLD: dust slides off its top, a sheen on the handle
      const x2 = GARAGE[0] + 0.6 - 0.018 * u, z2 = GARAGE[2] - 0.3, hx = x2 - 0.78;
      { const hp7: V3 = [hx, 0, z2 + 0.15]; out.places.push(person(cam, { i: 1, o: HERO_O, okey: "hero" }, hp7[0], 0, hp7[2], { side: true, mirror: false }, {}, { mode: "push", pose: 0.35, expr: u < 8 ? "stern" : "pained", blink: lidAt(t, 1), hand: onCard(cam, hp7, [x2 - 0.4, 1.0, z2 + 0.32]), phase: -(0.018 * u) / 1.3 })); blob(out, hp7[0], 0, hp7[2]); } // side on: his feet stay planted as he walks backwards
      for (let k = 0; k < 6; k++) { const b = Math.floor(u / 4) * 4 - k * 4, n = u - b; if (b < 0 || n > 18) continue; const s = q(n / 18, 9); P(out, `dust${s}|${k % 3}`, 300, 300, (p) => fxDust(p, s, k % 3), x2 + 0.35 + 0.2 * (b % 8 ? 1 : -0.5) + 0.01 * n, 0.08 + 0.008 * n, z2 + 0.25, 0.32 + 0.3 * s, 0.26 + 0.25 * s, 0, true); }
      for (let k = 0; k < 10; k++) { const n = u - W(77) + 4 - k * 2; if (n < 0 || n > 20) continue; P(out, `crumbD${k % 2}`, 60, 60, (p) => fxCrumb(p, k % 2), x2 - 0.3 + 0.07 * k + 0.004 * n, FH + 0.02 - 0.004 * n * n, z2 + 0.3, 0.04, 0.04, n * 0.3); }
      glint(out, u, W(77) - 2, [x2 - 0.25, 1.15, z2 + 0.45], 0.28, 10);
      for (let k = 0; k < 3; k++) sweat(out, f, sh.a + 6 + k * 13, [hx + (k % 2 ? 0.1 : -0.1), 1.62, z2 + 0.15], k % 2 ? 1 : -1, k);
      break;
    }
    case 8: { // the old fridge slides into place beside the first; he grabs its handle, OPENS it; TOO: a second cold burst, his proud grin
      const too = W(85), c2: V3 = [FRIDGE2[0] - 0.13, 0.85, FRIDGE2[2] + 0.36];
      const hp8: V3 = [-0.58, 0, -0.12], me = hero(cam, out, hp8, { expr: u < too - 3 ? "stern" : "laugh", facing: 1, look: 0.6, pose: u < too + 2 ? "grip" : "cheer", poseK: u < too + 2 ? 1 : pop(u, too + 2, 7), handAt: u < too + 2 ? onCard(cam, hp8, f2Handle(door2At(f))) : undefined,
        tilt: u < too + 2 ? 0 : 4 * Math.sin((u - too) * 0.6) * Math.exp(-(u - too) / 8) }, t);
      void me;
      burst(out, u, too - 2, [c2[0], 1.3, c2[2] + 0.1], 1.4, "#bff0ff", 10);
      flakes(out, f, u, too - 3, [c2[0], 1.2, c2[2] + 0.1], 10);
      mist(out, f, DOOR_C, 1, 12); mist(out, f, c2, K(u, too - 4, 6), 12);
      glint(out, u, 3, [F1[0] + 0.32, 1.05, F1[2] + FD / 2 + 0.12], 0.2, 9);
      if (u >= too - 1) mark(out, u, too - 1, "!", [-0.45, 2.1, -0.38], 0.16);
      heatRise(out, f, 0.7);
      break;
    }
    case 9: { // BOTH FREEZERS: two cold bursts and ice cubes; CLIMBS: he hauls himself into the fridge; BUTTER: his foot squelches into it
      const bf = W(88), cl = W(91), bt = W(96), fz1: V3 = [F1[0], 1.55, F1[2] + FD / 2 + 0.15], fz2: V3 = [FRIDGE2[0] - 0.13, 1.55, FRIDGE2[2] + 0.4];
      const climb = K(u, cl - 6, 20), sit = u >= cl + 4, lift9 = 0, comp = sit ? SIT_DROP * (1 - K(u, cl + 4, 7)) : 0, fl9 = u >= bt - 10 && u < bt ? 70 * (u < bt - 4 ? smooth((u - bt + 10) / 6) : 1 - smooth((u - bt + 4) / 4)) : 0;
      const pos: V3 = [-0.35 + (F1[0] - 0.19 + 0.35) * climb, sit ? 0.44 - 0.08 * K(u, bt - 6, 6) + lift9 + comp : 0.22 * Math.sin(climb * Math.PI) + 0.4 * climb, -0.5 + (F1[2] + FD / 2 + 0.24 + 0.5) * climb];
      const me = hero(cam, out, pos, { expr: u < bf + 4 ? "grin" : u < cl - 6 ? "laugh" : u < bt - 1 ? "stern" : u < bt + 14 ? "shock" : "grin", facing: 0, look: u >= bt ? -0.6 : 0,
        mode: sit ? "sit" : "stand", pose: u < cl - 6 ? "armsUp" : sit ? "shrug" : "grip", poseK: u < cl - 6 ? K(u, bf - 6, 6) : sit ? 0.4 : 1, gripY: 0.6,
        gaze: u >= bt - 12 && u < bt + 20 ? -0.8 : 0, tilt: sit ? 0 : 10 * Math.sin(climb * Math.PI), footLift: sit ? [fl9, 0] : undefined }, t, 0.95);
      void me;
      if (u >= cl + 3 && u < cl + 13) { const s = q((u - cl - 3) / 10, 10); P(out, `puff${s}`, 300, 300, (p) => fxPuff(p, s), pos[0], pos[1] + 0.4, pos[2] + 0.1, 0.7, 0.7, 0, true); } // the tuck into the seat
      for (const [c, d] of [[fz1, 0], [fz2, 4]] as [V3, number][]) { burst(out, u, bf - 3 + d, c, 1.2, "#bff0ff", 10); flakes(out, f, u, bf - 3 + d, c, 10);
        for (let k = 0; k < 4; k++) { const n = u - bf + 2 - d - k * 2; if (n < 0 || n > 22) continue; const vy = 0.03 - 0.0045 * n, y = Math.max(0.04, c[1] + 0.03 * n - 0.0035 * n * n); P(out, `cube`, 100, 100, (p) => p.poly([[18, 22], [80, 14], [86, 76], [22, 84]], "#dff6ff", 7), c[0] - 0.15 + 0.1 * k + 0.01 * n, y, c[2] + 0.2 + 0.02 * n, 0.07, 0.07, n * 0.4 * (k % 2 ? 1 : -1)); void vy; } }
      mist(out, f, DOOR_C, u >= bt - 8 && u < bt + 8 ? 0.3 : 1.1, 14, 0.32, u > W(89) ? 0.25 : 1); mist(out, f, [FRIDGE2[0] - 0.13, 0.85, FRIDGE2[2] + 0.36], 0.9, 10);
      // the butter: in the door bin, squelched on BUTTER, yellow drops arc out
      const bp: V3 = [-1.6, 0.4, -0.86];
      if (u >= bt - 2) { const s = q(clamp01((u - bt + 2) / 8), 8); P(out, `bsplat${s}`, 300, 200, (p) => fxButterSplat(p, s), bp[0], bp[1] + 0.02, bp[2] + 0.06, 0.3, 0.2);
        const n = u - bt + 2; if (n < 16) { const s2 = q(n / 16, 16); P(out, `ydrops${s2}`, 400, 300, (p) => fxDrops(p, s2, "#f8dc5a"), bp[0], bp[1] + 0.12, bp[2] + 0.08, 0.6, 0.45); }
        mark(out, u, bt + 1, "!", [pos[0] + 0.32, 1.65, pos[2] + 0.1], 0.18); }
      break;
    }
    case 10: { // night: he sleeps sitting in the open fridge, the motors hum (shiver lines on the compressors), Zzz, the moon slides
      const pos: V3 = [F1[0] - 0.19, 0.36, F1[2] + FD / 2 + 0.24], nod = K(u, 18, 10) * (1 - K(u, 30, 8));
      hero(cam, out, pos, { expr: "smile_closed", facing: 0, look: 0, mode: "sit", pose: "crossed", poseK: 0.8, blink: 1, headTilt: 10 + 8 * nod, tilt: -3 }, t, 0.95);
      for (let k = 0; k < 3; k++) { const ph = q(((u * 0.025 + k / 3) % 1), 20); P(out, `zzz${ph}`, 200, 200, (p) => fxZzz(p, ph), pos[0] + 0.25 + 0.25 * ph, 1.65 + 0.45 * ph, pos[2] + 0.1, 0.32, 0.32, 0, true); }
      for (const c of [[F1[0] + 0.12, 0.2, F1[2] - FD / 2 - 0.15], [FRIDGE2[0] + 0.2, 0.25, FRIDGE2[2] - 0.45]] as V3[]) { const s = q(((u * 0.15) % 1), 6); P(out, `hum${s}`, 300, 300, (p) => fxCreakLinesF(p, s), c[0], c[1] + 0.3, c[2], 0.45, 0.45, 0, true); }
      mist(out, f, DOOR_C, 0.6, 10, 0.32, 0.25);
      heatRise(out, f, 1);
      break;
    }
    case 11: { // dawn: he wakes (eyes open, dazed), looks down; MELTED: the butter slumps, drips, a yellow puddle spreads; disgust
      const pos: V3 = [F1[0] - 0.19, 0.36, F1[2] + FD / 2 + 0.24], mt = W(107), wake = u >= 8;
      const me = hero(cam, out, pos, { expr: !wake ? "smile_closed" : u < mt - 4 ? "dazed" : u < mt + 10 ? "shock" : "pained", facing: 0, look: -0.6, mode: "sit", pose: u < mt ? "crossed" : "shrug", poseK: u < mt ? 0.7 : K(u, mt, 6) * 0.8,
        blink: !wake ? 1 : u < 12 ? 0.5 : undefined, gaze: u > 18 ? -0.8 : 0, wave: u < mt ? undefined : K(u, mt, 6), headTilt: !wake ? 12 : u < mt ? 4 : -4 }, t, 0.95);
      if (u >= mt) me.tint = [0.9, 1.0, 0.45, q(0.25 * K(u, mt, 6), 10)];
      const bp: V3 = [-1.6, 0.36, -0.86];
      for (let k = 0; k < 6; k++) { const b = Math.floor(u / 7) * 7 - k * 7, n = u - b; if (b < 0 || n > 10) continue; P(out, "ydrop", 60, 80, fxYDrop, bp[0] + 0.03 * Math.sin(b), bp[1] - 0.06 - 0.006 * n * n, bp[2] + 0.02, 0.04, 0.055); }
      { const s = q(0.35 + 0.65 * K(u, mt - 8, 26), 20); P(out, `bsplat${s}`, 300, 200, (p) => fxButterSplat(p, s), bp[0] + 0.05, 0.012, bp[2] + 0.05, 0.6, 0.4, 0, false, true); }
      burst(out, u, mt - 2, [bp[0], 0.45, bp[2] + 0.1], 0.45, "#ffd23f", 10);
      mist(out, f, DOOR_C, 0.6, 10, 0.32, 0.25);
      break;
    }
    case 12: { // the question: his hand in the cold at the front, then his gaze goes to the back; HOTTER: the coils blaze, he snatches his hand back, "?"
      const ht = W(116), H12: V3 = [-0.42, 0, -1.2], hd: V3 = [H12[0], 1.72, H12[2]];
      const me = hero(cam, out, H12, { expr: u < 20 ? "relief" : u < ht - 3 ? "neutral" : "shock", facing: 1, look: u < 20 ? -0.5 : -0.2, pose: u < ht - 2 ? "offer" : "shrug", poseK: u < ht - 2 ? 0.8 : pop(u, ht - 2, 6),
        tilt: u < 22 ? 0 : -8 * K(u, 22, 12) + 6 * K(u, ht - 2, 4), gaze: u < 20 ? 0 : u < 30 ? 0.3 : -0.5, headTilt: u >= ht ? -6 : 0 }, t);
      me.mirror = true;
      if (u >= ht - 2) me.tint = [1, 0.55, 0.3, q(0.3 * K(u, ht - 2, 4), 10)];
      heatRise(out, f, 0.8 + 0.6 * K(u, ht - 4, 6));
      { const n = u - ht + 3, cut = ht + 7, e = 1 - K(u, cut - 4, 4); if (n >= 0 && n < 14 && u < cut) { const s = q(n / 14, 14); P(out, `hotStar${s}`, 300, 300, (p) => fxHotStar(p, s), F1[0], 0.95, F1[2] - FD / 2 - 0.12, (0.4 + 0.6 * s) * e, (0.4 + 0.6 * s) * e, n * 0.07); } }
      if (u >= ht) mark(out, u, ht, "?", [hd[0] + 0.28, hd[1] + 0.25, hd[2] + 0.1], 0.2);
      mist(out, f, DOOR_C, 0.8, 10);
      break;
    }
    case 13: case 14: case 15: { // the X-ray insert fills the frame
      const d = sh.b - sh.a, k = clamp01(u / d), tt = f / FPS;
      const s = base === 13 ? (u < W(126) - 12 ? clamp01((u - W(123) + 2) / 6) : 1 + clamp01((u - W(126) + 12) / 8)) : 0, hot = base === 13 ? clamp01((u - W(126) + 3) / 5) : 1;
      const door = base === 15 ? smooth((u - W(146) + 3) / 8) : 0, loop = base === 15 ? smooth((u - W(153)) / Math.max(1, W(158) - W(153))) : 0;
      P(out, `xray${base}|${f}`, 720, 1280, (p) => fxXray(p, base, k, s, hot, door, loop, tt), XRAY[0], XRAY[1], XRAY[2], 2.1, 3.73);
      const hit = base === 13 ? W(126) - 3 : base === 14 ? W(142) - 3 : W(158) - 3;
      burst(out, u, hit, [XRAY[0] + (base === 14 ? 0.55 : 0), XRAY[1] + (base === 14 ? -0.5 : base === 13 ? 0.93 : 0), XRAY[2] + 0.3], 1.6, base === 15 ? "#ffd23f" : "#ff8a4a", 12);
      break;
    }
    case 16: { // the analogy: he sweeps a pile of crumbs across the kitchen floor to the OTHER side, proud; it is all still in the kitchen
      const s0 = 6, s1 = W(171) - 2, px = -1.3 + 2.4 * smooth((u - s0) / (s1 - s0)), z = -0.40, stop = u >= s1; // ends short of the table
      const hx = px - 0.62 - (stop ? 0.25 * K(u, s1, 10) : 0), walk = stop ? 0 : Math.sin(u * 0.5);
      const lay = K(u, s1, 6), bc: V3 = [px - 0.1 - 0.15 * lay, 0.31 - 0.25 * lay, z - 0.08], br = -0.55 - 1.0 * lay, hp16: V3 = [hx, 0, z - 0.05];
      if (stop) hero(cam, out, hp16, { expr: "grin", facing: 1, look: 0.4, pose: "hips", poseK: K(u, s1 + 4, 6) * 0.7, tilt: 0, gaze: -0.6 }, t);
      else { out.places.push(person(cam, { i: 1, o: HERO_O, okey: "hero" }, hp16[0], 0, hp16[2], { side: true, mirror: false }, {}, { mode: "push", pose: 0.6, expr: "stern", blink: lidAt(t, 1), hand: onCard(cam, hp16, cardPt(cam, bc, br, 0, 0.317)), phase: (hx + 1.92) / 1.3 })); blob(out, hp16[0], 0, hp16[2]); } // side on: planted steps
      const me = 0;
      void me; void walk;
      P(out, "broom", 200, 500, fxBroom, bc[0], bc[1], bc[2], 0.36, 0.9, br); // laid down on the floor once he is done
      for (let k = 0; k < 18; k++) { const lag = (k % 5) * 0.035 + 0.06 * hh(k, 3), cx = px + 0.05 - lag * (stop ? 0.3 : 1) + 0.12 * Math.cos(k * 2.3), cz = z + 0.14 * Math.sin(k * 1.7), bounce = stop ? 0 : Math.abs(Math.sin(u * 0.45 + k)) * 0.03 * (k % 3 === 0 ? 1 : 0);
        P(out, `crumb${k % 2}`, 60, 60, (p) => fxCrumb(p, k % 2), cx, 0.02 + bounce, cz, 0.06, 0.06, k * 0.7 + u * 0.1 * (stop ? 0 : 1), false, bounce < 0.005); }
      for (let k = 0; k < 4; k++) { const b = Math.floor(u / 5) * 5 - k * 5, n = u - b; if (b < s0 || n > 16 || b > s1) continue; const s = q(n / 16, 8); P(out, `dust${s}|${k % 3}`, 300, 300, (p) => fxDust(p, s, k % 3), -1.3 + 2.4 * smooth((b - s0) / (s1 - s0)) - 0.1, 0.06 + 0.01 * n, z + 0.05, 0.25 + 0.2 * s, 0.2 + 0.15 * s, 0, true); }
      burst(out, u, s1, [px, 0.35, z], 1.1, "#ffd23f", 10);
      if (u >= s1 + 4) mark(out, u, s1 + 4, "!", [hx + 0.28, 2.0, z], 0.2);
      break;
    }
    case 17: { // the compressor shudders, NONSTOP; ELECTRICITY: a pulse runs from the socket along the cord into it; EXTRA HEAT: the coils flare
      const cp: V3 = [F1[0] + 0.12, 0.12, F1[2] - FD / 2 - 0.12], sk: V3 = [-0.87, 0.36, BACK_Z - 0.06], el = W(180), ex = W(184);
      for (let k = 0; k < 2; k++) { const s = q(((u * 0.12 + k / 2) % 1), 8); P(out, `hum${s}`, 300, 300, (p) => fxCreakLinesF(p, s), cp[0] + (k ? 0.18 : -0.18), cp[1] + 0.22, cp[2] - 0.05, 0.36, 0.36, k ? 0.5 : -0.5, true); }
      cordFx(out, cam, [sk[0], sk[1] - 0.05, sk[2] + 0.02], [cp[0] + 0.08, cp[1] + 0.02, cp[2] - 0.02], 0.045); // one continuous cord, socket to compressor
      P(out, "socket", 160, 160, (p) => { p.poly([[14, 14], [146, 14], [146, 146], [14, 146]], "#f6f4ee", 7); p.ell(80, 80, 44, 44, "#e6e2d8", 5); p.ell(64, 80, 8, 8, "#2a2a30", 0); p.ell(96, 80, 8, 8, "#2a2a30", 0); }, sk[0], sk[1], sk[2] - 0.02, 0.14, 0.14);
      for (let k = 0; k < 3; k++) { const n = u - el + 4 - k * 6; if (n < 0 || n > 16) continue; const a = n / 16; P(out, "pulse", 200, 200, fxPulse, ...([sk[0] + (cp[0] + 0.08 - sk[0]) * a, sk[1] - 0.05 + (cp[1] + 0.02 - sk[1] + 0.05) * a, sk[2] + 0.02 + (cp[2] - 0.04 - sk[2]) * a] as [number, number, number]), 0.22, 0.22, 0, true); }
      burst(out, u, el + 10, [cp[0], cp[1] + 0.15, cp[2] - 0.05], 0.9, "#9fe6ff", 10);
      { const n = u - ex + 3; if (n >= 0 && n < 16) { const s = q(n / 16, 16); P(out, `hotStar${s}`, 300, 300, (p) => fxHotStar(p, s), F1[0], 1.0, F1[2] - FD / 2 - 0.12, 0.6 + 1.3 * s, 0.6 + 1.3 * s, n * 0.07); } }
      heatRise(out, f, 0.9 + 0.6 * K(u, ex - 3, 6));
      if (u >= ex - 3) { const a = q(K(u, ex - 3, 5), 6); P(out, `glowC|${a}`, 300, 300, (p) => fxGlowSoft(p, [255, 90, 30], 0.9 * a), F1[0], 0.95, F1[2] - FD / 2 - 0.2, 1.6, 2.2, 0, true); }
      glint(out, u, el - 4, [sk[0], sk[1], sk[2] - 0.02], 0.2, 10);
      break;
    }
    case 18: { // TWO FRIDGES: cream then mint ring up gold; EXPENSIVE: bills fly from his wallet into them; HEATERS: both glow red, he despairs at the lens
      const t1 = W(187), t2 = W(188), exU = W(191), hu = W(192), c2: V3 = [FRIDGE2[0], 1.0, FRIDGE2[2] - 0.1];
      const me = hero(cam, out, [-0.35, 0, -0.45], { expr: u < exU - 4 ? "smile" : u < hu - 2 ? "nervous" : "pained", facing: 0, look: u < hu ? (u < t2 ? -0.7 : 0.7) : 0,
        pose: u < exU - 6 ? "point" : u < hu ? "offer" : "shrug", handAt: u >= exU - 6 && u < hu ? onCard(cam, [-0.35, 0, -0.45], [-0.14, 1.1, -0.3]) : undefined, poseK: u < exU - 6 ? 0.8 : u < hu ? 0.8 : pop(u, hu, 6), sag: 0.3 * K(u, hu + 4, 10), headTilt: 6 * K(u, hu + 4, 10) }, t);
      if (u >= hu) me.tint = [1, 0.45, 0.3, q(0.3 * K(u, hu, 4), 10)];
      for (const [c, u0, col] of [[[F1[0], 1.0, F1[2] - 0.3], t1 - 2, [255, 234, 180]], [c2, t2 - 2, [160, 240, 210]]] as [V3, number, [number, number, number]][]) if (u >= u0) { const a = q(K(u, u0, 5) * (u < hu ? 1 : 0.4), 8); P(out, `halo2|${col[0]}|${a}`, 400, 400, (p) => fxHalo(p, col, a), c[0], c[1], c[2] - 0.2, 2.4, 2.4, 0, true); burst(out, u, u0, [c[0], c[1] + 0.9, c[2] + 0.2], 1.0, "#ffd23f", 9); }
      if (u >= exU - 8) { const wd = u >= hu ? Math.min(1.05, 0.004 * (u - hu) ** 2) : 0; P(out, "wallet", 260, 200, fxWallet, -0.08, 1.15 - wd, -0.3, 0.22, 0.17, 0.2 + (u >= hu ? 0.15 * (u - hu) : 0)); // HEATERS: the empty wallet drops
        for (let k = 0; k < 9; k++) { const n = u - exU + 6 - k * 2; if (n < 0 || n > 18) continue; const a = n / 18, tgt = k % 2 ? [F1[0], 1.0, F1[2] + 0.4] : [FRIDGE2[0], 1.0, FRIDGE2[2] + 0.4];
          P(out, `bill${k % 2}`, 240, 120, (p) => fxBill(p, k % 2), -0.08 + (tgt[0] + 0.08) * a, 1.2 + 0.6 * Math.sin(a * Math.PI) + (tgt[1] - 1.2) * a, -0.3 + (tgt[2] + 0.3) * a, 0.18, 0.09, n * 0.5 * (k % 2 ? 1 : -1)); } }
      if (u >= hu - 2) { const a = q(K(u, hu - 2, 4), 6); for (const c of [[F1[0], 1.0, F1[2] - 0.2], c2] as V3[]) P(out, `glowR|${a}`, 300, 300, (p) => fxGlowSoft(p, [255, 80, 30], 0.8 * a), c[0], c[1], c[2] - 0.25, 2.6, 2.8, 0, true);
        burst(out, u, hu - 2, [c2[0], 1.9, c2[2]], 1.3, "#ff5a2a", 11); heatRise(out, f, 1.3, [FRIDGE2[0], 0, FRIDGE2[2] - 0.4]); }
      heatRise(out, f, u >= hu ? 1.3 : 0.8);
      for (let k = 0; k < 4; k++) sweat(out, f, sh.a + hu + 2 + k * 8, [-0.35 + (k % 2 ? 0.1 : -0.1), 1.7, -0.45], k % 2 ? 1 : -1, k);
      break;
    }
    case 19: { // UNPLUGS: he yanks the spare's plug out of a power strip (its light dies), slams its door; he hurries to the first fridge,
      // SHOVES it in one continuous push across the counter; WINDOW: its back goes out, dust, he beams
      const un = W(195), sv = W(199), wn = W(205), t19 = smooth(clamp01((u - sv + 2) / (wn - sv + 2))), lift = smooth(clamp01((u - sv - 2) / 12));
      const fx1 = FRIDGE[0] + (1.45 - FRIDGE[0]) * t19, fz1 = FRIDGE[2] + (BACK_Z + FD / 2 - 0.35 - FRIDGE[2]) * t19;
      const strip: V3 = [2.05, 0.03, -1.1];
      P(out, "strip", 200, 100, (p) => { p.poly([[8, 30], [192, 24], [194, 70], [10, 76]], "#f2f2ee", 6); for (let k = 0; k < 3; k++) p.ell(50 + k * 50, 50, 12, 12, "#3a3a44", 3); p.ell(176, 40, 7, 7, u < un ? "#ff4a3a" : "#5a2a2a", 3); }, strip[0], strip[1], strip[2], 0.3, 0.15, 0, false, true);
      const out1 = smooth(clamp01((u - un + 1) / 5)), pl: V3 = [strip[0], 0.02 + 0.72 * out1, strip[2]];
      if (u < sv - 18) {
        hero(cam, out, [1.56, 0, -1.42], { expr: u < un - 2 ? "stern" : "grin", facing: 1, look: 0.5, pose: "grip", poseK: 1, gripY: 2.3 - 1.5 * out1, tilt: 0 }, t);
        cordFx(out, cam, [2.3, 0.05, -0.85], [pl[0], pl[1] - 0.04, pl[2]]);
        P(out, "plug", 100, 100, (p) => { p.poly([[20, 30], [80, 26], [82, 74], [22, 78]], "#f2f2ee", 6); p.stroke([[38, 26], [38, 6]], 6, "#c8ccd4"); p.stroke([[62, 24], [62, 4]], 6, "#c8ccd4"); p.stroke([[50, 78], [56, 92], [48, 99]], 6, "#2a2a30"); }, pl[0], pl[1], pl[2], 0.09, 0.09, 0.4 * out1); // plug + the start of its cord
        if (u >= un - 1) { const s = q(clamp01((u - un + 1) / 12), 12); P(out, `puff${s}`, 300, 300, (p) => fxPuff(p, s), strip[0], 0.1, strip[2] + 0.05, 0.35, 0.35, 0, true); glint(out, u, un - 1, [strip[0] + 0.1, 0.12, strip[2] + 0.05], 0.18, 8); }
        if (u >= un + 8 && u < un + 16) burst(out, u, un + 8, [2.45, 1.0, -0.1], 0.6, "#ffffff", 8); // the door slam
      } else {
        { const lp0: V3 = [strip[0], 0.74, strip[2]], lp1: V3 = [strip[0] + 0.12, 0.03, strip[2] + 0.05], dk = clamp01((u - sv + 18) / 6), lp: V3 = [lp0[0] + (lp1[0] - lp0[0]) * dk, lp0[1] + (lp1[1] - lp0[1]) * dk * dk, lp0[2] + (lp1[2] - lp0[2]) * dk]; cordFx(out, cam, [2.3, 0.05, -0.85], lp); P(out, "plugDown", 100, 100, (p) => { p.poly([[20, 30], [80, 26], [82, 74], [22, 78]], "#f2f2ee", 6); }, lp[0], lp[1], lp[2], 0.08, 0.08, 1.4 * dk); } // the plug falls from his hand to the floor as he runs
        // he hurries over (8 frames), grips, then pushes the left end of the fridge, stepping with it
        const go = smooth(clamp01((u - sv + 18) / 12)), push: V3 = [fx1 - 0.58 - 0.78 * lift - 0.2 * Math.sin(Math.PI * lift), 0, Math.max(-1.62, fz1 + 0.8)]; // in front of the fridge's face, so his hands show on it
        const p0: V3 = [1.56, 0, -1.42], p: V3 = [p0[0] + (push[0] - p0[0]) * go, 0.03 * Math.abs(Math.sin(u * 0.6)) * (u < wn ? 1 : 0), p0[2] + (push[2] - p0[2]) * go + 0.45 * Math.sin(Math.PI * go)] /* the run arcs out in front of the fridge */;
        if (u >= sv - 6 && u < wn) { // the push, side on: both hands on the fridge's left end (local [-0.2, 1.76, front]), tracked as it tips
          const th = Math.PI / 2 * lift, Ly = 1.1 + 0.66 * lift, lx = -0.2 - 0.12 * lift, C: V3 = [fx1 + lx * Math.cos(th) - (Ly - 0.89) * Math.sin(th), 1.37 * lift + lx * Math.sin(th) + Ly * Math.cos(th), fz1 + FD / 2 + 0.03]; // lying: the lower corner of its left end, so his arms run below his chin // hands at chest height on the standing fridge, below his face
          const hc = onCard(cam, p, C), hand: [number, number] = [Math.min(545, hc[0]), hc[1]]; // keep the hands inside the 600-unit card
          out.places.push(person(cam, { i: 1, o: HERO_O, okey: "hero" }, p[0], p[1], p[2], { side: true, mirror: false }, {}, { mode: "push", pose: 1, tilt: -9 * lift, expr: "pained", blink: lidAt(t, 1), hand, phase: (fx1 - FRIDGE[0]) / 1.3 }));
          blob(out, p[0], p[1], p[2]);
        } else hero(cam, out, p, { expr: u < sv - 2 ? "stern" : u < wn - 2 ? "pained" : "laugh", facing: 1, look: 0.5, pose: u < wn ? "grip" : "cheer", poseK: u < wn ? 1 : pop(u, wn, 7), gripY: 0.7, tilt: go < 1 ? 10 : 0 }, t);
        if (go > 0 && go < 1) for (let k = 0; k < 3; k++) P(out, "streak", 64, 256, (pp) => pp.line([[32, 20], [32, 236]], "#ffffff", 14), p[0] - 0.25 - 0.1 * k, 0.9 + 0.3 * k, p[2], 0.05, 0.35, Math.PI / 2);
        for (let k = 0; k < 3; k++) sweat(out, f, sh.a + sv + k * 10, [p[0], 1.7, p[2]], -1, k);
        for (let k = 0; k < 4; k++) { const b = Math.floor(u / 5) * 5 - k * 5, n = u - b; if (b < sv || b > wn || n > 14) continue; const s = q(n / 14, 7); P(out, `dust${s}|${k % 3}`, 300, 300, (pp) => fxDust(pp, s, k % 3), fx1 - 0.5, 0.95, fz1 + 0.3, 0.25 + 0.2 * s, 0.2 + 0.15 * s, 0, true); }
      }
      if (u >= wn - 2) { for (let k = 0; k < 3; k++) { const s = q(clamp01((u - wn + 2 - k * 2) / 16), 8); if (s > 0 && s < 1) P(out, `dust${s}|${k}`, 300, 300, (p) => fxDust(p, s, k), 0.7 + 0.8 * k, 1.0 + 0.5 * (k % 2), BACK_Z + 0.15, 0.4 + 0.4 * s, 0.35 + 0.3 * s, 0, true); }
        burst(out, u, wn - 2, [1.45, 1.4, BACK_Z + 0.2], 1.3, "#ffd23f", 11); mark(out, u, wn, "!", [fx1 - 1.1, 2.05, fz1 + 0.4], 0.2); }
      heatRise(out, f, 0.8, [fx1, 0, BACK_Z + 0.28]);
      break;
    }
    case 20: { // he seals the gap: tape strips slap on one by one, a sheen runs down each; GAP: the last one, a pat, a gold sparkle
      const gp = W(210);
      hero(cam, out, [0.87, 0, -1.55], { expr: u < gp ? "stern" : "smile", facing: 0, look: 0, back: true, pose: "grip", poseK: 1, gripY: 0.2 - 1.97 * K(u, gp - 6, 6), tilt: 0 }, t);
      glint(out, u, gp - 2, [WIN_X0 + 1, WIN_Y1 - 0.1, BACK_Z + 0.11], 0.16, 8); // the last strip, under his hand
      burst(out, u, gp - 1, [WIN_X0 + 1.0, WIN_Y1 - 0.1, BACK_Z + 0.11], 0.8, "#ffd23f", 10);
      break;
    }
    case 21: { // outside: the fridge's back sticks out of the window, the coils glow; OUTSIDE: a big hot arrow carries the heat away, gold burst
      const ou = W(215), cx = 1.45, cz = BACK_Z - 0.35;
      for (let k = 0; k < 4; k++) { const ph = q(((f * 0.03 + k / 4) % 1), 12); P(out, `heat${ph}|1`, 200, 400, (p) => fxHeat(p, ph, 1), cx - 0.45 + 0.3 * k, 1.9 + 0.5 * ph, cz - 0.15, 0.55, 1.1, 0, true); }
      P(out, `glowR|1`, 300, 300, (p) => fxGlowSoft(p, [255, 110, 40], 0.75), cx, 1.35, cz - 0.1, 2.0, 1.6, 0, true);
      { const g = q(K(u, ou - 10, 10), 12), ph = q(((u * 0.05) % 1), 10); if (g > 0) P(out, `arrowHot|${g}|${ph}`, 200, 400, (p) => fxArrowGo(p, "#ff7a2a", g, ph), cx + 0.6, 2.2, cz - 0.6, 0.6, 1.2, -1.0); }
      burst(out, u, ou - 2, [cx, 1.7, cz - 0.2], 0.7, "#ffd23f", 11);
      for (let k = 0; k < 5; k++) glint(out, u, ou + k * 3, [cx + 0.8 * Math.cos(k * 2.1), 2.2 + 0.4 * Math.sin(k * 1.7), cz - 0.6], 0.25, 9);
      break;
    }
    case 22: { // congratulations: on the lawn by his window-fridge, chest out, confetti; REINVENTED: a bulb lights over him; then the pull back: the neighbour's neat AC, his ugly one
      const rv2 = W(219), ug = W(224), ev = W(226), hp: V3 = [2.65, 0, -3.25];
      hero(cam, out, hp, { expr: u < rv2 - 3 ? "grin" : u < ug ? "laugh" : "smile", facing: 0, look: 0.3, pose: u < rv2 - 3 ? "hips" : u < ev ? "point" : "cheer", poseK: u < rv2 - 3 ? K(u, 0, 6) : u < ev ? 0.8 : pop(u, ev, 7), tilt: u < rv2 ? -4 : 0, headTilt: u < rv2 ? -5 : 3 }, t);
      for (let k = 0; k < 28; k++) { const n = u - 2 - (k % 7) * 2; if (n < 0 || n > 70) continue; const col = ["#ffd23f", "#ff5a7a", "#7fe0ff", "#7fc46a"][k % 4];
        P(out, `conf${col}`, 60, 60, (p) => fxConf(p, col), hp[0] - 1.0 + 2.0 * hh(k, 1) + 0.15 * Math.sin(n * 0.2 + k), 3.0 - 0.04 * n * (0.7 + 0.5 * hh(k, 2)), hp[2] + 0.4 * hh(k, 3), 0.07, 0.07, n * 0.3 * (k % 2 ? 1 : -1)); }
      if (u >= rv2 - 3) { const on = q(K(u, rv2 - 3, 4), 6); P(out, `bulb|${on}`, 240, 320, (p) => fxBulbIdea(p, on), hp[0] + 0.05, 2.25 + 0.03 * Math.sin(u * 0.2), hp[2], 0.32, 0.43, 0); }
      for (let k = 0; k < 3; k++) { const ph = q(((f * 0.03 + k / 3) % 1), 12); P(out, `heat${ph}|1`, 200, 400, (p) => fxHeat(p, ph, 1), 1.0 + 0.3 * k, 1.9 + 0.5 * ph, BACK_Z - 0.5, 0.5, 1.0, 0, true); }
      P(out, `glowR|0.8`, 300, 300, (p) => fxGlowSoft(p, [255, 110, 40], 0.8), 1.45, 1.35, BACK_Z - 0.45, 2.2, 1.7, 0, true); // the grille glows red-hot outside too
      { const pe = smooth(clamp01((u - ug + 3) / 6)) * (0.75 + 0.25 * Math.exp(-Math.max(0, u - ug - 3) / 6) * Math.cos((u - ug) * 0.9)); P(out, `tapeOut|${q(pe, 10)}`, 200, 80, (p) => { p.poly([[6, 30], [120, 26], [122, 58], [8, 62]], "#e2d2a4", 5); const a = -1.1 * pe, c = Math.cos(a), sn = Math.sin(a); p.poly([[120, 26], [120 + 74 * c, 26 + 74 * sn], [122 + 74 * c - 32 * sn, 58 + 74 * sn + 32 * c - 32], [122, 58]], "#d8c690", 5); }, 2.15, 2.12, BACK_Z - 0.08, 0.5, 0.2, -0.1); } // UGLIEST: a tape corner peels off the cardboard
      if (u >= ug - 2) mark(out, u, ug - 2, "!", [1.45, 2.4, BACK_Z - 0.6], 0.3);
      break;
    }
    default: break;

  }
  void bodySide; void fxGlint; void fxStars; void fxHat; void fxDrops; void fxCrash; void fxHalo; void pop; void KS; void WF; void FW; void tier; void walkerStub; void seatedStub; void cardStub;
  return out;
};
const walkerStub = 0, seatedStub = 0, cardStub = 0;
type _Unused = Pose | SideOpts | Expr;
