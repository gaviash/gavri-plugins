// The world of the Fram short, one three.js scene: the sea and the ice (golden edge, polar night), the Christiania quay,
// the Jeannette in the storm, Greely's study, Archer's yard, the saloon, Funchal at sunset, the Bay of Whales; sky, fog, a
// camera-relative sun frozen per shot, the cast cards. update(id, f, camera) poses everything for shot id at frame f.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, V, lam, Kit, prop, house } from "./build";
import { ctex, cloudHD, rng, planksHD, stoneHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LOC, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { SHOTS, camAt, ShotDef, V3, localsAt, charAmb, OPEN, ICE, QUAY, JEAN, STUDY, YARD, CABIN, MAD, ANT, QUAY_Y, framX1, framX18, liftAt, WU, S } from "./story";
import { buildFram, buildJeannette, iceField, slab, palm, rod, Ship } from "./fram3d";
const NATURE = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "plant_bushLarge", "plant_bushDetailed", "plant_bush", "grass_large", "grass", "flower_redA", "flower_yellowA", "hedge"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(NATURE.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
function groundQuad(x0: number, x1: number, z0: number, z1: number, y: number, tile: number) {
  const g = new THREE.BufferGeometry(), u = (x1 - x0) / tile, v = (z1 - z0) / tile, U0 = x0 / tile, V0 = z0 / tile;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([U0, V0 + v, U0 + u, V0 + v, U0 + u, V0, U0, V0 + v, U0 + u, V0, U0, V0], 2));
  return g;
}
const col = (key: string, color: string) => lam(key, () => ({ color }));
const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const cy = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, rot?: "x" | "z") => { const g = new THREE.CylinderGeometry(r0, r1, h, 14); if (rot === "x") g.rotateX(Math.PI / 2); if (rot === "z") g.rotateZ(Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };


// ---------------- painted surfaces ----------------
const seaHD = () => ctex("seaHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#2a5f8f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, w = 30 + r() * 120; g.strokeStyle = r() < 0.6 ? "rgba(190,225,245,0.32)" : "rgba(10,40,80,0.3)"; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke(); }
});
const snowHD = () => ctex("snowHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#eef4fa"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? "rgba(170,200,230,0.18)" : "rgba(255,255,255,0.4)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 200, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = "rgba(150,180,215,0.14)"; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
});
const dirtHD = () => ctex("dirtHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#b89a72"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(110,80,50,0.15)" : "rgba(240,220,180,0.15)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 3); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(230,200,150,0.5)"; g.fillRect(r() * 1024, r() * 1024, 10 + r() * 20, 3); } // wood shavings
});
const woodWallHD = () => ctex("woodWall", 512, 512, (g, r) => {
  g.fillStyle = "#8a5a36"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 48) { g.fillStyle = "#5a3820"; g.fillRect(x, 0, 4, 512); g.fillStyle = r() < 0.5 ? "rgba(255,220,170,.08)" : "rgba(40,20,10,.08)"; g.fillRect(x + 4, 0, 44, 512); }
});
const studyWallHD = () => ctex("studyWallF", 512, 512, (g) => {
  g.fillStyle = "#6a3a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(240,200,140,0.22)"; const x = (i % 12) * 43 + 10, y = Math.floor(i / 12) * 52 + 16; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 9); g.lineTo(x - 6, y); g.fill(); }
});
const bookCols = ["#c0392b", "#2f8a96", "#e6ae2c", "#5a8a32", "#8a5ab0", "#f0e2bc"];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fram: Ship; private jean: Ship; private bare: Ship;
  private ridges: { m: THREE.Mesh; side: number; x: number; k: number; seed: number }[] = [];
  private jwalls: THREE.Mesh[] = [];
  private bowSlabs: THREE.Mesh[] = [];
  private lanterns: THREE.Group; private snowDeck: THREE.Mesh; private gangway: THREE.Mesh; private bulb: THREE.Mesh;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.4, 2.5, 2.7), fog: false, depthWrite: false }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5; this.moon.renderOrder = -0.5;
    for (const m of [this.sunDisc, this.sunHalo, this.moon]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60, w = 130 + (i % 4) * 30;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    const r = rng(93), b = new Batch();
    // ---- the sea everywhere ----
    const sea = lam("seaM", () => ({ map: (() => { const t = seaHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
    b.add(groundQuad(-2600, 2600, -2600, 2600, -0.05, 14), sea);
    // ---- the hook: open water, then the pack ahead of the bow (x > -2) ----
    R.add(iceField(OPEN[0] + 80, OPEN[2], 0, 175, 300, 11, (x, z) => x > OPEN[0] - 11 && !(Math.abs(z) < 6.5 && x < OPEN[0] - 4) && !(x > OPEN[0] - 2 && x < OPEN[0] + 40 && z < OPEN[2] - 16 && z > OPEN[2] - 70)));
    R.add(iceField(OPEN[0] - 40, OPEN[2], 12, 120, 40, 12, (x, z) => z - OPEN[2] > 12 && x < OPEN[0] - 6));
    for (let k = 0; k < 6; k++) { const m = slab(500 + k, 2.0 + k * 0.3, 1.6, 0.6); R.add(m); this.bowSlabs.push(m); }
    { const sn = lam("snowM", () => ({ map: (() => { const t = snowHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
      const sh2 = new THREE.Shape(); sh2.moveTo(OPEN[0] - 1, OPEN[2] - 260); for (let z = -260; z <= 260; z += 4) sh2.lineTo(OPEN[0] - 1 + 2.2 * Math.sin(z * 0.37) + 1.4 * Math.sin(z * 0.11) - (Math.abs(z) < 8 ? 0 : 0), OPEN[2] + z); sh2.lineTo(OPEN[0] + 300, OPEN[2] + 260); sh2.lineTo(OPEN[0] + 300, OPEN[2] - 260);
      const pg = new THREE.ShapeGeometry(sh2); pg.rotateX(Math.PI / 2); pg.translate(0, 0.18, 0); { const pp = pg.attributes.position, uu: number[] = []; for (let i = 0; i < pp.count; i++) uu.push(pp.getX(i) / 12, pp.getZ(i) / 12); pg.setAttribute("uv", new THREE.Float32BufferAttribute(uu, 2)); } pg.computeVertexNormals();
      const pm = new THREE.Mesh(pg, lam("snowPack", () => ({ map: (() => { const t = snowHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), side: THREE.DoubleSide }))); pm.receiveShadow = true; R.add(pm); void sn; }
    // ---- polar night: pack all round the ship, ridges along both sides ----
    R.add(iceField(ICE[0], ICE[2], 10, 230, 420, 21, (x, z) => Math.abs(z - ICE[2]) > 7.2 || Math.abs(x - ICE[0]) > 20));
    for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
      const m = slab(700 + k + (side > 0 ? 50 : 0), 2 + r() * 1.6, 1.6 + r() * 1.2, 0.5 + r() * 0.4);
      R.add(m); this.ridges.push({ m, side, x: ICE[0] - 14 + k * 3.5 + r(), k: r(), seed: k });
    }
    { const sn = lam("snowM", () => ({ map: (() => { const t = snowHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() })); b.add(groundQuad(ICE[0] - 260, ICE[0] + 260, ICE[2] - 260, ICE[2] - 7.4, 0.06, 12), sn); b.add(groundQuad(ICE[0] - 260, ICE[0] + 260, ICE[2] + 7.4, ICE[2] + 260, 0.06, 12), sn);
      for (let k = 0; k < 18; k++) { const g = new THREE.SphereGeometry(1, 12, 8); b.add(g, sn, new THREE.Matrix4().compose(V(ICE[0] - 120 + k * 14 + r() * 6, -0.4, ICE[2] + (k % 2 ? 1 : -1) * (30 + r() * 80)), new THREE.Quaternion(), V(4 + r() * 6, 1.4 + r(), 3 + r() * 4))); } }
    // ---- the Jeannette's storm: the pack and two walls of ice ----
    R.add(iceField(JEAN[0], JEAN[2], 12, 200, 260, 31, (x, z) => Math.abs(z - JEAN[2]) > 9 || Math.abs(x - JEAN[0]) > 24));
    for (const side of [-1, 1]) for (let k = 0; k < 11; k++) { const m = slab(900 + k + (side > 0 ? 20 : 0), 1.6 + r() * 0.8, 1.6 + r() * 0.9, 0.7); R.add(m); this.jwalls.push(m); m.userData = { side, x: JEAN[0] - 17 + k * 3.3 + r(), k: r() }; }
    // ---- the Christiania quay: stone quay, warehouses and houses, bollards, lamp posts ----
    { const st = lam("quayStone", () => ({ map: stoneHD("quayStone", ["#9a948a", "#8a847a", "#a8a296", "#7e786e"], "#5a554e") }));
      b.add(boxGeo(V(QUAY[0] - 120, -1, QUAY[2] + 6.6), V(QUAY[0] + 120, QUAY_Y, QUAY[2] + 60), 3), st);
      b.add(groundQuad(QUAY[0] - 120, QUAY[0] + 120, QUAY[2] + 6.6, QUAY[2] + 60, QUAY_Y + 0.01, 4), lam("cobbles", () => ({ map: stoneHD("cobbles", ["#b8ad9a", "#a89d8a", "#c4b8a4", "#988e7e"], "#6e675c") })));
      for (let x = QUAY[0] - 60; x < QUAY[0] + 60; x += 7) { b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.6, 12), col("bollard", "#2a2832"), new THREE.Matrix4().makeTranslation(x, QUAY_Y + 0.3, QUAY[2] + 7.2)); }
      for (const x of [QUAY[0] - 46, QUAY[0] - 30, QUAY[0] + 22, QUAY[0] + 38]) { b.add(boxGeo(V(x - 0.07, QUAY_Y, QUAY[2] + 9.5), V(x + 0.07, QUAY_Y + 4.2, QUAY[2] + 9.64)), col("lampPost", "#2a2832")); b.add(boxGeo(V(x - 0.25, QUAY_Y + 4.2, QUAY[2] + 9.3), V(x + 0.25, QUAY_Y + 4.7, QUAY[2] + 9.8)), col("lampHead", "#e8d080")); }
      [[-40, 34, 0, 12, 9, 10], [-24, 34, 1, 10, 8, 12], [-10, 33, 2, 9, 8, 9], [4, 34, 3, 11, 9, 13], [20, 33, 4, 10, 8, 10], [36, 34, 5, 12, 9, 11], [52, 34, 6, 9, 8, 12], [-56, 34, 7, 10, 9, 10]].forEach(([dx, dz, si, w, d, h]) => house(b, QUAY[0] + dx, QUAY[2] + dz, Math.PI, w, d, h, si, QUAY_Y));
      for (let k = 0; k < 9; k++) { b.add(boxGeo(V(QUAY[0] - 30 + k * 7, QUAY_Y, QUAY[2] + 14 + (k % 3)), V(QUAY[0] - 29 + k * 7, QUAY_Y + 0.9, QUAY[2] + 15 + (k % 3))), col("crate" + (k % 3), ["#a8784a", "#8a6a48", "#b08a5a"][k % 3])); }
      for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 14), col("barrel", "#7a5232"), new THREE.Matrix4().makeTranslation(QUAY[0] + 12 + k * 1.0, QUAY_Y + 0.55, QUAY[2] + 12.5 + (k % 2) * 0.9));
      // far shore hills of the fjord, behind the moored ship
      for (let k = 0; k < 14; k++) b.add(new THREE.SphereGeometry(1, 20, 10), col("fjordHill" + (k % 2), k % 2 ? "#5a8a58" : "#4a7a52"), new THREE.Matrix4().compose(V(QUAY[0] - 400 + k * 60 + r() * 20, -6, QUAY[2] - 260 - r() * 80), new THREE.Quaternion(), V(70 + r() * 30, 30 + r() * 25, 40)));
    }
    this.gangway = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 1.3), lam("gang", () => ({ map: planksHD() }))); this.gangway.castShadow = true; R.add(this.gangway);
    // ---- Greely's study ----
    { const DX = STUDY[0], DZ = STUDY[2], wall = lam("studyWallM", () => ({ map: (() => { const t = studyWallHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() })), floor = lam("studyFloor", () => ({ map: planksHD() })), dk = col("deskWood", "#5a3220"), dk2 = col("deskTop", "#3a5a3a"), wain = col("wain", "#4a2c1e");
      b.add(groundQuad(DX - 7, DX + 7, DZ - 6, DZ + 6, 0.02, 2.4), floor);
      b.add(boxGeo(V(DX - 7, 0, DZ + 3.2), V(DX + 7, 4.2, DZ + 3.4), 2), wall); b.add(boxGeo(V(DX + 3.4, 0, DZ - 6), V(DX + 3.6, 4.2, DZ + 3.2), 2), wall); b.add(boxGeo(V(DX - 3.6, 0, DZ - 6), V(DX - 3.4, 4.2, DZ + 3.2), 2), wall);
      b.add(boxGeo(V(DX - 7, 0, DZ + 3.0), V(DX + 7, 1.1, DZ + 3.2)), wain);
      b.add(boxGeo(V(DX - 1.0, 0, DZ - 0.95), V(DX + 1.0, 0.76, DZ + 0.2)), dk); b.add(boxGeo(V(DX - 1.08, 0.76, DZ - 1.0), V(DX + 1.08, 0.8, DZ + 0.26)), dk2);
      const bookM = (c: string) => lam("bookE" + c, () => ({ color: c, emissive: c, emissiveIntensity: 0.3 }));
      for (const sx of [-1, 1]) for (let l = 0; l < 4; l++) { const x0 = DX + sx * 1.8 - 1.0, y0 = 0.5 + l * 0.72; b.add(boxGeo(V(x0, y0 - 0.05, DZ + 2.7), V(x0 + 2, y0, DZ + 3.05)), wain); let x = x0 + 0.04; while (x < x0 + 1.9) { const w = 0.05 + r() * 0.06, h = 0.42 + r() * 0.2; b.add(boxGeo(V(x, y0, DZ + 2.76), V(x + w, y0 + h, DZ + 3.0)), bookM(bookCols[Math.floor(r() * 6)])); x += w + 0.008; } }
      // a framed Arctic chart and a globe: he is the man who came back from the Arctic
      b.add(boxGeo(V(DX - 0.6, 1.9, DZ + 3.12), V(DX + 0.6, 2.7, DZ + 3.18)), col("chartFrame", "#7a5a30"));
      b.add(boxGeo(V(DX - 0.52, 1.97, DZ + 3.1), V(DX + 0.52, 2.63, DZ + 3.12)), col("chartPaper", "#e8dcb8"));
      const lamp = new THREE.Group(); lamp.add(cy(0.09, 0.13, 0.05, col("brass", "#d9a441"), 0, 0.03, 0)); lamp.add(cy(0.018, 0.018, 0.4, col("brass", "#d9a441"), 0, 0.24, 0));
      const shd = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.4, 0.6), side: THREE.DoubleSide })); shd.position.y = 0.52; lamp.add(shd);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.2) })); bl.position.y = 0.45; bl.layers.set(NOINK); lamp.add(bl);
      lamp.position.set(DX + 0.75, 0.8, DZ - 0.1); R.add(lamp);
      R.add(cy(0.05, 0.05, 0.06, col("inkwell", "#1d1b22"), DX + 0.3, 0.83, DZ - 0.75));
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), col("globe", "#3a6a9a")); globe.position.set(DX - 0.7, 1.05, DZ - 0.2); R.add(globe); R.add(cy(0.08, 0.12, 0.25, col("globeBase", "#5a3a22"), DX - 0.7, 0.92, DZ - 0.2));
      const mo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.13, 0.4) })); mo.position.set(DX + 2.0, 2.0, DZ + 3.16); mo.rotation.y = Math.PI; R.add(mo);
    }
    // ---- Archer's yard at Larvik: dirt, slipway, cradle, scaffolds, timber, the plans table ----
    { const Y = YARD; b.add(groundQuad(Y[0] - 70, Y[0] + 70, Y[2] - 60, Y[2] + 60, 0.03, 9), lam("dirt", () => ({ map: dirtHD() })));
      const tim = col("timber", "#c09060"), timD = col("timberD", "#8a6038");
      for (const z of [-2.2, 2.2]) b.add(boxGeo(V(Y[0] - 30, 0, Y[2] + z - 0.3), V(Y[0] + 30, 0.5, Y[2] + z + 0.3)), timD); // slip rails
      for (let x = -14; x <= 14; x += 4) b.add(boxGeo(V(Y[0] + x - 0.4, 0.5, Y[2] - 2), V(Y[0] + x + 0.4, 1.6, Y[2] + 2)), tim); // cradle blocks under the keel
      for (const s of [-1, 1]) for (let x = -16; x <= 16; x += 4) { b.add(boxGeo(V(Y[0] + x - 0.08, 0, Y[2] + s * 7.2 - 0.08), V(Y[0] + x + 0.08, 7.5, Y[2] + s * 7.2 + 0.08)), tim); b.add(boxGeo(V(Y[0] + x - 0.08, 1.5, Y[2] + s * 6.0 - 0.06), V(Y[0] + x + 0.08, 1.62, Y[2] + s * 7.3)), timD); }
      for (const s of [-1, 1]) for (const y of [2.6, 4.6]) b.add(boxGeo(V(Y[0] - 17, y, Y[2] + s * 6.4 - 0.6), V(Y[0] + 17, y + 0.12, Y[2] + s * 6.4 + 0.6)), lam("scaffPlank", () => ({ map: planksHD() })));
      // the sample of the side, three layers (oak, oak, greenheart) on the upper scaffold, with a yardstick
      [["#c8955c", 0.24], ["#b07a46", 0.24], ["#5a6a3a", 0.18]].forEach(([c, t], i) => b.add(boxGeo(V(Y[0] - 6.8, 4.72 + i * 0.25, Y[2] - 6.9), V(Y[0] - 5.2, 4.72 + i * 0.25 + (t as number), Y[2] - 6.1)), col("ply" + c, c as string)));
      b.add(boxGeo(V(Y[0] - 10.55, 2.72, Y[2] - 6.55), V(Y[0] - 10.25, 3.55, Y[2] - 6.25)), timD); // the post he is nailing
      for (let k = 0; k < 10; k++) b.add(boxGeo(V(Y[0] + 20 + (k % 2) * 0.4, k * 0.32, Y[2] - 12), V(Y[0] + 28, k * 0.32 + 0.3, Y[2] - 11.2 + (k % 3) * 0.1)), [tim, timD][k % 2]); // timber pile
      // sheds behind
      [[-26, 22, 3, 12, 8, 6], [-8, 24, 5, 14, 9, 7], [14, 22, 1, 12, 8, 6]].forEach(([dx, dz, si, w, d, h]) => house(b, Y[0] + dx, Y[2] + dz, Math.PI, w, d, h, si, 0));
      for (let i = 0; i < 12; i++) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][i % 3], Y[0] - 60 + i * 11, 0, Y[2] + 40 + (i % 3) * 6, 7 + (i % 4), i);
      // plans table: trestles, a big sheet with the hull lines, the walnut half
      b.add(boxGeo(V(Y[0] + 8.6, 0.86, Y[2] - 9.5), V(Y[0] + 10.8, 0.92, Y[2] - 8.1)), lam("tableTop", () => ({ map: planksHD() })));
      for (const dx of [8.8, 10.6]) for (const dz of [-9.3, -8.3]) b.add(boxGeo(V(Y[0] + dx - 0.05, 0, Y[2] + dz - 0.05), V(Y[0] + dx + 0.05, 0.86, Y[2] + dz + 0.05)), timD);
      const plan = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshLambertMaterial({ map: ctex("framPlans", 1024, 640, (g) => { g.fillStyle = "#f2ead2"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#2a4a8a"; g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(300, 330, 60 + k * 32, 40 + k * 26, 0, 0, Math.PI); g.stroke(); } g.beginPath(); g.moveTo(560, 200); g.bezierCurveTo(640, 480, 900, 480, 980, 200); g.stroke(); g.font = "bold 44px serif"; g.fillStyle = "#2a4a8a"; g.fillText("FRAM", 680, 130); }) }));
      twoTone(plan.material as THREE.MeshLambertMaterial); plan.rotation.x = -Math.PI / 2; plan.position.set(Y[0] + 9.7, 0.925, Y[2] - 8.8); plan.receiveShadow = true; R.add(plan);
      // the half walnut: a ridged bowl, open side up, like the hull
      const wg = new THREE.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const wp = wg.attributes.position;
      for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i), z = wp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.06 * Math.sin(a * 9 + y * 60) + 0.04 * Math.sin(y * 90); wp.setXYZ(i, x * k * 1.25, y * 0.8, z * k * 0.95); }
      wg.computeVertexNormals(); const nut = new THREE.Mesh(wg, lam("walnut", () => ({ color: "#a8743c", side: THREE.DoubleSide }))); nut.position.set(Y[0] + 9.6, 0.925 + 0.088, Y[2] - 8.7); nut.castShadow = true; R.add(nut);
      const nut2 = nut.clone(); nut2.rotation.z = Math.PI; nut2.position.set(Y[0] + 9.85, 0.925 + 0.02, Y[2] - 8.95); nut2.scale.setScalar(0.9); R.add(nut2); // the other half, upside down
    }
    // ---- the saloon ----
    { const C = CABIN, ww = lam("woodWallM", () => ({ map: (() => { const t = woodWallHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
      b.add(groundQuad(C[0] - 4, C[0] + 4, C[2] - 4, C[2] + 4, 0.02, 2), lam("studyFloor", () => ({ map: planksHD() })));
      b.add(boxGeo(V(C[0] - 4, 0, C[2] + 2.6), V(C[0] + 4, 2.7, C[2] + 2.8), 2), ww); b.add(boxGeo(V(C[0] + 3.0, 0, C[2] - 4), V(C[0] + 3.2, 2.7, C[2] + 2.6), 2), ww); b.add(boxGeo(V(C[0] - 3.2, 0, C[2] - 4), V(C[0] - 3.0, 2.7, C[2] + 2.6), 2), ww);
      b.add(boxGeo(V(C[0] - 4, 2.7, C[2] - 4), V(C[0] + 4, 2.85, C[2] + 2.8)), col("ceil", "#5a3a22"));
      for (let x = -3; x <= 3; x += 1.2) b.add(boxGeo(V(C[0] + x - 0.08, 2.5, C[2] - 4), V(C[0] + x + 0.08, 2.7, C[2] + 2.6)), col("beam", "#4a2c1a"));
      b.add(boxGeo(V(C[0] - 1.1, 0, C[2] - 0.2), V(C[0] + 1.1, 0.72, C[2] + 1.2)), col("tableS", "#7a4a2c")); b.add(boxGeo(V(C[0] - 1.15, 0.72, C[2] - 0.25), V(C[0] + 1.15, 0.78, C[2] + 1.25)), col("tableTopS", "#a87a4a"));
      b.add(boxGeo(V(C[0] - 1.6, 0, C[2] + 1.6), V(C[0] + 1.6, 0.45, C[2] + 2.5)), col("benchS", "#8a2f2a"));
      for (let l = 0; l < 3; l++) { let x = C[0] - 2.9; const y0 = 1.3 + l * 0.42; b.add(boxGeo(V(C[0] - 3, y0 - 0.04, C[2] + 2.3), V(C[0] - 0.6, y0, C[2] + 2.6)), col("shelfS", "#4a2c1a")); while (x < C[0] - 0.8) { const w = 0.05 + r() * 0.05, h = 0.26 + r() * 0.1; b.add(boxGeo(V(x, y0, C[2] + 2.36), V(x + w, y0 + h, C[2] + 2.58)), lam("bookE" + bookCols[l + 1], () => ({ color: bookCols[l + 1], emissive: bookCols[l + 1], emissiveIntensity: 0.2 }))); x += w + 0.01; } }
      for (const px of [1.2, 2.2]) { const ph = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.1, 0.32) })); ph.position.set(C[0] + px, 1.7, C[2] + 2.58); ph.rotation.y = Math.PI; R.add(ph); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 8, 24), col("brass", "#d9a441")); rim.position.copy(ph.position); R.add(rim); }
      for (let k = 0; k < 3; k++) R.add(cy(0.05, 0.045, 0.1, col("mug" + k, ["#e8e2d6", "#3a5a8a", "#b8453c"][k]), C[0] - 0.6 + k * 0.6, 0.83, C[2] + 0.6 - (k % 2) * 0.3));
      this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 3.2, 1.6) })); this.bulb.position.set(C[0], 2.25, C[2] + 0.5); this.bulb.layers.set(NOINK); R.add(this.bulb);
      R.add(rod(V(C[0], 2.34, C[2] + 0.5), V(C[0], 2.7, C[2] + 0.5), 0.01, col("wire", "#1a1820")));
      { const c2 = document.createElement("canvas"); c2.width = c2.height = 256; const x = c2.getContext("2d")!; const gr = x.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, "rgba(255,200,120,.7)"); gr.addColorStop(0.5, "rgba(255,160,80,.2)"); gr.addColorStop(1, "rgba(255,120,40,0)"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace;
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pool.position.set(C[0], 1.9, C[2] + 2.55); pool.rotation.y = Math.PI; pool.layers.set(NOINK); R.add(pool); }
    }
    // ---- Funchal: green hills, white houses with red roofs, palms on the shore ----
    { const M = MAD;
      for (let k = 0; k < 10; k++) b.add(new THREE.SphereGeometry(1, 24, 12), col("madHill" + (k % 3), ["#4a8a4a", "#5a9a52", "#3a7a48"][k % 3]), new THREE.Matrix4().compose(V(M[0] - 300 + k * 66 + r() * 20, -10, M[2] + 200 + r() * 80), new THREE.Quaternion(), V(80 + r() * 30, 70 + r() * 50, 70)));
      b.add(groundQuad(M[0] - 300, M[0] + 300, M[2] + 70, M[2] + 200, 0.4, 8), col("madShore", "#c8a87a"));
      for (let k = 0; k < 40; k++) { const x = M[0] - 160 + r() * 320, z = M[2] + 95 + r() * 110, y = Math.max(0, (z - M[2] - 95) * 0.4); b.add(boxGeo(V(x - 3, y, z - 2.5), V(x + 3, y + 4 + r() * 3, z + 2.5)), col("madWall" + (k % 3), ["#f4efe4", "#efe0c8", "#f8f4ea"][k % 3])); b.add(boxGeo(V(x - 3.4, y + 6.2, z - 2.8), V(x + 3.4, y + 7, z + 2.8)), col("madRoof", "#c0583a")); }
      for (let k = 0; k < 14; k++) { const p = palm(40 + k, 7 + r() * 4); p.position.set(M[0] - 70 + k * 10 + r() * 4, 0.4, M[2] + 74 + r() * 10); R.add(p); }
    }
    // ---- the Bay of Whales: sea ice to the barrier, crates ----
    { const A = ANT, sn = lam("snowM", () => ({ map: (() => { const t = snowHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
      b.add(boxGeo(V(A[0] - 300, -0.6, A[2] + 6.8), V(A[0] + 300, 0.55, A[2] + 400), 10), sn);
      b.add(boxGeo(V(A[0] - 400, 0, A[2] + 240), V(A[0] + 400, 28, A[2] + 280), 14), lam("barrier", () => ({ map: (() => { const t = ctex("barrierT", 1024, 512, (g, r2) => { g.fillStyle = "#e8f2fa"; g.fillRect(0, 0, 1024, 512); for (let y = 30; y < 512; y += 30 + r2() * 20) { g.fillStyle = "rgba(120,170,215,0.35)"; g.fillRect(0, y, 1024, 4 + r2() * 6); } for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(90,150,205,0.3)"; g.fillRect(r2() * 1024, 0, 6 + r2() * 14, 512); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() })));
      R.add(iceField(A[0], A[2] - 40, 10, 160, 120, 41, (x, z) => z < A[2] - 9));
      for (let k = 0; k < 8; k++) b.add(boxGeo(V(A[0] + 4 + k * 1.3, 0.55, A[2] + 8 + (k % 3)), V(A[0] + 5 + k * 1.3, 1.4, A[2] + 9 + (k % 3))), col("crateA" + (k % 2), k % 2 ? "#a8784a" : "#8a6a48"));
    }
    b.build(R);
    // ---- ships ----
    this.fram = buildFram(); R.add(this.fram.g);
    this.jean = buildJeannette(); R.add(this.jean.g); this.jean.g.position.set(JEAN[0], 0, JEAN[2]);
    this.bare = buildFram(true); R.add(this.bare.g); this.bare.g.position.set(YARD[0], 4.4, YARD[2]);
    this.lanterns = new THREE.Group();
    for (const [x, y, z] of [[4, 6.7, -4.6], [-8, 6.5, -3.6]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.6, 1.2) })); l.position.set(x, y - 2.5, z); l.layers.set(NOINK); this.lanterns.add(l); this.lanterns.add(rod(V(x, y - 2.5, z), V(x, y + 4, z * 0.4), 0.02, col("wire", "#1a1820"))); }
    this.fram.g.add(this.lanterns);
    this.snowDeck = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), lam("snowDeck", () => ({ color: "#e6eef8" }))); this.snowDeck.rotation.x = -Math.PI / 2; this.snowDeck.position.set(-1, 2.52, 0); this.snowDeck.receiveShadow = true; this.fram.g.add(this.snowDeck);
    // night: the deckhouse windows glow
    this.fram.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material) === lam("winGlow", () => ({ color: "#ffd88a" }))) m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 0.9) }); });
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** where the Fram is in this shot */
  private posFram(id: number, base: number, u: number, f: number) {
    const g = this.fram.g; g.visible = true; g.rotation.set(0, 0, 0); this.lanterns.visible = false; this.snowDeck.visible = false; this.gangway.visible = false;
    const night = base === 9 || base === 10 || base === 13 || base === 15;
    if (base === 1) { g.position.set(framX1(u), 0.1 * Math.sin(u * 0.12), OPEN[2]); g.rotation.z = 0.012 * Math.sin(u * 0.09); g.rotation.x = 0.01 * Math.sin(u * 0.07); }
    else if (night) {
      const lift = liftAt(base, u), shake = base === 9 ? 0.03 * Math.sin(u * 1.7) * smoothK(u, WU(id, 79), 20) : 0;
      g.position.set(ICE[0], lift + shake, ICE[2]); g.rotation.x = base === 9 ? 0.008 * Math.sin(u * 2.3) * smoothK(u, WU(id, 79), 20) : 0.004;
      this.lanterns.visible = true; this.snowDeck.visible = true;
      // the lanterns swing after the kick on "SHAKES"
      const sw = base === 9 ? 0.25 * Math.exp(-Math.max(0, u - WU(id, 83)) / 30) * Math.sin(Math.max(0, u - WU(id, 83)) * 0.25) : base === 10 ? 0.07 * Math.sin(u * 0.16) * (1 - smoothK(u, WU(id, 88), 20)) + 0.02 * Math.sin(f * 0.05) : 0.02 * Math.sin(f * 0.05); // tension before the lift
      this.lanterns.rotation.x = sw;
    }
    else if (base === 2 || base === 17) { g.position.set(QUAY[0], 0, QUAY[2]); if (base === 17) { this.gangway.visible = true; this.gangway.position.set(QUAY[0] - 2, (DECK_Y_ + QUAY_Y) / 2 + 0.05, QUAY[2] + 6.3); this.gangway.rotation.set(0, Math.PI / 2, 0); this.gangway.rotation.z = 0; this.gangway.rotation.x = Math.atan2(DECK_Y_ - QUAY_Y, 2.4); } }
    else if (base === 18) g.position.set(framX18(u), 0.05 * Math.sin(u * 0.1), QUAY[2] - 1.5);
    else if (base === 20 || base === 23) g.position.set(MAD[0], 0.06 * Math.sin(u * 0.08), MAD[2]); // no roll here: the chart lies on the hatch
    else if (base === 21) g.position.set(ANT[0], 0, ANT[2]);
    else g.visible = false;
    // the windmill went up in late October 1893: hidden before, revealed in the windmill shot
    { const sm = lam("seaM", () => ({})); if (sm.map) sm.map.offset.set(f * 0.0004, f * 0.00025); } // the sea keeps moving
    if (this.fram.rotor) { this.fram.rotor.rotation.x = f * 0.06; this.fram.rotor.parent!.visible = base === 15; }
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], u = f - s.a, base = s.base;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 9, 14, 110);
    if (s.light === "golden" || s.light === "dusk") Rr = Math.max(Rr, 40);
    this.sun.position.copy(focus).addScaledVector(sunDir, 260); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 560; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    { const loc = localsAt(base, u); for (let i = 0; i < 3; i++) { const l = loc[i]; LOC.uLocR.value[i] = l ? l.r : 0; if (l) { LOC.uLocPos.value[i].set(...l.p).applyMatrix4(cam.matrixWorldInverse); LOC.uLocCol.value[i].set(...l.c); } } LOC.uCharAmb.value = charAmb(s.light); }
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || s.light === "dusk";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    this.moon.visible = s.light === "night";
    if (this.moon.visible) { this.moon.position.copy(cam.position).addScaledVector(sunDir, 900); this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.2))); }
    const cloudy = s.light !== "night" && s.light !== "lamp";
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = cloudy; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light === "golden" || s.light === "dusk" || s.light === "storm" ? "golden" : "day"][i % 4];
      mat.color.setScalar(s.light === "storm" ? 0.55 : 1.1);
    }
    // ---- ships and moving ice ----
    this.posFram(id, base, u, f);
    // the bow floes tip up and slide aside as the bow arrives (hook)
    this.bowSlabs.forEach((m, k) => { const x0 = OPEN[0] - 8.5 + k * 1.5, bow = framX1(base === 1 ? u : 0) + 17, d = bow - x0; const t = smoothK(d, 0, 4); m.visible = base === 1; m.position.x = x0; m.rotation.set((k % 2 ? 1 : -1) * 0.55 * t, 0.2 * k, 0); m.position.y = 0.1 + 0.5 * t; m.position.z = (k % 2 ? 1 : -1) * (1.6 + 2.6 * t); });
    // pressure ridges: slabs ride up against the hull on "SQUEEZES", then stay piled against it
    const sq = base === 9 ? smoothK(u, WU(id, 78), 40) : base === 10 || base === 13 || base === 15 ? 1 : 0;
    for (const p of this.ridges) {
      const m = p.m, lift = liftAt(base, u);
      m.visible = base === 9 || base === 10 || base === 13 || base === 15;
      const near = p.side < 0 && (base === 10 || base === 13), zIn = 6.2 + 0.4 * p.k + (near ? 1.2 : 0), zOut = 12 + 2 * p.k, z = zOut + (zIn - zOut) * sq;
      m.position.set(p.x, (near ? -0.25 : 0.15) + (near ? 0.3 : 0.9) * sq * (0.5 + p.k) + lift * 0.25, ICE[2] + p.side * z);
      m.rotation.set(p.side * (0.15 + 0.75 * sq * (0.6 + 0.4 * p.k)), p.seed * 0.7, (p.k - 0.5) * 0.4 * sq);
      // shot 10: near the lens the floes ride in UNDER the lifted hull, so the contact is what we see
      if (base === 10 && p.side < 0 && Math.abs(p.x - ICE[0]) < 7) { m.position.set(p.x, 0.12 + 0.25 * lift, ICE[2] - 5.7 - 0.4 * p.k); m.rotation.set(-0.5, p.seed * 0.7, 0); }
      // the Fram is the soap: one floe pushes into her side on "squeeze" and stops dead
      if (base === 13 && p.seed === 4 && p.side < 0) { const push = smoothK(u, WU(id, 144) - 4, 8) - 0.6 * smoothK(u, WU(id, 146) + 6, 14); m.position.z = ICE[2] - (zIn + 2.4 * (1 - push)); }
    }
    // the Jeannette between the walls: they close in, then the crush on "CRUSHES"
    { const crush = base === 4 ? smoothK(u, WU(id, 44) - 5, 10) : 0, close = base === 4 ? smoothK(u, 0, WU(id, 44)) : 0;
      this.jwalls.forEach((m) => { const d = m.userData as { side: number; x: number; k: number }; m.visible = base === 4; m.position.set(d.x, 0.2 + 0.5 * close + 0.5 * crush, JEAN[2] + d.side * (12 - 6 * close - 1.0 * crush)); m.rotation.set(d.side * (0.25 + 0.35 * close + 0.2 * crush), d.k, (d.k - 0.5) * 0.3); });
      const j = this.jean.g; j.visible = base === 4;
      const beat = crush < 1 ? crush : 1, bounce = base === 4 ? Math.max(0, Math.sin(Math.max(0, u - WU(id, 44) - 1) * 0.6)) * Math.exp(-Math.max(0, u - WU(id, 44)) / 12) : 0;
      j.scale.set(1, 1 - 0.06 * beat, 1 - 0.3 * beat + 0.06 * bounce); j.rotation.x = 0.12 * beat; j.position.y = -0.6 * beat;
      this.jean.masts.forEach((m, k) => { m.rotation.x = (k % 2 ? 1 : -1) * 0.22 * beat; m.rotation.z = (k - 1) * 0.08 * beat; });
    }
    this.bare.g.visible = base === 6 || base === 7 || base === 8;
    this.bulb.visible = base === 14;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      (a.mat.userData.fx as { value: THREE.Vector4 }).value.set(...(p.tint ?? [1, 1, 1, 0]));
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    void S;
    return focus;
  }
}
const DECK_Y_ = 2.5;
/** 0 -> 1 smoothly from u0 over n frames */
const smoothK = (u: number, u0: number, n: number) => { const x = Math.max(0, Math.min(1, (u - u0) / n)); return x * x * (3 - 2 * x); };
