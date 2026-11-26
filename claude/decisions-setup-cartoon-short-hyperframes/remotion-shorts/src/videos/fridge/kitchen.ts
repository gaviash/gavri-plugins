// The fridge short's sets and hero props: the little kitchen (back wall at z BACK_Z, window on the right), the garden
// behind it, the garage, and the two fridges as real 3D props (hollow cabinet, doors on hinges, shelves and food,
// an interior bulb, the black condenser coils on the back that glow orange-red with the heat).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { BACK_Z, WIN_X0, WIN_X1, WIN_Y0, WIN_Y1, FW, FD, FH, GARAGE } from "./story";

const col = (key: string, color: string) => lam(key, () => ({ color }));
const tex = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 18) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);

// ---------------- painted matcaps for the shiny hero bits (chrome, glass) ----------------
const matcapTex = (stops: [number, string][], spot: string, rim: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const r = g.createRadialGradient(100, 90, 8, 128, 128, 128); stops.forEach(([k, cc]) => r.addColorStop(k, cc));
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = rim; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 118, 0.3, 2.4); g.stroke();
  g.fillStyle = spot; g.beginPath(); g.ellipse(88, 74, 26, 15, -0.6, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const mcs = new Map<string, THREE.MeshMatcapMaterial>();
const mc = (key: string, stops: [number, string][], spot: string, rim: string) => { let m = mcs.get(key); if (!m) { m = new THREE.MeshMatcapMaterial({ matcap: matcapTex(stops, spot, rim) }); mcs.set(key, m); } return m; };
export const CHROME = () => mc("chrome", [[0, "#ffffff"], [0.35, "#d8e2ee"], [0.7, "#7c8796"], [1, "#2a303a"]], "#ffffff", "#e8f2ff");
const GLASSM = () => mc("glassK", [[0, "#f2fbff"], [0.5, "#bfe6f2"], [0.85, "#6aa8c0"], [1, "#2a5a70"]], "#ffffff", "#e0f8ff");

// ---------------- painted textures ----------------
const tilesTex = () => ctex("kitTiles", 512, 512, (g, r) => {
  const n = 8, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#f4efe2" : "#3f9c8c"; g.fillRect(i * s, j * s, s, s); g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.05)"; g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); }
  g.strokeStyle = "rgba(40,30,40,.35)"; g.lineWidth = 3; for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(512, k * s); g.stroke(); }
});
const wallTex = () => ctex("kitWall", 512, 512, (g, r) => {
  g.fillStyle = "#f2c14e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) { g.fillStyle = "rgba(255,248,220,.55)"; g.beginPath(); g.ellipse(x + 32, y + 32, 7, 7, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(200,120,40,.35)"; g.lineWidth = 3; g.beginPath(); g.arc(x + 32, y + 32, 15, 0.4, 2.6); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(120,60,0,.05)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 12, 2); }
});
const splashTex = () => ctex("kitSplash", 512, 256, (g) => {
  g.fillStyle = "#7fd0c4"; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = "#b6ebe2"; g.fillRect(x + 3, y + 3, 58, 26); }
  g.strokeStyle = "rgba(40,60,70,.35)"; g.lineWidth = 3; for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
const woodTex = () => ctex("kitWood", 512, 256, (g, r) => {
  g.fillStyle = "#c98c4e"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = r() < 0.5 ? "rgba(120,60,20,.25)" : "rgba(255,220,170,.2)"; g.lineWidth = 2 + r() * 3; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 10 * (r() - 0.5), 340, y - 10 * (r() - 0.5), 512, y); g.stroke(); }
});
const concreteTex = () => ctex("garConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#8c8f96"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(60,50,40,.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, 7); g.fill(); } // oil stains
});
const brickTex = () => ctex("garBrick", 512, 512, (g, r) => {
  g.fillStyle = "#6a6e7a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = ["#9a5a4a", "#8a4e40", "#a8644e", "#7e4a3e"][Math.floor(r() * 4)]; g.fillRect(x + 3, y + 3, 58, 26); }
});
const facadeTex = () => ctex("kitFacade", 512, 512, (g, r) => {
  g.fillStyle = "#e6c48c"; g.fillRect(0, 0, 512, 512); // warm sand stucco: a calm field for the red-hot grille and blue shutters
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(140,90,20,.06)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); }
});
const lawnTex = () => ctex("kitLawn", 512, 512, (g, r) => {
  g.fillStyle = "#58873f"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(225,255,150,.06)"; g.fillRect(0, 0, 256, 512); // mowing stripes
  for (let i = 0; i < 5000; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,100,34,.35)" : "rgba(170,205,130,.22)"; g.lineWidth = 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 8 - r() * 8); g.stroke(); }
});

// ---------------- the fridge ----------------
export class Fridge {
  g = new THREE.Group();
  door = new THREE.Group(); freezer = new THREE.Group();
  coilMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.08, 0.1) });
  bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3.2, 3.4) });
  glow: THREE.Mesh; midBin: THREE.Mesh | null = null; butter: THREE.Mesh; butterPool: THREE.Mesh; plug: THREE.Group; cord: THREE.Mesh;
  private body: THREE.Material;
  constructor(bodyCol: string, key: string) {
    const G = this.g, body = this.body = col("fridgeBody" + key, bodyCol), liner = col("fridgeLiner", "#eef3f6"), seal = col("fridgeSeal", "#c9ccd4");
    const T = 0.05, y0 = 0.06, Hb = FH - y0, Hf = 0.46, Hm = Hb - Hf - 0.03; // walls, legs, freezer and main door heights
    // the cabinet: back, sides, top (rounded), floor, divider
    G.add(box(FW, Hb, T, body, 0, y0 + Hb / 2, -FD / 2 + T / 2));
    for (const s of [-1, 1]) G.add(box(T, Hb, FD, body, s * (FW / 2 - T / 2), y0 + Hb / 2, 0));
    G.add(rbox(FW + 0.02, 0.1, FD + 0.02, 0.045, body, 0, FH - 0.03, 0));
    G.add(box(FW, 0.12, FD, body, 0, y0 + 0.06, 0));
    G.add(box(FW - 2 * T, 0.04, FD - T, liner, 0, y0 + Hm + 0.02, 0.01));
    // the liner and the glass shelves
    G.add(box(FW - 2 * T - 0.01, Hb - 0.2, 0.01, liner, 0, y0 + Hb / 2, -FD / 2 + T + 0.006));
    const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.0), transparent: true, opacity: 0.45, depthWrite: false });
    for (const y of [0.45, 0.82, 1.1]) { const s = mesh(new THREE.BoxGeometry(FW - 2 * T - 0.02, 0.012, FD - T - 0.06), glass, 0, y0 + y, -0.01, false); s.layers.set(NOINK); G.add(s); G.add(box(FW - 2 * T - 0.02, 0.014, 0.02, CHROME(), 0, y0 + y, FD / 2 - 0.07)); }
    // food: a milk bottle, jars, eggs, a watermelon wedge, lemons
    const milk = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.045, 0], [0.05, 0.02], [0.05, 0.15], [0.03, 0.2], [0.022, 0.24], [0.026, 0.25], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y)), 20), col("milk", "#fbfbf6")); milk.position.set(-0.22, y0 + 0.82 + 0.01, -0.08); G.add(milk);
    G.add(cyl(0.028, 0.028, 0.02, col("milkCap", "#3a7ad0"), -0.22, y0 + 0.82 + 0.26, -0.08));
    [["#e85a3c", 0.05], ["#f2c23a", 0.15], ["#5aa83c", 0.25]].forEach(([c, x], i) => { G.add(cyl(0.045, 0.045, 0.1, col("jar" + i, "#f4ead2"), x as number, y0 + 0.45 + 0.06, -0.1 + i * 0.03)); G.add(cyl(0.048, 0.048, 0.025, col("lid" + c, c as string), x as number, y0 + 0.45 + 0.125, -0.1 + i * 0.03)); });
    for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), col("egg", "#f6e6cc")); e.scale.y = 1.25; e.position.set(-0.25 + (i % 3) * 0.055, y0 + 1.1 + 0.035, 0.05 + Math.floor(i / 3) * 0.055); G.add(e); }
    { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 20, 1, false, 0, Math.PI / 2.2), col("melon", "#e8434a")); w.rotation.x = Math.PI / 2; w.position.set(0.1, y0 + 1.1 + 0.08, -0.05); G.add(w); }
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), col("lemon", "#f6d63a")); l.scale.set(1.25, 1, 1); l.position.set(0.12 + i * 0.07, y0 + 0.13 + 0.04, 0.05); G.add(l); }
    // freezer: frost blocks and an ice tray
    G.add(box(FW - 2 * T - 0.04, 0.12, FD - 0.15, col("frost", "#dff3ff"), 0, y0 + Hm + 0.1, -0.04));
    G.add(box(0.3, 0.04, 0.2, col("iceTray", "#a8d8f0"), -0.12, y0 + Hm + 0.18, 0.05));
    // the bulb + the cold glow it throws (an unlit card, additive)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), this.bulbMat); bulb.position.set(0.25, y0 + Hm - 0.08, -0.15); bulb.layers.set(NOINK); G.add(bulb);
    const gt = ctex("fridgeGlow", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 4, 128, 128, 128); r.addColorStop(0, "rgba(200,240,255,.85)"); r.addColorStop(0.5, "rgba(140,210,255,.3)"); r.addColorStop(1, "rgba(120,200,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.glow.position.set(0, y0 + 0.75, FD / 2 - 0.02); this.glow.layers.set(NOINK); G.add(this.glow);
    // the back: condenser coils (a zigzag of tubes on fins) and the compressor dome
    for (let k = 0; k < 9; k++) { const t = box(FW - 0.14, 0.022, 0.022, this.coilMat, 0, 0.3 + k * 0.15, -FD / 2 - 0.05); t.castShadow = false; G.add(t); }
    for (const s of [-1, 1]) G.add(box(0.02, 1.25, 0.03, col("fin", "#2a2a32"), s * (FW / 2 - 0.08), 0.92, -FD / 2 - 0.05));
    { const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), col("compressor", "#26242c")); d.scale.y = 0.9; d.position.set(0.12, 0.08, -FD / 2 - 0.12); G.add(d); }
    // doors: pivot groups on the left hinges, door slab offset to the right
    const mkDoor = (pv: THREE.Group, h: number, yb: number, handleY: number, bins: boolean) => {
      pv.position.set(-FW / 2, yb, FD / 2); G.add(pv);
      pv.add(rbox(FW + 0.01, h, 0.075, 0.03, body, FW / 2, h / 2, 0.035));
      pv.add(box(FW - 0.06, h - 0.06, 0.012, seal, FW / 2, h / 2, -0.004));
      pv.add(box(FW - 0.12, h - 0.12, 0.012, liner, FW / 2, h / 2, -0.012));
      const hd = new THREE.Group(); hd.add(box(0.05, 0.05, 0.05, CHROME(), 0, 0, 0)); const lev = cyl(0.016, 0.016, 0.26, CHROME(), 0, -0.13, 0.04); hd.add(lev); hd.position.set(FW - 0.07, handleY, 0.1); pv.add(hd);
      pv.add(box(0.26, 0.04, 0.01, CHROME(), FW / 2, h - 0.12, 0.076)); // chrome badge strip
      if (bins) for (const y of [0.25, 0.62, 0.98]) { const bn = box(FW - 0.16, 0.08, 0.1, col("bin", "#d8e8f0"), FW / 2, y, -0.07); pv.add(bn); if (y === 0.62) this.midBin = bn; }
      return pv;
    };
    mkDoor(this.door, Hm, y0, Hm * 0.82, true);
    mkDoor(this.freezer, Hf, y0 + Hm + 0.03, Hf * 0.3, false);
    // butter in the door bin, and the puddle it becomes (shot 11)
    this.butter = box(0.12, 0.05, 0.07, col("butter", "#f8dc5a"), FW / 2 - 0.15, 0.25 + 0.065, -0.07); this.door.add(this.butter);
    for (let i = 0; i < 2; i++) this.door.add(cyl(0.03, 0.03, 0.16, col("bot" + i, i ? "#3a8a4a" : "#d8503a"), FW / 2 + 0.1 + i * 0.08, 0.62 + 0.1, -0.07));
    this.butterPool = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), col("butterPool", "#f6d64a")); this.butterPool.rotation.x = -Math.PI / 2; this.butterPool.position.set(0, y0 + 0.125, 0.12); this.butterPool.visible = false; G.add(this.butterPool);
    // the plug and its cord running to the wall socket
    this.plug = new THREE.Group(); this.plug.add(box(0.06, 0.04, 0.035, col("plug", "#f2f2ee"), 0, 0, 0)); this.plug.add(box(0.012, 0.012, 0.03, CHROME(), -0.015, 0, -0.03)); this.plug.add(box(0.012, 0.012, 0.03, CHROME(), 0.015, 0, -0.03)); G.add(this.plug);
    this.cord = cyl(0.008, 0.008, 1, col("cord", "#2a2a30"), 0, 0, 0, 6); G.add(this.cord);
    this.plug.position.set(0.32, 0.35, -FD / 2 - 0.42); this.plug.rotation.x = 0;
    const a = new THREE.Vector3(0.2, 0.12, -FD / 2), b = this.plug.position; this.cord.position.copy(a).add(b).multiplyScalar(0.5); this.cord.scale.y = a.distanceTo(b); this.cord.lookAt(b); this.cord.rotateX(Math.PI / 2);
    // little legs
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.add(cyl(0.025, 0.02, y0, CHROME(), sx * (FW / 2 - 0.08), y0 / 2, sz * (FD / 2 - 0.08), 10));
  }
  /** door angles (rad), heat glow 0..1, interior light 0..1 */
  set(door: number, freezer: number, heat: number, light: number) {
    this.door.rotation.y = -door; this.freezer.rotation.y = -freezer;
    const h = THREE.MathUtils.clamp(heat, 0, 1.4);
    this.coilMat.color.setRGB(0.08 + 3.2 * h * h, 0.08 + 0.6 * h * h, 0.1 + 0.08 * h * h); // red-orange, never washing out to white
    this.bulbMat.color.setRGB(3 * light, 3.2 * light, 3.4 * light);
    this.glow.visible = light > 0.02; (this.glow.material as THREE.MeshBasicMaterial).opacity = light;
  }
  setBody(c: string) { (this.body as THREE.MeshLambertMaterial).color.set(c); }
}

// ---------------- the kitchen, the garden behind it, the garage ----------------
export type Kitchen = { backWall: THREE.Object3D[]; roof: THREE.Group; clockH: THREE.Group; clockM: THREE.Group; mercury: THREE.Mesh; fanBlades: THREE.Group; blinds: THREE.Group; ovenGlow: THREE.MeshBasicMaterial; plant: THREE.Group; outsideAC: THREE.Group; tape: THREE.Group; cardboard: THREE.Mesh; meterDisc: THREE.Mesh; sunbeam: THREE.Mesh };
export const buildKitchen = (R: THREE.Object3D, b: Batch): Kitchen => {
  const floor = lam("kitFloor", () => ({ map: tex(tilesTex(), 1, 1) })), wall = lam("kitWallM", () => ({ map: tex(wallTex(), 1, 1) }));
  const fl = new THREE.PlaneGeometry(6, 5); fl.rotateX(-Math.PI / 2); { const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6 / 1.6, uv.getY(i) * 5 / 1.6); }
  R.add(mesh(fl, floor, 0, 0.002, BACK_Z + 2.5, false));
  const wallG = (w: number, h: number, rx: number) => { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / rx, uv.getY(i) * h / rx); return g; };
  // back wall with the window hole: four panels around it
  const backWall: THREE.Object3D[] = [];
  const H = 2.7, add = (w: number, h: number, x: number, y: number) => { const m = mesh(wallG(w, h, 1.3), wall, x, y, BACK_Z, false); R.add(m); backWall.push(m); };
  add(WIN_X0 + 3, H, (-3 + WIN_X0) / 2, H / 2); add(3 - WIN_X1, H, (WIN_X1 + 3) / 2, H / 2);
  add(WIN_X1 - WIN_X0, WIN_Y0, (WIN_X0 + WIN_X1) / 2, WIN_Y0 / 2); add(WIN_X1 - WIN_X0, H - WIN_Y1, (WIN_X0 + WIN_X1) / 2, (H + WIN_Y1) / 2);
  for (const s of [-1, 1]) { const m = mesh(wallG(5, H, 1.3), wall, s * 3, H / 2, BACK_Z + 2.5, false); m.rotation.y = -s * Math.PI / 2; R.add(m); }
  // the ceiling (casts no shadow: the sun still lights the room, as if through the window and the open side)
  { const cg = new THREE.PlaneGeometry(6, 5); cg.rotateX(Math.PI / 2); const c = mesh(cg, col("ceiling", "#f6efe0"), 0, 2.7, BACK_Z + 2.5, false); c.castShadow = false; c.name = "ceiling"; R.add(c); }
  // skirting and a picture rail
  b.add(boxGeo(V(-3, 0, BACK_Z), V(3, 0.1, BACK_Z + 0.02)), col("skirt", "#b5532e"));
  b.add(boxGeo(V(-3, 2.25, BACK_Z), V(3, 2.29, BACK_Z + 0.03)), col("rail", "#b5532e"));
  // counter run along the back wall right of the fridge: cabinets, worktop, backsplash, sink under the window, stove
  const cab = col("cab", "#2f7fa0"), cabD = col("cabD", "#256a88"), top = lam("worktop", () => ({ map: tex(woodTex(), 1, 1) }));
  b.add(boxGeo(V(-0.55, 0.1, BACK_Z), V(3, 0.88, BACK_Z + 0.6)), cab);
  for (let x = -0.5; x < 2.9; x += 0.6) { b.add(boxGeo(V(x + 0.03, 0.15, BACK_Z + 0.6), V(x + 0.55, 0.83, BACK_Z + 0.62)), cabD); b.add(boxGeo(V(x + 0.24, 0.7, BACK_Z + 0.62), V(x + 0.34, 0.73, BACK_Z + 0.64)), CHROME()); }
  b.add(boxGeo(V(-0.6, 0.88, BACK_Z), V(3, 0.93, BACK_Z + 0.64)), top);
  { const sp = lam("splash", () => ({ map: tex(splashTex(), 3, 1) })); R.add(mesh(wallG(3.6, 0.55, 3.6), sp, 1.2, 1.2, BACK_Z + 0.005, false)); }
  b.add(boxGeo(V(1.15, 0.8, BACK_Z + 0.1), V(1.85, 0.935, BACK_Z + 0.5)), CHROME()); // sink
  R.add(cyl(0.015, 0.015, 0.3, CHROME(), 1.5, 1.08, BACK_Z + 0.1));
  // the stove, left end of the run, oven door with a glass window: the oven gag (shot 2)
  b.add(boxGeo(V(-0.58, 0.1, BACK_Z + 0.04), V(0.0, 0.9, BACK_Z + 0.62)), col("stove", "#f2ead6"));
  b.add(boxGeo(V(-0.5, 0.2, BACK_Z + 0.62), V(-0.08, 0.62, BACK_Z + 0.64)), col("ovenFrame", "#2a2a30"));
  const ovenGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.08, 0.05) });
  { const w = mesh(new THREE.PlaneGeometry(0.36, 0.34), ovenGlow, -0.29, 0.41, BACK_Z + 0.645, false); w.layers.set(NOINK); R.add(w); }
  for (const [x, z] of [[-0.42, 0.2], [-0.16, 0.2], [-0.42, 0.45], [-0.16, 0.45]]) R.add(cyl(0.08, 0.08, 0.02, col("burner", "#2a2a30"), x, 0.94, BACK_Z + z));
  for (let k = 0; k < 4; k++) R.add(cyl(0.02, 0.02, 0.03, col("knob", "#d8503a"), -0.5 + k * 0.13, 0.82, BACK_Z + 0.64));
  // upper cabinets and a shelf with jars, pans
  b.add(boxGeo(V(2.2, 1.6, BACK_Z), V(3, 2.25, BACK_Z + 0.35)), cab);
  b.add(boxGeo(V(-0.6, 1.75, BACK_Z), V(-0.08, 1.78, BACK_Z + 0.25)), top);
  [["#e85a3c", -0.5], ["#f2c23a", -0.34], ["#3a7ad0", -0.18]].forEach(([c, x], i) => { R.add(cyl(0.06, 0.06, 0.16 + (i % 2) * 0.05, col("sj" + c, c as string), x as number, 1.86 + (i % 2) * 0.025, BACK_Z + 0.13)); });
  for (let k = 0; k < 3; k++) { const p = cyl(0.12 - k * 0.02, 0.1 - k * 0.02, 0.06, col("pan", "#3a3a44"), 2.4 + k * 0.28, 2.0 - k * 0.12, BACK_Z + 0.04); p.rotation.x = Math.PI / 2; R.add(p); }
  // the window: frame, sill, glass, venetian blinds (half up), a wilting plant on the sill
  const frame = col("winFrame", "#f6f2e8");
  b.add(boxGeo(V(WIN_X0 - 0.06, WIN_Y0 - 0.06, BACK_Z - 0.04), V(WIN_X1 + 0.06, WIN_Y0, BACK_Z + 0.12)), frame);
  b.add(boxGeo(V(WIN_X0 - 0.06, WIN_Y1, BACK_Z - 0.04), V(WIN_X1 + 0.06, WIN_Y1 + 0.06, BACK_Z + 0.04)), frame);
  for (const x of [WIN_X0 - 0.06, WIN_X1]) b.add(boxGeo(V(x, WIN_Y0, BACK_Z - 0.04), V(x + 0.06, WIN_Y1, BACK_Z + 0.04)), frame); // no central mullion: the fridge goes through on its side
  const blinds = new THREE.Group(); for (let k = 0; k < 9; k++) { const s = box(WIN_X1 - WIN_X0, 0.012, 0.05, col("slat", "#f4ead2"), (WIN_X0 + WIN_X1) / 2, WIN_Y1 - 0.04 - k * 0.045, BACK_Z + 0.07); s.rotation.x = 0.7; blinds.add(s); } R.add(blinds);
  const plant = new THREE.Group(); plant.add(cyl(0.08, 0.06, 0.14, col("pot", "#c8643c"), 0, 0.07, 0)); for (let k = 0; k < 6; k++) { const l = mesh(new THREE.SphereGeometry(0.06, 10, 8), col("leafK", "#6aa84a"), 0, 0.2, 0); l.scale.set(0.5, 1.6, 0.25); l.userData = { k }; plant.add(l); } plant.position.set(2.7, 0.94, BACK_Z + 0.32); R.add(plant);
  // the thermometer (shot 5) on the wall between the stove shelf and the window, the clock above the window
  b.add(boxGeo(V(0.06, 1.25, BACK_Z), V(0.3, 2.1, BACK_Z + 0.03)), col("thermoBoard", "#f6f0dc"));
  b.add(boxGeo(V(0.165, 1.32, BACK_Z + 0.03), V(0.195, 2.0, BACK_Z + 0.045)), lam("thermoTube", () => ({ color: "#ffffff" })));
  R.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.15, 0.1) }), 0.18, 1.32, BACK_Z + 0.045, false));
  const mercury = mesh(new THREE.BoxGeometry(0.018, 1, 0.01), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.12, 0.08) }), 0.18, 1.32, BACK_Z + 0.05, false); mercury.geometry.translate(0, 0.5, 0); mercury.layers.set(NOINK); R.add(mercury);
  { const tk = mesh(new THREE.PlaneGeometry(0.2, 0.8), new THREE.MeshLambertMaterial({ map: ctex("thermoTicks", 128, 512, (g) => { g.strokeStyle = "#2a2230"; g.lineWidth = 4; for (let k = 0; k < 15; k++) { const y = 470 - k * 30; g.beginPath(); g.moveTo(k % 5 ? 30 : 14, y); g.lineTo(52, y); g.stroke(); } g.fillStyle = "#c0392b"; g.font = "bold 36px sans-serif"; g.fillText("HOT", 66, 60); g.fillStyle = "#2f7fa0"; g.fillText("ok", 70, 440); }), transparent: true }), 0.15, 1.66, BACK_Z + 0.033, false); R.add(tk); }
  const clockF = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 32), new THREE.MeshLambertMaterial({ map: ctex("clockFace", 256, 256, (g) => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2230"; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, k % 3 ? 5 : 9, 0, 7); g.fill(); } }) }), 1.5, 2.43, BACK_Z + 0.03, false); clockF.rotation.x = Math.PI / 2; R.add(clockF);
  R.add(mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 32), col("clockRim", "#d8503a"), 1.5, 2.43, BACK_Z + 0.05));
  const hand = (len: number, w: number) => { const g = new THREE.Group(); const m = box(w, len, 0.01, col("hand", "#2a2230"), 0, len / 2, 0); g.add(m); g.position.set(1.5, 2.43, BACK_Z + 0.06); R.add(g); return g; };
  const clockH = hand(0.11, 0.022), clockM = hand(0.16, 0.014);
  // the table and two chairs (front right), a pedestal fan that turns weakly
  b.add(boxGeo(V(1.25, 0.72, -0.1), V(2.35, 0.77, 0.8)), lam("tableTop", () => ({ map: tex(woodTex(), 1, 1) })));
  for (const [x, z] of [[1.32, -0.03], [2.28, -0.03], [1.32, 0.73], [2.28, 0.73]]) b.add(boxGeo(V(x - 0.03, 0, z - 0.03), V(x + 0.03, 0.72, z + 0.03)), col("tleg", "#8a4e2a"));
  for (const z of [0.0, 0.7]) { b.add(boxGeo(V(2.45, 0.42, z - 0.2), V(2.85, 0.46, z + 0.2)), col("chair", "#d8503a")); b.add(boxGeo(V(2.81, 0.46, z - 0.2), V(2.85, 0.95, z + 0.2)), col("chair", "#d8503a")); }
  R.add(cyl(0.12, 0.14, 0.03, col("fanBase", "#3a3a44"), 2.5, 0.015, -1.2)); R.add(cyl(0.015, 0.015, 1.1, CHROME(), 2.5, 0.56, -1.2));
  const fanBlades = new THREE.Group(); for (let k = 0; k < 3; k++) { const bl = box(0.06, 0.2, 0.01, col("blade", "#7fd0c4"), 0, 0.11, 0); const p = new THREE.Group(); p.add(bl); p.rotation.z = (k / 3) * Math.PI * 2; fanBlades.add(p); } fanBlades.position.set(2.5, 1.15, -1.12); R.add(fanBlades);
  R.add(mesh(new THREE.TorusGeometry(0.25, 0.008, 6, 32), CHROME(), 2.5, 1.15, -1.1));
  // the sun through the blinds: warm stripes on the floor and on the left wall (painted light, additive)
  const sbT = ctex("sunbeam", 256, 512, (g) => { for (let k = 0; k < 9; k++) { const y = 20 + k * 54; const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, "rgba(255,220,140,0)"); gr.addColorStop(0.5, "rgba(255,214,130,.55)"); gr.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = gr; g.fillRect(0, y, 256, 30); } });
  const sunbeam = mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: sbT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 1.3, 0.008, -0.9, false); sunbeam.rotation.x = -Math.PI / 2; sunbeam.rotation.z = 0.35; sunbeam.layers.set(NOINK); R.add(sunbeam);
  // wall socket and the electricity meter behind the fridge (shot 17)
  b.add(boxGeo(V(-0.95, 0.3, BACK_Z), V(-0.8, 0.42, BACK_Z + 0.02)), col("socket", "#f2f2ee"));
  b.add(boxGeo(V(-2.6, 1.3, BACK_Z), V(-2.1, 1.9, BACK_Z + 0.12)), col("meterBox", "#d8d4c8"));
  { const gl = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), GLASSM(), -2.35, 1.6, BACK_Z + 0.13); gl.rotation.x = Math.PI / 2; R.add(gl); }
  const meterDisc = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.006, 24), new THREE.MeshLambertMaterial({ map: ctex("meterDisc", 128, 128, (g) => { g.fillStyle = "#c8ccd4"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#c0392b"; g.fillRect(56, 0, 16, 64); }) }), -2.35, 1.6, BACK_Z + 0.125, false); meterDisc.rotation.x = Math.PI / 2; R.add(meterDisc);
  // ---- outside: facade of the back wall, roof edge, lawn, hedge, flowers, the neighbour's house with a neat AC unit ----
  const fac = lam("facade", () => ({ map: tex(facadeTex(), 2, 2) }));
  const addO = (w: number, h: number, x: number, y: number) => { const m = mesh(wallG(w, h, 2), fac, x, y, BACK_Z - 0.2, false); m.rotation.y = Math.PI; R.add(m); backWall.push(m); };
  addO(WIN_X0 + 4, 3.2, (-4 + WIN_X0) / 2, 1.6); addO(4 - WIN_X1, 3.2, (WIN_X1 + 4) / 2, 1.6); addO(WIN_X1 - WIN_X0, WIN_Y0, (WIN_X0 + WIN_X1) / 2, WIN_Y0 / 2); addO(WIN_X1 - WIN_X0, 3.2 - WIN_Y1, (WIN_X0 + WIN_X1) / 2, (3.2 + WIN_Y1) / 2);
  b.add(boxGeo(V(WIN_X0 - 0.1, WIN_Y0 - 0.08, BACK_Z - 0.32), V(WIN_X1 + 0.1, WIN_Y0, BACK_Z - 0.2)), frame); // outside sill
  for (const s of [WIN_X0 - 0.42, WIN_X1 + 0.06]) b.add(boxGeo(V(s, WIN_Y0, BACK_Z - 0.24), V(s + 0.36, WIN_Y1, BACK_Z - 0.2)), col("shutter", "#2f6fb5")); // shutters
  const roof = new THREE.Group();
  { const rm = lam("roofTiles", () => ({ color: "#a65a42" })); const r1 = box(8.6, 0.12, 4.0, rm, 0, 3.9, BACK_Z + 1.6); r1.rotation.x = -0.5; roof.add(r1); roof.add(box(8.4, 0.12, 0.12, col("gutter", "#e8e2d6"), 0, 3.15, BACK_Z - 0.32)); roof.add(box(8.2, 0.8, 5.4, fac, 0, 2.9, BACK_Z + 2.5)); }
  R.add(roof);
  { const lw = lam("lawn", () => ({ map: tex(lawnTex(), 1, 1) })); const lg = new THREE.PlaneGeometry(60, 40); lg.rotateX(-Math.PI / 2); const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 20, uv.getY(i) * 14); R.add(mesh(lg, lw, 0, -0.01, BACK_Z - 20.3, false)); }
  for (let k = 0; k < 14; k++) { const h = mesh(new THREE.SphereGeometry(0.6, 14, 10), col("hedge" + (k % 2), k % 2 ? "#3f8a3c" : "#4c9a42"), -7 + k * 1.1, 0.5, BACK_Z - 9 + (k % 2) * 0.3); h.scale.set(1, 0.9, 0.8); R.add(h); }
  for (let k = 0; k < 18; k++) { const f = mesh(new THREE.SphereGeometry(0.05, 8, 6), col("flw" + (k % 3), ["#e85a7a", "#f6d63a", "#ffffff"][k % 3]), -2.5 + k * 0.32, 0.18, BACK_Z - 0.6 - (k % 3) * 0.12); R.add(f); R.add(cyl(0.008, 0.008, 0.18, col("stem", "#4a8a3a"), -2.5 + k * 0.32, 0.09, BACK_Z - 0.6 - (k % 3) * 0.12, 5)); }
  // a tree off to the left of the lawn (screen left from outside): its canopy throws dappled shade toward the hero and the wall
  R.add(cyl(0.16, 0.22, 2.7, col("trunk", "#7a5232"), 5.9, 1.35, -6.0));
  for (let k = 0; k < 34; k++) { const a = k * 2.399, rr = 0.2 + 1.2 * ((k * 37) % 34) / 34, l = mesh(new THREE.SphereGeometry(0.09 + 0.06 * ((k * 5) % 3) / 2, 8, 6), col("tree" + (k % 2), k % 2 ? "#3a8a3a" : "#52a044"), 5.9 + rr * Math.cos(a), 3.1 + 0.7 * Math.sin(k * 1.7), -6.0 + rr * Math.sin(a)); R.add(l); } // many small leaf tufts: a speckled, open shade: a dappled shade at the edge of the lawn
  // neighbour's house (left), pink, with a neat white AC box under its window
  b.add(boxGeo(V(3.4, 0, BACK_Z - 0.9), V(10, 3.4, BACK_Z + 4)), col("nbHouse", "#cf8f9c"));
  b.add(boxGeo(V(3.9, 1.3, BACK_Z - 0.92), V(5.1, 2.4, BACK_Z - 0.9)), col("nbWin", "#8ac8e8"));
  const outsideAC = new THREE.Group(); outsideAC.add(rbox(0.75, 0.5, 0.35, 0.03, col("acBox", "#f4f6f8"), 0, 0, 0)); outsideAC.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 24), col("acFan", "#a8b0bc"), 0.12, 0, -0.18)); outsideAC.children[1].rotation.x = Math.PI / 2; outsideAC.position.set(4.5, 0.95, BACK_Z - 1.1); R.add(outsideAC);
  { const r2 = box(7.0, 0.12, 3.6, lam("roofTiles2", () => ({ color: "#5a6a8a" })), 6.7, 3.85, BACK_Z + 0.6); r2.rotation.x = 0.45; R.add(r2); }
  for (let k = 0; k < 5; k++) { const t = mesh(new THREE.SphereGeometry(1.4, 14, 10), col("tree" + (k % 2), k % 2 ? "#3a7a3a" : "#4a8a40"), -16 + k * 8, 3.6, BACK_Z - 18 - (k % 2) * 4); R.add(t); R.add(cyl(0.18, 0.24, 2.6, col("trunk", "#7a5232"), -16 + k * 8, 1.3, BACK_Z - 18 - (k % 2) * 4)); }
  // the cardboard and tape that seal the fridge into the window (shots 20-22), hidden until then
  const cardboard = mesh(new THREE.PlaneGeometry(WIN_X1 - WIN_X0 + 0.1, WIN_Y1 - WIN_Y0 + 0.1), lam("cardboard", () => ({ map: ctex("cardboardT", 256, 256, (g, r) => { g.fillStyle = "#c8995a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(120,80,30,.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, r() * 256); g.lineTo(256, r() * 256); g.stroke(); } g.fillStyle = "#3a2a1a"; for (const x of [80, 176]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 30, 112); g.lineTo(x + 12, 112); g.lineTo(x + 12, 170); g.lineTo(x - 12, 170); g.lineTo(x - 12, 112); g.lineTo(x - 30, 112); g.closePath(); g.fill(); } /* "this side up" arrows: no text, reads the same from outside */ }), side: THREE.DoubleSide })), (WIN_X0 + WIN_X1) / 2, (WIN_Y0 + WIN_Y1) / 2, BACK_Z - 0.05, false); cardboard.visible = false; R.add(cardboard);
  const tape = new THREE.Group(); for (let k = 0; k < 6; k++) { const t = box(0.5, 0.06, 0.005, col("tape", "#d8c8a0"), WIN_X0 + 0.1 + (k % 3) * 0.45, WIN_Y0 + 0.1 + Math.floor(k / 3) * (WIN_Y1 - WIN_Y0 - 0.2), BACK_Z + 0.1); t.rotation.z = (k % 2 ? 1 : -1) * 0.3; t.userData = { k }; tape.add(t); } tape.visible = false; R.add(tape);
  return { backWall, roof, clockH, clockM, mercury, fanBlades, blinds, ovenGlow, plant, outsideAC, tape, cardboard, meterDisc, sunbeam };
};

export const buildGarage = (R: THREE.Object3D, b: Batch) => {
  const G = GARAGE, cc = lam("garFloor", () => ({ map: tex(concreteTex(), 3, 3) })), br = lam("garWall", () => ({ map: tex(brickTex(), 2, 1) }));
  b.add(boxGeo(V(G[0] - 4, -0.05, G[2] - 3), V(G[0] + 4, 0, G[2] + 4)), cc);
  b.add(boxGeo(V(G[0] - 4, 0, G[2] - 3.1), V(G[0] + 4, 3, G[2] - 3)), br);
  b.add(boxGeo(V(G[0] - 4.1, 0, G[2] - 3), V(G[0] - 4, 3, G[2] + 4)), br);
  // shelves of paint pots, a bicycle, boxes, a hanging bulb
  for (let l = 0; l < 3; l++) { b.add(boxGeo(V(G[0] - 3.9, 0.6 + l * 0.6, G[2] - 2.9), V(G[0] - 1.6, 0.64 + l * 0.6, G[2] - 2.5)), col("garShelf", "#8a6a48")); for (let k = 0; k < 6; k++) R.add(cyl(0.09, 0.09, 0.18, col("paint" + ((k + l) % 4), ["#d8503a", "#3a7ad0", "#f2c23a", "#5aa83c"][(k + l) % 4]), G[0] - 3.7 + k * 0.38, 0.73 + l * 0.6, G[2] - 2.7)); }
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(G[0] + 1.6 + (k % 2) * 0.3, k * 0.42, G[2] - 2.9), V(G[0] + 2.4 + (k % 2) * 0.3, k * 0.42 + 0.4, G[2] - 2.3)), col("garBox" + (k % 2), k % 2 ? "#b8865a" : "#a8784a"));
  const wheel = (x: number) => { const w = mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 28), col("tyre", "#2a2a30"), x, 0.34, G[2] - 2.2); R.add(w); };
  wheel(G[0] - 1.0); wheel(G[0] + 0.1); b.add(boxGeo(V(G[0] - 1.0, 0.6, G[2] - 2.22), V(G[0] + 0.1, 0.64, G[2] - 2.18)), col("bikeFrame", "#d8503a"));
  const bulb = mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 1.8) }), G[0] + 0.8, 2.3, G[2] - 1.2, false); bulb.layers.set(NOINK); R.add(bulb);
  R.add(cyl(0.006, 0.006, 0.7, col("wire", "#1a1820"), G[0] + 0.8, 2.65, G[2] - 1.2, 5));
  // dusty light shafts from a skylight (additive cards)
  const shT = ctex("garShaft", 128, 512, (g) => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "rgba(255,230,180,0)"); gr.addColorStop(0.5, "rgba(255,226,170,.35)"); gr.addColorStop(1, "rgba(255,230,180,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 512); });
  for (let k = 0; k < 3; k++) { const s = mesh(new THREE.PlaneGeometry(0.5, 3.4), new THREE.MeshBasicMaterial({ map: shT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), G[0] - 0.6 + k * 0.6, 1.5, G[2] - 0.6 - k * 0.3, false); s.rotation.z = 0.35; s.layers.set(NOINK); R.add(s); }
};
