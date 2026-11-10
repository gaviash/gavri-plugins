// The world of the 1904 marathon, one three.js scene: the dusty road with its farms, the orchard stretch, the stadium with
// its stand, Lucas's study, the cars, plus sky, fog, a camera-relative sun frozen per shot and the cast cards.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f). Machinery from the bridge short.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, V, lam, Kit, prop, house } from "./build";
import { ctex, cloudHD, grassHD, rng, planksHD, stoneHD } from "./paint";
import { fxFlag, Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LOC, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, carsAt, tapeAt, tapeContact } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, ROAD_W, WELL, EVE, STAD, DESK, V3, localsAt, charAmb } from "./story";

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
// ---------------- painted ground ----------------
const roadHD = () => ctex("roadHD", 2048, 2048, (g, r) => {
  g.fillStyle = "#d6b784"; g.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,108,62,0.10)" : "rgba(250,230,190,0.10)"; g.beginPath(); g.ellipse(r() * 2048, r() * 2048, 100 + r() * 300, 40 + r() * 120, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = r() < 0.5 ? "rgba(110,78,44,0.16)" : "rgba(252,236,200,0.18)"; g.fillRect(r() * 2048, r() * 2048, 1.5 + r() * 5, 1.5 + r() * 3); }
  for (let i = 0; i < 900; i++) { const x = r() * 2048, y = r() * 2048, a = 3 + r() * 9, b2 = 2 + r() * 6; g.fillStyle = "rgba(70,48,30,0.5)"; g.beginPath(); g.ellipse(x + 1, y + 2, a, b2, 0, 0, 7); g.fill(); g.fillStyle = r() < 0.6 ? "#a8927a" : "#e6dac0"; g.beginPath(); g.ellipse(x, y, a, b2, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(96,66,38,0.34)"; g.lineCap = "round";
  for (const y of [560, 1440]) for (const dy of [-16, 16]) { g.lineWidth = 24; g.beginPath(); g.moveTo(0, y + dy); g.bezierCurveTo(600, y + dy - 44, 1400, y + dy + 44, 2048, y + dy); g.stroke(); }
  g.strokeStyle = "rgba(60,40,24,0.2)"; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = r() * 2048, y = r() * 2048; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + r() * 120, y + (r() - 0.5) * 16); g.stroke(); }
});
const tuftTex = () => ctex("tuft", 256, 128, (g, r) => {
  for (let i = 0; i < 70; i++) { const x = 20 + r() * 216, h = 40 + r() * 80, lean = (r() - 0.5) * 34, c = ["#6d9e3a", "#8ab446", "#587f2e", "#b9b65a", "#a48f3e"][Math.floor(r() * 5)]; g.strokeStyle = c; g.lineWidth = 3 + r() * 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + lean * 0.3, 128 - h * 0.6, x + lean, 128 - h); g.stroke(); }
});
const crowdRowTex = () => ctex("crowdRow", 2048, 128, (g, r) => {
  const cols = ["#c9587a", "#5a8fc0", "#e8a23c", "#7fae5f", "#3a4a6a", "#e8dcc0", "#8a4a3a", "#26406e", "#f4f1ea", "#b24a3a"], skins = ["#fff1df", "#f7e2cc", "#ecd0b6", "#d9a87a"], hats = ["#e8cf8a", "#2e2a36", "#c8363a", "#f4e3b0", "#5a8fc0", "#3a3028"];
  for (let i = 0; i < 74; i++) { const x = 14 + i * 27.4 + (r() - 0.5) * 8, y = 66 + (r() - 0.5) * 8; g.fillStyle = cols[Math.floor(r() * 10)]; g.strokeStyle = "#241726"; g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y + 34, 11, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = skins[Math.floor(r() * 4)]; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.stroke(); const hk = r(); if (hk < 0.8) { g.fillStyle = hats[Math.floor(r() * 6)]; g.beginPath(); g.ellipse(x, y - 8, 15, 4.5, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y - 12, 8.5, 7, 0, 3.14, 6.28); g.fill(); g.stroke(); } g.fillStyle = "#241726"; g.fillRect(x - 5, y - 1, 2.4, 2.4); g.fillRect(x + 3, y - 1, 2.4, 2.4); if (r() < 0.45) { g.strokeStyle = cols[Math.floor(r() * 10)]; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 9, y + 20); g.lineTo(x + 18, y - 16); g.stroke(); } }
});
const awningTex = () => ctex("awning", 512, 128, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe0" : "#c8363a"; g.fillRect(i * 32, 0, 32, 92); g.beginPath(); g.moveTo(i * 32, 92); g.quadraticCurveTo(i * 32 + 16, 128, i * 32 + 32, 92); g.fill(); } });
const wheatHD = (key: string, a: string, b: string) => ctex("wheat" + key, 512, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? b : "rgba(255,255,255,0.05)"; g.fillRect(0, i * 20, 512, 9); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = "rgba(90,70,30,0.1)"; g.fillRect(r() * 512, r() * 512, 2, 7); }
});
const trackHD = () => ctex("trackHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#c98f5e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? "rgba(110,66,38,0.14)" : "rgba(245,210,170,0.14)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 3); }
});
const wallHD = () => ctex("studyWall", 512, 512, (g, r) => {
  g.fillStyle = "#6f8a5e"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,240,190,0.1)"; g.fillRect(x, 0, 30, 512); }
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(240,220,150,0.28)"; const x = (i % 12) * 43 + 10, y = Math.floor(i / 12) * 52 + 16; g.beginPath(); g.ellipse(x, y, 6, 9, 0, 0, 7); g.fill(); }
  void r;
});
const bunting = () => ctex("bunting", 512, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#c8363a", "#fbf8ef", "#26406e"][i % 3]; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 100); g.fill(); } g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, 512, 10); });
const wheelTex = () => ctex("wheel", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = "#3a2a22"; g.lineWidth = 22; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.strokeStyle = "#d9a441"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; g.strokeStyle = "#d9a441"; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.stroke(); }
  g.fillStyle = "#3a2a22"; g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill();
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

/** a 1904 open car, front toward -x, about 3 m long. Local origin on the ground under the middle. `steam` adds the black boiler at the back. */
// ---------------- hero props in real volume, with painted matcaps for metal and glass ----------------
const matcapTex = (stops: [number, string][], spot: string, rim: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const r = g.createRadialGradient(100, 90, 8, 128, 128, 128); stops.forEach(([k, col]) => r.addColorStop(k, col));
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = rim; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 118, 0.3, 2.4); g.stroke();  // reflected light on the far edge
  g.fillStyle = spot; g.beginPath(); g.ellipse(88, 74, 26, 15, -0.6, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const matcaps = new Map<string, THREE.MeshMatcapMaterial>();
const mc = (key: string, stops: [number, string][], spot: string, rim: string) => { let m = matcaps.get(key); if (!m) { m = new THREE.MeshMatcapMaterial({ matcap: matcapTex(stops, spot, rim) }); matcaps.set(key, m); } return m; };
const GOLD = () => mc("gold", [[0, "#fff0b0"], [0.34, "#f6c63e"], [0.68, "#b9791a"], [1, "#5a3208"]], "#fffbe6", "#ffcf6a");
const BRASS = () => mc("brass", [[0, "#ffe9a8"], [0.4, "#d9a441"], [0.72, "#8a5e1e"], [1, "#3c2608"]], "#fff6d8", "#e8b860");
const GLASS = () => mc("glass", [[0, "#e6fff4"], [0.45, "#8fdcb8"], [0.8, "#3f9a78"], [1, "#16503e"]], "#ffffff", "#c8ffe8");
const BLACKEN = () => mc("blacken", [[0, "#6a6878"], [0.4, "#34323e"], [1, "#100e16"]], "#b8b8d0", "#55536a");
const heroVial = () => {
  const g = new THREE.Group(), h = 0.27, r = 0.058;
  const prof = [[0, 0], [r * 0.92, 0], [r, 0.012], [r, h * 0.7], [r * 0.82, h * 0.78], [r * 0.46, h * 0.84], [r * 0.46, h * 0.93], [r * 0.56, h * 0.95], [0, h * 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), GLASS()); glass.castShadow = true; g.add(glass);
  const cork = cy(r * 0.52, r * 0.44, h * 0.14, col("cork", "#a06a3c"), 0, h * 1.0, 0); g.add(cork); cork.name = "cork";
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d")!;
  x.fillStyle = "#f6efd8"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "#2a2020"; x.lineWidth = 8; x.strokeRect(14, 14, 484, 228);
  x.fillStyle = "#3a3038"; x.beginPath(); x.ellipse(250, 138, 78, 44, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(330, 112, 40, 30, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(326, 78, 16, 18, 0, 0, 7); x.fill();
  x.strokeStyle = "#3a3038"; x.lineWidth = 9; x.beginPath(); x.moveTo(176, 150); x.quadraticCurveTo(120, 170, 106, 120); x.stroke();
  x.strokeStyle = "#d8362f"; x.lineWidth = 24; x.beginPath(); x.moveTo(110, 40); x.lineTo(410, 216); x.stroke();
  const lt = new THREE.CanvasTexture(c); lt.colorSpace = THREE.SRGBColorSpace;
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.015, r * 1.015, h * 0.42, 24, 1, true, -Math.PI * 0.62, Math.PI * 1.24), new THREE.MeshBasicMaterial({ map: lt, color: new THREE.Color(0.86, 0.86, 0.86) }));
  lab.position.y = h * 0.36; lab.rotation.y = Math.PI; g.add(lab);
  return g;
};
const heroTrophy = () => {
  const g = new THREE.Group(), G = GOLD();
  const cupP = [[0.02, 0], [0.05, 0.01], [0.022, 0.05], [0.02, 0.14], [0.05, 0.17], [0.13, 0.22], [0.165, 0.33], [0.175, 0.44], [0.16, 0.44], [0.148, 0.33], [0.1, 0.24], [0, 0.21]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupP, 36), G); cup.position.y = 0.11; g.add(cup);
  g.add(cy(0.11, 0.135, 0.1, col("trophyBase", "#3a2418"), 0, 0.05, 0));
  g.add(cy(0.114, 0.114, 0.012, BRASS(), 0, 0.085, 0));
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 10, 22, Math.PI * 1.15), G); h.position.set(s * 0.175, 0.44, 0); h.rotation.z = s > 0 ? -Math.PI * 0.55 : Math.PI * 0.6 + Math.PI * 0.0; if (s < 0) h.rotation.y = Math.PI; g.add(h); }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
};
const oldCar = (body: string, seat: string, steam: boolean) => {
  const g = new THREE.Group(), B = col("car" + body, body), Se = col("seat" + seat, seat), Dk = col("carDark", "#2a2430"), Br = col("brass", "#d9a441");
  g.add(bx(2.7, 0.14, 1.25, Dk, 0, 0.52, 0));                                  // chassis
  g.add(bx(1.0, 0.56, 1.25, B, -0.95, 0.86, 0));                               // bonnet
  g.add(bx(0.06, 0.5, 1.12, Dk, -1.47, 0.86, 0)); // radiator mount
  g.add(bx(1.75, 0.42, 1.25, B, 0.42, 0.8, 0));                                // tub
  for (const x of [-0.05, 1.0]) { g.add(bx(0.62, 0.14, 1.1, Se, x, 1.05, 0)); g.add(bx(0.12, 0.22, 1.1, Se, x + 0.33, 1.16, 0)); }
  const st = cy(0.016, 0.016, 0.62, Dk, -0.32, 1.25, 0.3); st.rotation.z = -0.55; g.add(st);
  const whl = cy(0.1, 0.1, 0.02, Dk, -0.52, 1.5, 0.3); whl.rotation.z = -0.55; g.add(whl);
  const Bm = BRASS(), Bl = BLACKEN();
  // rounded mudguards, running boards, lamps, horn, hood straps, seat tufts: the car is a hero prop
  for (const s of [-1, 1]) for (const x of [-1.05, 1.0]) { const mg = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.055, 8, 22, Math.PI * 0.92), Bl); mg.scale.z = 2.0; mg.position.set(x, 0.42, s * 0.72); mg.rotation.z = 0.12; g.add(mg); }
  for (const s of [-1, 1]) { g.add(bx(1.05, 0.03, 0.26, Bl, 0, 0.56, s * 0.76));
    const lp = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), Bm); lp.position.set(-1.6, 1.0, s * 0.42); lp.scale.x = 0.85; g.add(lp);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.082, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.35, 0.9) })); gl.position.set(-1.7, 1.0, s * 0.42); gl.rotation.y = -Math.PI / 2; g.add(gl);
    g.add(cy(0.012, 0.012, 0.18, Bm, -1.52, 0.84, s * 0.42));
    g.add(bx(0.03, 0.03, 1.28, Bl, -0.72, 1.14, 0)); g.add(bx(0.03, 0.03, 1.28, Bl, -1.22, 1.14, 0)); }
  { const cc = document.createElement("canvas"); cc.width = 128; cc.height = 128; const xc = cc.getContext("2d")!; xc.fillStyle = "#1a1620"; xc.fillRect(0, 0, 128, 128); xc.strokeStyle = "#5a4a3a"; xc.lineWidth = 2; for (let k = 4; k < 128; k += 8) { xc.beginPath(); xc.moveTo(k, 0); xc.lineTo(k, 128); xc.stroke(); xc.beginPath(); xc.moveTo(0, k); xc.lineTo(128, k); xc.stroke(); }
    const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(3, 2);
    const core = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.46), new THREE.MeshBasicMaterial({ map: ct })); core.position.set(-1.512, 0.87, 0); core.rotation.y = -Math.PI / 2; g.add(core);
    for (const s of [-1, 1]) { g.add(bx(0.07, 0.56, 0.06, Bm, -1.5, 0.87, s * 0.39)); }
    g.add(bx(0.07, 0.06, 0.84, Bm, -1.5, 1.13, 0)); g.add(bx(0.07, 0.06, 0.84, Bm, -1.5, 0.61, 0));
    const cap = cy(0.05, 0.06, 0.07, Bm, -1.5, 1.2, 0); g.add(cap);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 14, 1, true), Bm); horn.rotation.z = Math.PI / 2; horn.position.set(-0.72, 1.32, -0.42); g.add(horn); }
  for (const x of [-0.05, 1.0]) for (let k = -2; k <= 2; k++) g.add(bx(0.02, 0.2, 0.012, col("seatFold", "#1a1420"), x + 0.27, 1.16, k * 0.2));
  for (const s of [-1, 1]) { g.add(cy(0.09, 0.11, 0.22, Br, -1.56, 1.02, s * 0.45, "z")); g.add(bx(0.75, 0.04, 0.2, Dk, -1.1, 0.68, s * 0.73)); g.add(bx(0.8, 0.04, 0.2, Dk, 1.05, 0.68, s * 0.73)); }
  if (steam) {
    g.add(cy(0.3, 0.32, 1.0, col("boiler", "#2f2c36"), 1.25, 1.15, 0));
    g.add(cy(0.09, 0.09, 0.5, Dk, 1.25, 1.85, 0));
    for (const y of [0.85, 1.25, 1.55]) g.add(cy(0.325, 0.325, 0.03, Br, 1.25, y, 0));
  }
  const wm = new THREE.MeshBasicMaterial({ map: wheelTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  const wheels: THREE.Mesh[] = [];
  for (const x of [-1.05, 1.0]) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), wm); m.position.set(x, 0.42, s * 0.72); wheels.push(m); g.add(m);
    if (s > 0) m.rotation.y = Math.PI;
  }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { g, wheels };
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private hero: Record<string, THREE.Group> = {};
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
    private cars: Record<string, { g: THREE.Group; wheels: THREE.Mesh[] }>;
  private tape: THREE.Mesh[]; private flagM: THREE.MeshBasicMaterial[] = [];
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
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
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
    const r = rng(77), b = new Batch();
    // ---- land ----
    const road = lam("roadHD", () => ({ map: (() => { const t = roadHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; })() }));
    const grass = lam("grassM", () => ({ map: grassHD() }));
    b.add(groundQuad(-900, 900, -2000, 900, -0.01, 8), grass);
    b.add(groundQuad(-900, 900, -ROAD_W / 2, ROAD_W / 2, 0.012, 7), road);
    b.add(groundQuad(-900, 900, -ROAD_W / 2 - 0.9, ROAD_W / 2 + 0.9, 0.006, 3.4), lam("verge", () => ({ color: "#c3b277" })));
    const wheatA = lam("wheatA", () => ({ map: (() => { const t = wheatHD("a", "#d9b84f", "#c79f3a"); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
    const wheatB = lam("wheatB", () => ({ map: (() => { const t = wheatHD("b", "#7fae4f", "#6a9a42"); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
    const plow = lam("plow", () => ({ map: (() => { const t = wheatHD("c", "#9a6e48", "#7f5a3a"); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
    for (let i = 0; i < 26; i++) { const x0 = -520 + i * 40; b.add(groundQuad(x0, x0 + 38, 7, 60, 0.009, 7), [wheatA, wheatB, plow][(i * 7) % 3]); b.add(groundQuad(x0 + 6, x0 + 40, 62, 150, 0.009, 9), [wheatB, plow, wheatA][(i * 5) % 3]); }
    // far hills: long low mounds, fog carries them
    const hill = lam("hill", () => ({ color: "#7d9a58" })), hill2 = lam("hill2", () => ({ color: "#6a8a5e" }));
    for (let i = 0; i < 18; i++) { const g = new THREE.SphereGeometry(1, 28, 12); b.add(g, i % 2 ? hill : hill2, new THREE.Matrix4().compose(V(-520 + i * 60 + r() * 20, -4, 190 + r() * 60), new THREE.Quaternion(), V(55 + r() * 40, 18 + r() * 12, 44))); }
    // ---- roadside: rail fence, telegraph poles, farmhouses, trees, haystacks ----
    const wood = col("woodFence", "#8a6a48"), pole = col("poleDark", "#5a4332"), wire = col("wire", "#2a2430");
    const fenceRun = (x0: number, x1: number, z: number) => {
      for (let x = x0; x < x1; x += 3) { b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 1.1, z + 0.05)), wood); b.add(boxGeo(V(x, 0.85, z - 0.025), V(x + 3, 0.93, z + 0.025)), wood); b.add(boxGeo(V(x, 0.5, z - 0.025), V(x + 3, 0.58, z + 0.025)), wood); }
    };
    for (let i = 0; i < 40; i++) { const x = -440 + i * 22; b.add(boxGeo(V(x - 0.09, 0, 5.2), V(x + 0.09, 7.2, 5.38)), pole); b.add(boxGeo(V(x - 0.04, 6.6, 4.6), V(x + 0.04, 6.72, 6)), pole); }
    b.add(boxGeo(V(-440, 6.68, 4.75), V(440, 6.71, 4.78)), wire); b.add(boxGeo(V(-440, 6.68, 5.85), V(440, 6.71, 5.88)), wire);
    fenceRun(-430, -40, 4.6); fenceRun(-40, 30, 4.6); fenceRun(30, 430, 4.6);
    fenceRun(-420, 420, -4.8);
    const tall = ["tree_oak", "tree_default", "tree_fat", "tree_detailed"];
    for (let i = 0; i < 80; i++) {
      const x = -460 + i * 11.5 + r() * 6, z = 9 + r() * 26;
      prop(b, kit, tall[Math.floor(r() * 4)], x, 0, z, 6 + r() * 5, r() * 6);
    }
    for (let i = 0; i < 26; i++) { const x = -420 + i * 33 + r() * 10; prop(b, kit, "plant_bushLarge", x, 0, 6 + r() * 2, 1 + r() * 0.7, r() * 6); prop(b, kit, "grass_large", x + 7, 0, -4.2 - r(), 0.5, r() * 6); prop(b, kit, "flower_yellowA", x + 3, 0, -4.3, 0.3, 0); }
    // farmhouses at different depths
    [[-46, 21, 0], [38, 26, 1], [-110, 24, 2], [120, 22, 4], [240, 24, 5], [330, 25, 3], [385, 22, 6], [-200, 24, 7], [-390, 26, 1], [-250, 22, 4]].forEach(([x, z, si]) => house(b, x, z, Math.PI, 8, 7, 6.5, si));
    const hay = col("hay", "#e0c060");
    for (let i = 0; i < 26; i++) { const g = new THREE.ConeGeometry(1.7, 2.6, 18); b.add(g, hay, new THREE.Matrix4().makeTranslation(-410 + i * 33 + r() * 16, 1.3, 13 + r() * 30)); }
    // trees behind the lens along the evening stretch: their long low-sun shadows dapple the road (DENSITY: shadow patterns)
    for (let i = 0; i < 14; i++) prop(b, kit, "tree_oak", EVE[0] - 36 + i * 6.2 + r() * 2, 0, -11 - (i % 3) * 3, 7 + r() * 2, r() * 6);
    // the near side of the evening stretch gets its own places, so reverse angles do not repeat the far side: two farms, haystacks, a bushy hedge
    house(b, EVE[0] - 7, -22, 0, 9, 6, 6, 3); house(b, EVE[0] - 31, -24, 0, 8, 7, 6.5, 5); house(b, EVE[0] + 12, -26, 0, 7, 6, 6, 6);
    for (let i = 0; i < 7; i++) { const g = new THREE.ConeGeometry(1.4, 2.2, 18); b.add(g, hay, new THREE.Matrix4().makeTranslation(EVE[0] - 24 + i * 5.5 + r() * 2, 1.1, -8.5 - r() * 4)); }
    for (let i = 0; i < 12; i++) prop(b, kit, "plant_bushLarge", EVE[0] - 34 + i * 4.1 + r(), 0, -5.6 - r() * 0.6, 1.1 + r() * 0.6, r() * 6);
    // the thermometer post, in the shade of a little roof (shot 5)
    b.add(boxGeo(V(2.45, 0, 3.5), V(2.95, 2.5, 3.72)), col("postCream", "#8a6a48"));
    b.add(boxGeo(V(1.7, 2.5, 3.0), V(3.7, 2.62, 4.4)), col("porch", "#a0503a"));
    // ---- the one well on the road (Lucas p. 51): stone drum, two posts, a little roof, a bucket on its rope ----
    {
      const st = lam("wellStone", () => ({ map: stoneHD("wellStone") })), wd = col("wellWood", "#6a4a2c"), rf = col("wellRoof", "#a0503a");
      const [wx, , wz] = WELL;
      b.add(new THREE.CylinderGeometry(0.75, 0.8, 0.85, 20, 1, false).translate(wx, 0.425, wz), st);
      b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 20).translate(wx, 0.86, wz), col("wellDark", "#1d1b22"));
      for (const s of [-1, 1]) b.add(boxGeo(V(wx + s * 0.75 - 0.05, 0.3, wz - 0.05), V(wx + s * 0.75 + 0.05, 2.1, wz + 0.05)), wd);
      b.add(boxGeo(V(wx - 1.05, 2.1, wz - 0.55), V(wx + 1.05, 2.22, wz + 0.55)), rf);
      b.add(boxGeo(V(wx - 0.7, 1.75, wz - 0.03), V(wx + 0.7, 1.81, wz + 0.03)), wd);
      b.add(boxGeo(V(wx - 0.012, 1.15, wz - 0.012), V(wx + 0.012, 1.75, wz + 0.012)), col("wire", "#2a2430"));
      b.add(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 12).translate(wx, 1.05, wz), col("bucket", "#8a6a48"));
    }
    // ---- close to the camera, the ground has grain: tufts and stones along the verges of the places we film ----
    { const tm2 = lam("tuftM", () => ({ map: tuftTex(), alphaTest: 0.5, side: THREE.DoubleSide })), st2 = col("stoneS", "#a89a84");
      const tg = new THREE.PlaneGeometry(0.7, 0.35); { const nr = tg.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0); } const put2 = (x: number, z: number, sc: number, y: number) => { for (const a2 of [y, y + 1.57]) b.add(tg, tm2, new THREE.Matrix4().compose(V(x, 0.175 * sc, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a2), V(sc, sc, sc))); };
      for (const [x0, x1] of [[EVE[0] - 48, EVE[0] + 14], [-16, 16], [WELL[0] - 10, WELL[0] + 8]]) for (let x = x0; x < x1; x += 0.95) { for (const s2 of [-1, 1]) { put2(x + r() * 0.8, s2 * (ROAD_W / 2 + 0.05 + r() * 1.2), 0.6 + r() * 0.9, r() * 6); if (r() < 0.25) b.add(new THREE.IcosahedronGeometry(0.03 + r() * 0.05, 0), st2, new THREE.Matrix4().makeTranslation(x + r(), 0.04, s2 * (ROAD_W / 2 - 0.2 - r() * 2.2))); } }
    }
    // ---- the stadium: track along x, stand behind it, flags, president's box ----
    b.add(groundQuad(-120, 120, STAD[2] - 3.2, STAD[2] + 6.8, 0.014, 6), lam("track", () => ({ map: (() => { const t = trackHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() })));
    b.add(groundQuad(-120, 120, STAD[2] - 34, STAD[2] - 3.2, 0.008, 7), lam("infield", () => ({ color: "#5f9a48" })));
    const conc = lam("stand", () => ({ map: stoneHD("standStone") })), cream = col("standCream", "#efe3c8"), roofC = col("standRoof", "#7a2f2a");
    for (let k = 0; k < 7; k++) b.add(boxGeo(V(-60, 0, STAD[2] + 7 + k * 1.15), V(60, 0.25 + k * 0.62, STAD[2] + 8.15 + k * 1.15), 3), conc);
    const arches = lam("archWall", () => ({ map: (() => { const t = ctex("archWall", 512, 512, (g) => {
      g.fillStyle = "#c9775a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(90,40,30,.16)"; for (let y = 0; y < 512; y += 24) g.fillRect(0, y, 512, 3);
      g.fillStyle = "#efe3c8"; g.fillRect(0, 0, 512, 40); g.fillRect(0, 472, 512, 40);
      g.fillStyle = "#3a4a6a"; g.strokeStyle = "#efe3c8"; g.lineWidth = 16; g.beginPath(); g.moveTo(150, 440); g.lineTo(150, 210); g.arc(256, 210, 106, Math.PI, 0); g.lineTo(362, 440); g.closePath(); g.fill(); g.stroke();
    }); t.wrapS = THREE.RepeatWrapping; return t; })() }));
    { const w = groundQuad(0, 1, 0, 1, 0, 1); void w; const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute([-60, 0, STAD[2] + 15, 60, 0, STAD[2] + 15, 60, 8.5, STAD[2] + 15, -60, 0, STAD[2] + 15, 60, 8.5, STAD[2] + 15, -60, 8.5, STAD[2] + 15], 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 22, 0, 22, 1, 0, 0, 22, 1, 0, 1], 2)); b.add(q, arches); }
    b.add(boxGeo(V(-62, 8.5, STAD[2] + 6), V(62, 8.8, STAD[2] + 16.2)), roofC);
    for (let k = 0; k < 15; k++) b.add(boxGeo(V(-60 + k * 8.6 - 0.12, 0, STAD[2] + 6.6), V(-60 + k * 8.6 + 0.12, 8.5, STAD[2] + 6.84)), cream);
    // the stand is packed: rows of little people on every step, a striped awning under the roof
    { const cm = new THREE.MeshLambertMaterial({ map: (() => { const t = crowdRowTex(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(5, 1); return t; })(), alphaTest: 0.5, side: THREE.DoubleSide }); twoTone(cm, 0.6, 0.4);
      for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(122, 0.95), cm); m.position.set(0.7 * (k % 2), 0.72 + k * 0.5, STAD[2] + 9.1 + k * 0.72); m.rotation.y = Math.PI; m.rotation.x = 0; m.layers.set(NOINK); m.receiveShadow = false; R.add(m); }
      const aw = new THREE.Mesh(new THREE.PlaneGeometry(124, 1.0), new THREE.MeshLambertMaterial({ map: (() => { const t = awningTex(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(30, 1); return t; })(), alphaTest: 0.5, side: THREE.DoubleSide })); twoTone(aw.material as THREE.MeshLambertMaterial); aw.position.set(0, 8.05, STAD[2] + 6.45); aw.rotation.y = Math.PI; aw.layers.set(NOINK); R.add(aw); }
    // low rail along the stand, with bunting
    b.add(boxGeo(V(-60, 0.9, STAD[2] + 6.82), V(60, 1.0, STAD[2] + 6.9)), cream);
    const bt = new THREE.Mesh(groundQuad(0, 1, 0, 1, 0, 1), new THREE.MeshBasicMaterial()); void bt;
    const btm = new THREE.MeshBasicMaterial({ map: (() => { const t = bunting(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(30, 1); return t; })(), alphaTest: 0.5, side: THREE.DoubleSide, fog: true });
    const btg = new THREE.Mesh(new THREE.PlaneGeometry(120, 0.8), btm); btg.position.set(0, 7.9, STAD[2] + 6.55); btg.rotation.y = Math.PI; btg.layers.set(NOINK); R.add(btg);
    // president's box with a chair (shot 33)
    b.add(boxGeo(V(STAD[0] - 13, 0, STAD[2] + 5.0), V(STAD[0] - 8, 0.24, STAD[2] + 8.2), 2), lam("boxFloor", () => ({ map: planksHD() })));
    const chairC = col("chair", "#7a2f2a"), chairW = col("chairW", "#5a3b2a");
    b.add(boxGeo(V(STAD[0] - 10.85, 0.24, STAD[2] + 6.15), V(STAD[0] - 9.95, 0.62, STAD[2] + 6.85)), chairC);
    b.add(boxGeo(V(STAD[0] - 10.95, 0.24, STAD[2] + 6.8), V(STAD[0] - 9.85, 1.5, STAD[2] + 6.96)), chairC);
    for (const s of [-1, 1]) b.add(boxGeo(V(STAD[0] - 10.4 + s * 0.5 - 0.05, 0.62, STAD[2] + 6.1), V(STAD[0] - 10.4 + s * 0.5 + 0.05, 0.92, STAD[2] + 6.9)), chairW);
    // finish posts and tape
    for (const z of [-2.8, 2.8]) b.add(boxGeo(V(STAD[0] - 0.05, 0, STAD[2] + z - 0.05), V(STAD[0] + 0.05, 1.55, STAD[2] + z + 0.05)), col("finish", "#f4f1ea"));
    // the tape: two pieces hinged on the posts, so it can part on contact
    const tm = new THREE.MeshBasicMaterial({ color: "#d8362f" });
    this.tape = [-1, 1].map((s) => { const g = new THREE.BoxGeometry(0.02, 0.05, 2.8); g.translate(0, 0, -s * 1.4); const m = new THREE.Mesh(g, tm); m.position.set(STAD[0], 0.95, STAD[2] + s * 2.8); m.layers.set(NOINK); R.add(m); return m; });
    // flags on the stand roof
    for (let i = 0; i < 9; i++) {
      const x = STAD[0] - 28 + i * 7;
      b.add(boxGeo(V(x - 0.04, 8.8, STAD[2] + 7), V(x + 0.04, 13, STAD[2] + 7.08)), col("flagPole", "#efe3c8"));
      const fm = new THREE.MeshBasicMaterial({ map: ctex("flag" + (i % 3), 300, 200, (g) => fxFlag(new Pen(g), i * 1.3)), alphaTest: 0.5, side: THREE.DoubleSide });
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), fm); fl.position.set(x - 1.25, 12.1, STAD[2] + 7.04); fl.rotation.y = Math.PI; fl.layers.set(NOINK); R.add(fl); this.flagM.push(fm);
    }
    // trees past the stadium ends, town beyond
    for (let i = 0; i < 24; i++) prop(b, kit, tall[i % 4], STAD[0] - 86 + i * 7.6, 0, STAD[2] - 44 - (i % 3) * 5, 7 + (i % 4), i);
    // ---- the study ----
    const wall = lam("studyWallM", () => ({ map: (() => { const t = wallHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); return t; })() })), floor = lam("studyFloor", () => ({ map: planksHD() })), dk = col("deskWood", "#5a3220"), dk2 = col("deskTop", "#7a4a2c"), wain = col("wain", "#4a2c1e");
    const DX = DESK[0], DZ = DESK[2];
    b.add(groundQuad(DX - 7, DX + 7, DZ - 6, DZ + 6, 0.02, 2.4), floor);
    b.add(boxGeo(V(DX - 7, 0, DZ + 3.2), V(DX + 7, 4.2, DZ + 3.4), 2), wall);
    b.add(boxGeo(V(DX + 3.4, 0, DZ - 6), V(DX + 3.6, 4.2, DZ + 3.2), 2), wall);
    b.add(boxGeo(V(DX - 7, 0, DZ + 3.0), V(DX + 7, 1.1, DZ + 3.2)), wain);
    b.add(boxGeo(V(DX - 1.0, 0, DZ - 0.95), V(DX + 1.0, 0.78, DZ + 0.2)), dk);
    b.add(boxGeo(V(DX - 1.08, 0.78, DZ - 1.0), V(DX + 1.08, 0.82, DZ + 0.26)), dk2);
    // shelves of books behind him
    const bookCols = ["#c0392b", "#2f8a96", "#e6ae2c", "#5a8a32", "#8a5ab0", "#f0e2bc"];
    // the cold window light alone turned every spine violet: a little of their own colour keeps them apart
    const bookM = (c: string) => lam("bookE" + c, () => ({ color: c, emissive: c, emissiveIntensity: 0.32 }));
    for (const sx of [-1, 1]) for (let l = 0; l < 4; l++) {
      const x0 = DX + sx * 1.8 - 1.0, y0 = 0.5 + l * 0.72;
      b.add(boxGeo(V(x0, y0 - 0.05, DZ + 2.7), V(x0 + 2, y0, DZ + 3.05)), wain);
      let x = x0 + 0.04;
      while (x < x0 + 1.9) { const w = 0.05 + r() * 0.06, h = 0.42 + r() * 0.2; b.add(boxGeo(V(x, y0, DZ + 2.76), V(x + w, y0 + h, DZ + 3.0)), bookM(bookCols[Math.floor(r() * 6)])); x += w + 0.008; }
    }
    b.build(R);
    // desk things: lamp, the vial, inkwell, a pile of books, the chair back, dark pieces with their own glow
    const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.2) });
    const lamp = new THREE.Group();
    lamp.add(cy(0.09, 0.13, 0.05, col("brass", "#d9a441"), 0, 0.03, 0)); lamp.add(cy(0.018, 0.018, 0.4, col("brass", "#d9a441"), 0, 0.24, 0));
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.95, 0.42), side: THREE.DoubleSide })); sh.position.y = 0.52; lamp.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), lampM); bulb.position.y = 0.45; bulb.layers.set(NOINK); lamp.add(bulb);
    { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; const gr = x.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, "rgba(255,190,110,.75)"); gr.addColorStop(0.45, "rgba(255,150,70,.22)"); gr.addColorStop(1, "rgba(255,120,40,0)"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pool.position.set(DX + 0.72, 1.7, DZ + 2.7); pool.rotation.y = Math.PI; pool.layers.set(NOINK); R.add(pool); }
    lamp.position.set(DX + 0.72, 0.82, DZ - 0.15); R.add(lamp);
    const vial = heroVial(); vial.scale.setScalar(0.72); vial.rotation.y = 0.5;
    vial.position.set(DX + 0.32, 0.82, DZ - 0.72); R.add(vial);
    // the room lives at three scales: window and rug, chair and shelf, papers, hat and a framed race photograph
    { const fr = col("winFrame", "#2a1c18"), W0 = DX, Y0 = 1.55, Z0 = DZ + 3.18;
      const mo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.17, 0.5) })); mo.position.set(W0, Y0 + 0.5, Z0); mo.rotation.y = Math.PI; R.add(mo);
      const moon = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0) })); moon.position.set(W0 + 0.28, Y0 + 0.95, Z0 - 0.01); moon.rotation.y = Math.PI; R.add(moon);
      for (const dx of [-0.77, 0, 0.77]) R.add(bx(0.07, 2.0, 0.09, fr, W0 + dx, Y0 + 0.5, Z0 - 0.03));
      for (const dy of [-0.98, 0, 0.98]) R.add(bx(1.6, 0.07, 0.09, fr, W0, Y0 + 0.5 + dy, Z0 - 0.03)); }
    { const rug = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!; ["#6a1f28", "#c9952a", "#2f3f6a", "#c9952a", "#6a1f28"].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.arc(256, 256, 256 - i * 46, 0, 7); x.fill(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return twoTone(new THREE.MeshLambertMaterial({ map: t })); })()); rug.rotation.x = -Math.PI / 2; rug.position.set(DX, 0.03, DZ + 1.1); rug.receiveShadow = true; R.add(rug); }
    for (let i = 0; i < 7; i++) { const pp = bx(0.24, 0.004, 0.32, col("paper", "#efe6cc"), DX - 0.88 + (i % 3) * 0.05, 0.824 + i * 0.004, DZ - 0.72 + (i % 2) * 0.03); pp.rotation.y = 0.05 + i * 0.13; R.add(pp); }
    { const hat = new THREE.Group(); hat.add(cy(0.13, 0.13, 0.012, col("hatB", "#1d1b28"), 0, 0.006, 0)); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10, 0, 7, 0, Math.PI / 2), col("hatB", "#1d1b28")); dome.position.y = 0.012; hat.add(dome); hat.position.set(DX - 0.72, 0.945, DZ - 0.2); hat.rotation.z = 0.12; R.add(hat); }
    R.add(bx(0.34, 0.44, 0.03, col("frameW", "#7a5a30"), DX + 0.55, 3.45, DZ + 3.17)); { const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.38), col("photoS", "#c9b48a")); ph.position.set(DX + 0.55, 3.45, DZ + 3.15); ph.rotation.y = Math.PI; R.add(ph); }
    R.add(cy(0.05, 0.05, 0.06, BRASS(), DX + 0.05, 0.85, DZ - 0.8));
    R.add(cy(0.035, 0.04, 0.05, col("ink", "#1d1b22"), DX + 0.05, 0.845, DZ - 0.8));
    [[0.5, "#8a2f2a"], [0.54, "#2f5f6a"]].forEach(([w, c], i) => R.add(bx(w as number, 0.05, 0.36, col("deskBook" + c, c as string), DX - 0.72, 0.845 + i * 0.05, DZ - 0.2)));
    // ---- cars ----
    this.hero = { vial: heroVial(), trophy: heroTrophy() };
    for (const h of Object.values(this.hero)) { h.visible = false; R.add(h); }
    this.cars = { lorz: oldCar("#b8362f", "#2e2430", false), lucas: oldCar("#23412f", "#7a4a24", true), red: oldCar("#2f4a86", "#e8dcc0", false) };
    for (const c of Object.values(this.cars)) R.add(c.g);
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], u = f - s.a;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden" || s.light === "dusk") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    { const loc = localsAt(s.base, u); for (let i = 0; i < 3; i++) { const l = loc[i]; LOC.uLocR.value[i] = l ? l.r : 0; if (l) { LOC.uLocPos.value[i].set(...l.p).applyMatrix4(cam.matrixWorldInverse); LOC.uLocCol.value[i].set(...l.c); } } LOC.uCharAmb.value = charAmb(s.light); }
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
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      m.position.x += 0; mat.map = this.cloudMaps[s.light === "lamp" || s.light === "dusk" ? "golden" : s.light === "heat" ? "day" : s.light][i % 4];
    }
        // ---- cars ----
    for (const k of Object.keys(this.cars)) this.cars[k].g.visible = false;
    for (const p of carsAt(s.base, u)) {
      const c2 = this.cars[p.kind];
      c2.g.visible = true; c2.g.position.set(p.x, p.bounce ?? 0, p.z);
      for (const w of c2.wheels) w.rotation.z = (p.dist / 0.42) * (w.rotation.y ? -1 : 1);
    }
    { const k = tapeAt(s.base, u, tapeContact(id)); this.tape.forEach((m, i) => { m.visible = k >= 0; m.rotation.x = (i ? -1 : 1) * 1.35 * Math.max(0, k); }); }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir });
    for (const h of Object.values(this.hero)) h.visible = false;
    for (const p of st.props ?? []) { const h = this.hero[p.kind]; h.visible = true; h.position.set(p.x, p.y, p.z); h.rotation.set(0, p.ry ?? 0, p.rz ?? 0); h.scale.setScalar(p.scale ?? 1); const ck = h.getObjectByName("cork"); if (ck) ck.visible = !p.open; }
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
    return focus;
  }
}
