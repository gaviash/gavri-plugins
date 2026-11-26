import type { LName } from "./lights";
// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxGlint, fxShock, Outfit, FrontOpts, SideOpts, townsfolk, fxStars, fxCrash, KID } from "./toon";
import { FPS, S, V3, clamp01, smooth, WU, HERO, TELLER, BUDDY, HOOK, WITNESS, pop, XRAY, SOFA, BUD2, STAND, KHERO, KLEM, BOARD_Y, PC7, MX, marchZ, QUEUE, runZ, BANK2, camAt, T, Q, FAM, TCLOCK, ARREST, SUSP, DET, PSY, NEWS0, PSYH, PSYH2, STU, HA, HALL, BR, MG, SING, LISTEN, CROWD, LINE, MUGP, DUN, KRU, DKCUT, OF } from "./story";
import { fxQuestion, fxPencil, txt, fxCracks } from "./framfx";
import { fxDrop, fxShockLines, fxGlowSoft, fxYDrop, fxBill, fxRays, fxBulbIdea } from "./fridgefx";
import { fxBag, fxSheen, fxJuice, fxJDrop, fxPitch, fxDoubt, fxCalPage, fxPhone, fxClock, fxPop, fxDarts, fxTest, fxChicken, fxRank, fxThinkQ, fxSheet, fxGuess, fxDateCard, fxPointYou, fxNoteBad, fxNoteGood, fxHeart, fxRedX, fxEar, fxPlacard, fxDKBook, fxDKCover } from "./lemonfx";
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
const CONTACT: Record<LName, [number, number, number]> = { bank: [0.18, 0.2, 0.34], neon: [0.14, 0.1, 0.3], summer: [0.18, 0.2, 0.34], day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], lamp: [0.2, 0.2, 0.32], heat: [0.22, 0.2, 0.32], dusk: [0.2, 0.18, 0.34], night: [0.16, 0.18, 0.34], storm: [0.2, 0.2, 0.32], snow: [0.3, 0.36, 0.52] };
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
// ---------------- the lemon short, shot by shot ----------------
/** lemon: the 3D half lemon (world.ts poses it): position, yaw toward the cheek, roll, squash 0..1 */
/** props: the 3D hero props world.ts poses (lemonA / lemonB halves, knife, pola, photo); yaw is added to "facing the lens" unless abs */
export type PropPose = { n: "lemonA" | "lemonB" | "knife" | "pola" | "photo" | "cuffs" | "print" | "news"; p: V3; yaw?: number; rx?: number; rz?: number; abs?: boolean; s?: number; sq?: number; out?: number; dev?: number; flash?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; lemon?: { p: V3; yaw: number; roll: number; sq: number; s: number }; props?: PropPose[] };
/** him: stout, moustache, mustard polo, brown trousers */
const HERO_O: Outfit = { jacket: "#d9a520", pants: "#6a4a32", boots: "#3a2a22", hat: "hair", hair: "#2a201a", moustache: "#2a201a", skin: "#f2c49a", build: "stout", buttons: "#f6e7a8", hairCut: 0.27 };
/** the buddy: thin, red cap, green jacket */
const BUDDY_O: Outfit = { jacket: "#3f7a52", pants: "#3d4a5a", boots: "#2e2a36", hat: "cap", cap: "#b8453c", skin: "#c99067", buttons: "#2a5a3a" };
const TELLER_O: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#8a3b2a", skin: "#ffe2c2", dress: "#3f6fb5", buttons: "#3f6fb5" };
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1, shadow = true) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  if (shadow) blob(out, p[0], p[1], p[2], scale);
  return out.places[out.places.length - 1];
};
const K = (u: number, u0: number, n: number) => smooth((u - u0) / n);
const H = HERO;
/** an effect card */
const P = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h = w, rot = 0, soft = false, flat = false) => { out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft, flat }); };
const hero = (cam: CamInfo, out: Stage, p: V3, fo: FrontOpts, t: number, scale = 1) => stand(cam, out, 1, HERO_O, "hero", p, Object.fromEntries(Object.entries(fo).filter(([, v]) => v !== undefined)) as FrontOpts, t, scale);
/** a ray burst popping at u0 (n frames): gold = win, yellow = juice, red = alarm */
const burst = (out: Stage, u: number, u0: number, c: V3, size: number, col: string, n = 12) => { const k = u - u0; if (k < 0 || k >= n) return; const s = q(k / n, 12); P(out, `burst${col}|${s}`, 500, 500, (p) => fxRays(p, s, col), c[0], c[1], c[2], size * (0.6 + 0.6 * s), size * (0.6 + 0.6 * s), k * 0.03, true); };
/** a four-point sparkle on a shiny thing, from u0 for n frames */
const glint = (out: Stage, u: number, u0: number, c: V3, size: number, n = 10) => { const k = u - u0; if (k < 0 || k >= n) return; const s = q(k / n, 10); P(out, `glint${s}`, 200, 200, (p) => fxGlint(p, s), c[0], c[1], c[2], size, size, 0.4); };
/** a "!" or "?" that pops at u0 and keeps wobbling */
const mark = (out: Stage, u: number, u0: number, ch: string, c: V3, size: number) => { if (u < u0) return; const a = q(clamp01((u - u0) / 7), 10); P(out, `qm${ch}${a}`, 300, 400, (p) => fxQuestion(p, a, ch), c[0], c[1], c[2], size, size * 1.33, 0.15 + 0.06 * Math.sin(u * 0.7)); };
/** a drop that pops off a point and falls: born at film frame f0 at hp, flying sideways sd; yellow = juice */
const drop = (out: Stage, f: number, f0: number, hp: V3, sd: number, k = 0, juice = true, size = 0.07, up = 0.03) => {
  const n = f - f0; if (n < 0 || n > 22) return;
  const x = hp[0] + sd * 0.012 * n, y = hp[1] + up * n - 0.0045 * n * n, s = size * Math.min(1, n / 3 + 0.3);
  P(out, juice ? "jdrop" : "drop", juice ? 60 : 100, juice ? 80 : 100, juice ? fxJDrop : fxDrop, x, y, hp[2] + 0.05, s, s * (juice ? 1.33 : 1), -sd * 0.4 + k * 0.1);
};
/** where world point C falls on a standing card at p (it faces the camera about y), in the card's 600 x 1000 design units:
 *  the hand target for FrontOpts.handAt, so a hand lands on a prop */
const onCard = (cam: CamInfo, p: V3, C: V3, scale = 1, mirror = false): [number, number] => {
  const O = cam.pos, fx0 = O.x - p[0], fz0 = O.z - p[2], fl = Math.hypot(fx0, fz0) || 1, fx = fx0 / fl, fz = fz0 / fl;
  const den = (C[0] - O.x) * fx + (C[2] - O.z) * fz, tt = den ? ((p[0] - O.x) * fx + (p[2] - O.z) * fz) / den : 1;
  const X: V3 = [O.x + tt * (C[0] - O.x), O.y + tt * (C[1] - O.y), O.z + tt * (C[2] - O.z)], dx = (X[0] - p[0]) * cam.right.x + (X[2] - p[2]) * cam.right.z;
  return [300 + (mirror ? -dx : dx) / SU / scale, 975 - (X[1] - p[1]) / SU / scale];
};
/** a world point `d` metres toward the lens from p, shifted (rx, ry) along the screen's right and up: props held in front of a card */
const front = (cam: CamInfo, p: V3, rx: number, ry: number, d = 0.04): V3 => { const tx = cam.pos.x - p[0], tz = cam.pos.z - p[2], l = Math.hypot(tx, tz) || 1; return [p[0] + rx * cam.right.x + d * tx / l, p[1] + ry, p[2] + rx * cam.right.z + d * tz / l]; };
/** the wet sheen over the hero's face (always on once he is juiced) + drips falling off his chin */
const juiced = (out: Stage, cam: CamInfo, f: number, p: V3, k: number, headY = 1.45, dripK = 1) => {
  const dr = q(0.5 + 0.5 * Math.sin(f * 0.21), 6), c = front(cam, p, 0, headY, 0.03);
  P(out, `sheen|${q(k, 10)}|${dr}`, 300, 340, (pp) => fxSheen(pp, k, dr), c[0], c[1] - 0.03, c[2], 0.5, 0.567, 0, true);
  if (dripK > 0) for (let i = 0; i < 3; i++) { const born = Math.floor((f + i * 9) / 26) * 26 - i * 9, n = f - born; if (n < 0 || n > 18) continue; const d0 = front(cam, p, 0.06 + 0.07 * i, headY - 0.26, 0.05); P(out, "jdrop", 60, 80, fxJDrop, d0[0], d0[1] - 0.004 * n * n, d0[2], 0.04, 0.053); }
};
// ---------------- SPEED LINES (reusable) ----------------
// Thin white lines that trail a quick gesture, the way a cartoon marks speed. Rules they follow (2D animation practice):
//  - they run PARALLEL to the path the thing has just travelled, and sit BEHIND it with a small gap, never on it or past it;
//  - an arm that swings about the shoulder leaves ARCS centred on the shoulder, at radii inside the arm's length;
//  - each line is thin and tapers to nothing at both ends, the lines have different lengths (the outer one longest);
//  - they exist only while the gesture is fast: they grow with it, then the tail catches up and they vanish when it lands;
//  - a trail never folds back on itself: after a change of direction only the new stroke counts.
/** one tapered white ribbon along canvas points pts (thick in the last third, a hair at both ends) */
const ribbon = (g: CanvasRenderingContext2D, pts: [number, number][], w: number, al: number) => {
  const n = pts.length - 1; if (n < 2) return; const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, A = pts[Math.max(0, i - 1)], B = pts[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, hw = 0.5 * w * Math.sin(Math.PI * Math.pow(u, 1.25));
    L.push([pts[i][0] - dy / l * hw, pts[i][1] + dx / l * hw]); R.push([pts[i][0] + dy / l * hw, pts[i][1] - dx / l * hw]); }
  const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[n][0], pts[n][1]); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.3, `rgba(255,255,255,${0.7 * al})`); gr.addColorStop(1, `rgba(255,255,255,${al})`);
  g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); R.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
  g.lineJoin = "round"; g.lineWidth = Math.max(1.5, w * 0.22); g.strokeStyle = `rgba(36,23,38,${0.5 * al})`; g.stroke(); // a hair of ink: the white reads on light walls too
  g.fillStyle = gr; g.fill();
};
/** ARM SWING: arcs centred on the shoulder. p = the card's base, sh = the shoulder on the card (metres right / up of p),
 *  th(ff) = the arm's angle at film frame ff (rad, 0 = pointing screen right, pi/2 = up), R = shoulder-to-hand length.
 *  Give the same th and R to the arm itself (handAt) so the lines and the arm cannot disagree. n = frames of trail,
 *  gap = angle left free behind the arm (rad), min = the smallest swing that shows lines (rad). */
const armLines = (out: Stage, cam: CamInfo, f: number, p: V3, sh: [number, number], th: (ff: number) => number, R: number, o: { n?: number; gap?: number; min?: number; id?: string; a?: number } = {}) => {
  const n = o.n ?? 4, gap = o.gap ?? 0.13, min = o.min ?? 0.3, t1 = th(f);
  // walk back in time while the swing keeps its direction: the trail stops at the last change of direction
  let t0 = t1, dir = 0; for (let k = 1; k <= n * 4; k++) { const t = th(f - k / 4), d = Math.sign(t0 - t); if (d === 0) continue; if (!dir) dir = d; if (d !== dir) break; t0 = t; }
  const span = Math.abs(t1 - t0) - gap; if (!dir || Math.abs(t1 - t0) < min || span < 0.08) return;
  const head = t1 - dir * gap, size = 2 * (R + 0.05), S = 256 / (R + 0.05), kA = Math.min(1, (Math.abs(t1 - t0) - min) / 0.35 + 0.35) * (o.a ?? 1);
  const draw = (pp: Pen) => { const g = pp.g;
    for (const [rk, lk, w] of [[1.0, 1, 0.02], [0.82, 0.8, 0.016], [0.64, 0.6, 0.013]] as [number, number, number][]) { // outer line longest and thickest
      const a0 = head - dir * span * lk, pts: [number, number][] = []; for (let i = 0; i <= 22; i++) { const a = a0 + (head - a0) * (i / 22); pts.push([256 + Math.cos(a) * R * rk * S, 256 - Math.sin(a) * R * rk * S]); }
      ribbon(g, pts, w * S, 0.95 * kA); } };
  const c = front(cam, p, sh[0], sh[1], 0.09);
  P(out, `armLines|${o.id ?? ""}|${f}`, 512, 512, draw, c[0], c[1], c[2], size, size, 0, true);
};
/** ANYTHING THAT TRAVELS (a prop, a fist going straight up, a runner): lines parallel to its path, behind it.
 *  at(ff) = its world position at film frame ff. side = how far the two side lines sit from the middle one (m): keep it inside
 *  the thing's own width. gap = distance left free behind it (m), n = frames of trail, min = the shortest travel that shows lines (m). */
const speedLines = (out: Stage, cam: CamInfo, f: number, at: (ff: number) => V3, o: { n?: number; side?: number; gap?: number; min?: number; w?: number; id?: string; a?: number } = {}) => {
  const n = o.n ?? 3, side = o.side ?? 0.06, gap = o.gap ?? 0.1, min = o.min ?? 0.25, w = o.w ?? 0.022;
  const C0 = at(f), fw = new THREE.Vector3(C0[0] - cam.pos.x, C0[1] - cam.pos.y, C0[2] - cam.pos.z).normalize(), up = new THREE.Vector3().crossVectors(cam.right, fw).normalize().negate();
  const pr = (q3: V3): [number, number] => { const v = new THREE.Vector3(q3[0] - C0[0], q3[1] - C0[1], q3[2] - C0[2]); return [v.dot(cam.right), v.dot(up)]; };
  // newest first; stop at a change of direction
  const raw: [number, number][] = [[0, 0]]; let hd: [number, number] | null = null;
  for (let k = 1; k <= n * 4; k++) { const q2 = pr(at(f - k / 4)), last = raw[raw.length - 1], d: [number, number] = [last[0] - q2[0], last[1] - q2[1]], l = Math.hypot(d[0], d[1]); if (l < 1e-4) continue; if (!hd) hd = [d[0] / l, d[1] / l]; else if (d[0] * hd[0] + d[1] * hd[1] < 0) break; raw.push(q2); }
  let len = 0; for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
  if (!hd || len < min) return;
  // drop the first `gap` metres behind the thing, then oldest -> newest
  const path: [number, number][] = []; { let acc = 0; for (let i = 1; i < raw.length; i++) { acc += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]); if (acc >= gap) path.push(raw[i]); } path.reverse(); }
  if (path.length < 3) return;
  const m = side + w * 2, a0 = Math.min(...path.map((q2) => q2[0])) - m, a1 = Math.max(...path.map((q2) => q2[0])) + m, b0 = Math.min(...path.map((q2) => q2[1])) - m, b1 = Math.max(...path.map((q2) => q2[1])) + m;
  const Wm = a1 - a0, Hm = b1 - b0, S = Math.min(560, 900 / Math.max(Wm, Hm)), kA = Math.min(1, (len - min) / (min * 0.8) + 0.35) * (o.a ?? 1);
  const draw = (pp: Pen) => { const g = pp.g, N = path.length - 1;
    for (const [off, lk, wk] of [[0, 1, 1], [side, 0.72, 0.8], [-side, 0.5, 0.65]] as [number, number, number][]) { // the middle line longest
      const i0 = Math.round((1 - lk) * N), pts: [number, number][] = [];
      for (let i = i0; i <= N; i++) { const A = path[Math.max(0, i - 1)], B = path[Math.min(N, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; pts.push([(path[i][0] - dy / l * off - a0) * S, (b1 - (path[i][1] + dx / l * off)) * S]); }
      ribbon(g, pts, w * wk * S, 0.95 * kA); } };
  const cx = (a0 + a1) / 2, cy = (b0 + b1) / 2;
  P(out, `speedLines|${o.id ?? ""}|${f}`, Math.max(8, Math.round(Wm * S)), Math.max(8, Math.round(Hm * S)), draw, C0[0] + cam.right.x * cx + up.x * cy - fw.x * 0.03, C0[1] + cam.right.y * cx + up.y * cy - fw.y * 0.03, C0[2] + cam.right.z * cx + up.z * cy - fw.z * 0.03, Wm, Hm, 0, true);
};
/** the hero's (stout build) card marks, metres right / up of his base: shoulder, hanging hand, hand of the "cheer" pose; arm length */
const SH: [number, number] = [0.2, 1.12], HANG: [number, number] = [0.296, 0.68], CHEER: [number, number] = [0.436, 1.79], ARM = 0.46;
const BILLS = 16;
const MUM_O: Outfit = { jacket: "#3f8fa8", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#7a4a2a", dress: "#c25a7a", skin: "#f5c9a0" };
const DAD_O: Outfit = { jacket: "#6d8a3a", pants: "#5a4636", boots: "#3a2c22", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", build: "stout", skin: "#ecd0b6" };
const COP_O: Outfit = { jacket: "#2a3a6a", pants: "#2a3a6a", boots: "#1a1a22", hat: "cap", cap: "#1f2a50", buttons: "#e8c45a", skin: "#c99067" };
const COP2_O: Outfit = { ...COP_O, skin: "#ffe2c2", moustache: "#5a3b2a" };
const DET1_O: Outfit = { jacket: "#c8a46a", pants: "#5a4636", boots: "#3a2c22", hat: "hair", hair: "#2a201a", lapels: true, shirt: "#f4f1ea", tie: "#8a2f3a", skin: "#c99067" };
/** his student and co-author (shot 27): young, dark hair, a mustard sweater over a shirt */
const KRU_O: Outfit = { jacket: "#d89a2c", pants: "#3b3f52", boots: "#2e2a36", hat: "hair", hair: "#3a2418", skin: "#f0c8a0", buttons: "#a8741e" };
const PSY_O: Outfit = { jacket: "#8a6a48", pants: "#4a3a2e", boots: "#3a2a22", hat: "hair", hair: "#c8c0b0", beard: "#c8c0b0", glasses: "#241726", lapels: true, shirt: "#f4f1ea", tie: "#2f5f8a", skin: "#ffe2c2" };
const SINGER_O: Outfit = { jacket: "#7a3ab8", pants: "#1c1a20", boots: "#1c1a20", hat: "hair", hair: "#1c1a20", buttons: "#ffd23f", lapels: true, shirt: "#ff6ad5", skin: "#f5c9a0" };
const LISTEN_O: Outfit = { jacket: "#2f8f8a", pants: "#2a2a36", boots: "#2a2a36", hat: "hair", hair: "#b8453c", dress: "#2f8f8a", skin: "#ffe2c2" };
/** a hand mic (100 x 200) */
const fxMic = (p: Pen) => { p.ell(50, 40, 32, 32, "#b8c0c8", 6); for (let k = -2; k <= 2; k++) p.stroke([[50 + k * 11, 14], [50 + k * 11, 66]], 3, "#6a7078"); p.poly([[34, 70], [66, 70], [58, 190], [42, 190]], "#1c1a20", 5); };
const DET2_O: Outfit = { jacket: "#5a5e66", pants: "#3a3e46", boots: "#2a2a30", hat: "hair", hair: "#9a9a9a", moustache: "#7a7a7a", lapels: true, shirt: "#e8eef4", tie: "#2f5f8a", build: "stout", skin: "#f2c49a" };
/** banknotes bursting out of a bag at film frame f0 from c: each flies out, tumbles and settles to the floor */
const bills = (out: Stage, f: number, f0: number, c: V3, n = BILLS, spread = 1, seed = 0) => {
  for (let i = 0; i < n; i++) { const m = f - f0 - (i % 5); if (m < 0) continue;
    const a = -Math.PI / 2 + (hh(i, 3 + seed) - 0.5) * 2.4, v = (0.055 + 0.05 * hh(i, 4 + seed)) * spread, vx = Math.cos(a) * v, vy = -Math.sin(a) * v * 1.25;
    const drag = 1 - Math.exp(-m / 16), x = c[0] + vx * 16 * drag, y0 = c[1] + vy * 14 * drag - 0.0011 * m * m * (0.6 + 0.6 * hh(i, 5)), y = Math.max(0.03 + 0.004 * i, y0), flut = y > 0.06 ? Math.sin(m * 0.35 + i) : 0;
    P(out, `bill${i % 2}`, 240, 120, (pp) => fxBill(pp, i % 2), x + 0.05 * flut, y, c[2] + 0.25 * (hh(i, 6) - 0.5) + 0.02 * i / n, 0.2, 0.1 * (0.55 + 0.45 * Math.abs(Math.cos(m * 0.3 + i))), y > 0.06 ? m * 0.16 * (i % 2 ? 1 : -1) : i * 0.9); }
};
/** someone walking or running along (dir x, z): front or side view from the lens, legs on the distance covered (phase = dist / 1.6 m stride) */
const walker = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, dir: [number, number], dist: number, fo: FrontOpts, t: number, stride = 1) => {
  const view = viewOf(cam, p[0], p[2], dir[0], dir[1]), ph = q((((dist / (1.6 * stride)) % 1) + 1) % 1, 24);
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], view, { mode: "march", phase: ph, blink: lidAt(t, i), lift: 40, ...fo }, { mode: "march", phase: ph, expr: fo.expr, blink: lidAt(t, i), stride: stride * view.fs, tilt: fo.tilt }, 1));
  blob(out, p[0], p[1], p[2]);
  return out.places[out.places.length - 1];
};
/** the security monitor's target brackets (400 x 400): four red corners */
const fxBrackets = (p: Pen) => { for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = 200 + sx * 170, y = 200 + sy * 170; p.stroke([[x, y - sy * 70], [x, y], [x - sx * 70, y]], 16, "#ff3a2e"); } };
/** the "BANK #2" stamp (400 x 400) */
const fxStamp2 = (p: Pen) => { const g = p.g; g.save(); g.translate(200, 200); g.rotate(-0.2); g.strokeStyle = "#e2302a"; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 148, 0, 7); g.stroke(); g.restore(); txt(p, "2", 200, 190, 230, "#ff3a2e", -0.2); txt(p, "BANK", 200, 320, 52, "#ffffff", -0.2); };
/** a whole lemon = the two 3D halves pressed together; spin turns it about y */
const wholeLemon = (out: Stage, c: V3, spin = 0, s = 0.78, rz = 0) => { (out.props ??= []).push({ n: "lemonA", p: c, yaw: spin + Math.PI / 2, abs: true, s, rz }, { n: "lemonB", p: c, yaw: spin - Math.PI / 2, abs: true, s, rz: -rz }); };
const prop = (out: Stage, pr: PropPose) => { (out.props ??= []).push(pr); };
/** a full-frame paper insert at XRAY */
const insert = (out: Stage, key: string, draw: (p: Pen) => void) => P(out, key, 1080, 1890, draw, XRAY[0], XRAY[1], XRAY[2], 2.4, 4.2);
/** a pencil that moves over an insert (its own card, moved every frame): keys [u, x, y] in the 1080 x 1890 insert canvas, the tip lands on each key */
const pencil = (out: Stage, u: number, keys: [number, number, number][]) => {
  let x = keys[0][1], y = keys[0][2];
  for (let i = 1; i < keys.length; i++) { const k = smooth((u - keys[i - 1][0]) / Math.max(1, keys[i][0] - keys[i - 1][0])); if (u >= keys[i - 1][0]) { x = keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * k; y = keys[i - 1][2] + (keys[i][2] - keys[i - 1][2]) * k; } }
  x += 9 * Math.sin(u * 1.7); y += 6 * Math.cos(u * 2.3); // the hand scribbles
  const S = 2.4 / 1080, rot = -0.45, w = 120 * S * 0.75, h = 420 * S * 0.75, d = 0.464 * h; // tip at the bottom centre of the card
  P(out, "pencil", 120, 420, fxPencil, XRAY[0] + (x - 540) * S + Math.sin(-rot) * d, XRAY[1] - (y - 945) * S + Math.cos(rot) * d, XRAY[2] + 0.03, w, h, rot);
};
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const sh = S(id), base = sh.base;
  LNAME = sh.light;
  const t = f / FPS, u = f - sh.a, out: Stage = { places: [], fx: [] };
  findSun(cam, SUN);
  const W = (w: number) => WU(id, w);
  switch (base) {
    case 1: { // the hook: he presses a lemon half on his cheek at the counter / TWO: the wide, bills flying / LEMON JUICE: his shining face / the camera
      const wide = u >= HOOK.wide && u < HOOK.close, close = u >= HOOK.close && u < HOOK.cctv, cctv = u >= HOOK.cctv, lem = W(5) - 2, jui = W(6) - 4;
      const hd: V3 = [H[0], 1.45, H[2]];
      // low marks: the lemon on his cheek (screen right of his mouth, the eye stays free), the bag hanging from his other fist
      const LEM0: [number, number] = [0.215, 1.325], BAG0: [number, number] = [-0.4, 0.6], LEM1: [number, number] = [0.47, 1.83], BAG1: [number, number] = [-0.5, 1.66];
      const bagAt = (p: V3, xy: [number, number], rot: number, open: number, s = 0.44) => { const c = front(cam, p, xy[0], xy[1], 0.06); P(out, `bag|${open}`, 300, 360, (pp) => fxBag(pp, open), c[0], c[1], c[2], s, s * 1.2, rot); return c; };
      if (wide) { // both arms thrown up together with what they hold: the bag in one fist, the lemon in the other
        const n = u - HOOK.wide, jmpAt = (uu: number) => 0.07 * Math.sin(Math.min(Math.PI, Math.max(0, uu - HOOK.wide - 4) * 0.3)), jmp = jmpAt(u), hp: V3 = [H[0], jmp, H[2]];
        hero(cam, out, hp, { expr: "laugh", facing: 0, look: 0.3, pose: "cheer", poseK: pop(u, HOOK.wide, 6), tilt: 0, headTilt: 4 }, t);
        // the drawn "cheer" pose moves each hand in a straight line from HANG to CHEER by clamp(poseK): the props ride exactly on
        // those hands, and the speed lines are the same path
        const kAt = (uu: number) => clamp01(pop(uu, HOOK.wide, 6)), handXY = (sd: number, uu: number): [number, number] => { const kk = kAt(uu); return [sd * (HANG[0] + (CHEER[0] - HANG[0]) * kk), HANG[1] + (CHEER[1] - HANG[1]) * kk]; };
        const kk = kAt(u), hb = handXY(-1, u), hl = handXY(1, u);
        const bagC = bagAt(hp, [hb[0] - 0.02, hb[1] - 0.2], 0.2 * kk + 0.04 * Math.sin(n * 0.5) * kk, 1, 0.42), lc = front(cam, hp, hl[0] + 0.02, hl[1] + 0.06, 0.07);
        out.lemon = { p: lc, yaw: 0.2, roll: -0.4 * kk, sq: 0, s: 1 };
        speedLines(out, cam, u, (uu) => { const xy = handXY(-1, uu); return front(cam, [H[0], jmpAt(uu), H[2]], xy[0] - 0.02, xy[1] - 0.4, 0.1); }, { id: "bag", side: 0.1, gap: 0.06, n: 3.5, w: 0.028 });
        speedLines(out, cam, u, (uu) => { const xy = handXY(1, uu); return front(cam, [H[0], jmpAt(uu), H[2]], xy[0] + 0.02, xy[1], 0.1); }, { id: "lem", side: 0.06, gap: 0.12, n: 3.5, w: 0.026 });
        bills(out, f, sh.a + HOOK.wide + 1, [bagC[0], bagC[1] + 0.2, bagC[2] + 0.1], BILLS, 1.1);
        burst(out, u, HOOK.wide + 3, [bagC[0] - 0.1, bagC[1] + 0.25, bagC[2] - 0.05], 1.1, "#ffd23f", 10);
        juiced(out, cam, f, hp, 0.8);
      } else if (cctv) { // seen from the side of the hall: he turns his shining face up to the security camera and waves at it, proud
        const n = u - HOOK.cctv, up = pop(u, HOOK.cctv, 6);
        // a big wave with a straight arm swinging about the shoulder: four clean strokes (6 frames each) with a short hold between,
        // never a buzz; the arcs behind it are centred on the same shoulder, with the same angle
        const TH = [0.15, 1.25, 0.45, 1.25, 0.5], thAt = (uu: number) => { const m = uu - HOOK.cctv - 1; let a2 = TH[0]; for (let j = 0; j < 4; j++) a2 += (TH[j + 1] - TH[j]) * smooth((m - j * 8) / 6); return a2; };
        const th = thAt(u), hw = front(cam, H, SH[0] + ARM * Math.cos(th), SH[1] + ARM * Math.sin(th), 0.08);
        hero(cam, out, H, { expr: "grin", facing: 1, look: 0.7, gaze: -0.8, pose: "point", poseK: 1, handAt: onCard(cam, H, hw), tilt: 0, headTilt: -9 * Math.min(1, up) }, t);
        armLines(out, cam, u, H, SH, thAt, ARM, { id: "wave" });
        juiced(out, cam, f, H, 1);
        bagAt(H, [-0.4, 0.6], 0.05, 1);
        for (let k = 0; k < 4; k++) glint(out, u, HOOK.cctv + 1 + k * 4, front(cam, H, -0.1 + 0.1 * k, 1.36 + 0.2 * hh(k, 11), 0.09), 0.16 + 0.05 * (k % 2), 10);
        // the witness: a customer behind him, hands flying up, jaw dropping, a "!" over her, trembling
        const wk = K(u, HOOK.cctv + 1, 3), tr = n < 20 ? 0.012 * Math.sin(u * 3.1) : 0, wp: V3 = [WITNESS[0], 0, WITNESS[2] + tr];
        stand(cam, out, 11, townsfolk(1), "wit", wp, { expr: "shock", blink: 0, facing: -1, look: -0.6, pose: "armsUp", poseK: 0.9 * wk, headTilt: -4 }, t);
        mark(out, u, HOOK.cctv + 2, "!", front(cam, wp, 0.3, 2.0, 0.05), 0.3);
        if (n < 22) { const s2 = q(clamp01((n - 1) / 5), 5); const c2 = front(cam, wp, 0, 1.5, 0.06); P(out, `shockL${s2}`, 400, 400, (p) => fxShockLines(p, s2), c2[0], c2[1], c2[2], 0.85, 0.85); }
      } else { // close: one real press: grip, squeeze, squirt, release; on LEMON the squirt, on JUICE his whole face shines
        // the press as an envelope (not a loop): held firmly from frame 0; a short loosening before LEMON, a hard squeeze on it, then he lets up, proud
        const sq = close ? 0.35 - 0.3 * K(u, lem - 6, 4) + 0.95 * K(u, lem - 1, 3) - 0.6 * K(u, lem + 8, 8) : 0.35 + 0.35 * K(u, 2, 6) + 0.08 * Math.sin(u * 0.5);
        const sh2 = close ? K(u, jui, 4) : 0, away = close ? K(u, jui + 6, 8) : 0; // after the squirt the fruit comes off the cheek a little: look at the result
        const lxy: [number, number] = [LEM0[0] - 0.035 * sq + 0.07 * away, LEM0[1] + 0.02 * away], lc = front(cam, H, lxy[0], lxy[1], 0.075);
        const hand = front(cam, H, lxy[0] + 0.085, lxy[1] - 0.03, 0.08);
        const me = hero(cam, out, H, { expr: close && u < jui ? "smile_closed" : "grin", facing: 0, look: close && u >= jui + 6 ? 0 : 0.5, pose: "point", poseK: 1, handAt: onCard(cam, H, hand), tilt: 2, headTilt: 5 + 5 * sq - 6 * away }, t);
        if (close) me.tint = [1, 0.86, 0.2, q(0.12 * sh2, 12)];
        out.lemon = { p: lc, yaw: -1.25, roll: 0.25 - 0.2 * sq, sq, s: 1 };
        juiced(out, cam, f, H, close ? 0.55 + 0.45 * sh2 : 0.55);
        // the juice runs while he squeezes: a few drops, more of them the harder he presses
        for (let k = 0; k < 8; k++) { const born = Math.floor(f / 3) * 3 - k * 3; if (hh(born, 1) > 0.35 + 0.6 * sq) continue; drop(out, f, born, [lc[0] + 0.02, lc[1] - 0.05, lc[2]], 0.4 + 1.4 * hh(born, 2), k, true, 0.045, 0.012 + 0.016 * hh(born, 7)); }
        bagAt(H, [BAG0[0], BAG0[1] + 0.012 * Math.sin(u * 0.5)], 0.05 * Math.sin(u * 0.5), 0.5);
        if (close) { // LEMON: a rounded squirt thrown to the free side, beads flying; JUICE: sparkles on the skin, a glow behind his head
          { const n = u - lem; if (n >= 0 && n < 14) { const s = q(n / 14, 14); P(out, `juice${s}`, 400, 400, (p) => fxJuice(p, s), lc[0] + 0.2, lc[1] - 0.02, lc[2] + 0.02, 0.62, 0.62, 0, true); } }
          for (let k = 0; k < 9; k++) drop(out, f, sh.a + lem + (k % 3), [lc[0] + 0.05, lc[1], lc[2] + 0.03], 0.8 + k * 0.42, k, true, 0.055, 0.016 + 0.03 * hh(k, 9));
          { const g = q(sh2 * (0.8 + 0.2 * Math.sin(u * 0.6)), 10); if (g > 0) P(out, `glowY|${g}`, 300, 300, (p) => fxGlowSoft(p, [255, 226, 90], 0.55 * g), hd[0], hd[1], hd[2] - 0.12, 1.2, 1.2, 0, true); }
          burst(out, u, jui, [hd[0], hd[1], hd[2] - 0.1], 1.3, "#ffe14a", 12);
          for (let k = 0; k < 4; k++) glint(out, u, jui + k * 4, front(cam, H, -0.17 + 0.07 * k, 1.3 + 0.26 * hh(k, 11), 0.09), 0.1 + 0.05 * (k % 2), 10);
        }
      }
      // ---- the teller behind the counter: hands up at once, eyes popping, a "!" ----
      if (!cctv) { const sk = wide ? K(u, HOOK.wide + 1, 3) : 1, tr = wide && u < HOOK.wide + 20 ? 0.012 * Math.sin(u * 3.1) : 0, tp: V3 = [TELLER[0] + tr, 0, TELLER[2]];
        stand(cam, out, 2, TELLER_O, "teller", tp, { expr: "shock", blink: 0, facing: 0, look: -0.5, pose: "armsUp", poseK: 0.9 * sk, headTilt: -3 }, t, 1, false);
        if (wide) { mark(out, u, HOOK.wide + 3, "!", [tp[0] + 0.3, 2.25, tp[2] + 0.1], 0.3); if (u < HOOK.wide + 24) { const s2 = q(clamp01((u - HOOK.wide - 1) / 5), 5); P(out, `shockL${s2}`, 400, 400, (p) => fxShockLines(p, s2), tp[0], 1.5, tp[2] + 0.06, 0.8, 0.8); } } }
      // ---- the buddy leaning over the counter on the right, scooping the drawer into the second bag ----
      if (wide) { const n = u - HOOK.wide, bp: V3 = BUDDY, bag2 = front(cam, bp, -0.44, 0.98 + 0.02 * Math.sin(n * 0.8), 0.14);
        const bd = stand(cam, out, 3, BUDDY_O, "buddy", bp, { expr: "grin", facing: -1, look: -0.6, pose: "offer", poseK: 1, handAt: onCard(cam, bp, [bag2[0], bag2[1] + 0.2, bag2[2]], 1, true), tilt: 5 }, t);
        bd.mirror = true;
        P(out, "bag|1", 300, 360, (p) => fxBag(p, 1), bag2[0], bag2[1], bag2[2], 0.44, 0.53, 0.1 + 0.04 * Math.sin(n * 0.8));
        bills(out, f, sh.a + HOOK.wide + 3, [bag2[0], bag2[1] + 0.3, bag2[2] + 0.06], 8, 0.7, 7);
      }
      break;
    }
    case 2: { // the sofa: he tosses a lemon, bored, in the TV glow / the buddy pops up behind the sofa, finger raised / TIP: a bulb over his head
      const pop2 = W(13) - 2, tip = W(17) - 2, turned = K(u, pop2 + 3, 5);
      // the date card: drops into the frame on "Pittsburgh", bounces, sparkles; the year shines on "ninety-five"; it flies off as the camera glides to the sofa
      { const in0 = W(10) - 2, yr = W(12) - 2, out0 = W(12) + 4, ki = pop(u, in0, 9), ko = smooth((u - out0) / 9);
        if (ki > 0 && ko < 1) { const c = camAt(id, f), dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], l = Math.hypot(dx, dy, dz), d = 1.2;
          const rx = -0.1 + 0.9 * ko, ry = 0.14 + 0.55 * (1 - Math.min(1, ki)) + 0.25 * ko, glow = u >= yr ? Math.max(0, 1 - (u - yr) / 22) * Math.min(1, (u - yr + 1) / 3) : 0, gq = q(glow, 8);
          const cx = c.pos[0] + dx / l * d + cam.right.x * rx, cy = c.pos[1] + dy / l * d + ry, cz = c.pos[2] + dz / l * d + cam.right.z * rx, s2 = 0.46 * (0.85 + 0.15 * Math.min(1, ki)) * (1 + 0.06 * glow);
          P(out, `dateCard|${gq}`, 420, 560, (pp) => fxDateCard(pp, gq), cx, cy, cz, s2 * 0.75, s2, -0.08 + 0.12 * Math.sin(Math.min(1, (u - in0) / 12) * Math.PI * 2) * (1 - Math.min(1, (u - in0) / 14)) - 0.7 * ko);
          if (u >= in0 && u < in0 + 12) burst(out, u, in0 + 2, [cx, cy, cz - 0.05], 0.7, "#fff3c0", 10);
          if (u >= yr) for (let k = 0; k < 3; k++) glint(out, u, yr + k * 4, [cx - 0.1 + 0.1 * k, cy + 0.02 + 0.03 * (k % 2), cz + 0.01], 0.09, 10); } }
      // two tosses: the lemon flies up from his hand and drops back into it
      const tossAt = (uu: number) => { for (const t0 of [60]) { const m = (uu - t0) / 20; if (m >= 0 && m < 1) return 0.42 * 4 * m * (1 - m); } return 0; };
      const hand: [number, number] = [0.3, 0.42 + 0.05 * K(u, tip - 6, 5)], lc = front(cam, SOFA, hand[0], hand[1] + 0.07 + tossAt(u), 0.08);
      const toBud = u >= 70 && u < tip - 1, gives = W(14) - 3;
      const me = stand(cam, out, 1, HERO_O, "hero", SOFA, { mode: "sit", expr: u < pop2 + 4 ? "neutral" : u < tip - 1 ? "smile" : "grin", facing: toBud ? 1 : 0, look: toBud ? 1 : 0.1, gaze: tossAt(u) > 0.15 ? -0.2 + 0.9 * tossAt(u) : toBud ? 0.6 : u >= tip ? 0.5 : 0.2,
        pose: "offer", poseK: 1, handAt: onCard(cam, SOFA, front(cam, SOFA, hand[0], hand[1], 0.08)), headTilt: toBud ? -8 : 0, tilt: toBud ? 3 : 0 }, t, 1, false);
      void me;
      wholeLemon(out, lc, u * 0.05 + (tossAt(u) > 0 ? u * 0.25 : 0), 0.74);
      if (u >= tip) for (let k = 0; k < 2; k++) glint(out, u, tip + k * 6, [lc[0] + 0.04, lc[1] + 0.04, lc[2] + 0.02], 0.14, 10);
      // the buddy springs up behind the sofa back, mirrored so his raised finger points at him
      const by = -0.95 + 0.95 * pop(u, pop2, 7), bp: V3 = [BUD2[0], by, BUD2[2]];
      if (u >= pop2 - 1) { const up2 = front(cam, bp, -0.42, 1.62, 0.05), pt = K(u, gives, 5) - K(u, tip + 4, 6), fing: V3 = [up2[0] + (lc[0] + 0.05 - up2[0]) * pt * 0.7, up2[1] + (lc[1] + 0.1 - up2[1]) * pt * 0.7, up2[2] + (lc[2] - up2[2]) * pt * 0.7];
        const bd = stand(cam, out, 3, BUDDY_O, "buddy", bp, { expr: u < tip ? "grin" : "smile_closed", facing: -1, look: -0.8, gaze: -0.3, pose: "point", poseK: K(u, pop2 + 2, 5), handAt: onCard(cam, bp, fing, 1, true), tilt: 4, headTilt: 6 }, t, 1, false);
        bd.mirror = true;
        speedLines(out, cam, u, (uu) => front(cam, [BUD2[0], -0.95 + 0.95 * pop(uu, pop2, 7), BUD2[2]], 0, 1.5, 0.06), { id: "bud", side: 0.12, gap: 0.12, n: 3, min: 0.2, w: 0.03 }); }
      // TIP: the idea lights up over his head
      { const k = pop(u, tip, 7); if (k > 0) { const c = front(cam, SOFA, 0.12, 1.3 + 0.02 * Math.sin(u * 0.3), 0.1), on = q(clamp01((u - tip) / 3), 6); P(out, `bulb${on}`, 240, 240, (pp) => fxBulbIdea(pp, on), c[0], c[1], c[2], 0.34 * k, 0.34 * k); burst(out, u, tip, [c[0], c[1], c[2] - 0.05], 0.7, "#ffd23f", 10); } }
      juiced(out, cam, f, SOFA, 0, 0.92, 0);
      break;
    }
    case 3: { // insert: the buddy's pitch on paper
      const hides = W(20), cams = W(24), uu = Math.round(u);
      insert(out, `pitch|${uu}`, (pp) => fxPitch(pp, uu, hides, cams));
      pencil(out, u, [[-2, 900, 1500], [0, 260, 700], [6, 300, 650], [8, 560, 700], [12, 720, 690], [18, 850, 700], [hides - 3, 360, 760], [hides, 250, 700], [hides + 6, 120, 980], [cams - 10, 700, 1100], [cams - 4, 420, 1120], [cams, 330, 1260], [cams + 6, 300, 1480], [cams + 12, 760, 1650], [cams + 22, 1150, 1500]]);
      break;
    }
    case 4: { // the kitchen table: he raises the knife, chops, the lemon splits and the halves rock apart
      const hit = W(27) - 2, lift = u < 3 ? 0.06 : u < hit - 2 ? 0.06 + 0.26 * smooth((u - 3) / 5) : u < hit ? 0.32 * (1 - smooth((u - hit + 2) / 2)) : u < hit + 12 ? 0 : 0.03 * K(u, hit + 12, 6);
      const ky = BOARD_Y + 0.045 + lift, kz = KLEM[2], kx = KLEM[0] + 0.13; // knife along x: tip to screen left, handle in his right hand
      prop(out, { n: "knife", p: [kx, ky, kz], yaw: Math.PI, abs: true, rz: lift > 0.1 ? -0.12 : 0 });
      const split = K(u, hit, 3), rock = u < hit ? 0 : 0.62 - 0.4 * Math.exp(-(u - hit) / 5) * Math.cos((u - hit) * 0.7), off = 0.05 * smooth((u - hit) / 4);
      const ly = BOARD_Y + 0.085 * 0.78 * 0.82;
      prop(out, { n: "lemonA", p: [KLEM[0] - 0.8 * off, ly, KLEM[2] + 0.002 + off], yaw: 0, abs: true, s: 0.78, rx: -rock * split });
      prop(out, { n: "lemonB", p: [KLEM[0] + 0.8 * off, ly, KLEM[2] - 0.002 - off], yaw: Math.PI, abs: true, s: 0.78, rx: -rock * K(u, hit + 2, 3) });
      // him behind the table: right hand on the knife handle, left hand steadying the board
      hero(cam, out, KHERO, { expr: u < hit ? "stern" : u < hit + 8 ? "shock" : "grin", facing: 0, look: u < hit + 10 ? -0.25 : 0.1, gaze: u < hit + 10 ? -0.8 : -0.1, pose: "offer", poseK: 1,
        handAt: onCard(cam, KHERO, [kx + 0.06, ky - 0.022, kz]), handAtL: onCard(cam, KHERO, [KLEM[0] - 0.22, BOARD_Y + 0.01, KLEM[2] - 0.05]), handFront: true, tilt: 0, headTilt: u < hit ? 4 : 2 }, t);
      speedLines(out, cam, u, (uu) => { const l2 = uu < hit - 2 ? 0.32 : uu < hit ? 0.32 * (1 - smooth((uu - hit + 2) / 2)) : 0; return [kx - 0.18, BOARD_Y + 0.045 + l2, kz]; }, { id: "knife", side: 0.05, gap: 0.04, n: 2.5, min: 0.12, w: 0.016 });
      if (lift > 0.25) glint(out, u, 7, [kx - 0.18, ky, kz + 0.01], 0.12, 8);
      burst(out, u, hit, [KLEM[0], ly + 0.03, KLEM[2] + 0.08], 0.42, "#ffe14a", 10);
      for (let k = 0; k < 10; k++) drop(out, f, sh.a + hit + (k % 3), [KLEM[0] + (k % 2 ? 0.03 : -0.03), ly + 0.03, KLEM[2] + 0.09], (k % 2 ? 1 : -1) * (0.5 + 0.3 * k), k, true, 0.035, 0.02 + 0.012 * (k % 4));
      break;
    }
    case 5: { // close: both halves scrubbing his cheeks in circles, eyes squeezed; ALL: squirts both sides, the whole face shines
      const all = W(33) - 2, up = smooth(u / 7), down = K(u, all + 16, 12), rub = u > 5 && u < all + 16 ? 1 : 0;
      const ang = u * 0.55, circ = (sd: number): [number, number] => [sd * (0.155 - 0.02 * down) + 0.03 * Math.cos(ang * sd) * rub, 1.36 - 0.25 * down + 0.03 * Math.sin(ang) * rub];
      const hl = (sd: number): [number, number] => { const c = circ(sd), hang: [number, number] = [sd * 0.3, 0.68]; return [hang[0] + (c[0] - hang[0]) * up, hang[1] + (c[1] - hang[1]) * up]; };
      const L = hl(-1), Rr = hl(1), pL = front(cam, STAND, L[0], L[1], 0.09), pR = front(cam, STAND, Rr[0], Rr[1], 0.09);
      const sk = all - u;
      hero(cam, out, STAND, { expr: u < 6 ? "smile" : u < all ? "laugh" : u < all + 14 ? "pained" : "grin", facing: 0, look: 0, gaze: 0.1, pose: "offer", poseK: 1, handAt: onCard(cam, STAND, front(cam, STAND, Rr[0] + 0.03, Rr[1] - 0.03, 0.09)), handAtL: onCard(cam, STAND, front(cam, STAND, L[0] - 0.03, L[1] - 0.03, 0.09)), handFront: up > 0.6,
        tilt: 0, headTilt: 3 * Math.sin(ang * 0.5) * rub + (sk < 0 && sk > -14 ? -5 : 0) }, t);
      for (const [pc, nm, sd] of [[pL, "lemonA", -1], [pR, "lemonB", 1]] as [V3, "lemonA" | "lemonB", number][]) prop(out, { n: nm, p: pc, yaw: Math.PI - sd * 0.7, s: 0.72, sq: rub ? 0.25 + 0.2 * Math.sin(ang * 2 + sd) : 0 });
      juiced(out, cam, f, STAND, 0.2 + 0.5 * K(u, 8, all - 6), 1.45, u > 20 ? 1 : 0);
      // the juice runs while he scrubs, and bursts out on ALL
      if (rub) for (let k = 0; k < 6; k++) { const born = Math.floor(f / 4) * 4 - k * 4; if (hh(born, 3) > 0.6) continue; const sd = born % 8 ? 1 : -1, c = sd > 0 ? pR : pL; drop(out, f, born, [c[0], c[1] - 0.04, c[2]], sd * (0.4 + hh(born, 2)), k, true, 0.035, 0.008); }
      { const n = u - all; if (n >= 0 && n < 14) { const s2 = q(n / 14, 14); for (const [c, sd] of [[pR, 1], [pL, -1]] as [V3, number][]) P(out, `juice${s2}`, 400, 400, (pp) => fxJuice(pp, s2), c[0] + sd * 0.17, c[1], c[2] + 0.02, sd * 0.5, 0.5, 0, true); } }
      for (let k = 0; k < 12; k++) { const sd = k % 2 ? 1 : -1, c = sd > 0 ? pR : pL; drop(out, f, sh.a + all + (k % 3), [c[0] + sd * 0.04, c[1], c[2] + 0.03], sd * (0.8 + 0.3 * k), k, true, 0.045, 0.02 + 0.02 * hh(k, 9)); }
      for (let k = 0; k < 3; k++) glint(out, u, all + 4 + k * 5, front(cam, STAND, -0.12 + 0.12 * k, 1.42 + 0.12 * hh(k, 4), 0.1), 0.09, 10);
      break;
    }
    case 6: { // arm out, the Polaroid turned on himself, eyes shut tight; POLAROID: the flash; then dazzled
      const fl = W(40) - 2, ext = smooth(u / 9), rec = K(u, fl, 3) - K(u, fl + 26, 12);
      const pc0 = front(cam, STAND, 0.26 + 0.12 * ext - 0.04 * rec, 1.3 + 0.3 * ext - 0.08 * rec, 0.12 + 0.28 * ext), hd: V3 = [STAND[0], 1.45, STAND[2]], dn = K(u, 50, 10);
      const pc: V3 = [pc0[0] + (PC7[0] - pc0[0]) * dn, pc0[1] + (PC7[1] - pc0[1]) * dn, pc0[2] + (PC7[2] - pc0[2]) * dn];
      const yaw = Math.atan2(hd[0] - pc0[0], hd[2] - pc0[2]) + dn * (Math.PI - 0.5 + Math.atan2(hd[0] - PC7[0], hd[2] - PC7[2]) - Math.atan2(hd[0] - pc0[0], hd[2] - pc0[2])), flash = u >= fl && u < fl + 2 ? 1 - 0.5 * (u - fl) : 0;
      prop(out, { n: "pola", p: pc, yaw, abs: true, rx: -0.15 * (1 - dn), flash, rz: 0.08 * (1 - dn) });
      hero(cam, out, STAND, { expr: u < 5 ? "grin" : u < fl ? "smile_closed" : u < fl + 24 ? "dazed" : "smile", facing: 1, look: 0.5, gaze: 0.3, pose: "offer", poseK: 1, handAt: onCard(cam, STAND, [pc[0], pc[1] - 0.05, pc[2]]), tilt: -6 * rec, headTilt: -4 + 8 * rec }, t);
      juiced(out, cam, f, STAND, 0.6, 1.45, 1);
      if (u >= fl && u < fl + 10) { const fc: V3 = [pc[0], pc[1] + 0.06, pc[2]]; glint(out, u, fl, fc, 0.5, 10); burst(out, u, fl, fc, 0.8, "#ffffff", 9); }
      { const n = u - fl - 3; if (n >= 0 && n < 24) { const c = front(cam, STAND, 0, 1.72, 0.08); P(out, `stars${q((n / 24) % 1, 12)}`, 420, 220, (pp) => fxStars(pp, (n / 24) % 1), c[0], c[1], c[2], 0.5, 0.26); } }
      break;
    }
    case 7: { // the photo slides out of the slot / he pulls it out and flaps it twice / looks at it / NOT: thrust to the lens, empty
      const outW = W(46), take = outW + 2, held = take + 8, not = W(48) - 2, dev = clamp01((u - take) / 26);
      const pc = PC7, hd: V3 = [STAND[0], 1.45, STAND[2]], pyaw = Math.atan2(hd[0] - pc[0], hd[2] - pc[2]) + Math.PI - 0.5;
      const slide = clamp01((u - (W(45) - 4)) / (outW - W(45) + 4));
      const low = K(u, held, 10), pcx: V3 = [pc[0] - 0.1 * low, pc[1] - 0.45 * low, pc[2] + 0.05 * low];
      prop(out, { n: "pola", p: pcx, yaw: pyaw, abs: true, out: u < take ? smooth(slide) : 0, dev: 0, rx: 0.3 * low });
      if (u < take) speedLines(out, cam, u, (uu) => { const sl = smooth(clamp01((uu - (W(45) - 4)) / (outW - W(45) + 4))); return [pc[0] + Math.sin(pyaw) * 0.1 * sl, pc[1] - 0.04, pc[2] + Math.cos(pyaw) * 0.1 * sl]; }, { id: "slot", side: 0.035, gap: 0.01, n: 3, min: 0.03, w: 0.008 });
      // the free photo starts exactly where the ejected one lies (flat, face up) and his right hand pulls it up beside his face
      const slotP: V3 = [pc[0] + Math.sin(pyaw) * 0.1255, pc[1] - 0.042, pc[2] + Math.cos(pyaw) * 0.1255], g = smooth((u - take) / 8);
      const FL = [0, 0.5, -0.3, 0.45, 0], flapAt = (uu: number) => { const m = uu - held; if (m < 0) return 0; let a2 = FL[0]; for (let j = 0; j < 4; j++) a2 += (FL[j + 1] - FL[j]) * smooth((m - j * 6) / 4); return a2; };
      const thr = K(u, not - 5, 5), ph1 = front(cam, STAND, 0.22 - 0.27 * thr, 1.3 + 0.03 * thr, 0.1 + 0.72 * thr);
      const ph: V3 = [slotP[0] + (ph1[0] - slotP[0]) * g, slotP[1] + (ph1[1] - slotP[1]) * g, slotP[2] + (ph1[2] - slotP[2]) * g];
      const fy = Math.atan2(cam.pos.x - ph[0], cam.pos.z - ph[2]), dy = Math.atan2(Math.sin(fy - pyaw), Math.cos(fy - pyaw));
      if (u >= take) prop(out, { n: "photo", p: ph, yaw: pyaw + dy * g, abs: true, rx: -Math.PI / 2 * (1 - g), rz: flapAt(u) - 0.05 * g + (u > not + 2 ? 0.025 * Math.sin((u - not) * 1.1) : 0), dev, s: 1 + 0.25 * thr });
      if (u >= held && u < held + 26) speedLines(out, cam, u, (uu) => { const a2 = flapAt(uu), c = front(cam, STAND, 0.22, 1.3, 0.1); return [c[0] + 0.07 * Math.sin(a2) * cam.right.x, c[1] + 0.07 * Math.cos(a2), c[2] + 0.07 * Math.sin(a2) * cam.right.z]; }, { id: "flap", side: 0.02, gap: 0.015, n: 2, min: 0.04, w: 0.01 });
      const hand: V3 = [ph[0], ph[1] - 0.06 * g, ph[2]], looking = u >= held + 12 && u < not;
      hero(cam, out, STAND, { expr: u < take ? "smile" : u < not - 6 ? "grin" : u < not ? "smile" : u < not + 16 ? "shock" : "smile", facing: 0, look: looking ? 0.7 : u < not ? 0.4 : 0, gaze: looking ? -0.1 : u < not ? -0.3 : 0, pose: "offer", poseK: 1,
        handAt: onCard(cam, STAND, u < take ? [pc[0] + 0.05, pc[1] - 0.075, pc[2] + 0.02] : hand), handAtL: onCard(cam, STAND, [pcx[0] - 0.05, pcx[1] - 0.075, pcx[2] + 0.02]), handFront: true, tilt: 0,
        headTilt: u >= not && u < not + 16 ? -6 - 3 * Math.sin((u - not) * 0.5) : looking ? 6 : 3 + 4 * K(u, not + 16, 10) }, t);
      juiced(out, cam, f, STAND, 0.6, 1.45, 1);
      mark(out, u, not - 1, "?", front(cam, STAND, 0.1, 1.5, 0.95), 0.12);
      break;
    }
    case 8: { // inserts: bad film? bad aim? nobody knows
      const uu = Math.round(u);
      const b1 = W(53) - 4, b2 = W(55) - 4;
      insert(out, `doubt|${uu}`, (pp) => fxDoubt(pp, uu, b1, b2, W(52), W(54), W(55)));
      pencil(out, u, [[0, 900, 1300], [6, 700, 700], [W(52) - 4, 560, 900], [W(52), 330, 980], [W(52) + 6, 200, 1180], [b1, 900, 1300], [b1 + 6, 720, 930], [W(54) - 4, 720, 900], [W(54) + 4, 550, 580], [b2 - 2, 860, 1200], [b2 + 6, 540, 760], [W(55) + 4, 760, 1080], [W(55) + 20, 1150, 1400]]);
      break;
    }
    case 9: { // low angle: he lifts the photo over his head like a trophy; PROOF: gold burst, halo, his face lit gold
      const pr = W(60) - 2, kAt = (uu: number) => smooth((uu - 6) / (pr - 8)) + 0.04 * Math.sin(Math.PI * clamp01((uu - pr + 2) / 8)), yAt = (uu: number) => 0.98 + (1.98 - 0.98) * kAt(uu);
      const ph = front(cam, STAND, 0.0, yAt(u), 0.14);
      prop(out, { n: "photo", p: ph, yaw: 0, rz: 0.04 * Math.sin(u * 0.2), dev: 1, s: 1.9 });
      // both hands on the photo's lower corners all the way up: he looks at it, then the chest comes up with it on PROOF
      const me = hero(cam, out, STAND, { expr: u < pr - 10 ? "smile" : u < pr ? "grin" : "laugh", facing: 0, look: 0, gaze: u < pr ? 0.2 + 0.8 * kAt(u) : 0.4, pose: "offer", poseK: 1,
        handAt: onCard(cam, STAND, front(cam, STAND, 0.118, yAt(u) - 0.075, 0.14)), handAtL: onCard(cam, STAND, front(cam, STAND, -0.118, yAt(u) - 0.075, 0.14)), handFront: true, tilt: -3 * K(u, pr - 4, 6), headTilt: -5 * kAt(u) }, t);
      me.tint = [1, 0.84, 0.3, q(0.22 * K(u, pr, 3), 12)];
      speedLines(out, cam, u, (uu) => front(cam, STAND, 0, yAt(uu), 0.14), { id: "proof", side: 0.06, gap: 0.12, n: 3, min: 0.15, w: 0.022 });
      { const g = q(K(u, pr, 3) * (0.85 + 0.15 * Math.sin(u * 0.5)), 10); if (g > 0) P(out, `glowG|${g}`, 300, 300, (pp) => fxGlowSoft(pp, [255, 210, 80], 0.7 * g), ph[0], ph[1], ph[2] - 0.15, 1.3, 1.3, 0, true); }
      burst(out, u, pr, [ph[0], ph[1], ph[2] - 0.1], 1.4, "#ffd23f", 14);
      for (let j = 0; j < 4; j++) glint(out, u, pr + 2 + j * 4, [ph[0] - 0.05 + 0.035 * j, ph[1] + 0.05 - 0.03 * (j % 2), ph[2] + 0.01], 0.12, 10);
      break;
    }
    case 10: { // the doors burst open, he marches in chest out / past the queue, heads turning / his bare shining face: BARE
      const mar = W(63) - 3, bare = W(68) - 2, z = marchZ(u), hp: V3 = [MX, 0, z];
      walker(cam, out, 1, HERO_O, "hero", hp, [0, -1], 5.5 - z, { expr: u < bare - 1 ? "smile_closed" : "grin", facing: 0, look: 0, tilt: -6, headTilt: -5, gaze: 0.15 }, t);
      if (u < W(66) - 2 || u >= W(67) - 2) juiced(out, cam, f, hp, 0.85, 1.45, 1); // the side view has no sheen (its face sits elsewhere)
      if (u >= 12) { const bz = marchZ(u - 12); walker(cam, out, 3, BUDDY_O, "buddy", [MX + 0.6, 0, bz], [0, -1], 5.5 - bz, { expr: "grin", look: -0.3, tilt: -2 }, t); }
      // MARCHES: the doors slam open on daylight, a white burst, dust
      if (u >= mar) { burst(out, u, mar, [MX, 1.6, 5.3], 1.6, "#fff3c0", 12); const g = q(Math.max(0, 1 - (u - mar) / 18), 10); if (g > 0) P(out, `glowW|${g}`, 300, 300, (pp) => fxGlowSoft(pp, [255, 246, 220], 0.8 * g), MX, 1.4, 4.9, 3.2, 3.2, 0, true); }
      // the queue: each customer turns as he passes, two of them get a "?" on BARE
      QUEUE.forEach((qp, k) => { const tk = 5 + (5.5 - (qp[2] + 1.0)) / 0.075, turn = K(u, tk, 4);
        stand(cam, out, 20 + k, townsfolk(k + 2), "q" + k, qp, { expr: turn < 0.5 ? "neutral" : k === 1 ? "shock" : "nervous", facing: turn > 0.5 ? 1 : 0, look: turn > 0.5 ? 0.8 : -0.3, headTilt: turn > 0.5 ? -3 : 0, pose: k === 1 ? "armsUp" : undefined, poseK: k === 1 ? 0.5 * turn : 0 }, t);
        if (k !== 1) mark(out, u, bare + k * 2, "?", [qp[0] + 0.25, 2.05, qp[2]], 0.3); });
      stand(cam, out, 2, TELLER_O, "teller", TELLER, { expr: "nervous", look: 0.4 }, t, 1, false);
      if (u >= bare - 1) for (let k = 0; k < 4; k++) glint(out, u, bare - 1 + k * 3, front(cam, hp, -0.15 + 0.1 * k, 1.36 + 0.18 * hh(k, 5), 0.1), 0.14 + 0.04 * (k % 2), 10);
      break;
    }
    case 11: { // the security monitor: he looks right up into the camera, grins and waves; brackets lock on RIGHT
      const rt = W(71) - 2, wv = W(74) - 8, TH = [0.15, 1.25, 0.45, 1.25, 0.5], thAt = (uu: number) => { const m = uu - wv; let a2 = TH[0]; for (let j = 0; j < 4; j++) a2 += (TH[j + 1] - TH[j]) * smooth((m - j * 8) / 6); return a2; };
      const up = K(u, rt - 6, 6), th = thAt(u), hw = front(cam, H, SH[0] + ARM * Math.cos(th), SH[1] + ARM * Math.sin(th), 0.08);
      hero(cam, out, H, { expr: u < wv ? "smile" : "laugh", facing: 0, look: -0.3, gaze: 0.2 + 0.8 * up, headTilt: -8 * up, pose: u >= wv - 4 ? "point" : undefined, poseK: K(u, wv - 4, 4), handAt: u >= wv - 4 ? onCard(cam, H, hw) : undefined }, t);
      if (u >= wv) armLines(out, cam, u, H, SH, thAt, ARM, { id: "wave11" });
      juiced(out, cam, f, H, 1, 1.45, 1);
      { const c = front(cam, H, 0.02, 1.45, 0.12), k = 1 - 0.55 * smooth((u - rt + 1) / 4), bl = u >= rt + 3 && u < rt + 16 ? (Math.floor((u - rt) / 2) % 2 ? 0.75 : 1) : 1; if (u >= rt - 1) P(out, `brk${bl}`, 400, 400, fxBrackets, c[0], c[1], c[2], 1.1 * k * bl, 1.1 * k * bl, 0, true); }
      const bag = front(cam, H, -0.42, 0.25, 0.05); P(out, "bag|1", 300, 360, (pp) => fxBag(pp, 1), bag[0], bag[1], bag[2], 0.42, 0.5, 0.05);
      stand(cam, out, 2, TELLER_O, "teller", TELLER, { expr: "shock", blink: 0, look: -0.5, pose: "armsUp", poseK: 0.9 }, t, 1, false);
      { const bp: V3 = BUDDY, bag2 = front(cam, bp, -0.44, 0.98 + 0.02 * Math.sin(u * 0.8), 0.14); const bd = stand(cam, out, 3, BUDDY_O, "buddy", bp, { expr: "grin", facing: -1, look: -0.6, pose: "offer", poseK: 1, handAt: onCard(cam, bp, [bag2[0], bag2[1] + 0.2, bag2[2]], 1, true), tilt: 5 }, t); bd.mirror = true; P(out, "bag|1", 300, 360, (pp) => fxBag(pp, 1), bag2[0], bag2[1], bag2[2], 0.44, 0.53, 0.1); }
      break;
    }
    case 12: { // bank B: the two of them run at the lens with the bags over their heads, bills flying off; SECOND: the stamp
      const sec = W(78) - 2, B = BANK2[0];
      const runner = (who: 1 | 3, o: Outfit, key: string, x: number, lag: number) => { const uu = u - lag, z = runZ(uu), p: V3 = [B + x, 0, z], ph = (z + 0.9) / (1.6 * 1.25), bob = 0.04 * Math.abs(Math.sin(ph * Math.PI * 2));
        walker(cam, out, who, o, key, p, [0, 1], z + 0.9, { expr: who === 1 ? (u < sec ? "grin" : "laugh") : "laugh", facing: 0, look: who === 1 ? 0.2 : -0.2, tilt: 7, pose: "lift", poseK: 1, gaze: 0.2 }, t, 1.25);
        const c = front(cam, p, 0, 2.05 + bob, 0.06); P(out, "bag|1", 300, 360, (pp) => fxBag(pp, 1), c[0], c[1], c[2], 0.5, 0.6, 0.1 * Math.sin(ph * 6.28));
        for (let b = 0; b < 8; b++) { const u0 = b * 5 + lag; if (u < u0) continue; const z0 = runZ(u0 - lag), c0: V3 = [B + x, 2.2, z0]; bills(out, f, sh.a + u0, c0, 3, 0.5, b + who * 10); }
        if (who === 1) juiced(out, cam, f, p, 0.8, 1.45, 0); return p; };
      runner(3, BUDDY_O, "buddy", 0.8, 6); runner(1, HERO_O, "hero", -0.4, 0);
      stand(cam, out, 2, TELLER_O, "tellerB", [B + 0.5, 0, -2.2], { expr: "shock", blink: 0, look: 0.3, pose: "armsUp", poseK: 0.9 }, t, 1, false);
      stand(cam, out, 21, townsfolk(4), "custB", [B - 1.6, 0, -0.2], { expr: "shock", blink: 0, facing: 1, look: 0.5, pose: "armsUp", poseK: 0.6 * K(u, 4, 5) }, t);
      { const k = pop(u, sec, 7); if (k > 0) { const c = camAt(id, f), dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], l = Math.hypot(dx, dy, dz), d = 1.25;
        P(out, "stamp2", 400, 400, fxStamp2, c.pos[0] + dx / l * d + cam.right.x * 0.2, c.pos[1] + dy / l * d + 0.45, c.pos[2] + dz / l * d + cam.right.z * 0.2, 0.42 * k, 0.42 * k, 0); } }
      break;
    }
    case 13: { // the calendar sheds JAN, FEB, MAR / his face on the TV over the family's heads / NEWS: the family jolts, popcorn flies
      const news = W(89) - 2, behind = u < news - 4, CAL = T(-1.3, 1.6, -2.94);
      ["APR", "MAR", "FEB", "JAN"].forEach((m, k) => { const tk = k === 0 ? 9999 : [0, W(82) - 2, W(81) - 2, W(80) - 2][k], n = u - tk, sd = k % 2 ? 1 : -1; if (n > 16) return;
        const x = CAL[0] + (n > 0 ? sd * 0.03 * n : 0), y = CAL[1] + (n > 0 ? 0.025 * n - 0.0035 * n * n : 0), z = CAL[2] + 0.004 * k + (n > 0 ? 0.05 * n : 0);
        P(out, `cal${m}`, 300, 400, (pp) => fxCalPage(pp, m), x, y, z, 0.58, 0.77, n > 0 ? sd * 0.18 * n : 0); });
      const os: Outfit[] = [MUM_O, DAD_O, { ...KID, skin: "#ecd0b6" }];
      FAM.forEach((fp, k) => { const shock = !behind && u >= news, jolt = shock ? 0.03 * Math.exp(-(u - news) / 5) * Math.sin((u - news) * 2.5) : 0;
        stand(cam, out, 30 + k, os[k], "fam" + k, [fp[0], fp[1] + (k === 1 ? Math.max(0, jolt * 3) : 0), fp[2]], { mode: "sit", back: behind, expr: shock ? (k === 1 ? "shock" : k === 0 ? "nervous" : "laugh") : "neutral", facing: 0, look: k === 0 && shock ? 0.4 : 0, gaze: 0.2, tilt: shock && k === 1 ? -6 : 0 }, t, 1, false); });
      if (!behind) { const d = FAM[1]; mark(out, u, news, "!", [d[0] + 0.25, 1.6, d[2] + 0.05], 0.3); if (u >= news && u < news + 20) { const s2 = q(clamp01((u - news) / 5), 5); P(out, `shockL${s2}`, 400, 400, (pp) => fxShockLines(pp, s2), d[0], 1.25, d[2] + 0.04, 0.8, 0.8); }
        for (let k = 0; k < 12; k++) { const n = u - news - (k % 4); if (n < 0 || n > 26) continue; const a = (hh(k, 3) - 0.5) * 2.2, v = 0.03 + 0.02 * hh(k, 4); P(out, "pop", 60, 60, fxPop, T(0.2, 0, 0)[0] + Math.sin(a) * v * n, 0.55 + 0.05 * n - 0.0028 * n * n, -0.08 + 0.01 * n, 0.07, 0.07, n * 0.3 * (k % 2 ? 1 : -1)); } }
      else if (u >= W(84) - 2) for (let k = 0; k < 3; k++) glint(out, u, W(84) - 2 + k * 5, T(-0.05 + 0.06 * k, 0.9 + 0.04 * k, -2.38), 0.1, 10);
      break;
    }
    case 14: { // the mum jumps up with the phone / the wall clock spins round to 0:10 / his flat: the cuffs snap shut
      const hr = W(92) - 2, cf = W(95) - 2, flatPart = u >= W(93) - 2;
      if (!flatPart) {
        const up = smooth(u / 5), mp: V3 = [FAM[0][0], 0, FAM[0][2] + 0.1], ear = front(cam, mp, 0.22, 1.45, 0.06), ph: V3 = [ear[0], 0.75 + (ear[1] - 0.75) * up, ear[2]];
        stand(cam, out, 30, MUM_O, "fam0", mp, { expr: "shock", blink: 0, facing: 1, look: 0.5, pose: "offer", poseK: 1, handAt: onCard(cam, mp, [ph[0], ph[1] - 0.05, ph[2]]), tilt: 3 }, t);
        P(out, "phone", 300, 140, fxPhone, ph[0], ph[1], ph[2] + 0.02, 0.26, 0.12, -1.2);
        stand(cam, out, 31, DAD_O, "fam1", FAM[1], { mode: "sit", expr: "shock", blink: 0, look: -0.5 }, t, 1, false); stand(cam, out, 32, { ...KID, skin: "#ecd0b6" }, "fam2", FAM[2], { mode: "sit", expr: "laugh", look: -0.6 }, t, 1, false);
        // the clock: 11 pm, then the minute hand whips one full turn and ten minutes on HOUR
        const k = smooth((u - hr + 2) / 10), mAng = (Math.PI * 2 + Math.PI / 3) * k, hAng = -Math.PI / 6 + (Math.PI / 6 + Math.PI / 36) * k;
        P(out, `clock|${q(mAng, 40)}`, 400, 400, (pp) => fxClock(pp, mAng, hAng), TCLOCK[0], TCLOCK[1], TCLOCK[2] + 0.01, 0.5, 0.5);
        armLines(out, cam, u, [TCLOCK[0], 0, TCLOCK[2] + 0.02], [0, TCLOCK[1]], (ff) => Math.PI / 2 - (Math.PI * 2 + Math.PI / 3) * smooth((ff - hr + 2) / 10), 0.17, { id: "clock", gap: 0.25, min: 0.4 });
        if (u >= hr + 8) glint(out, u, hr + 8, [TCLOCK[0] + 0.1, TCLOCK[1] + 0.12, TCLOCK[2] + 0.03], 0.16, 10);
      } else {
        const hp = ARREST, wr = front(cam, hp, 0.02, 0.98, 0.17), open = 1 - smooth((u - cf + 2) / 2);
        hero(cam, out, hp, { expr: u < cf ? "nervous" : "shock", blink: u < cf ? undefined : 0, facing: 0, look: u < cf ? -0.3 : 0, gaze: u < cf ? -0.6 : 0, pose: "offer", poseK: 1, handAt: onCard(cam, hp, [wr[0] + cam.right.x * 0.05, wr[1], wr[2] + cam.right.z * 0.05]), handAtL: onCard(cam, hp, [wr[0] - cam.right.x * 0.05, wr[1], wr[2] - cam.right.z * 0.05]), handFront: true, tilt: u >= cf ? -3 : 0, headTilt: u >= cf ? -5 : 4 }, t);
        juiced(out, cam, f, hp, 0.6, 1.45, 1);
        prop(out, { n: "cuffs", p: [wr[0], wr[1] + 0.01, wr[2]], yaw: 0, rx: -0.25, out: open });
        const c1 = front(cam, hp, -0.62, 0, -0.3), c2 = front(cam, hp, 0.6, 0, -0.35);
        stand(cam, out, 40, COP_O, "cop1", c1, { expr: "stern", facing: 1, look: 0.5, pose: "grip", poseK: 1, handAt: onCard(cam, c1, front(cam, hp, -0.22, 1.15, 0.02)), tilt: 3 }, t);
        stand(cam, out, 41, COP2_O, "cop2", c2, { expr: "stern", facing: -1, look: -0.5, pose: "crossed", poseK: 1 }, t);
        if (u >= cf) { const s2 = q(clamp01((u - cf) / 10), 10); if (u < cf + 10) P(out, `crash${s2}`, 500, 500, (pp) => fxCrash(pp, s2), wr[0], wr[1], wr[2] + 0.04, 0.5, 0.5); glint(out, u, cf + 2, [wr[0] + 0.08, wr[1] + 0.03, wr[2] + 0.05], 0.14, 10); }
      }
      break;
    }
    case 15: { // the surveillance print slides into the light / CAN'T: his face / "But I WORE the lemon juice!": he jabs his cheek, the detectives
      const cant = W(97) - 2, wore = W(102) - 2, juice = W(105) - 2, wide = u >= W(100) - 3;
      const sl = smooth(u / 9), pz = SUSP[2] + 0.55 + 0.75 * (1 - sl);
      prop(out, { n: "print", p: [SUSP[0] + 0.02, 0.766, pz], yaw: 0.7 * (1 - sl) + 0.08, abs: true, rx: -Math.PI / 2 });
      if (u < 9) speedLines(out, cam, u, (uu) => [SUSP[0], 0.79, SUSP[2] + 0.55 + 0.75 * (1 - smooth(uu / 9)) - 0.1], { id: "print", side: 0.06, gap: 0.04, n: 3, min: 0.12, w: 0.014 });
      if (!wide) {
        const tr = u >= cant && u < cant + 18 ? 0.01 * Math.sin(u * 3.1) : 0;
        stand(cam, out, 1, HERO_O, "hero", [SUSP[0] + tr, SUSP[1], SUSP[2]], { mode: "sit", expr: u < cant ? "smile" : "shock", blink: u < cant ? undefined : 0, facing: 0, look: 0, gaze: u < cant ? -0.7 : 0.1, headTilt: u < cant ? 8 : -4, tilt: u < cant ? 0 : -4 }, t, 1, false);
        juiced(out, cam, f, [SUSP[0], SUSP[1] - 0.53, SUSP[2]], 0.6, 1.45, 1);
        if (u >= cant && u < cant + 24) { const s2 = q(clamp01((u - cant) / 5), 5); P(out, `shockL${s2}`, 400, 400, (pp) => fxShockLines(pp, s2), SUSP[0], 1.25, SUSP[2] + 0.06, 0.8, 0.8); }
      } else {
        // standing now, pleading; on WORE he jabs his own cheek twice; his mouth moves on each word of the quote
        const hp: V3 = [SUSP[0], 0, SUSP[2]], jab = u >= wore - 4, cheek = front(cam, hp, 0.15, 1.38 + (jab ? 0.02 * Math.max(0, Math.sin((u - wore + 4) * 0.9)) : 0), 0.05);
        const SY = [1001, 1003, 1008, 1020, 1022, 1027, 1032, 1037], open = SY.some((s3) => f - s3 + 1 >= 0 && f - s3 + 1 < 3);
        hero(cam, out, hp, { expr: open ? "shock" : "nervous", blink: open ? 0 : undefined, facing: 0, look: 0.3, gaze: 0.2, pose: jab ? "point" : "shrug", poseK: jab ? 1 : 0.9, handAt: jab ? onCard(cam, hp, cheek) : undefined, tilt: 2 * Math.sin(u * 0.3), headTilt: -4 }, t);
        juiced(out, cam, f, hp, 0.7, 1.45, 1);
        for (let k = 0; k < 4; k++) drop(out, f, sh.a + wore + k, [cheek[0], cheek[1], cheek[2] + 0.03], 0.6 + 0.5 * k, k, true, 0.05, 0.03);
        stand(cam, out, 42, DET1_O, "det1", DET[0], { expr: u < juice ? "stern" : "dazed", facing: 1, look: 0.5, pose: "crossed", poseK: 1 }, t);
        stand(cam, out, 43, DET2_O, "det2", DET[1], { expr: u < juice ? "stern" : "pained", facing: -1, look: -0.5, pose: u < juice ? "hips" : "nose", poseK: u < juice ? 1 : K(u, juice, 4) }, t);
        mark(out, u, juice, "?", [DET[0][0] + 0.2, 2.08, DET[0][2]], 0.3);
      }
      break;
    }
    case 16: { // the newspaper with his picture (raccord with the print) / it comes down: the psychologist reads / WONDERS: a "?" bubble, glasses glint
      const rd = W(108) - 2, wd = W(111) - 2, down = smooth((u - rd + 2) / 8);
      prop(out, { n: "news", p: [NEWS0[0], NEWS0[1] - 0.36 * down, NEWS0[2] + 0.08 * down], yaw: 0, rx: -0.55 * down });
      stand(cam, out, 50, PSY_O, "psy", PSY, { mode: "sit", expr: u < wd ? "neutral" : "smile", look: u < wd ? 0 : 0.3, gaze: u < wd ? -0.6 : 0.7, headTilt: u < wd ? 5 : -7, tilt: u < wd ? 2 : -2 }, t, 1, false);
      { const k = pop(u, wd, 8); if (k > 0) { const c = front(cam, PSY, 0.28, 1.28 + 0.02 * Math.sin(u * 0.3), 0.15); P(out, `thinkQ${q(k, 10)}`, 600, 500, (pp) => fxThinkQ(pp, k), c[0], c[1], c[2], 0.5, 0.42, 0.04 * Math.sin(u * 0.2)); } }
      if (u >= wd - 1) glint(out, u, wd - 1, front(cam, PSY, 0.06, 0.92 + 0.05, 0.12), 0.14, 10);
      break;
    }
    case 17: { // insert: SO bad you can't SEE it: darts everywhere but the board, a medal pinned on, a blindfold
      const uu = Math.round(u), hits = [W(115) - 2, W(116) - 2, W(118) - 2];
      insert(out, `darts|${uu}`, (pp) => fxDarts(pp, uu, hits, W(120) - 6, W(122) - 2, W(124) - 2));
      break;
    }
    case 18: { // the papers fly up the tiers / three desks: Logic, Grammar, JOKES
      const close = u >= W(131) - 6;
      if (!close) {
        // he deals the tests: a quick throw every 3 frames, each sheet arcs up to a desk and lands flat
        const ph = Math.sin(u * 0.9), hand = front(cam, PSYH, 0.35, 1.55 + 0.15 * ph, -0.1);
        stand(cam, out, 50, PSY_O, "psyH", PSYH, { back: true, expr: "smile", facing: 0, pose: "point", poseK: 1, handAt: onCard(cam, PSYH, hand), tilt: 2 * ph }, t);
        for (let i = 0; i < 14; i++) { const l0 = 6 + i * 3, n = u - l0; if (n < 0) continue; const tier = 1 + (i % 4), tx = HALL[0] - 1.6 + ((i * 1.37) % 2.8), tz = HALL[2] + 0.6 + tier - 0.28, ty = 0.32 * tier + 0.77, k = Math.min(1, n / 14);
          const x = hand[0] + (tx - hand[0]) * k, y = hand[1] + (ty - hand[1]) * k + 1.2 * Math.sin(Math.PI * k), z = hand[2] + (tz - hand[2]) * k;
          P(out, "sheet", 80, 100, fxSheet, x, y + 0.01, z, 0.2, 0.25, k < 1 ? n * 0.5 : i, false, k >= 1); }
        // the class, tiers 1-4
        for (let i = 0; i < 9; i++) { const tier = 1 + ((i * 3) % 4), x = HALL[0] - 1.55 + i * 0.33, z = HALL[2] + 0.6 + tier + 0.35, catchT = 6 + i * 3 + 14;
          stand(cam, out, 60 + i, townsfolk(i + 1), "stu" + i, [x, 0.32 * tier - 0.32, z], { expr: u < catchT ? "neutral" : i % 3 ? "nervous" : "shock", look: 0, gaze: u < catchT ? 0.2 : -0.5, facing: 0 }, t, 1, false); }
      } else {
        const lg = W(131) - 2, gr = W(132) - 2, jk = W(134) - 2;
        const os = [townsfolk(3), townsfolk(6), townsfolk(9)], desk = (i: number): V3 => [STU[i][0] + 0.02, 0.64 + 0.9, HALL[2] + 2.42];
        // the worst student (left): stuck on the logic gears, scratching his head; the middle one sweats on grammar; the right one laughs alone at JOKES
        stand(cam, out, 70, { ...os[0], hat: "cap", cap: "#e2302a" }, "s0", STU[0], { expr: u < lg ? "smile" : "dazed", look: 0, gaze: u < lg ? -0.6 : 0.2, pose: "grip", poseK: K(u, lg - 2, 4), handAt: onCard(cam, STU[0], front(cam, STU[0], 0.12, 1.72, 0.02)) }, t, 1, false);
        stand(cam, out, 71, os[1], "s1", STU[1], { expr: u < gr ? "neutral" : "nervous", look: u >= jk + 4 ? 0.8 : 0, gaze: -0.5, pose: "offer", poseK: 1, handAt: onCard(cam, STU[1], [desk(1)[0] + 0.1, desk(1)[1] - 0.05, desk(1)[2]]) }, t, 1, false);
        stand(cam, out, 72, os[2], "s2", STU[2], { expr: u < jk ? "neutral" : "laugh", look: 0, gaze: u < jk ? -0.6 : 0.3, tilt: u >= jk ? 4 * Math.sin(u * 0.8) : 0, pose: u >= jk ? "cheer" : undefined, poseK: K(u, jk, 5) }, t, 1, false);
        [0, 1, 2].forEach((i) => { const d = desk(i); P(out, `test${i}`, 300, 400, (pp) => fxTest(pp, i), d[0], d[1], d[2], 0.26, 0.35, (i - 1) * 0.08); });
        mark(out, u, lg, "?", [STU[0][0] + 0.28, 1.95 + 0.64, STU[0][2]], 0.26);
        if (u >= gr) for (let k = 0; k < 3; k++) drop(out, f, sh.a + gr + k * 7, [STU[1][0] + 0.2, 0.64 + 1.42, STU[1][2] + 0.05], 0.3, k, false, 0.05, 0.01);
        { const k = pop(u, jk, 7); if (k > 0) { const d = desk(2); P(out, "chicken", 300, 300, fxChicken, d[0] + 0.24, d[1] + 0.12 + 0.05 * Math.sin(u * 0.9), d[2] + 0.06, 0.24 * k, 0.24 * k, 0.15 * Math.sin(u * 0.7)); burst(out, u, jk, [d[0], d[1] + 0.2, d[2] - 0.12], 0.42, "#ff7ab8", 12); } }
      }
      break;
    }
    case 19: { // insert: the ranking: his marker drops to 13, TWELVE in red, a wave over the hundred
      const uu = Math.round(u);
      insert(out, `rank|${uu}`, (pp) => fxRank(pp, uu, W(136) - 4, W(140) - 2, W(145) - 2));
      break;
    }
    case 20: { // over the psychologist's shoulder: the worst student writes his guess, holds up 62 / the ranking: his ghost rockets to 62
      const cut = W(154) - 3;
      if (u >= cut) { const uu = Math.round(u); insert(out, `rank62|${uu}`, (pp) => fxRank(pp, uu, -1e9 + 2e9 * 0, -100, -100, W(154) - 2)); break; }
      const hold = W(154) - 10, s0 = STU[0], sc = Math.sin(u * 1.4), pen = front(cam, s0, 0.14 + 0.03 * sc, 0.64 + 0.82, 0.25);
      const up = K(u, hold, 6), card62 = front(cam, s0, 0.1 - 0.45 * up, 1.05 + 0.42 * up, 0.25);
      stand(cam, out, 70, { ...townsfolk(3), hat: "cap", cap: "#e2302a" }, "s0", s0, { expr: u < hold ? "smile" : "smile_closed", look: 0, gaze: u < hold ? -0.6 : 0.1, pose: "offer", poseK: 1, handAt: onCard(cam, s0, u < hold ? pen : [card62[0] + 0.12, card62[1] - 0.06, card62[2]]), headTilt: u < hold ? 6 : -6, tilt: u >= hold ? -4 : 0 }, t, 1, false);
      if (u >= hold) P(out, "guess62", 300, 220, fxGuess, card62[0], card62[1], card62[2], 0.36, 0.26, -0.05);
      else P(out, "test0", 300, 400, (pp) => fxTest(pp, 2), s0[0] + 0.02, 0.64 + 0.9, HALL[2] + 2.42, 0.26, 0.35, -0.08);
      stand(cam, out, 71, townsfolk(6), "s1", STU[1], { expr: "nervous", look: -0.5, gaze: -0.4 }, t, 1, false);
      stand(cam, out, 50, PSY_O, "psyH2", PSYH2, { back: true, expr: "neutral", pose: "point", poseK: K(u, W(148) - 4, 5), handAt: onCard(cam, PSYH2, front(cam, PSYH2, 0.45, 1.5, 0.3)) }, t);
      if (u >= W(154) - 6) glint(out, u, W(154) - 6, [card62[0] + 0.1, card62[1] + 0.08, card62[2] + 0.02], 0.14, 8);
      break;
    }
    case 21: { // Why?: the empty mic in the spotlight / the bar lights up: the neon sign, the crowd clapping
      const why = W(155) - 2, pic = W(156) - 2, kar = W(157) - 4, rev = u >= pic + 4;
      P(out, "mic", 100, 200, fxMic, SING[0] - 0.37, 1.72, SING[2] + 0.28, 0.11, 0.22, 0.2);
      if (u < pic + 8) mark(out, u, why, "?", BR(0.22, 1.82, -1.5), 0.3);
      [LISTEN, ...CROWD].forEach((cp, i) => { const cl = u >= kar ? 0.35 + 0.35 * Math.abs(Math.sin(u * 0.55 + i)) : 0; stand(cam, out, 80 + i, i === 0 ? LISTEN_O : townsfolk(i + 9), "crowd" + i, cp, { back: rev, expr: u >= kar ? "laugh" : "neutral", pose: "cheer", poseK: cl, facing: 0 }, t, 1, false); });
      burst(out, u, kar, BR(0, 2.75, -2.75), 1.6, "#ff6ad5", 12);
      break;
    }
    case 22: { // the WORST singer leaps on stage, grabs the mic, belts: off-key notes everywhere / the crowd covers its ears, a glass cracks
      const wst = W(160) - 2, grab = W(162) - 2, mic = W(164) - 2, rev = u >= W(164) - 4;
      const lk = smooth((u + 4) / 10), sp: V3 = [SING[0] + 0.9 * (1 - lk), SING[1] + (u < 6 ? 0.3 * Math.sin(Math.PI * (u + 4) / 10) : 0), SING[2]];
      const mouth = front(cam, sp, rev ? -0.08 : 0.08, 1.38, rev ? -0.12 : 0.12), gk = smooth((u - grab + 6) / 6), holding = u >= grab - 6, stand0: V3 = [SING[0] - 0.37, 1.72, SING[2] + 0.28], mp: V3 = [stand0[0] + (mouth[0] - stand0[0]) * gk, stand0[1] + (mouth[1] - 0.06 - stand0[1]) * gk, stand0[2] + (mouth[2] - stand0[2]) * gk];
      stand(cam, out, 90, SINGER_O, "singer", sp, { back: rev, expr: u < wst ? "grin" : u < mic ? "laugh" : "gulp", facing: rev ? 0 : -1, look: -0.2, gaze: 0.3, pose: holding ? "point" : "cheer", poseK: holding ? 1 : 0.8, handAt: holding ? onCard(cam, sp, [mp[0], mp[1] - 0.03, mp[2]]) : undefined, handFront: holding, tilt: holding && u < grab + 4 ? 0 : u < 6 ? -8 : -3 + 3 * Math.sin(u * 0.4), headTilt: u >= mic ? -10 : 0 }, t, 1, true);
      P(out, "mic", 100, 200, fxMic, mp[0], mp[1], mp[2] + (rev ? -0.03 : 0.03) * gk, 0.11, 0.22, 0.2 - 0.7 * gk);
      // off-key notes: one every 3 frames from WORST, flung out with a spin
      for (let i = 0; i < 16; i++) { const b0 = wst + i * 3, n = u - b0; if (n < 0 || n > 26) continue; const a = 0.4 + hh(i, 7) * (Math.PI - 0.8), v = 0.045 + 0.02 * hh(i, 8), c = front(cam, sp, rev ? -0.1 : 0.1, 1.45, rev ? -0.2 : 0.2);
        P(out, `noteBad${i % 3}`, 200, 200, fxNoteBad, c[0] + Math.cos(a) * v * n, c[1] + Math.sin(a) * v * n * 0.8 + 0.01 * n, c[2] + (rev ? 0.04 : 0.04) * n * (rev ? 1 : 0.5), 0.18, 0.18, n * 0.25 * (i % 2 ? 1 : -1)); }
      if (rev) {
        CROWD.forEach((cp, i) => stand(cam, out, 81 + i, townsfolk(i + 10), "crowd" + (i + 1), cp, { expr: "pained", pose: "armsUp", poseK: 0.9 * K(u, mic - 2 + i, 4), facing: 0, look: 0, tilt: -5 }, t, 1, false));
        stand(cam, out, 80, LISTEN_O, "crowd0", LISTEN, { expr: "pained", pose: "armsUp", poseK: 0.9 * K(u, mic, 4) }, t, 1, false);
        if (u >= mic) { const s2 = q(clamp01((u - mic) / 8), 8); const g0 = BR(0.35, 0.83, 0.88); P(out, `crack${s2}`, 400, 400, (pp) => fxCracks(pp, s2, 3), g0[0], g0[1], g0[2] + 0.05, 0.3, 0.3); }
      }
      break;
    }
    case 23: { // close on his bliss / X-ray of his ear: wrong notes become gold hearts / the listener wincing, her good ear glowing: GOOD
      const hear = W(167) - 2, off = W(170) - 2, good = W(174) - 2;
      if (false) { /* the close on his bliss is folded into the ear insert */ }
      else if (u < good - 9) { const uu = Math.round(u); insert(out, `ear|${uu}`, (pp) => fxEar(pp, uu, hear, off)); }
      else { const nt = front(cam, LISTEN, -0.55, 1.95, 0.1);
        stand(cam, out, 80, LISTEN_O, "crowd0", LISTEN, { expr: u < good ? "pained" : "stern", facing: -1, look: -0.6, gaze: 0.5, pose: u < good ? "armsUp" : "point", poseK: u < good ? 0.9 : K(u, good, 5), handAt: u >= good ? onCard(cam, LISTEN, nt) : undefined, tilt: -4 }, t, 1, false);
        P(out, "noteBadBig", 200, 200, fxNoteBad, nt[0] - 0.08, nt[1] + 0.08, nt[2], 0.22, 0.22, 0.1 * Math.sin(u * 0.3));
        const e = front(cam, LISTEN, 0.27, 1.47, 0.08), gk = q(K(u, good - 2, 3) * (0.8 + 0.2 * Math.sin(u * 0.6)), 10); if (gk > 0) P(out, `glowG|${gk}`, 300, 300, (pp) => fxGlowSoft(pp, [255, 210, 80], gk), e[0], e[1], e[2], 0.32, 0.32, 0, true);
        glint(out, u, good, [e[0], e[1] + 0.05, e[2] + 0.02], 0.16, 12);
        for (let i = 0; i < 5; i++) { const n = (u + i * 9) % 40; P(out, `noteBad${i % 3}`, 200, 200, fxNoteBad, LISTEN[0] - 0.9 + 0.05 * n, 1.6 + 0.2 * Math.sin(n * 0.2 + i), LISTEN[2] - 0.6, 0.14, 0.14, n * 0.1); } }
      break;
    }
    case 24: { // the listener sings it right, gold notes; the bad singer baffled; WOULDN'T: a red X on his off-key note
      const wd = W(182) - 2, bad = BR(1.2, 0.4, -1.8), wk = smooth(u / 12), lp: V3 = [SING[0] - 0.9 * (1 - wk), 0.4 * Math.min(1, u / 8) + 0.12 * Math.sin(Math.PI * Math.min(1, u / 8)), SING[2] + 0.5 * (1 - wk)];
      const bk = smooth((u - 4) / 12), bp: V3 = [SING[0] + (bad[0] - SING[0]) * bk, 0.4, SING[2] + (bad[2] - SING[2]) * bk], hand = smooth((u - 10) / 8);
      const mouth = front(cam, lp, 0.08, 1.38, 0.12), bm = front(cam, bp, -0.1, 1.2, 0.12), mic: V3 = [bm[0] + (mouth[0] - bm[0]) * hand, bm[1] + (mouth[1] - 0.06 - bm[1]) * hand, bm[2] + (mouth[2] - bm[2]) * hand], sing = u >= 20 && Math.floor(u / 5) % 2 === 0;
      stand(cam, out, 80, LISTEN_O, "listenS", lp, { expr: u < 20 ? "smile" : sing ? "laugh" : "smile_closed", facing: 0, gaze: 0.3, pose: "point", poseK: hand > 0 ? 1 : 0.4, handAt: onCard(cam, lp, [mic[0], mic[1] - 0.03, mic[2]]), handFront: hand > 0.5, headTilt: -6, tilt: 2 * Math.sin(u * 0.15) }, t, 1, false);
      P(out, "mic", 100, 200, fxMic, mic[0], mic[1], mic[2] + 0.03, 0.11, 0.22, -0.5);
      for (let i = 0; i < 8; i++) { const n = (u - 20 + i * 10) % 80; if (u < 20 + i * 3) continue; P(out, "noteGood", 200, 200, fxNoteGood, SING[0] - 0.5 + 0.3 * Math.sin(i * 1.7) + 0.004 * n, 1.75 + 0.012 * n, SING[2] + 0.1, 0.18, 0.18, 0.15 * Math.sin(n * 0.1 + i)); }
      stand(cam, out, 90, SINGER_O, "singer", bp, { expr: u < 14 ? "smile" : u < wd ? "dazed" : "nervous", facing: -1, look: -0.6, pose: hand < 1 ? "offer" : "shrug", poseK: 0.9, handAt: hand < 1 ? onCard(cam, bp, [mic[0], mic[1] - 0.03, mic[2]]) : undefined }, t, 1, true);
      { const nc = front(cam, bp, -0.05, 1.78 + 0.03 * Math.sin(u * 0.3), 0.1); P(out, "noteBadBig", 200, 200, fxNoteBad, nc[0], nc[1], nc[2], 0.28, 0.28, 0.1 * Math.sin(u * 0.2)); if (u >= wd) { const k = pop(u, wd, 6); P(out, "redX", 400, 400, fxRedX, nc[0], nc[1], nc[2] + 0.03, 0.34 * k, 0.34 * k); } }
      burst(out, u, wd, [SING[0] - 0.3, 1.9, SING[2] + 0.05], 1.0, "#ffd23f", 12);
      CROWD.slice(0, 3).forEach((cp, i) => stand(cam, out, 81 + i, townsfolk(i + 10), "crowd" + (i + 1), cp, { back: true, pose: "cheer", poseK: u > 18 ? 0.5 + 0.4 * Math.abs(Math.sin(u * 0.5 + i)) : 0.2 }, t, 1, false));
      break;
    }
    case 25: { // on the karaoke stage, all smug: the singer, the student with his 62, him: NEVER, he points at us
      const nv = W(198) - 2;
      stand(cam, out, 90, SINGER_O, "singerL", LINE[0], { expr: "smile_closed", pose: "crossed", poseK: 1, headTilt: -5 }, t);
      const s1 = LINE[1], c62 = front(cam, s1, 0.08, 1.12, 0.12);
      stand(cam, out, 70, { ...townsfolk(3), hat: "cap", cap: "#e2302a" }, "s0L", s1, { expr: "smile_closed", pose: "offer", poseK: 1, handAt: onCard(cam, s1, [c62[0] + 0.1, c62[1] - 0.05, c62[2]]), headTilt: -5 }, t);
      P(out, "guess62", 300, 220, fxGuess, c62[0], c62[1], c62[2], 0.3, 0.22, -0.05);
      const hp = LINE[2], pk = K(u, nv - 3, 3), fing = (uu: number) => front(cam, hp, 0.3 - 0.18 * K(uu, nv - 3, 3), 1.25 + 0.03 * K(uu, nv - 3, 3), 0.2 + 0.55 * K(uu, nv - 3, 3));
      hero(cam, out, hp, { expr: u < nv ? "smile" : "grin", facing: 0, look: 0, gaze: 0, pose: "point", poseK: 0.5 + 0.5 * K(u, nv - 8, 5), handAt: onCard(cam, hp, fing(u)), headTilt: -4, tilt: -3 * pk }, t);
      { const k = pop(u, nv - 3, 6); if (k > 0) { const c = camAt(id, f), dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], l = Math.hypot(dx, dy, dz), d = 1.3 - 0.45 * Math.min(1, k); P(out, "pointYou", 300, 300, fxPointYou, c.pos[0] + dx / l * d + cam.right.x * 0.12, c.pos[1] + dy / l * d - 0.12, c.pos[2] + dz / l * d + cam.right.z * 0.12, 0.42 * k, 0.42 * k, 0.08); } }
      juiced(out, cam, f, hp, 0.8, 1.45, 1);
      speedLines(out, cam, u, fing, { id: "never", side: 0.035, gap: 0.03, n: 3, min: 0.08, w: 0.014 });
      break;
    }
    case 26: { // the mugshot: he holds up the board, proud, face still shining; flash, freeze
      const he = W(204) - 2, hp = MUGP, bd = front(cam, hp, 0, 0.98, 0.1);
      hero(cam, out, hp, { expr: u < he ? "smile_closed" : "grin", facing: 0, look: 0, gaze: 0.1, pose: "offer", poseK: 1, handAt: onCard(cam, hp, [bd[0] + cam.right.x * 0.24, bd[1] - 0.04, bd[2] + cam.right.z * 0.24]), handAtL: onCard(cam, hp, [bd[0] - cam.right.x * 0.24, bd[1] - 0.04, bd[2] - cam.right.z * 0.24]), headTilt: -5, tilt: 0 }, t);
      P(out, "placard", 400, 260, fxPlacard, bd[0], bd[1], bd[2], 0.46, 0.3);
      juiced(out, cam, f, hp, 1, 1.45, 1);
      for (let k = 0; k < 3; k++) glint(out, u, he + k * 5, front(cam, hp, -0.12 + 0.12 * k, 1.4 + 0.1 * hh(k, 3), 0.1), 0.12, 10);
      break;
    }
    case 27: { // the two authors hold up their book: NAME, they thrust it up, beaming / cut to its cover: THE, DUNNING-KRUGER, EFFECT, the EXHIBIT A stamp
      const cut = DKCUT();
      if (u >= cut) { const uu = Math.round(u - cut); insert(out, `dkc|${uu}`, (pp) => fxDKCover(pp, uu, 0, W(191) - cut, W(192) - cut, W(192) - cut + 5)); break; }
      const nm = W(189) - 2, up = K(u, nm - 2, 4);
      // the book: from desk height up to their chests while "Today it has a", then a sharp thrust up and toward us on NAME
      const bookAt = (uu: number): V3 => { const l = smooth(uu / 8), k = K(uu, nm - 2, 4); return front(cam, OF(0.01, 0, -0.18), 0, 0.86 + 0.28 * l + 0.2 * k + 0.012 * Math.sin(uu * 0.4) * (1 - k), 0.08 + 0.22 * k); };
      const bk = bookAt(u), bw = 0.36, bh = 0.48;
      P(out, "dkBook", 300, 400, fxDKBook, bk[0], bk[1], bk[2], bw, bh, -0.03 + 0.05 * up);
      const lh = [bk[0] - cam.right.x * (bw * 0.5 + 0.012), bk[1] - 0.13, bk[2] - cam.right.z * (bw * 0.5 + 0.012)] as V3, rh = [bk[0] + cam.right.x * (bw * 0.5 + 0.012), bk[1] - 0.13, bk[2] + cam.right.z * (bw * 0.5 + 0.012)] as V3;
      stand(cam, out, 50, PSY_O, "psyD", DUN, { expr: u < nm ? "smile_closed" : "grin", facing: 0, look: u < nm ? 0.35 : 0, gaze: u < nm ? 0.3 : 0, pose: "offer", poseK: 1, handAt: onCard(cam, DUN, lh), handFront: true, headTilt: u < nm ? 4 : -6, tilt: -3 * up }, t);
      stand(cam, out, 51, KRU_O, "kru", KRU, { expr: u < nm ? "smile" : "laugh", facing: 0, look: u < nm ? -0.35 : 0, gaze: u < nm ? -0.3 : 0, pose: u < nm - 1 ? "hips" : "cheer", poseK: 1, handAtL: onCard(cam, KRU, rh), handFront: true, headTilt: u < nm ? -4 : 6, tilt: 3 * up + (u >= nm ? 2 * Math.sin(u * 0.8) : 0) }, t);
      speedLines(out, cam, u, bookAt, { id: "dkbook", side: 0.12, gap: 0.08, n: 3, min: 0.12, w: 0.02 });
      burst(out, u, nm, [bk[0], bk[1] + 0.25, DUN[2] - 0.45], 1.5, "#ffd23f", 12); // behind them, not over their faces
      glint(out, u, nm + 1, front(cam, DUN, 0.08, 1.5, 0.12), 0.14, 10);
      for (let k = 0; k < 3; k++) glint(out, u, nm + 3 + k * 4, [bk[0] + cam.right.x * (0.12 * k - 0.12), bk[1] + 0.2 - 0.05 * k, bk[2] + 0.02], 0.12, 9);
      break;
    }
    default: { // not built yet: the hero waits in the place
      const c = cam.pos; hero(cam, out, [c.x - 0.6, 0, c.z - 3.2], { expr: "smile" }, t);
      break;
    }
  }
  void bodySide; void fxShock; void fxYDrop;
  return out;
};
