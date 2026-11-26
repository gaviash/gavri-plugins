import type { LName } from "./lights";
// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxGlint, fxStars, fxHat, fxDrops, fxCrash, Outfit, Expr, FrontOpts, SideOpts, Pose } from "./toon";
import { FPS, S, V3, clamp01, smooth, WU, OPEN, ICE, QUAY, JEAN, STUDY, YARD, CABIN, MAD, ANT, MAPC, XSEC, SOAPC, QUAY_Y, DECK_Y, framX1, framX18, liftAt, teamZ, STUCK_U } from "./story";
import { fxArctic, fxAtlantic, fxSection, fxSoap, fxForum, fxRuler, fxCracks, fxChip, fxQuestion, fxDog, fxSledge, fxSplinters, fxCreakLines, fxTeam, fxBrace, fxHalo, fxPencil } from "./framfx";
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
const CONTACT: Record<LName, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], lamp: [0.2, 0.2, 0.32], heat: [0.22, 0.2, 0.32], dusk: [0.2, 0.18, 0.34], night: [0.16, 0.18, 0.34], storm: [0.2, 0.2, 0.32], snow: [0.3, 0.36, 0.52] };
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
// ---------------- the Fram, shot by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
// costumes: 1893 Norway; knitted wool and caps on the ship, a sailor's cap for Nansen (summer departure, no furs)
const NANSEN: Outfit = { jacket: "#2e3a5a", pants: "#3a3550", boots: "#2a2430", hat: "cap", cap: "#3a4a6a", moustache: "#d8b878", hair: "#e0c890", skin: "#fbeadb", lapels: true, shirt: "#f4efe0", tie: "#3a2a2a", buttons: "#e8c45a" };
const NANSEN_W: Outfit = { ...NANSEN, hat: "beanie", cap: "#c8453c", jacket: "#e8e0cc", lapels: false, tie: undefined, shirt: undefined, trim: "#f4efe0" };
const CREW: Outfit[] = [
  { jacket: "#3a5a8a", pants: "#3a3550", boots: "#2a2430", hat: "beanie", cap: "#2f8a96", beard: "#6a4a2a", skin: "#f7e2cc" },
  { jacket: "#8a3a32", pants: "#2e2a36", boots: "#2a2430", hat: "beanie", cap: "#e8b23c", moustache: "#4a3020", skin: "#fbeadb" },
  { jacket: "#e8e0cc", pants: "#4a4136", boots: "#3a2c22", hat: "cap", cap: "#2a2832", beard: "#b8905a", skin: "#f5d6bc" },
  { jacket: "#4a6a3a", pants: "#3a3550", boots: "#2a2430", hat: "beanie", cap: "#3a5a8a", moustache: "#7a5a30", skin: "#ecd0b6" },
  { jacket: "#5a4a6a", pants: "#2e2a36", boots: "#2a2430", hat: "fur", cap: "#6a4a32", beard: "#3a2a1c", skin: "#fbeadb" },
];
const GREELY: Outfit = { jacket: "#26304a", pants: "#2a2f3a", boots: "#2a2430", hat: "hair", hair: "#5a4030", beard: "#4a3020", moustache: "#3a2618", skin: "#fbeadb", lapels: true, shirt: "#f4efe0", tie: "#1d1b28", buttons: "#e8c45a", chain: "#e8c45a" };
const ARCHER: Outfit = { jacket: "#6a5038", pants: "#4a4136", boots: "#3a2c22", hat: "cap", cap: "#3a3028", beard: "#d8d4cc", moustache: "#c8c4bc", skin: "#f5d6bc", lapels: true, shirt: "#e8dcc0", pocket: true };
const CARP: Outfit[] = ["#b8453c", "#3f6fb5", "#e8b23c", "#5a8a4a"].map((c, i) => ({ jacket: "#e8dcc0", pants: "#5a4a3a", boots: "#3a2c22", hat: "cap", cap: c, moustache: i % 2 ? "#4a3020" : undefined, skin: ["#ffe2c2", "#ecd0b6", "#f5c9a0", "#fbeadb"][i], shirt: c }));
const AMUNDSEN: Outfit = { jacket: "#2a2f3a", pants: "#2e2a36", boots: "#2a2430", hat: "cap", cap: "#2a2832", skin: "#f5d6bc", hair: "#9a8a70", lapels: true, shirt: "#e8e2d6", tie: "#1d1b28", buttons: "#d9dde0" };
const AMUNDSEN_P: Outfit = { ...AMUNDSEN, hat: "fur", cap: "#5a4632", jacket: "#5a4a3a", lapels: false, tie: undefined, buttons: undefined };
const WOMEN = ["#c9587a", "#5a8fc0", "#e8a23c", "#7fae5f"];
const FOLK: Outfit[] = [
  { jacket: "#3a4a6a", pants: "#2e2a36", boots: "#2a2430", hat: "bowler", cap: "#2e2a36", moustache: "#4a3020", skin: "#ffe2c2" },
  { jacket: "#e8dcc0", pants: "#7a6a54", boots: "#3a2c22", hat: "boater", cap: "#26406e", skin: "#ecd0b6" },
  { jacket: WOMEN[0], pants: "#4a3a4a", boots: "#2a2430", hat: "picture", cap: "#f4e3b0", dress: WOMEN[0], skin: "#ffe2c2", hair: "#7a5a30" },
  { jacket: "#8a4a3a", pants: "#3a3550", boots: "#2a2430", hat: "bowler", cap: "#3a3028", skin: "#f5c9a0", moustache: "#3a2a1c" },
  { jacket: "#f4f1ea", pants: "#3a3550", boots: "#2a2430", hat: "picture", cap: WOMEN[1], dress: WOMEN[1], skin: "#ecd0b6", hair: "#4a3020" },
  { jacket: "#5a7a4a", pants: "#3a3550", boots: "#2a2430", hat: "cap", cap: "#f08a2c", skin: "#fbeadb" },
  { jacket: WOMEN[2], pants: "#4a3a4a", boots: "#2a2430", hat: "picture", cap: "#c9587a", dress: WOMEN[2], skin: "#f5c9a0", hair: "#c8a060" },
  { jacket: "#26406e", pants: "#2e2a36", boots: "#2a2430", hat: "tophat", cap: "#6a4a2a", skin: "#ffe2c2", moustache: "#5a3b2a" },
];

/** standing card with a contact blob (on the ground or on a deck) */
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  blob(out, p[0], p[1], p[2], scale);
};
/** walking card: the feet follow the distance covered */
const walker = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, dx: number, dz: number, dist: number, t: number, expr: Expr = "smile", extra: FrontOpts = {}) => {
  const view = viewOf(cam, x, z, dx, dz), ph = q(((Math.abs(dist) / 1.28) % 1 + 1) % 1, 24);
  out.places.push(person(cam, { i, o, okey }, x, y, z, view, { mode: "stroll", phase: ph, expr, blink: lidAt(t, i), lift: 26, ...extra }, { mode: "march", phase: ph, expr, blink: lidAt(t, i), stride: 0.8 * view.fs }, 1));
  blob(out, x, y, z);
};
const seated = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, x: number, y: number, z: number, fo: FrontOpts, t: number) =>
  out.places.push(person(cam, { i, o, okey }, x, y, z, { side: false, mirror: false }, { mode: "sit", blink: lidAt(t, i), ...fo }, {}, 1));
const card = (out: Stage, key: string, C: V3, draw: (p: Pen) => void) => out.fx.push({ key, cw: 720, ch: 1280, draw, x: C[0], y: C[1], z: C[2], w: 2.0, h: 3.56 });
const pop = (u: number, u0: number, n = 8) => { const x = clamp01((u - u0) / n); return x < 0.7 ? (x / 0.7) * 1.15 : 1.15 - 0.15 * ((x - 0.7) / 0.3); };
const K = (u: number, u0: number, n: number) => smooth((u - u0) / n);
/** quay crowd seen from behind, waving: rows between the lens and the ship */
const quayCrowd = (cam: CamInfo, out: Stage, t: number, u: number, x0: number, n: number, cheer: number, z0 = 9) => {
  for (let k = 0; k < n; k++) {
    const x = x0 + (k % 7) * 1.25 + hh(k, 2) * 0.5, z = QUAY[2] + z0 + Math.floor(k / 7) * 1.1 + hh(k, 3) * 0.4;
    const wave = cheer > 0 && k % 2 === 0;
    stand(cam, out, 200 + k, FOLK[k % FOLK.length], `q${k % FOLK.length}`, [x, QUAY_Y, z], { back: true, pose: wave ? "cheer" : undefined, poseK: wave ? q(0.6 + 0.4 * Math.sin(t * 6 + k), 8) * cheer : 0 }, t);
  }
};

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const sh = S(id), base = sh.base;
  LNAME = sh.light;
  const t = f / FPS, u = f - sh.a, out: Stage = { places: [], fx: [] };
  findSun(cam, SUN);
  const W = (w: number) => WU(id, w);
  switch (base) {
    case 1: { // the Fram noses into the pack, the crew at the rail
      const x = framX1(u), y = DECK_Y + 0.1 * Math.sin(u * 0.12);
      stand(cam, out, 1, CREW[0], "c0", [x + 12, y, -3.6], { expr: u > STUCK_U ? "shock" : "grin", look: 0.6 }, t);
      stand(cam, out, 2, NANSEN, "nansen", [x + 6, y, -4.0], { expr: "grin", pose: "point", poseK: K(u, 6, 8), look: 0.5 }, t);
      stand(cam, out, 3, CREW[1], "c1", [x + 1 + (u > W(9) - 4 && u < W(9) + 10 ? 0.012 * Math.sin(u * 2.4) : 0), y, -4.1], { expr: u > W(9) - 4 ? "shock" : u > STUCK_U ? "nervous" : "neutral", pose: "grip", poseK: 1, gripY: 0.5 }, t);
      if (u > W(9) - 2) { const a = q(clamp01((u - W(9) + 2) / 8), 10), wob = 0.08 * Math.sin(u * 0.7); out.fx.push({ key: `qm!${a}`, cw: 300, ch: 400, draw: (p) => fxQuestion(p, a, "!"), x: x + 0.68, y: y + 1.85 + 0.02 * Math.sin(u * 0.5), z: -4.4, w: 0.3, h: 0.4, rot: wob }); }
      /* "STUCK": a burst of ice along the hull, the shards fly out and fall back */
      if (u >= STUCK_U) for (let k = 0; k < 16; k++) { const n = u - STUCK_U, sd = k % 2 ? 1 : -1, vx = (hh(k, 21) - 0.5) * 0.12, vy = 0.16 + 0.12 * hh(k, 22), vz = sd * (0.06 + 0.06 * hh(k, 23)), yy = 0.8 + vy * n - 0.006 * n * n; if (yy < 0.2) continue; out.fx.push({ key: `chipI${k % 2}`, cw: 120, ch: 120, draw: (p) => fxChip(p, "#e8f4ff", k % 2), x: x + 3 + k * 0.9 + vx * n * 3, y: yy, z: sd * 2.4 + vz * n * 2, w: 1.1, h: 1.1, rot: n * 0.3 * (k % 3 - 1) }); }
      const bow = x + 17;
      for (let k = 0; k < 6; k++) { const cx = -8 + k * 2.0, g = clamp01((bow - cx) / 3); if (g > 0) out.fx.push({ key: `crk${q(g, 10)}|${k % 3}`, cw: 400, ch: 400, draw: (p) => fxCracks(p, q(g, 10), k % 3), x: cx, y: 0.8, z: (k % 2 ? 1 : -1) * 2.6, w: 4, h: 4, flat: true, rot: k }); }
      for (let k = 0; k < 6; k++) { const a = ((u * 0.05 + k / 6) % 1); if (bow > 1) out.fx.push({ key: `chipI${k % 2}`, cw: 120, ch: 120, draw: (p) => fxChip(p, "#e8f4ff", k % 2), x: bow + 0.5 + a * 1.5, y: 0.8 + Math.sin(a * Math.PI) * 1.2, z: (k % 2 ? 1 : -1) * (1.5 + a * 2), w: 0.35, h: 0.35, rot: a * 5 }); }
      break;
    }
    case 2: { // the quay: crowd from behind, Nansen at the rail points north
      quayCrowd(cam, out, t, u, QUAY[0] - 10, 14, 1);
      stand(cam, out, 10, NANSEN, "nansen", [QUAY[0] + 7.5, DECK_Y, QUAY[2] + 3.6], { expr: u > W(16) ? "grin" : "smile", pose: "point", poseK: K(u, W(16) - 4, 8), look: -0.2 }, t);
      stand(cam, out, 11, CREW[2], "c2", [QUAY[0] - 3.5, DECK_Y, QUAY[2] + 4.2], { expr: "smile", wave: q(Math.sin(u * 0.4), 8) }, t);
      stand(cam, out, 12, CREW[0], "c0", [QUAY[0] + 5.5, DECK_Y, QUAY[2] + 3.8], { expr: "grin", pose: "cheer", poseK: 0.8 }, t);
      if (u > W(16)) { const a = q(((u - W(16)) * 0.06) % 1, 8); out.fx.push({ key: `glint${a}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, a), x: QUAY[0] + 7.0, y: DECK_Y + 2.4, z: QUAY[2] + 3.5, w: 0.4, h: 0.4 }); }
      break;
    }
    case 3: { // the drift, then the plan
      const drift = q(K(u, W(20), 40), 120), shipOn = u >= W(31) - 6, frozen = q(K(u, W(33) - 2, 10), 60), ride = q(K(u, W(36) - 2, sh.b - sh.a - W(36)), 240), pulse = q((u * 0.04) % 1, 60);
      card(out, `arc|${drift}|${shipOn ? ride : -1}|${frozen}|${pulse}`, MAPC, (p) => fxArctic(p, drift, shipOn ? ride : -1, frozen, 0, pulse));
      { const K2: [number, number, number][] = [[W(19), 900, 1500], [W(22) - 2, 600, 760], [W(25), 360, 600], [W(27), 170, 330], [W(30), -150, 200]];
        if (u > K2[0][0] && u < K2[4][0]) { let j = 0; while (u > K2[j + 1][0]) j++; const k = smooth((u - K2[j][0]) / (K2[j + 1][0] - K2[j][0])), cx = K2[j][1] + (K2[j + 1][1] - K2[j][1]) * k, cy = K2[j][2] + (K2[j + 1][2] - K2[j][2]) * k;
          const tap = 18 * Math.max(0, Math.sin(Math.PI * clamp01((u - K2[j + 1][0] + 6) / 6))), sc = 2.0 / 720;
          out.fx.push({ key: 'pencil', cw: 120, ch: 420, draw: (p) => fxPencil(p), x: MAPC[0] - (cx - 360) * sc - 0.02, y: MAPC[1] - (cy - 640) * sc + (210 - tap) * sc * 1.2, z: MAPC[2] - 0.25, w: 0.34, h: 1.19, rot: 0.35 }); } }
      break;
    }
    case 16: { const miss = q(K(u, 4, W(162) - 4), 24); card(out, `arcM|${miss}`, MAPC, (p) => fxArctic(p, 1, -1, 0, miss, 0)); break; }
    case 19: { const n = q(K(u, 0, 14), 14); card(out, `atl|${n}`, MAPC, (p) => fxAtlantic(p, n, 0, 0)); break; }
    case 4: { // the crush
      const u0 = W(44);
      if (u >= u0 - 2 && u < u0 + 26) { const a = q((u - u0 + 2) / 28, 14); out.fx.push({ key: `spl${a}`, cw: 500, ch: 500, draw: (p) => fxSplinters(p, a), x: JEAN[0] + 4, y: 3.5, z: JEAN[2] - 5, w: 12, h: 12 }); out.fx.push({ key: `crashJ${q(a, 10)}`, cw: 500, ch: 500, draw: (p) => fxCrash(p, q(a, 10)), x: JEAN[0] - 3, y: 3, z: JEAN[2] - 5.5, w: 9, h: 9 }); }
      for (let k = 0; k < 14; k++) { const a = (u * 0.03 + hh(k, 4)) % 1; out.fx.push({ key: "snowF", cw: 120, ch: 120, draw: (p) => fxChip(p, "#f4f8ff", 0), x: JEAN[0] + 14 - k * 1.6, y: 6 - a * 6, z: JEAN[2] - 10 - (k % 4) * 1.5, w: 0.12, h: 0.12, rot: a * 9 }); }
      break;
    }
    case 5: { // Greely writes; the page, underlined as it is said
      const up = K(u, W(48) - 3, 6) * (1 - K(u, W(51), 8)), mad = K(u, W(52) - 3, 3) * (1 - K(u, W(56) + 6, 10));
      seated(cam, out, 20, GREELY, "greely", STUDY[0], 0, STUDY[2] + 0.8, { expr: u > W(56) ? "smile_closed" : u > W(52) - 3 ? "pained" : "stern", prop: "quill", look: -0.2 + 0.25 * up, gaze: 0.4 - 0.5 * up, tilt: 0.05 * Math.sin(u * 0.21) }, t);
      if (mad > 0) { out.places[out.places.length - 1].tint = [1, 0.3, 0.25, 0.55 * mad]; }
      { const hit = Math.max(K(u, W(52) - 2, 3) * (1 - K(u, W(53) + 2, 10)), K(u, W(55) - 2, 3) * (1 - K(u, W(56) + 6, 12))); if (hit > 0) out.fx.push({ key: `haloR${q(hit, 12)}`, cw: 300, ch: 300, draw: (p) => fxHalo(p, [235, 55, 35], 0.55 * q(hit, 12)), x: STUDY[0] + 0.05, y: 0.812, z: STUDY[2] - 0.365, w: 0.8, h: 0.26, flat: true, rot: Math.PI, soft: true }); }
      const ul = q(K(u, W(51), W(56) - 4 - W(51)), 120);
      out.fx.push({ key: `forum|${ul}`, cw: 1024, ch: 768, draw: (p) => fxForum(p, ul), x: STUDY[0] + 0.05, y: 0.805, z: STUDY[2] - 0.3, w: 0.62, h: 0.465, flat: true, rot: Math.PI });
      break;
    }
    case 6: case 8: { // the yard: carpenters on the scaffolds, Archer and Nansen at the plans
      const Y = YARD;
      [[-10, 2.72, -6.4], [6, 2.72, -6.4], [-12, 4.72, 6.4], [2, 4.72, 6.4], [12, 2.72, 6.4]].forEach(([dx, y, dz], k) => stand(cam, out, 30 + k, CARP[k % 4], `cp${k % 4}`, [Y[0] + dx, y, Y[2] + dz], { expr: "stern", prop: ["hammer", q(Math.max(0, Math.sin(u * 0.35 + k * 1.7)), 6)], look: dz > 0 ? 0 : 0.4 }, t));
      stand(cam, out, 36, CARP[1], "cp1", [Y[0] - 4.6, 4.72, Y[2] - 6.7], { expr: u > W(65) ? "grin" : "smile", pose: "point", poseK: base === 6 ? K(u, W(62), 8) : 0, look: 0.6 }, t);
      stand(cam, out, 37, ARCHER, "archer", [Y[0] + 10.4, 0, Y[2] - 7.6], { expr: "smile", pose: "hips", poseK: 1 }, t);
      stand(cam, out, 38, NANSEN, "nansen", [Y[0] + 8.9, 0, Y[2] - 7.7], { expr: "grin", look: 0.6 }, t);
      if (base === 6 && u >= W(65) - 2) { const s = pop(u, W(65) - 2); out.fx.push({ key: "brace", cw: 360, ch: 300, draw: (p) => fxBrace(p), x: Y[0] - 4.62, y: 5.05, z: Y[2] - 6.95, w: 0.95 * s, h: 0.8 * s }); }
      break;
    }
    case 7: { // the walnut: Archer points at it
      stand(cam, out, 37, ARCHER, "archer", [YARD[0] + 10.3, 0, YARD[2] - 7.5], { expr: "grin", pose: "point", poseK: K(u, 4, 8), look: -0.4, gaze: 0.6 }, t);
      stand(cam, out, 38, NANSEN, "nansen", [YARD[0] + 8.85, 0, YARD[2] - 7.6], { expr: "smile", look: 0.4, gaze: 0.6 }, t);
      if (u >= W(72)) { const a = q(((u - W(72)) * 0.07) % 1, 8); out.fx.push({ key: `glint${a}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, a), x: YARD[0] + 9.68, y: 1.06, z: YARD[2] - 8.75, w: 0.08, h: 0.08 }); }
      break;
    }
    case 9: case 10: case 13: case 15: { // polar night on the ice
      const lift = liftAt(base, u), y = DECK_Y + lift, shaken = base === 9 && u > W(83), rising = base === 10 && u > W(87);
      const ex = (k: number): Expr => base === 9 ? (shaken ? "shock" : u > W(79) ? "nervous" : "neutral") : base === 10 ? (rising ? (u > W(91) + 6 ? "grin" : "shock") : "nervous") : base === 13 ? (k === 0 ? "smile_closed" : "smile") : "smile";
      stand(cam, out, 40, NANSEN_W, "nansenW", [ICE[0] + 3, y, ICE[2] - 4.3], { expr: base === 13 && u > W(146) + 8 ? "relief" : ex(0), pose: base === 13 ? "hips" : (base === 9 && shaken) || (base === 10 && !rising) ? "grip" : undefined, poseK: 1, gripY: 0.5, look: base === 10 ? 0.3 : 0, gaze: base === 10 ? -0.6 : 0 }, t);
      stand(cam, out, 41, CREW[1], "c1", [ICE[0] - 2, y, ICE[2] - 4.2], { expr: ex(1), pose: shaken ? "armsUp" : undefined, poseK: K(u, W(83), 5), gaze: base === 10 ? -0.6 : 0 }, t);
      stand(cam, out, 42, CREW[4], "c4", [ICE[0] - 7, y, ICE[2] - 3.9], { expr: ex(2), pose: shaken ? "grip" : undefined, poseK: 1, gripY: 0.5, gaze: base === 10 ? -0.6 : 0 }, t);
      if (base === 10) stand(cam, out, 44, CREW[2], "c2", [ICE[0] - 3.0, 0.06, ICE[2] - 9.0], { expr: rising ? (u > W(91) + 6 ? "grin" : "shock") : "nervous", look: rising ? -0.6 : 0.4 * Math.sin(u * 0.06), gaze: rising ? -0.9 : -0.2, pose: rising ? "armsUp" : undefined, poseK: K(u, W(88), 6) }, t);
      if (base === 15) stand(cam, out, 43, CREW[3], "c3", [ICE[0] + 6.5, y, ICE[2] - 2.6], { expr: "grin", gaze: 1, look: 0.4, pose: "point", poseK: K(u, W(157) - 4, 8) }, t);
      if (base === 9 && u > W(78)) for (let k = 0; k < 8; k++) { const a = ((u - W(78)) * 0.04 + hh(k, 6)) % 1; out.fx.push({ key: `chipI${k % 2}`, cw: 120, ch: 120, draw: (p) => fxChip(p, "#e8f4ff", k % 2), x: ICE[0] - 10 + k * 2.8, y: 1.0 + Math.sin(a * Math.PI) * 1.4, z: ICE[2] - 6.4 - a, w: 0.3, h: 0.3, rot: a * 6 }); }
      if (base === 9 && u > W(79)) { const a = q(u * 0.1, 12); out.fx.push({ key: `creak${a}`, cw: 300, ch: 300, draw: (p) => fxCreakLines(p, a), x: ICE[0] + 0.5, y: 1.6, z: ICE[2] - 6.0, w: 1.6, h: 1.6 }); }
      if (base === 10 && u > W(87) && u < W(92) + 10) for (let k = 0; k < 5; k++) { const a = q(((u - W(87)) * 0.05 + k / 5) % 1, 12); out.fx.push({ key: `drop${a}`, cw: 400, ch: 300, draw: (p) => fxDrops(p, a, "#9fd0f0"), x: ICE[0] - 1 + k * 1.6, y: 0.2 + lift * 0.6, z: ICE[2] - 6.0, w: 1.2, h: 0.9 }); }
      if (base === 10 && !rising) { const a = q(u * 0.1, 12); out.fx.push({ key: `creak${a}`, cw: 300, ch: 300, draw: (p) => fxCreakLines(p, a), x: ICE[0] + 0.5, y: 1.6, z: ICE[2] - 6.0, w: 1.6, h: 1.6 }); for (let k = 0; k < 5; k++) { const a2 = ((u * 0.035 + hh(k, 9)) % 1); out.fx.push({ key: `chipI${k % 2}`, cw: 120, ch: 120, draw: (p) => fxChip(p, "#e8f4ff", k % 2), x: ICE[0] - 8 + k * 3.4, y: 0.9 + Math.sin(a2 * Math.PI) * 1.0, z: ICE[2] - 6.4 - a2, w: 0.26, h: 0.26, rot: a2 * 6 }); } }
      /* the close-up on the question: ice chips keep spitting from where ice grinds the hull */
      if (base === 10 && u > W(92) - 2) for (let k = 0; k < 7; k++) { const a2 = ((u - W(92)) * 0.05 + hh(k, 11)) % 1; out.fx.push({ key: `chipI${k % 2}`, cw: 120, ch: 120, draw: (p) => fxChip(p, "#e8f4ff", k % 2), x: ICE[0] - 1.5 + k * 0.7 + a2 * (k % 2 ? 0.8 : -0.8), y: 0.8 + Math.sin(a2 * Math.PI) * 0.9, z: ICE[2] - 6.1 - a2 * 0.6, w: 0.16, h: 0.16, rot: a2 * 7 }); }
      if (base === 10 && u > W(92) - 2) { const a = q(clamp01((u - W(92) + 2) / 10), 10); out.fx.push({ key: `qm${a}`, cw: 300, ch: 400, draw: (p) => fxQuestion(p, a), x: ICE[0] + 1.6, y: 2.3, z: ICE[2] - 7.2, w: 0.8, h: 1.07 }); }
      if (base === 13 && u > W(140) - 8 && u < W(140) + 22) { const k = clamp01((u - W(140) + 8) / 30), a = q((u * 0.12) % 1, 8); out.fx.push({ key: `glint${a}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, a), x: ICE[0] + 10 - 20 * k, y: 1.7 + 1.6, z: ICE[2] - 5.9, w: 2.2, h: 2.2 }); }
      if (base === 13 && u > W(146) - 2 && u < W(146) + 14) { const a = q((u - W(146) + 2) / 16, 10); out.fx.push({ key: `crashJ${a}`, cw: 500, ch: 500, draw: (p) => fxCrash(p, a), x: ICE[0] + 0.2, y: 2.1, z: ICE[2] - 6.3, w: 1.4, h: 1.4 }); }
      break;
    }
    case 11: { // the cross-section
      const sl = q(K(u, 3, W(106) + 6), 16), push = q(K(u, W(113), 12), 16), g1 = q(K(u, W(116) - 2, 10), 10), g2 = q(K(u, W(118) - 1, 8), 8), rise = q(K(u, W(118) + 1, 11), 12), tt = u * 0.05; /* every frame: the yellow side keeps shining */
      const tr = q(K(u, W(105), W(110) - W(105) + 4), 30) * (1 - K(u, W(113), 10));
      card(out, `sec|${sl}|${push}|${g1}|${g2}|${rise}|${g1 > 0 && sl <= 0 ? 0 : tt}|${tr}`, XSEC, (p) => fxSection(p, sl, push, g1, g2, rise, tt, tr));
      break;
    }
    case 12: { // the soap
      const sq = q(K(u, 4, W(125) - 4), 16), sh2 = q(K(u, W(127) - 1, 12), 16), tt = q(u, 1);
      card(out, `soap|${sq}|${sh2}|${tt}`, SOAPC, (p) => fxSoap(p, sq, sh2, tt));
      break;
    }
    case 14: { // the saloon: reading under the bulb
      seated(cam, out, 50, CREW[0], "c0", CABIN[0] - 0.75, 0.42, CABIN[2] + 1.9, { expr: "smile_closed", prop: "notebook", gaze: 0.5 }, t);
      seated(cam, out, 51, NANSEN_W, "nansenW", CABIN[0] + 0.1, 0.42, CABIN[2] + 2.0, { expr: u > W(152) ? "grin" : "smile", gaze: u > W(152) ? -1 : 0.3, look: 0 }, t);
      seated(cam, out, 52, CREW[2], "c2", CABIN[0] + 0.9, 0.42, CABIN[2] + 1.9, { expr: "smile", prop: "notebook", gaze: 0.5 }, t);
      break;
    }
    case 17: { // home: the crowd cheers, the men come down the gangway
      quayCrowd(cam, out, t, u, QUAY[0] - 11, 14, 1, 10.5);
      for (let k = 0; k < 3; k++) { const d = clamp01((u - k * 14) / 70), z = QUAY[2] + 4.0 + 5.0 * d, y = DECK_Y + (QUAY_Y - DECK_Y) * d; walker(cam, out, 60 + k, CREW[k], `c${k}`, QUAY[0] - 2 + (k - 1) * 0.15, y, z, 0, 1, 5 * d, t, "laugh", { pose: d > 0.95 ? "cheer" : undefined, poseK: 1 }); }
      stand(cam, out, 64, NANSEN, "nansen", [QUAY[0] - 5, QUAY_Y, QUAY[2] + 8.6], { expr: "laugh", pose: "cheer", poseK: q(0.7 + 0.3 * Math.sin(u * 0.3), 8) }, t);
      { const g = K(u, W(169) - 2, 3) * (1 - K(u, W(169) + 25, 15)); if (g > 0) for (const pl of out.places) if (pl.size) pl.tint = [1, 0.82, 0.35, 0.45 * g]; }
      for (let k = 0; k < 8; k++) { const up = (u * 0.02 + hh(k, 8)) % 1, c = ["#2e2a36", "#e8cf8a", "#26406e"][k % 3]; out.fx.push({ key: `hat${k % 3}`, cw: 200, ch: 130, draw: (p) => fxHat(p, c), x: QUAY[0] - 10 + k * 1.6, y: QUAY_Y + 2.5 + Math.sin(up * Math.PI) * 3.5, z: QUAY[2] + 10 + (k % 3), w: 0.5, h: 0.33, rot: u * 0.1 + k }); }
      break;
    }
    case 18: { // Amundsen at the rail, the ship sliding out
      const x = framX18(u);
      stand(cam, out, 70, AMUNDSEN, "amundsen", [x + 1.5, DECK_Y, QUAY[2] - 1.5 + 3.6], { expr: u > W(177) ? "smile_closed" : "neutral", look: u > 40 ? -0.6 : 0.2, wave: u < 30 ? q(Math.sin(u * 0.4), 8) : 0, pose: u > W(177) - 6 ? "point" : undefined, poseK: K(u, W(177) - 6, 8) }, t);
      stand(cam, out, 71, CREW[3], "c3", [x - 3.5, DECK_Y, QUAY[2] - 1.5 + 3.8], { expr: "smile", wave: q(Math.sin(u * 0.35 + 1), 8) }, t);
      stand(cam, out, 72, CREW[1], "c1", [x + 6, DECK_Y, QUAY[2] - 1.5 + 3.4], { expr: "grin", pose: "cheer", poseK: 0.7 }, t);
      break;
    }
    case 20: case 23: { // Madeira: Amundsen at the chart on the hatch; on "the SOUTH Pole" (shot 23) the crew's jaws drop
      const bob = 0.06 * Math.sin(u * 0.08), y = DECK_Y + bob, rev = base === 23;
      out.fx.push({ key: `atlT|${rev ? 1 : 0}`, cw: 720, ch: 1280, draw: (p) => fxAtlantic(p, rev ? 0 : 1, rev ? 1 : 0, rev ? 1 : 0), x: MAD[0] + 7, y: 3.53 + bob, z: MAD[2] + 0.1, w: 1.0, h: 1.78, flat: true, rot: Math.PI });
      const shock = rev && u > 3;
      stand(cam, out, 80, AMUNDSEN, "amundsen", [MAD[0] + 8.9, y, MAD[2] + 0.3], { expr: rev ? "grin" : "smile_closed", pose: "point", poseK: rev ? 1 : K(u, W(183) - 4, 8), gaze: 0.8, look: -0.5 }, t);
      stand(cam, out, 81, CREW[0], "c0", [MAD[0] + 6.9, y, MAD[2] + 1.9], { expr: shock ? "shock" : "neutral", gaze: shock ? 0 : 0.8, pose: shock ? "armsUp" : undefined, poseK: K(u, 3, 5) }, t);
      stand(cam, out, 82, CREW[2], "c2", [MAD[0] + 5.6, y, MAD[2] + 1.0], { expr: shock ? "shock" : "neutral", gaze: 0.8, look: 0.5 }, t);
      stand(cam, out, 83, CREW[3], "c3", [MAD[0] + 8.0, y, MAD[2] + 2.3], { expr: shock ? "shock" : "nervous", gaze: shock ? 0 : 0.8 }, t);
      if (rev && u > 2) { const a = q(clamp01((u - 2) / 10), 10); out.fx.push({ key: `qm${a}`, cw: 300, ch: 400, draw: (p) => fxQuestion(p, a, "!"), x: MAD[0] + 7.3, y: DECK_Y + 2.7, z: MAD[2] + 1.8, w: 0.6, h: 0.8 }); }
      break;
    }
    case 22: { const turn = q(K(u, W(187) - 10, W(188) - W(187) + 8), 20), dest = q(K(u, W(188) - 3, 6), 10); card(out, `atl2|${turn}|${dest}`, MAPC, (p) => fxAtlantic(p, 1, turn, dest)); break; }
    case 24: { const d = q(K(u, 0, 8), 8); card(out, `first|${d}`, MAPC, (p) => fxAtlantic(p, 0, 1, 1, d)); break; }
    case 21: { // the Bay of Whales: a dog team runs south past the ship, Amundsen strides ahead pointing the way
      const A = ANT, z = teamZ(u), ph = q(((0.06 * u) / 0.9) % 1, 12), ph2 = q((ph + 0.4) % 1, 12);
      out.fx.push({ key: `team${ph}`, cw: 1200, ch: 300, draw: (p) => fxTeam(p, ph), x: A[0] - 1, y: 0.55 + 0.55, z, w: 4.6, h: 1.15 });
      out.fx.push({ key: `team${ph2}`, cw: 1200, ch: 300, draw: (p) => fxTeam(p, ph2), x: A[0] + 4, y: 0.55 + 0.55, z: z - 6, w: 4.6, h: 1.15 });
      walker(cam, out, 90, AMUNDSEN_P, "amundsenP", A[0] - 0.5, 0.55, z + 3.4, 0, 1, 0.06 * u, t, u > W(199) ? "grin" : "smile_closed", { pose: "point", poseK: K(u, W(196) - 4, 8) });
      stand(cam, out, 91, CREW[4], "c4", [A[0] + 2.0, 0.55, A[2] + 9.0], { expr: "smile", pose: "lift", poseK: 0.8 }, t);
      stand(cam, out, 92, CREW[0], "c0", [A[0] + 3.0, 0.55, A[2] + 11.6], { expr: "grin", pose: "cheer", poseK: K(u, W(199), 6) }, t);
      break;
    }
  }
  return out;
};
