// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, ENGINEER_O, WALTER_O, BOSS_O, CAMMAN_O, fxBurst, fxShadow, fxContact, fxGull, fxStink, fxSquirt,
  fxPacket, fxArrowGo, fxSplat, fxNote, fxThought, fxPaper, fxCrash, fxShock, fxDrops, fxGlint, fxMascot, fxShard, fxPress, fxGlow, Pose, fxSmoke, fxStars, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, V3, clamp01, WHALE, WHALE_H, ENGINEER, WALTER, WALTER_CAR, CAMERAMAN, KID_AT, BOSS0, PARK, DUNE_Z, duneY, CRATES,
  CHUNKS, chunkAt, T_BOOM, T_CRUSH, WhaleState, segT, PASSER, AD, CAR, CAR_CHUNK, T_REPLAY, REPLAY_RATE,
} from "./story";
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
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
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
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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

// ---------------- the whale short, shot by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const L2 = LEAD;
const F = (fr: number) => fr / FPS - L2; // a word's frame -> reaction time (0-3 f early)

/** one named character standing at p, facing the lens (front card) */
const stand = (cam: CamInfo, out: Stage, i: number, o: Outfit, okey: string, p: V3, fo: FrontOpts, t: number, scale = 1) => {
  out.places.push(person(cam, { i, o, okey }, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "stand", blink: lidAt(t, i), ...fo }, {}, scale));
  blob(out, p[0], p[1], p[2], scale);
};
/** the crowd on the dune crest (shots 10-14): townsfolk + kids in two loose rows, reacting on the words */
const dune = (cam: CamInfo, t: number, id: number, out: Stage) => {
  for (let i = 0; i < 13; i++) { // ends left of the cameraman (x 4.2)
    const row = i % 2, x0 = -11.5 + i * 1.15 + (hh(i) - 0.5) * 0.5, z = DUNE_Z + row * 1.3 + (hh(i, 2) - 0.5) * 0.6;
    const kid = i % 6 === 4, o = kid ? KID : FOLK[i % 6];
    const boom = t >= T_BOOM - L2;
    // shot 10: they arrive (walk in from both sides, staggered), curious
    // shot 10: the crowd is there, chatting and pointing; two latecomers (i 0 and 12) walk in from the sides
    const late = id === 10 && (i === 0 || i === 12), arrive = late ? 1 - segT(t, 650 + (i ? 8 : 0), 690 + (i ? 8 : 0)) : 0;
    const dx = arrive * (i ? 4.0 : -4.0), x = x0 + dx, walking = arrive > 0.01;
    const y = duneY(x, z);
    let expr: Expr = (["smile", "neutral", "smile_closed", "grin"] as Expr[])[i % 4], pose: Pose | undefined, poseK = 1, tilt = 0, gaze = 0;
    let look = 0;
    if (id === 10) { gaze = 0.2; expr = i % 3 ? "grin" : "smile"; look = Math.sin(t * 1.3 + i * 1.7) > 0.6 ? (i % 2 ? 1 : -1) : 0; if (i === 3 || i === 9) { pose = "point"; poseK = segT(t, 660 + i, 670 + i); } }
    if (id === 11 && boom) { expr = i % 3 ? "shock" : "nervous"; const k = clamp01((t - T_BOOM) / 0.15); tilt = -7 * k; pose = "shrug"; poseK = 0.6 * k; gaze = 0.5; }
    if (id === 12) {
      // anticipation 5 f, arms over the heads, eyes on the sky
      const k = clamp01((t - (F(772) - 0.17)) / 0.17); expr = i % 3 === 0 ? "pained" : i % 3 === 1 ? "shock" : "nervous";
      pose = "armsUp"; poseK = k; tilt = (i % 2 ? 5 : -5) * k; gaze = 1;
    }
    if (id === 16) {
      expr = (["relief", "relief_open", "smile", "relief"] as Expr[])[i % 4];
      if (i === 5) { tilt = 16 * segT(t, 1060, 1075); gaze = -1; expr = "nervous"; } // leans over the lump at his feet
      if (i === 8) { pose = "shrug"; poseK = segT(t, 1070, 1080); }
    }
    const hop = id === 12 && i % 4 === 1 ? Math.max(0, Math.sin(t * 9 + i)) * 0.15 : 0;
    const ph = q((Math.abs(dx) / 1.4) % 1, 24); // stride phase from the distance walked: no sliding feet
    if (walking) {
      const view = viewOf(cam, x, z, i < 7 ? 1 : -1, 0);
      out.places.push(person(cam, { i: i + 200, o, okey: kid ? "kid" : `f${i % 6}` }, x, y, z, view, { mode: "stroll", phase: ph, expr, gaze, look, blink: lidAt(t, i + 200) }, { mode: "march", phase: ph, expr, stomp: 0.5, stride: 0.7 * view.fs, blink: lidAt(t, i + 200) }, kid ? 0.72 : 1));
      blob(out, x, y, z, kid ? 0.72 : 1);
    } else stand(cam, out, i + 200, o, kid ? "kid" : `f${i % 6}`, [x, y + hop, z], { expr, tilt, gaze, look, pose, poseK, wave: id === 16 && i % 5 === 2 ? q(Math.sin(t * 8 + i), 30) : undefined }, t, kid ? 0.72 : 1);
  }
  if (id === 10 || id === 11) stand(cam, out, 90, CAMMAN_O, "cam", [CAMERAMAN[0], duneY(CAMERAMAN[0], CAMERAMAN[2]), CAMERAMAN[2]], { expr: t > F(707) ? "stern" : "neutral" }, t);
};
/** the blast: flash star, sand fountain, grey smoke that climbs and lingers (story time tb since the blast) */
const blast = (tb: number, out: Stage, slow = 1, star = 30, size = 1, zoff = 0) => {
  if (tb < 0) return;
  const [x, , z] = WHALE;
  if (tb < 0.5 * slow) { const u = tb / (0.5 * slow); out.fx.push({ key: `bigburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#ffd23f", 14, 40, 240), x, y: 3.5, z: z - 2, w: star, h: star }); }
  if (tb < 0.6 * slow) { const u = tb / (0.6 * slow); out.fx.push({ key: `shock${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxShock(p, q(u, 30)), x, y: 0.05, z: z - 1.5, w: star * 1.6, h: star * 1.6, flat: true }); } // ring racing out over the sand
  if (tb < 0.8 * slow) { const u = tb / (0.8 * slow); out.fx.push({ key: `fireburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30), "#ff8a3d", 9, 60, 200), x, y: 2.6, z: z - 2.3, w: star * 0.55, h: star * 0.55 }); }
  for (let k = 0; k < 9; k++) {
    const u = clamp01((tb - 0.05 * k) / (3.2 * slow)), age = q(u, 40);
    if (u <= 0 || u >= 1) continue;
    const a = (k / 9) * Math.PI * 2, d = 2 + 9 * u;
    out.fx.push({ key: `smoke${age}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, age), x: x + Math.cos(a) * d, y: 2 + 13 * u * (0.6 + 0.4 * (k % 3)), z: z + Math.sin(a) * d * 0.4 - 1 + zoff, w: (9 + 16 * u) * size, h: (9 + 16 * u) * size });
  }
};
/** splats under every landed chunk near the lens */
const splats = (cam: CamInfo, t: number, out: Stage) => CHUNKS.forEach((c, i) => {
  const a = chunkAt(c, t);
  if (!a || !a.landed || cam.pos.distanceTo(tmp.set(...a.p)) > 40) return;
  out.fx.push({ key: `splat${i % 5}`, cw: 300, ch: 300, draw: (p) => fxSplat(p, i % 5), x: a.p[0], y: a.p[1] + 0.03, z: a.p[2], w: c.s * 3.4, h: c.s * 3.4, flat: true, rot: i });
});
/** gulls: perched along the whale's back (bobbing) or flying out to sea */
const gulls = (t: number, out: Stage, mode: "perched" | "hungry" | "circle" | "leave") => {
  for (let i = 0; i < 7; i++) {
    const flap = q(((t * 2.6 + hh(i, 3)) % 1), 8);
    if (mode === "perched" || mode === "hungry") {
      // hungry (shot 6): they hop on the spot and keep turning to look at the whale under their feet
      const hop = mode === "hungry" ? 0.22 * Math.abs(Math.sin(t * 7 + i * 1.7)) : 0.05 * Math.abs(Math.sin(t * 2 + i));
      const turn = mode === "hungry" ? Math.sin(t * 3 + i * 2.1) * 0.25 : 0;
      const x = WHALE[0] - 4 + i * 1.25, y = WHALE_H * 0.98 + hop + (i === 3 ? 0.3 : 0);
      out.fx.push({ key: `gullP${i % 2}`, cw: 400, ch: 220, draw: (p) => fxGull(p, 0, true), x, y: y + 0.3, z: WHALE[2] - 0.3, w: 1.05, h: 0.58, rot: turn });
    } else if (mode === "circle") {
      const a = t * 0.5 + i * 0.9, r = 9 + i;
      out.fx.push({ key: `gull${flap}`, cw: 400, ch: 220, draw: (p) => fxGull(p, flap), x: WHALE[0] + Math.cos(a) * r, y: 9 + i * 0.8, z: WHALE[2] + Math.sin(a) * r * 0.5, w: 1.1, h: 0.6 });
    } else {
      // all together, in a V (leader in the middle), out to sea
      const u = t - 1180 / FPS, v = Math.abs(i - 3), d = 1.5 + 6 * u + 1.4 * v;
      out.fx.push({ key: `gull${flap}`, cw: 400, ch: 220, draw: (p) => fxGull(p, flap), x: 2 + (i - 3) * 1.6, y: 3.0 + 0.5 * v + 1.8 * u, z: 6 + d * 2.0, w: 2.1, h: 1.15, rot: (i - 3) * 0.05 });
    }
  }
};
const stink = (t: number, out: Stage) => {
  for (let k = 0; k < 3; k++) {
    const u = q((t * 0.35 + k * 0.33) % 1, 30);
    out.fx.push({ key: `stink${u}`, cw: 300, ch: 420, draw: (p) => fxStink(p, u), x: WHALE[0] - 3 + k * 3, y: WHALE_H + 1.2, z: WHALE[2] - 1.5, w: 1.6, h: 2.2 });
  }
};

const backOut = (u: number) => { const c = 1.9, x = u - 1; return 1 + (c + 1) * x ** 3 + c * x ** 2; };
/** motion-designed arrow (centre p, width w, rot 0 = up, +PI/2 = left): pops in at t0 with an overshoot, chevrons
 *  stream to the tip, soft pulse; shrinks away at t1. `blocked` arrows judder (they hit a wall) */
const goArrow = (out: Stage, t: number, p: V3, col: string, t0: number, t1: number, w: number, rot = 0, blocked = false) => {
  if (t < t0 || t > t1 + 0.3) return;
  const e = t - t0, u = clamp01(e / 0.4), g = q(1 - (1 - u) ** 3, 10), ph = q((e * 1.8) % 1, 8);
  const k = backOut(u) * (1 - clamp01((t - t1) / 0.3) ** 2) * (1 + 0.05 * Math.sin(e * 9));
  const r = rot + (blocked && e > 0.4 ? 0.09 * Math.sin(e * 48) : 0);
  if (k > 0.02) out.fx.push({ key: `ag|${col}|${g}|${ph}`, cw: 200, ch: 400, draw: (pn) => fxArrowGo(pn, col, g, ph), x: p[0], y: p[1], z: p[2], w: w * k, h: 2 * w * k, rot: r });
};
const pop = (out: Stage, t: number, t0: number, p: V3, s: number, col = "#ffd23f") => {
  if (t < t0 || t > t0 + 0.3) return;
  const u = q((t - t0) / 0.3, 30); out.fx.push({ key: `popb${col}${u}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, u, col), x: p[0], y: p[1], z: p[2], w: s, h: s });
};
/** everything with a face (and every flat effect) in shot `id` at time t (story seconds) */
export const stage = (id: number, t: number, ws: WhaleState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const E: V3 = ENGINEER, W: V3 = WALTER;
  const ramp = (f0: number, d = 0.2) => clamp01((t - F(f0)) / d); // reaction envelope: starts 0-3 f before the word
  switch (id) {
    case 1: gulls(t, out, "perched"); break;
    case 2: { // the passer-by gives the scale, then the smell gets him on "rotting"
      stink(t, out);
      const k = ramp(227, 0.25), back = segT(t, 232, 250);
      const x = PASSER[0] - 2.2 * (1 - segT(t, 122, 200)) - 0.9 * back;
      stand(cam, out, 31, FOLK[2], "f2", [x, 0, PASSER[2]], { expr: k > 0.5 ? "pained" : "neutral", pose: "nose", poseK: k, tilt: -8 * back, gaze: k > 0 ? 0 : 0.3 }, t);
      if (t > F(222)) for (let n = 0; n < 2; n++) { const u = q(((t * 0.6 + n * 0.5) % 1), 30); out.fx.push({ key: `stink${u}`, cw: 300, ch: 420, draw: (p) => fxStink(p, u), x: x + 0.7 + n * 0.4, y: 2.0 + 0.3 * n, z: PASSER[2] + 0.3, w: 0.5, h: 0.7 }); }
      break;
    }
    case 3: { // the job lands on him: a memo flutters in from the side and into his hand on "lands"
      const u = clamp01((t - F(280)) / 0.6), got = u >= 1;
      stand(cam, out, 10, ENGINEER_O, "eng", E, { expr: got ? "nervous" : "neutral", prop: got ? "clipboard" : null, gaze: got ? -0.6 : 0, look: got ? 0 : -0.6 }, t);
      if (!got && u > 0) {
        const ph = q((t * 3) % 1, 12), x = E[0] - 2.6 + 2.95 * u, y = 2.9 - 1.6 * u + 0.25 * Math.sin(u * 9), z = E[2] - 0.2;
        out.fx.push({ key: `paper${ph}`, cw: 200, ch: 260, draw: (p) => fxPaper(p, ph), x, y, z, w: 0.36, h: 0.47, rot: 0.6 * Math.sin(u * 7) });
      }
      break;
    }
    case 4: { // the boss strolls off into the pines with his rifle, whistling, a lazy wave goodbye
      const u = t - 328 / FPS, x = BOSS0[0] - 1.1 * u, z = BOSS0[2] - 0.15 * u, ph = q((u * 0.9) % 1, 120);
      const view = viewOf(cam, x, z, -1, -0.14);
      out.places.push(person(cam, { i: 11, o: BOSS_O, okey: "boss" }, x, 0, z, view, { mode: "stroll", phase: ph, expr: "whistle", blink: lidAt(t, 11) }, { mode: "march", phase: ph, expr: "whistle", stomp: 0.55, stride: 0.75 * view.fs, blink: lidAt(t, 11) }));
      blob(out, x, 0, z);
      for (let n = 0; n < 3; n++) { const v = ((t * 0.7 + n / 3) % 1); out.fx.push({ key: `note${n % 2}`, cw: 160, ch: 220, draw: (p) => fxNote(p, n % 2), x: x + 0.3 + 0.5 * v, y: 2.0 + 1.0 * v, z: z + 0.2, w: 0.22 * (1 - v * 0.4), h: 0.3 * (1 - v * 0.4), rot: 0.3 * Math.sin(v * 6) }); }
      break;
    }
    case 5: { // confident plan: hands on hips, eyes up into his thought bubble
      stand(cam, out, 10, ENGINEER_O, "eng", E, { expr: t > F(409) ? "grin" : "smile", pose: "hips", poseK: ramp(386, 0.25), gaze: t > F(400) ? 0.7 : 0, headTilt: t > F(400) ? -4 : 0 }, t);
      const k = q(backOut(clamp01((t - F(400)) / 0.45)), 30);
      out.fx.push({ key: `thought${k}`, cw: 600, ch: 520, draw: (p) => fxThought(p, k), x: E[0] + 0.75, y: 2.75, z: E[2] + 0.1, w: 1.5, h: 1.3 });
      break;
    }
    case 6: gulls(t, out, "hungry"); break; // the seagulls: very interested
    case 7: // Walter, sceptical (arms crossed), then the little bundle on "twenty sticks"
      stand(cam, out, 12, WALTER_O, "walt", W, { expr: "stern", pose: t < F(569) ? "crossed" : undefined, poseK: 1, prop: t >= F(569) ? "sticks" : null }, t);
      stand(cam, out, 10, ENGINEER_O, "eng", [E[0] - 0.4, 0, E[2] + 2.6], { expr: "grin", prop: "clipboard" }, t);
      break;
    case 8: stand(cam, out, 10, ENGINEER_O, "eng", [CRATES[0] - 2.3, 0, CRATES[2] - 0.6], { expr: "grin", pose: "point", poseK: ramp(614, 0.2) }, t); break; // proud of his pile
    case 9: stand(cam, out, 12, WALTER_O, "walt", W, { expr: "stern", pose: "crossed", poseK: 1 }, t); break; // Walter's face
    case 10: case 11: case 12: case 16:
      dune(cam, t, id, out);
      if (id >= 11) { if (id === 11) blast(ws.tb, out, 1, 11, 0.6, 4); else blast(ws.tb, out); splats(cam, t, out); }
      if (id === 12) {
        chunkSplashes(t, out);
        // the car chunk's trail across the sky (the chase cut): fading puffs on its past positions
        for (let n = 1; n <= 6; n++) { const a = chunkAt(CAR_CHUNK, t - n * 0.07); if (a) { const g = q(0.3 + n * 0.1, 10); out.fx.push({ key: `smoke${g}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, g), x: a.p[0], y: a.p[1], z: a.p[2], w: 1.6 * (1 - n * 0.1), h: 1.6 * (1 - n * 0.1) }); } }
      }
      break;
    case 13: { // the man who warned them: arms crossed; looks up at "A piece of whale"; the crush; looks at it; looks at us
      const up = ramp(889, 0.25), hit = t >= T_CRUSH - L2, after = t - T_CRUSH;
      const pose: Pose | undefined = hit && after < 0.6 ? "armsUp" : t < F(889) ? "crossed" : "shrug";
      const poseK = hit && after < 0.6 ? clamp01(after / 0.1) : t < F(889) ? 1 : 0.5 * up;
      const look = after > 0.4 && t < F(948) ? 1 : 0, gaze = hit ? (after > 0.4 && t < F(948) ? -0.3 : 0) : up;
      const expr: Expr = !hit ? (t > F(889) ? "nervous" : "stern") : after < 0.9 ? "shock" : t < F(948) ? "pained" : "stern";
      stand(cam, out, 12, WALTER_O, "walt", WALTER_CAR, { expr, pose, poseK, look, gaze, tilt: hit && after < 0.6 ? -9 * (1 - after / 0.6) : 0 }, t);
      crushFx(t, out);
      splats(cam, t, out);
      break;
    }
    case 14: { // the 1970 ad: the same car, brand-new on a turntable, glints, a grinning whale mascot
      const wv = q(0.5 + 0.5 * Math.sin(t * 5), 20);
      out.fx.push({ key: `mascot${wv}`, cw: 500, ch: 420, draw: (p) => fxMascot(p, wv), x: AD[0] - 1.2, y: 1.9, z: AD[2] + 3.6, w: 1.9, h: 1.6 });
      for (let n = 0; n < 5; n++) {
        const c = ((t * 1.3 + n * 0.37) % 1), g = q(c, 16);
        out.fx.push({ key: `glint${g}`, cw: 200, ch: 200, draw: (p) => fxGlint(p, g), x: AD[0] + [-1.2, 0.8, 1.6, -0.3, 0.2][n], y: [1.3, 1.0, 0.8, 1.4, 0.7][n], z: AD[2] + [0.9, 1.0, 0.4, -0.6, 1.1][n], w: 0.55, h: 0.55 });
      }
      break;
    }
    case 15: stand(cam, out, 12, WALTER_O, "walt", WALTER_CAR, { expr: "stern", pose: "crossed", poseK: 1 }, t); break; // deadpan, the roof behind him
    case 17:
      splats(cam, t, out);
      stand(cam, out, 10, ENGINEER_O, "eng", [-7.5, 0, 9.5], { expr: "dazed", prop: "clipboard" }, t);
      { const u = q((t * 0.9) % 1, 30); out.fx.push({ key: `stars${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: -7.5, y: 2.25, z: 9.5, w: 0.75, h: 0.375 }); }
      break;
    case 18: gulls(t, out, "leave"); break;
    case 19: ketchup(t, cam, out); break;
    case 20: diagram(t, ws, out); break;
    case 21:
      for (const [i, x, z, ex] of [[40, -16.5, 13, "smile"], [41, -17.6, 12.2, "smile_closed"], [42, -15.6, 11.6, "neutral"]] as const) // onlookers off to the side, clear of the dozer
        stand(cam, out, i, FOLK[i % 6], `f${i % 6}`, [x, 0, z], { expr: ex as Expr }, t);
      break;
    case 22:
      for (let i = 0; i < 8; i++) {
        // two groups flanking the sign, the centre left open for the final push-in; they cheer at the unveiling
        const x = PARK[0] + [-3.5, -2.6, -1.7, 1.7, 2.6, 3.5, -2.2, 2.2, 0][i] + (hh(i, 3) - 0.5) * 0.2, z = PARK[2] + (i < 6 ? 2.3 + (i % 2) * 0.6 : 3.6), kid = i >= 6;
        const vote = t > F(1787) && t < F(1830) && i % 3 !== 1, cheer = t > F(1846) && i % 2 === 0;
        stand(cam, out, i + 60, kid ? KID : FOLK[i % 6], kid ? "kid" : `f${i % 6}`, [x, 0, z],
          { expr: t > F(1846) ? "grin" : (["smile", "smile_closed", "neutral"] as Expr[])[i % 3], wave: vote ? q(0.3 * Math.sin(t * 5 + i), 30) : undefined, pose: cheer ? "cheer" : undefined, poseK: cheer ? ramp(1846 + i, 0.25) : 1 }, t, kid ? 0.72 : 1);
      }
      break;
  }
  return out;
};
/** organic splashes where crowd chunks land (shot 12) */
const chunkSplashes = (t: number, out: Stage) => CHUNKS.forEach((c, i) => {
  const since = t - c.t0 - c.T;
  if (i < 26 || i >= 40 || since < 0 || since > 0.4) return;
  const u = q(since / 0.4, 20);
  out.fx.push({ key: `drops${u}`, cw: 400, ch: 300, draw: (p) => fxDrops(p, u), x: c.land[0], y: c.land[1] + 0.5, z: c.land[2], w: 1.6, h: 1.2 });
});
/** the metal crash on the roof + blubber drops + glass bits (distinct from the blast's star) */
const crushFx = (t: number, out: Stage) => {
  const n = t - T_CRUSH;
  if (n < 0 || n > 0.5) return;
  const u = q(n / 0.5, 30), r = CAR_CHUNK.land;
  out.fx.push({ key: `crash${u}`, cw: 500, ch: 500, draw: (p) => fxCrash(p, u), x: r[0], y: r[1] + 0.3, z: r[2] + 0.4, w: 2.6, h: 2.6 });
  out.fx.push({ key: `drops${u}`, cw: 400, ch: 300, draw: (p) => fxDrops(p, u), x: r[0], y: r[1] + 0.8, z: r[2] + 0.2, w: 2.2, h: 1.65 });
};
/** ketchup in five readable beats: foot up, press, packet flattens, the jet, he looks at his leg; then the arrows */
const ketchup = (t: number, cam: CamInfo, out: Stage) => {
  const kid: V3 = KID_AT, sc = 0.72;
  const liftK = segT(t, 1310, 1321) * (1 - segT(t, 1321, 1325)); // up (11 f), stomp down (4 f)
  const stomp = 1325 / FPS, squash = clamp01((t - stomp) / 0.12), jet = clamp01((t - stomp - 0.08) / 0.6);
  const lookLeg = t > stomp + 0.5 && t < F(1409);
  const expr: Expr = t < 1310 / FPS ? "grin" : t < stomp ? "grin" : t < stomp + 0.5 ? "shock" : t < F(1409) ? "nervous" : "pained";
  out.places.push(person(cam, { i: 20, o: KID, okey: "kid" }, kid[0], 0, kid[2], { side: false, mirror: false },
    { mode: "march", phase: 0.25 * liftK, lift: 90, expr, tilt: -6 * liftK + (lookLeg ? 6 : 0), gaze: t < stomp ? -0.8 : lookLeg ? -1 : 0, look: lookLeg ? -0.6 : 0, blink: lidAt(t, 20) }, {}, sc));
  blob(out, kid[0], 0, kid[2], sc);
  // the packet sits under his left foot (screen left of the card)
  const R = cam.right, px = kid[0] - R.x * 0.11, pz = kid[2] - R.z * 0.11 + 0.08;
  const b = q(squash, 10);
  out.fx.push({ key: `packet${b}`, cw: 220, ch: 140, draw: (p) => fxPacket(p, b), x: px, y: 0.03, z: pz, w: 0.3 * (1 + 0.25 * squash), h: 0.19 * (1 - 0.3 * squash), flat: true, rot: 0.3 });
  if (jet > 0) { const u = q(jet, 30); out.fx.push({ key: `squirt${u}`, cw: 300, ch: 500, draw: (p) => fxSquirt(p, u), x: px + R.x * 0.02, y: 0.27, z: pz + 0.04, w: 0.2, h: 0.5 }); }
  if (t > stomp && t < stomp + 0.4) { const u = q((t - stomp) / 0.4, 20); out.fx.push({ key: `kdrops${u}`, cw: 400, ch: 300, draw: (p) => fxDrops(p, u, "#d8302c"), x: px, y: 0.12, z: pz + 0.05, w: 0.5, h: 0.38 }); }
  // "it doesn't go into the floor": a grey arrow hits the floor and shatters; "up your leg": the red arrow climbs
  goArrow(out, t, [px, 0.42, pz + 0.1], "#a7b0ba", F(1368), F(1388), 0.17, Math.PI, true);
  shatter(out, t, F(1388), [px, 0.12, pz + 0.1], "#a7b0ba", 0.12);
  goArrow(out, t, [px + R.x * 0.14, 0.55, pz + 0.12], "#e0352b", F(1409), 99, 0.2);
};
/** blocked arrow pieces flying apart (0.45 s) */
const shatter = (out: Stage, t: number, t0: number, p: V3, col: string, s: number) => {
  const u = (t - t0) / 0.45;
  if (u < 0 || u > 1) return;
  for (let n = 0; n < 5; n++) {
    const a = (n / 5) * Math.PI * 2 + 0.4, d = s * 3.2 * u;
    out.fx.push({ key: `shard${n % 3}${col}`, cw: 120, ch: 120, draw: (pn) => fxShard(pn, n, col), x: p[0] + Math.cos(a) * d, y: p[1] + Math.abs(Math.sin(a)) * d * 0.8 - 2 * s * u * u, z: p[2], w: s * (1 - 0.5 * u), h: s * (1 - 0.5 * u), rot: u * 6 + n });
  }
};
/** the one diagram: the glowing charge under the belly; the packed sand pushes back (down and sideways arrows try and
 *  shatter); above, the open air: a pale path upward; "so the power went up": the big yellow arrow takes it; replay */
const diagram = (t: number, ws: WhaleState, out: Stage) => {
  const c: V3 = [CRATES[0], 0.7, CRATES[2] - 0.4];
  if (ws.intact) { const k = q(0.5 + 0.5 * Math.sin(t * 10), 12), on = clamp01((t - F(1440)) / 0.25); if (on > 0) out.fx.push({ key: `glow${k}`, cw: 300, ch: 300, draw: (p) => fxGlow(p, k), x: c[0], y: c[1], z: c[2] - 0.4, w: 2.4 * on, h: 2.4 * on }); }
  pop(out, t, F(1440), [c[0], 0.9, c[2] - 0.5], 2.2, "#ff8a3d");
  // the sand: pressure chevrons along the base, pushing back
  if (t > F(1465) && t < F(1530)) { const ph = q((t * 1.5) % 1, 8), k = clamp01((t - F(1465)) / 0.3); for (const dx of [-4.5, 0, 4.5]) out.fx.push({ key: `press${ph}`, cw: 400, ch: 160, draw: (p) => fxPress(p, ph), x: dx, y: 0.25, z: WHALE[2] - 2.6, w: 3.2 * k, h: 1.3 * k }); }
  goArrow(out, t, [c[0] - 1.7, 0.75, c[2] - 0.5], "#a7b0ba", F(1466), F(1490), 0.8, -Math.PI / 2, true);
  goArrow(out, t, [c[0] + 1.7, 0.75, c[2] - 0.5], "#a7b0ba", F(1468), F(1490), 0.8, Math.PI / 2, true);
  goArrow(out, t, [c[0], 0.45, c[2] - 1.0], "#a7b0ba", F(1470), F(1490), 0.6, Math.PI, true);
  for (const [dx, dy] of [[-1.7, 0.75], [1.7, 0.75], [0, 0.2]]) shatter(out, t, F(1490), [c[0] + dx, dy, c[2] - 0.6], "#a7b0ba", 0.35);
  // the open air above: a pale ghost path, no resistance
  goArrow(out, t, [c[0] + 0.6, WHALE_H + 3.0, c[2] - 0.6], "#dff1ff", F(1506), F(1532), 1.6);
  goArrow(out, t, [c[0] + 0.6, WHALE_H + 2.6, c[2] - 0.6], "#ffd23f", F(1532), F(1562), 2.6);
  blast(ws.tb, out, 1 / REPLAY_RATE, 11, 0.4, 3);
};
export { FPS, CRATES };
