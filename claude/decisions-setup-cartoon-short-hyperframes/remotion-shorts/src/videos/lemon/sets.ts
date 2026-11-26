// The lemon short's sets. Each builder takes the place's origin O and adds to the root R (single meshes) and the batch b
// (static boxes merged per material). Built at three scales: architecture, furniture, small objects of use.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { V3, COUNTER_Z, COUNTER_Y, CCTV } from "./story";

const col = (key: string, color: string) => lam(key, () => ({ color }));
const tex = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 18) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
const sph = (r: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.SphereGeometry(r, 16, 12), m, x, y, z);
const glow = (rgb: [number, number, number]) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb) });
const wallG = (w: number, h: number, rx: number) => { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / rx, uv.getY(i) * h / rx); return g; };

// ---------------- painted matcaps for the shiny hero bits ----------------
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
export const BRASS = () => mc("brass", [[0, "#fff6c8"], [0.3, "#f2c75a"], [0.7, "#a8741e"], [1, "#4a2c0a"]], "#fffbe0", "#ffe9a0");
export const GLASS = () => mc("glassK", [[0, "#f2fbff"], [0.5, "#bfe6f2"], [0.85, "#6aa8c0"], [1, "#2a5a70"]], "#ffffff", "#e0f8ff");
const DARKGLASS = () => mc("lens", [[0, "#9fd8ff"], [0.3, "#2a5a90"], [0.8, "#0c1830"], [1, "#04060c"]], "#ffffff", "#5aa0e0");

// ---------------- painted textures ----------------
const marbleFloor = (key: string, a: string, bcol: string) => ctex(key, 512, 512, (g, r) => {
  const n = 4, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 ? a : bcol; g.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 5; k++) { g.strokeStyle = (i + j) % 2 ? "rgba(120,100,80,.22)" : "rgba(255,255,255,.2)"; g.lineWidth = 1 + r() * 2; const x = i * s + r() * s, y = j * s + r() * s; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 30 * (r() - 0.5), y + 40, x + 60 * (r() - 0.5), y + 70, x + 80 * (r() - 0.5), y + 110); g.stroke(); }
  }
  g.strokeStyle = "rgba(60,40,40,.35)"; g.lineWidth = 3; for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(512, k * s); g.stroke(); }
});
const panelWall = (key: string, base: string, dark: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = dark; g.fillRect(x + 14, 30, 100, 452); g.fillStyle = base; g.fillRect(x + 24, 42, 80, 428); g.strokeStyle = "rgba(255,255,255,.1)"; g.lineWidth = 3; g.strokeRect(x + 24, 42, 80, 428); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)"; g.fillRect(r() * 512, r() * 512, 2, 8 + r() * 30); }
});
const marbleFront = (key: string, base: string) => ctex(key, 512, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 26; k++) { g.strokeStyle = r() < 0.5 ? "rgba(150,120,90,.25)" : "rgba(255,255,255,.3)"; g.lineWidth = 1 + r() * 3; const x = r() * 512, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y + 20 * (r() - 0.5), x + 120, y + 50 * (r() - 0.5), x + 200, y + 60 * (r() - 0.5)); g.stroke(); }
});
const woodDark = () => ctex("bankWood", 512, 256, (g, r) => {
  g.fillStyle = "#6a3a22"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 46; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,16,6,.3)" : "rgba(220,150,90,.16)"; g.lineWidth = 2 + r() * 3; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 10 * (r() - 0.5), 340, y - 10 * (r() - 0.5), 512, y); g.stroke(); }
});
const shaftTex = () => ctex("bankShaft", 128, 512, (g) => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "rgba(255,236,190,0)"); gr.addColorStop(0.5, "rgba(255,232,180,.34)"); gr.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 512); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = v; g.fillRect(0, 300, 128, 212); });
const poolTex = () => ctex("bankPool", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, "rgba(255,226,160,.5)"); r.addColorStop(1, "rgba(255,226,160,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });

export type BankPal = { key: string; wall: string; wallD: string; floorA: string; floorB: string; front: string; rope: string; carpet: string };
export const BANK_A: BankPal = { key: "A", wall: "#2f6a55", wallD: "#24543f", floorA: "#efe6d2", floorB: "#b9896a", front: "#f2ead8", rope: "#c8302e", carpet: "#8a2f3a" };
export const BANK_B: BankPal = { key: "B", wall: "#e9e4d6", wallD: "#cfc8b4", floorA: "#e8eef0", floorB: "#3f7f8c", front: "#dfe9ec", rope: "#2f6fb5", carpet: "#2f5f8a" };
export type Bank = { cctv: THREE.Group; led: THREE.MeshBasicMaterial; doors: THREE.Group[]; bell: THREE.Group; vaultWheel: THREE.Group; clockM: THREE.Group; rope: THREE.Mesh[] };

/** a bank hall, 10 m wide (x -5..5), from the back wall z -4 to the street doors z 5; counter front at COUNTER_Z */
export const buildBank = (R: THREE.Object3D, b: Batch, O: V3, pal: BankPal): Bank => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], k = pal.key, bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 4.2, wallM = lam("bankWall" + k, () => ({ map: tex(panelWall("bankPanel" + k, pal.wall, pal.wallD), 1, 1) })), brass = BRASS(), wood = lam("bankWoodM", () => ({ map: tex(woodDark(), 1, 1) }));
  // floor: big marble checkers, a carpet runner from the doors to the counter
  { const fl = new THREE.PlaneGeometry(10, 9); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 10 / 2.4, uv.getY(i) * 9 / 2.4); G.add(mesh(fl, lam("bankFloor" + k, () => ({ map: tex(marbleFloor("bankFloorT" + k, pal.floorA, pal.floorB), 1, 1) })), 0, 0.002, 0.5, false)); }
  bx(-0.9, 0, -1.4, 0.9, 0.012, 5, col("bankCarpet" + k, pal.carpet)); bx(-1.0, 0, -1.4, -0.9, 0.014, 5, brass); bx(0.9, 0, -1.4, 1.0, 0.014, 5, brass);
  // walls: panelled, a cream dado, a cornice; the ceiling casts no shadow
  G.add(mesh(wallG(10, H, 2.1), wallM, 0, H / 2, -4, false));
  for (const s of [-1, 1]) { const m = mesh(wallG(9, H, 2.1), wallM, s * 5, H / 2, 0.5, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const cg = new THREE.PlaneGeometry(10, 9); cg.rotateX(Math.PI / 2); const c = mesh(cg, col("bankCeil", "#f4ecd8"), 0, H, 0.5, false); c.castShadow = false; G.add(c); }
  bx(-5, 0, -4, 5, 0.9, -3.94, col("bankDado" + k, pal.front)); bx(-5, 0.9, -4, 5, 0.97, -3.9, brass); bx(-5, H - 0.25, -4, 5, H, -3.85, col("bankCornice", "#f4ecd8"));
  for (const s of [-1, 1]) bx(s * 5 - 0.06, 0, -4, s * 5 + 0.06, 0.9, 5, col("bankDado" + k, pal.front));
  // two marble columns framing the counter
  for (const x of [-4.2, 4.3]) { G.add(cyl(0.26, 0.3, H - 0.5, lam("bankCol" + k, () => ({ map: tex(marbleFront("bankColT" + k, pal.front), 1, 2) })), x, (H - 0.5) / 2 + 0.25, -1.9, 20)); bx(x - 0.4, 0, -2.3, x + 0.4, 0.25, -1.5, col("bankPlinth", "#d8ccb4")); bx(x - 0.42, H - 0.3, -2.32, x + 0.42, H, -1.48, col("bankPlinth", "#d8ccb4")); }
  // tall arched windows on the left wall: bright panes, mullions, and the sun shafts they throw across the hall
  const pane = glow([2.6, 2.5, 2.1]);
  for (let i = 0; i < 3; i++) { const z = -2.4 + i * 2.6;
    { const p = mesh(new THREE.PlaneGeometry(1.3, 2.5), pane, -4.97, 2.05, z, false); p.rotation.y = Math.PI / 2; p.layers.set(NOINK); G.add(p); const a = mesh(new THREE.CircleGeometry(0.65, 20, 0, Math.PI), pane, -4.97, 3.3, z, false); a.rotation.y = Math.PI / 2; a.layers.set(NOINK); G.add(a); }
    bx(-5, 0.75, z - 0.7, -4.92, 0.82, z + 0.7, col("bankSill", "#f4ecd8")); bx(-4.97, 0.8, z - 0.02, -4.93, 3.9, z + 0.02, col("bankMull", "#3a2a22")); bx(-4.97, 2.0, z - 0.65, -4.93, 2.04, z + 0.65, col("bankMull", "#3a2a22")); bx(-4.97, 3.28, z - 0.65, -4.93, 3.32, z + 0.65, col("bankMull", "#3a2a22"));
    const sh = mesh(new THREE.PlaneGeometry(1.5, 6.4), new THREE.MeshBasicMaterial({ map: shaftTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -2.6, 1.9, z + 0.3, false); sh.rotation.z = -0.95; sh.rotation.y = 0.25; sh.layers.set(NOINK); G.add(sh);
    const pl = mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), -1.4, 0.016, z + 0.5, false); pl.rotation.x = -Math.PI / 2; pl.layers.set(NOINK); G.add(pl);
  }
  // the counter: marble front with brass medallions, dark wood top, brass grille posts and a top beam, glass screens
  const front = lam("bankFront" + k, () => ({ map: tex(marbleFront("bankFrontT" + k, pal.front), 2, 1) }));
  G.add(mesh(wallG(7.2, COUNTER_Y - 0.06, 2.6), front, 0.2, (COUNTER_Y - 0.06) / 2, COUNTER_Z + 0.001, false));
  bx(-3.4, 0, COUNTER_Z - 0.55, 3.8, COUNTER_Y - 0.06, COUNTER_Z, col("bankCounterBody" + k, pal.front));
  bx(-3.5, COUNTER_Y - 0.06, COUNTER_Z - 0.62, 3.9, COUNTER_Y, COUNTER_Z + 0.1, wood);
  bx(-3.4, 0, COUNTER_Z, 3.8, 0.12, COUNTER_Z + 0.03, col("bankKick", "#3a2a22"));
  for (let i = 0; i < 4; i++) { const x = -2.5 + i * 1.8; const m = cyl(0.17, 0.17, 0.03, brass, x, 0.56, COUNTER_Z + 0.015, 24); m.rotation.x = Math.PI / 2; G.add(m); const d = mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 20), brass, x, 0.56, COUNTER_Z + 0.035); G.add(d); }
  for (let i = 0; i < 5; i++) { const x = -3.3 + i * 1.75; G.add(cyl(0.035, 0.035, 1.0, brass, x, COUNTER_Y + 0.5, COUNTER_Z - 0.08, 10)); G.add(sph(0.06, brass, x, COUNTER_Y + 1.03, COUNTER_Z - 0.08)); }
  bx(-3.35, COUNTER_Y + 0.93, COUNTER_Z - 0.11, 3.75, COUNTER_Y + 0.99, COUNTER_Z - 0.05, brass);
  for (let i = 0; i < 4; i++) { const x = -2.42 + i * 1.75, gl = mesh(new THREE.PlaneGeometry(1.5, 0.62), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.0), transparent: true, opacity: 0.16, depthWrite: false }), x, COUNTER_Y + 0.62, COUNTER_Z - 0.08, false); gl.layers.set(NOINK); G.add(gl); }
  // on the counter: a green banker's lamp, a pen on a chain, a bell, a stack of slips, coin trays behind
  { const L = new THREE.Group(); L.add(cyl(0.07, 0.09, 0.02, brass, 0, 0.01, 0)); L.add(cyl(0.012, 0.012, 0.22, brass, 0, 0.12, 0, 8)); const sh2 = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14, 1, false, 0, Math.PI), glow([0.35, 1.5, 0.7]), 0, 0.25, 0, false); sh2.rotation.z = Math.PI / 2; sh2.rotation.y = Math.PI / 2; sh2.layers.set(NOINK); L.add(sh2); L.position.set(1.75, COUNTER_Y, COUNTER_Z - 0.22); G.add(L); }
  const bell = new THREE.Group(); { const d = mesh(new THREE.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), CHROME(), 0, 0, 0); bell.add(d); bell.add(cyl(0.08, 0.08, 0.012, col("bellBase", "#2a2a30"), 0, 0, 0)); bell.add(sph(0.014, CHROME(), 0, 0.075, 0)); bell.position.set(-1.25, COUNTER_Y + 0.006, COUNTER_Z - 0.12); G.add(bell); }
  for (let i = 0; i < 3; i++) G.add(box(0.2, 0.012, 0.11, col("slip" + (i % 2), i % 2 ? "#f6f2e4" : "#f2d6dc"), -0.55 + 0.012 * i, COUNTER_Y + 0.008 + i * 0.012, COUNTER_Z - 0.2));
  for (let i = 0; i < 5; i++) G.add(box(0.16, 0.05 + 0.02 * (i % 3), 0.075, col("cashS" + (i % 2), i % 2 ? "#7fc46a" : "#8fd07a"), 0.35 + i * 0.19, COUNTER_Y + 0.03 + 0.01 * (i % 3), COUNTER_Z - 0.42));
  // behind the tellers: the back wall with the vault door (a steel disc with a spoked wheel), a big clock, filing drawers
  const vault = new THREE.Group(); { const d = cyl(1.05, 1.05, 0.16, CHROME(), 0, 0, 0, 40); d.rotation.x = Math.PI / 2; vault.add(d); const rim = mesh(new THREE.TorusGeometry(1.08, 0.08, 10, 40), col("vaultRim", "#3a4048"), 0, 0, 0.06); vault.add(rim); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; vault.add(cyl(0.05, 0.05, 0.06, BRASS(), Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.1, 10)); vault.children[vault.children.length - 1].rotation.x = Math.PI / 2; } vault.position.set(2.9, 1.5, -3.86); G.add(vault); }
  const vaultWheel = new THREE.Group(); { vaultWheel.add(mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 28), BRASS(), 0, 0, 0)); for (let i = 0; i < 3; i++) { const s = box(0.62, 0.04, 0.03, BRASS(), 0, 0, 0); s.rotation.z = (i / 3) * Math.PI; vaultWheel.add(s); } vaultWheel.add(sph(0.07, BRASS(), 0, 0, 0.02)); vaultWheel.position.set(2.9, 1.5, -3.7); G.add(vaultWheel); }
  { const cf = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 32), new THREE.MeshLambertMaterial({ map: ctex("bankClock", 256, 256, (g) => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2230"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, i % 3 ? 5 : 10, 0, 7); g.fill(); } }) }), -0.6, 3.25, -3.94, false); cf.rotation.x = Math.PI / 2; G.add(cf); G.add(mesh(new THREE.TorusGeometry(0.43, 0.045, 8, 32), brass, -0.6, 3.25, -3.9)); }
  const hand = (len: number, w: number) => { const g = new THREE.Group(); g.add(box(w, len, 0.012, col("hand", "#2a2230"), 0, len / 2, 0)); g.position.set(-0.6, 3.25, -3.89); G.add(g); return g; };
  const clockH = hand(0.2, 0.04); clockH.rotation.z = -1.1; const clockM = hand(0.33, 0.026);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { bx(-3.4 + i * 0.62, 0.15 + j * 0.42, -3.94, -2.84 + i * 0.62, 0.53 + j * 0.42, -3.6, col("bankFile" + ((i + j) % 2), (i + j) % 2 ? "#8a6a48" : "#7a5a3c")); G.add(box(0.14, 0.03, 0.02, brass, -3.12 + i * 0.62, 0.34 + j * 0.42, -3.59)); }
  // pendant globes over the counter
  for (const x of [-0.6, 1.6]) { const gm = glow([3.2, 2.7, 1.8]); const s = sph(0.17, gm, x, 2.9, -1.2); s.layers.set(NOINK); s.castShadow = false; G.add(s); G.add(cyl(0.008, 0.008, H - 3.05, col("wire", "#1a1820"), x, (H + 3.05) / 2, -1.2, 5)); G.add(cyl(0.06, 0.1, 0.06, brass, x, 3.08, -1.2, 12)); }
  // the queue: brass posts and a sagging rope, a deposit table with a pen, a potted palm, a framed picture
  const rope: THREE.Mesh[] = [];
  const posts: [number, number][] = [[-2.3, 0.2], [-2.3, 1.7], [-2.3, 3.2]];
  posts.forEach(([x, z]) => { G.add(cyl(0.11, 0.13, 0.03, brass, x, 0.015, z)); G.add(cyl(0.022, 0.022, 0.95, brass, x, 0.49, z, 10)); G.add(sph(0.05, brass, x, 0.98, z)); });
  for (let i = 0; i < 2; i++) { const [x, z0] = posts[i], z1 = posts[i + 1][1], n = 8; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, y0 = 0.93 - 0.2 * Math.sin(Math.PI * t0), y1 = 0.93 - 0.2 * Math.sin(Math.PI * t1), za = z0 + (z1 - z0) * t0, zb = z0 + (z1 - z0) * t1, len = Math.hypot(zb - za, y1 - y0); const s = cyl(0.022, 0.022, len, col("bankRope" + k, pal.rope), x, (y0 + y1) / 2, (za + zb) / 2, 6); s.rotation.x = Math.PI / 2 - Math.atan2(y1 - y0, zb - za); rope.push(s); G.add(s); } }
  bx(-4.6, 0.86, -0.6, -3.5, 0.92, 0.1, wood); for (const [x, z] of [[-4.5, -0.5], [-3.6, -0.5], [-4.5, 0], [-3.6, 0]]) bx(x - 0.03, 0, z - 0.03, x + 0.03, 0.86, z + 0.03, col("tleg", "#4a2a18"));
  { const P = new THREE.Group(); P.add(cyl(0.22, 0.17, 0.4, col("palmPot", "#c8643c"), 0, 0.2, 0)); P.add(cyl(0.035, 0.05, 1.0, col("palmTrunk", "#7a5232"), 0, 0.9, 0, 8)); for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), col("palmLeaf" + (i % 2), i % 2 ? "#2f8a4a" : "#3f9c52"), 0, 0, 0); const a = (i / 9) * Math.PI * 2; l.scale.set(0.32, 0.1, 2.3); l.position.set(Math.sin(a) * 0.33, 1.45 + 0.08 * (i % 3), Math.cos(a) * 0.33); l.rotation.set(-0.5, a, 0, "YXZ"); P.add(l); } P.position.set(3.7, 0, 0.6); G.add(P); }
  bx(4.9, 1.5, -0.4, 4.96, 2.6, 1.0, col("frame", "#a8741e")); bx(4.88, 1.58, -0.32, 4.9, 2.52, 0.92, col("pic" + k, k === "A" ? "#c8a060" : "#7fb0c8"));
  // the street doors (z 5): two brass-framed glass leaves on hinges, daylight behind
  const doors: THREE.Group[] = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 0.95, 0, 5); const fr = col("doorFrame", "#5a3420"); pv.add(box(0.95, 2.5, 0.06, fr, -s * 0.475, 1.25, 0)); const gl = mesh(new THREE.PlaneGeometry(0.75, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.0, 2.1), side: THREE.DoubleSide }), -s * 0.475, 1.5, 0.035, false); gl.layers.set(NOINK); pv.add(gl); const g2 = gl.clone(); g2.position.z = -0.035; pv.add(g2); pv.add(cyl(0.02, 0.02, 0.5, BRASS(), -s * 0.85, 1.15, -0.07, 8)); G.add(pv); doors.push(pv); }
  bx(-1.1, 2.5, 4.9, 1.1, 2.75, 5.1, col("doorLintel", "#5a3420"));
  { const day = mesh(new THREE.PlaneGeometry(2.2, 2.6), glow([2.4, 2.5, 2.6]), 0, 1.3, 5.4, false); day.rotation.y = Math.PI; day.layers.set(NOINK); G.add(day); }
  { const fw = mesh(wallG(10, H, 2.1), wallM, 0, H / 2, 5.02, false); fw.rotation.y = Math.PI; G.add(fw); }
  // the alarm bell high on the right wall
  const bellA = new THREE.Group(); { const d = cyl(0.2, 0.2, 0.08, col("alarm", "#c8302e"), 0, 0, 0, 24); d.rotation.z = Math.PI / 2; bellA.add(d); bellA.add(sph(0.05, CHROME(), -0.06, 0, 0)); bellA.position.set(4.92, 3.2, -2.6); G.add(bellA); }
  // the security camera hanging from the ceiling: a real 3D prop (bracket, body, hood, glass lens, red light)
  const cctv = new THREE.Group(), led = glow([0.6, 0.05, 0.05]);
  { G.add(cyl(0.018, 0.018, H - CCTV[1] - 0.08, col("camRod", "#3a3a44"), CCTV[0], (H + CCTV[1] + 0.08) / 2, CCTV[2], 8)); G.add(cyl(0.08, 0.08, 0.03, col("camRod", "#3a3a44"), CCTV[0], H - 0.015, CCTV[2])); G.add(sph(0.05, col("camRod", "#3a3a44"), CCTV[0], CCTV[1] + 0.08, CCTV[2]));
    const body = rbox(0.17, 0.15, 0.38, 0.03, col("camBody", "#eceae2"), 0, 0, 0); cctv.add(body); cctv.add(box(0.21, 0.02, 0.46, col("camHood", "#cfccc2"), 0, 0.085, -0.05));
    const lensRing = cyl(0.062, 0.062, 0.07, col("camRing", "#26242c"), 0, 0, -0.22, 20); lensRing.rotation.x = Math.PI / 2; cctv.add(lensRing);
    const lens = mesh(new THREE.SphereGeometry(0.05, 16, 12), DARKGLASS(), 0, 0, -0.245); lens.scale.z = 0.5; cctv.add(lens);
    const l = sph(0.018, led, 0.06, 0.045, -0.195); l.layers.set(NOINK); l.castShadow = false; cctv.add(l);
    cctv.add(box(0.04, 0.03, 0.02, col("camTag", "#26242c"), -0.05, -0.04, -0.195));
    cctv.position.set(CCTV[0], CCTV[1], CCTV[2]); cctv.rotation.order = "YXZ"; G.add(cctv); }
  void GLASS; void clockH;
  return { cctv, led, doors, bell: bellA, vaultWheel, clockM, rope };
};

// ---------------- his flat, Pittsburgh, January 1995 ----------------
/** flat marks (local, add FLAT) */
export const FL = { sofa: [0.8, 0.3, -1.95] as V3, buddy: [1.3, 0, -2.72] as V3, table: [-1.7, 0, 0.55] as V3, stand: [0.15, 0, -0.35] as V3, tv: [2.45, 0, -0.7] as V3, lamp: [2.15, 0, -2.6] as V3 };
const wallpaper = () => ctex("flatPaper", 512, 512, (g, r) => {
  g.fillStyle = "#c46a3c"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "#b35e34"; g.fillRect(x, 0, 30, 512); }
  for (let y = 32; y < 512; y += 96) for (let x = 15; x < 512; x += 64) { g.fillStyle = "#e8a24a"; g.beginPath(); g.ellipse(x, y + (x % 128 ? 48 : 0), 9, 14, 0, 0, 7); g.fill(); g.fillStyle = "#7a3a22"; g.beginPath(); g.arc(x, y + (x % 128 ? 48 : 0), 3, 0, 7); g.fill(); }
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.03)" : "rgba(0,0,0,.05)"; g.fillRect(r() * 512, r() * 512, 3, 10 + r() * 30); }
});
const shag = () => ctex("flatRug", 256, 256, (g, r) => { g.fillStyle = "#3f7f74"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? "#4f9284" : "#326a60"; g.fillRect(r() * 256, r() * 256, 2, 4); } g.strokeStyle = "#e8b04a"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228); });
/** the view from his window: Pittsburgh at dusk, the yellow bridges over the river, lights coming on */
const pittsburgh = () => ctex("pghDusk", 1024, 768, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 520); sk.addColorStop(0, "#2a2a6a"); sk.addColorStop(0.45, "#a04a7a"); sk.addColorStop(0.8, "#ff9a5a"); sk.addColorStop(1, "#ffd08a"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = "#fff2c0"; g.beginPath(); g.arc(760, 470, 40, 0, 7); g.fill();
  g.fillStyle = "#4a3a6a"; g.beginPath(); g.moveTo(0, 470); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 430 + 30 * Math.sin(x * 0.007) + 12 * r()); g.lineTo(1024, 768); g.lineTo(0, 768); g.fill();
  for (let i = 0; i < 26; i++) { const x = i * 40 + r() * 10, w = 24 + r() * 26, h = 60 + r() * 170 * (i > 6 && i < 18 ? 1.4 : 0.6); g.fillStyle = r() < 0.5 ? "#3a2c58" : "#2e2448"; g.fillRect(x, 520 - h, w, h); for (let k = 0; k < 10; k++) if (r() < 0.6) { g.fillStyle = r() < 0.7 ? "#ffd27a" : "#fff0c0"; g.fillRect(x + 3 + r() * (w - 8), 520 - h + 6 + r() * (h - 14), 4, 5); } }
  const rv2 = g.createLinearGradient(0, 520, 0, 768); rv2.addColorStop(0, "#c86a6a"); rv2.addColorStop(1, "#3a3a7a"); g.fillStyle = rv2; g.fillRect(0, 520, 1024, 248);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,210,140,.45)"; g.fillRect(r() * 1024, 530 + r() * 220, 30 + r() * 60, 3); }
  // two yellow bridges: a suspension one in front, an arch behind
  g.strokeStyle = "#f2c230"; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 520); g.quadraticCurveTo(400, 340, 720, 520); g.stroke();
  g.fillStyle = "#f2c230"; g.fillRect(40, 516, 760, 14); for (const x of [190, 610]) g.fillRect(x - 9, 400, 18, 130);
  g.strokeStyle = "#f2c230"; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 440); g.quadraticCurveTo(190, 520, 190, 400); g.quadraticCurveTo(400, 500, 610, 400); g.quadraticCurveTo(610, 520, 790, 440); g.stroke();
  g.lineWidth = 2; for (let x = 60; x < 780; x += 22) { const y = x < 190 ? 440 + (x - 30) / 160 * 0 : 0; void y; g.beginPath(); g.moveTo(x, 516); g.lineTo(x, 470 + 30 * Math.cos((x - 400) / 230)); g.stroke(); }
  g.strokeStyle = "#e0a828"; g.lineWidth = 6; g.beginPath(); g.moveTo(700, 560); g.quadraticCurveTo(870, 470, 1024, 560); g.stroke(); g.fillStyle = "#e0a828"; g.fillRect(690, 556, 340, 10);
  g.fillStyle = "rgba(255,240,180,.9)"; for (let x = 50; x < 800; x += 30) { g.beginPath(); g.arc(x, 512, 3, 0, 7); g.fill(); }
});
const calendar = () => ctex("cal1995b", 256, 340, (g) => {
  g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 256, 340); g.fillStyle = "#c8302e"; g.fillRect(0, 0, 256, 92);
  g.fillStyle = "#ffffff"; g.font = "bold 38px 'Liberation Sans', sans-serif"; g.textAlign = "center"; g.fillText("JAN", 128, 40); g.font = "bold 44px 'Liberation Sans', sans-serif"; g.fillText("1995", 128, 84);
  g.fillStyle = "#2a2230"; g.font = "bold 18px 'Liberation Sans', sans-serif"; for (let d = 1; d <= 31; d++) { const i = (d + 6) % 7, j = Math.floor((d + 6) / 7); g.fillText(String(d), 22 + i * 35, 124 + j * 40); }
  g.strokeStyle = "#c8302e"; g.lineWidth = 4; g.beginPath(); g.arc(22 + 5 * 35 - 0, 124 + 1 * 40 - 6, 16, 0, 7); g.stroke(); // the 6th circled
});
const tvScreen = () => ctex("tvScreen", 256, 192, (g, r) => { const gr = g.createRadialGradient(128, 96, 10, 128, 96, 150); gr.addColorStop(0, "#bfe8ff"); gr.addColorStop(1, "#3a6ab0"); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); for (let y = 0; y < 192; y += 3) { g.fillStyle = "rgba(0,0,40,.18)"; g.fillRect(0, y, 256, 1); } g.fillStyle = "#ffe14a"; g.fillRect(70, 120, 120, 26); g.fillStyle = "#f4f1ea"; for (let i = 0; i < 30; i++) g.fillRect(r() * 256, r() * 110, 2, 2); });
export type Flat = { tv: THREE.MeshBasicMaterial; lampShade: THREE.Mesh };
export const buildFlat = (R: THREE.Object3D, b: Batch, O: V3): Flat => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 2.6, paper = lam("flatWall", () => ({ map: tex(wallpaper(), 1, 1) }));
  // floor boards, a teal shag rug, walls, a white ceiling
  { const fl = new THREE.PlaneGeometry(7, 6); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7 / 2.2, uv.getY(i) * 6 / 2.2); G.add(mesh(fl, lam("flatFloor", () => ({ map: tex(woodDark(), 1, 3) })), 0, 0.002, -0.2, false)); }
  { const rg = new THREE.PlaneGeometry(2.6, 1.8); rg.rotateX(-Math.PI / 2); G.add(mesh(rg, lam("flatRug", () => ({ map: tex(shag(), 1, 1) })), 0.7, 0.008, -1.0, false)); }
  for (const s of [-1, 1]) { const m = mesh(wallG(6, H, 1.6), paper, s * 3.5, H / 2, -0.2, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(wallG(7, H, 1.6), paper, 0, H / 2, 2.8, false); fw.rotation.y = Math.PI; G.add(fw); }
  { const cg = new THREE.PlaneGeometry(7, 6); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("flatCeil", "#efe2c8"), 0, H, -0.2, false)); }
  bx(-3.5, 0, -3, 3.5, 0.12, -2.96, col("flatSkirt", "#f2e6cc")); for (const s of [-1, 1]) bx(s * 3.5 - 0.02, 0, -3, s * 3.5 + 0.02, 0.12, 2.8, col("flatSkirt", "#f2e6cc"));
  // the window on the back wall: the city at dusk behind, a white frame, mullions, mustard curtains, a radiator under it
  { const v = mesh(new THREE.PlaneGeometry(2.6, 1.95), new THREE.MeshBasicMaterial({ map: pittsburgh(), color: new THREE.Color(1.25, 1.2, 1.2) }), -1.2, 1.55, -3.35, false); v.layers.set(NOINK); G.add(v);
    bx(-2.05, 0.82, -3.02, -0.35, 0.9, -2.86, col("flatSill", "#f4ecd8")); bx(-2.05, 2.28, -3.02, -0.35, 2.36, -2.95, col("flatSill", "#f4ecd8"));
    bx(-2.05, 0.9, -3.02, -1.97, 2.3, -2.95, col("flatSill", "#f4ecd8")); bx(-0.43, 0.9, -3.02, -0.35, 2.3, -2.95, col("flatSill", "#f4ecd8")); bx(-1.24, 0.9, -3.0, -1.16, 2.3, -2.96, col("flatSill", "#f4ecd8")); bx(-2.0, 1.58, -3.0, -0.4, 1.63, -2.96, col("flatSill", "#f4ecd8"));
    bx(-2.12, 0.86, -2.99, -2.05, 2.38, -2.9, col("flatReveal", "#8a4a2c")); bx(-0.35, 0.86, -2.99, -0.28, 2.38, -2.9, col("flatReveal", "#8a4a2c"));
    for (const [x, s] of [[-2.35, 1], [-0.05, -1]] as [number, number][]) { const c = mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.95, 10, 1, true), lam("flatCurtain", () => ({ color: "#d9a520", side: THREE.DoubleSide })), x, 1.4, -2.88); c.scale.z = 0.4; G.add(c); void s; }
    bx(-2.6, 2.4, -2.95, 0.2, 2.44, -2.86, col("flatRod", "#5a3420"));
    for (let i = 0; i < 9; i++) bx(-1.9 + i * 0.17, 0.2, -2.95, -1.82 + i * 0.17, 0.72, -2.84, col("flatRad", "#e8e2d2")); }
  // the back wall in 4 pieces around the window opening (the city view sits behind it)
  for (const [x0, x1, y0, y1] of [[-3.5, -2.05, 0, H], [-0.35, 3.5, 0, H], [-2.05, -0.35, 0, 0.86], [-2.05, -0.35, 2.38, H]] as [number, number, number, number][]) { const w = x1 - x0, h = y1 - y0, m = mesh(wallG(w, h, 1.6), paper, (x0 + x1) / 2, (y0 + y1) / 2, -3, false); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * 1.6) / 1.6, (y0 + uv.getY(i) * 1.6) / 1.6); G.add(m); }
  // the calendar, a framed duck print, a wall shelf with trinkets
  { const c = mesh(new THREE.PlaneGeometry(0.34, 0.45), new THREE.MeshLambertMaterial({ map: calendar() }), -2.75, 1.72, -2.985, false); G.add(c); }
  bx(2.0, 1.45, -2.99, 2.9, 2.05, -2.96, col("frame2", "#a8741e")); bx(2.05, 1.5, -2.97, 2.85, 2.0, -2.95, col("print2", "#7fb0a8"));
  bx(-3.48, 1.6, -1.6, -3.25, 1.63, -0.4, col("flatShelf", "#6a3a22")); for (let i = 0; i < 4; i++) G.add(cyl(0.05, 0.05, 0.12 + 0.05 * (i % 2), col("trink" + (i % 3), ["#c8302e", "#3f7f74", "#e8b04a"][i % 3]), -3.36, 1.69 + 0.025 * (i % 2), -1.45 + i * 0.3));
  // the teal sofa: seat, back, arms, two cushions, a crocheted throw
  const sofa = col("flatSofa", "#2f8f8a"), sofaD = col("flatSofaD", "#25746f"), [sx, , sz] = FL.sofa;
  G.add(rbox(2.1, 0.42, 0.75, 0.08, sofa, sx, 0.21, sz - 0.2)); G.add(rbox(2.1, 0.62, 0.24, 0.08, sofaD, sx, 0.66, sz - 0.5));
  for (const s of [-1, 1]) G.add(rbox(0.2, 0.62, 0.8, 0.07, sofaD, sx + s * 1.1, 0.31, sz - 0.2));
  for (const s of [-1, 1]) { const c = rbox(0.42, 0.36, 0.14, 0.06, col("cush" + s, s < 0 ? "#e8b04a" : "#c8643c"), sx + s * 0.75, 0.62, sz - 0.33); c.rotation.z = s * 0.15; G.add(c); }
  // the coffee table: a bowl of lemons, magazines, a mug
  const [tx, , tz] = [0.8, 0, -1.05];
  bx(tx - 0.55, 0.36, tz - 0.28, tx + 0.55, 0.42, tz + 0.28, lam("bankWoodM", () => ({ map: tex(woodDark(), 1, 1) }))); for (const [x, z] of [[-0.5, -0.23], [0.5, -0.23], [-0.5, 0.23], [0.5, 0.23]]) bx(tx + x - 0.025, 0, tz + z - 0.025, tx + x + 0.025, 0.36, tz + z + 0.025, col("tleg", "#4a2a18"));
  { const bowl = mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam("bowl", () => ({ color: "#3f6fb5", side: THREE.DoubleSide })), tx + 0.25, 0.56, tz); G.add(bowl);
    for (let i = 0; i < 4; i++) { const l = sph(0.065, col("lemonWhole", "#f6cf1c"), tx + 0.2 + 0.08 * Math.cos(i * 1.7), 0.47 + 0.03 * (i % 2), tz + 0.07 * Math.sin(i * 1.7)); l.scale.set(1, 0.82, 0.82); l.rotation.y = i; G.add(l); } }
  for (let i = 0; i < 3; i++) { const m = box(0.3, 0.012, 0.22, col("mag" + i, ["#c8302e", "#f4f1ea", "#3f6fb5"][i]), tx - 0.25 + 0.02 * i, 0.43 + 0.012 * i, tz + 0.02 * i); m.rotation.y = 0.2 * i - 0.2; G.add(m); }
  G.add(cyl(0.045, 0.04, 0.1, col("mug", "#f4f1ea"), tx - 0.05, 0.47, tz - 0.15));
  // the floor lamp (mustard shade, glowing), a rubber plant
  { const [lx, , lz] = FL.lamp; G.add(cyl(0.16, 0.18, 0.03, BRASS(), lx, 0.015, lz)); G.add(cyl(0.015, 0.015, 1.5, BRASS(), lx, 0.77, lz, 8)); }
  const lampShade = mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.3, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.6), side: THREE.DoubleSide }), FL.lamp[0], 1.58, FL.lamp[2], false); lampShade.layers.set(NOINK); G.add(lampShade);
  { const P = new THREE.Group(); P.add(cyl(0.17, 0.13, 0.32, col("potP", "#c8643c"), 0, 0.16, 0)); for (let i = 0; i < 8; i++) { const l = mesh(new THREE.SphereGeometry(0.13, 10, 8), col("rubber" + (i % 2), i % 2 ? "#2f7a3a" : "#3f8f46"), 0, 0, 0); const a = (i / 8) * Math.PI * 2; l.scale.set(0.5, 0.12, 1.2); l.position.set(Math.sin(a) * 0.18, 0.45 + 0.12 * (i % 3), Math.cos(a) * 0.18); l.rotation.set(-0.6, a, 0, "YXZ"); P.add(l); } P.position.set(-2.9, 0, -2.5); G.add(P); }
  // the CRT TV on a cart, turned toward the sofa: wood-grain box, curved screen, two knobs, rabbit ears
  const tvM = new THREE.MeshBasicMaterial({ map: tvScreen(), color: new THREE.Color(1.3, 1.3, 1.4) });
  { const T = new THREE.Group(); T.add(box(0.7, 0.04, 0.5, col("tvCart", "#3a3a44"), 0, 0.5, 0)); for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) T.add(box(0.03, 0.5, 0.03, col("tvCart", "#3a3a44"), x, 0.25, z));
    T.add(rbox(0.62, 0.5, 0.5, 0.05, lam("tvWood", () => ({ map: tex(woodDark(), 1, 1) })), 0, 0.77, 0)); const s = mesh(new THREE.PlaneGeometry(0.44, 0.34), tvM, -0.06, 0.78, 0.252, false); s.layers.set(NOINK); T.add(s);
    for (let i = 0; i < 2; i++) { const k = cyl(0.025, 0.025, 0.03, col("knob", "#d8d0c0"), 0.22, 0.86 - i * 0.1, 0.26); k.rotation.x = Math.PI / 2; T.add(k); }
    for (const s2 of [-1, 1]) { const a = cyl(0.006, 0.006, 0.5, CHROME(), 0.1 * s2, 1.22, -0.05, 6); a.rotation.z = -s2 * 0.5; T.add(a); }
    const [vx, , vz] = FL.tv; T.position.set(vx, 0, vz); T.rotation.y = -2.2; G.add(T); }
  // the kitchen corner on the left: a small table with a chopping board, a chair, cabinets on the left wall, a pendant lamp
  { const [kx, , kz] = FL.table; bx(kx - 0.45, 0.72, kz - 0.32, kx + 0.45, 0.76, kz + 0.32, col("ktable", "#e8e2d2")); for (const [x, z] of [[-0.4, -0.27], [0.4, -0.27], [-0.4, 0.27], [0.4, 0.27]]) bx(kx + x - 0.02, 0, kz + z - 0.02, kx + x + 0.02, 0.72, kz + z + 0.02, CHROME());
    bx(kx - 0.45, 0.705, kz - 0.32, kx + 0.45, 0.72, kz + 0.32, col("ktableEdge", "#c8302e"));
    bx(kx - 0.2, 0.76, kz - 0.12, kx + 0.22, 0.785, kz + 0.16, lam("board", () => ({ color: "#d9a46a" })));
    bx(-3.5, 0, -0.8, -2.9, 0.9, 1.6, col("kcab", "#e8e2d2")); bx(-3.52, 0.9, -0.82, -2.86, 0.94, 1.62, col("kcount", "#c8302e")); for (let i = 0; i < 3; i++) G.add(box(0.02, 0.6, 0.7, col("kdoor", "#f4f1ea"), -2.89, 0.45, -0.45 + i * 0.75));
    bx(-3.5, 1.5, -0.8, -3.15, 2.2, 1.6, col("kcab", "#e8e2d2")); G.add(cyl(0.11, 0.13, 0.22, col("kettle", "#3f6fb5"), -3.15, 1.05, 0.9));
    const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.1) }); const sh2 = mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col("pendant", "#c8302e"), kx, 1.95, kz); G.add(sh2); const bulb = sph(0.06, gm, kx, 1.92, kz); bulb.layers.set(NOINK); G.add(bulb); G.add(cyl(0.006, 0.006, H - 2.1, col("wire", "#1a1820"), kx, (H + 2.1) / 2, kz, 5));
    bx(kx - 0.2, 0, kz + 0.45, kx + 0.2, 0.45, kz + 0.85, col("chair", "#3f7f74")); bx(kx - 0.2, 0.45, kz + 0.8, kx + 0.2, 0.95, kz + 0.85, col("chair", "#3f7f74")); }
  return { tv: tvM, lampShade };
};

// ---------------- hero props (posed per frame by world.ts from Stage.props) ----------------
/** the empty photo: a blurry warm smear of the ceiling lamp and the wallpaper, nobody in it */
const photoTex = () => ctex("photoEmpty", 256, 310, (g, r) => {
  g.fillStyle = "#f8f6ee"; g.fillRect(0, 0, 256, 310);
  const x0 = 18, y0 = 18, w = 220, h = 226; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  const bg = g.createLinearGradient(0, y0, 0, y0 + h); bg.addColorStop(0, "#d89a62"); bg.addColorStop(1, "#8a5a44"); g.fillStyle = bg; g.fillRect(x0, y0, w, h);
  g.filter = "blur(9px)"; for (let i = 0; i < 6; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,210,150,.5)" : "rgba(120,60,40,.5)"; g.fillRect(x0 + r() * w, y0 + r() * h, 40 + r() * 60, 20 + r() * 40); }
  const gl = g.createRadialGradient(150, 80, 4, 150, 80, 70); gl.addColorStop(0, "rgba(255,250,220,1)"); gl.addColorStop(0.3, "rgba(255,230,160,.8)"); gl.addColorStop(1, "rgba(255,230,160,0)"); g.fillStyle = gl; g.fillRect(x0, y0, w, h);
  g.filter = "none"; g.restore();
  g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
});
const rainbow = () => ctex("polaStripe", 64, 256, (g) => { ["#e2453c", "#f08a2c", "#f2c230", "#3f9c52", "#3f6fb5"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 12 + 2, 0, 12, 256); }); });
export type HeroProps = { news: THREE.Group; print: THREE.Group; cuffs: THREE.Group; cuffL: THREE.Group; cuffR: THREE.Group; lemonA: THREE.Group; lemonB: THREE.Group; knife: THREE.Group; pola: THREE.Group; flash: THREE.MeshBasicMaterial; slotPhoto: THREE.Group; photo: THREE.Group; devA: THREE.MeshBasicMaterial; devB: THREE.MeshBasicMaterial };
export const PHOTO_W = 0.1, PHOTO_H = 0.121;
export const buildHeroProps = (R: THREE.Object3D): HeroProps => {
  const half = () => { const L = new THREE.Group(); const rind = mesh(new THREE.SphereGeometry(0.085, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), lam("lemonRind", () => ({ color: "#f6cf1c" }))); rind.rotation.x = -Math.PI / 2;
    const nip = sph(0.018, lam("lemonRind", () => ({ color: "#f6cf1c" })), 0, 0, -0.088);
    const cut = mesh(new THREE.CircleGeometry(0.085, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.82, 0.72), map: ctex("lemonCut", 256, 256, (g) => { g.fillStyle = "#f6cf1c"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff3b8"; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(128, 128, 102, 0, 7); g.fill(); g.strokeStyle = "#fff3b8"; g.lineWidth = 7; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102); g.stroke(); } g.fillStyle = "#fff8d8"; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); }) }), 0, 0, 0.001, false);
    L.add(rind, nip, cut); L.rotation.order = "YZX"; L.visible = false; R.add(L); return L; };
  const lemonA = half(), lemonB = half();
  // a kitchen knife: steel blade (matcap), black handle with rivets; the edge points -y, the tip +x
  const knife = new THREE.Group(); { const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.lineTo(0.2, 0); bl.quadraticCurveTo(0.24, 0.0, 0.25, 0.045); bl.lineTo(0, 0.045); bl.closePath(); const bg = new THREE.ExtrudeGeometry(bl, { depth: 0.003, bevelEnabled: false }); bg.translate(0, -0.045, -0.0015); knife.add(mesh(bg, CHROME()));
    knife.add(rbox(0.12, 0.03, 0.022, 0.008, col("knifeH", "#26242c"), -0.06, -0.022, 0)); for (const x of [-0.09, -0.04]) knife.add(sph(0.005, BRASS(), x, -0.022, 0.012)); knife.rotation.order = "YXZ"; knife.visible = false; R.add(knife); }
  // the Polaroid: a black wedge body, cream front plate with the rainbow stripe, big lens, flash window on top, the slot under the lens
  const pola = new THREE.Group(), flash = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.9, 0.85) }); const slotPhoto = new THREE.Group();
  { pola.add(rbox(0.16, 0.1, 0.12, 0.012, col("polaBody", "#2a2830"), 0, 0, 0)); pola.add(rbox(0.162, 0.075, 0.02, 0.01, col("polaFront", "#f2ead8"), 0, 0.006, 0.055));
    const st = mesh(new THREE.PlaneGeometry(0.05, 0.072), new THREE.MeshLambertMaterial({ map: rainbow() }), 0.05, 0.006, 0.0655, false); pola.add(st);
    const ring = cyl(0.03, 0.032, 0.03, col("polaRing", "#1a1820"), -0.025, 0.012, 0.072, 24); ring.rotation.x = Math.PI / 2; pola.add(ring);
    const lens = mesh(new THREE.SphereGeometry(0.024, 16, 12), DARKGLASS(), -0.025, 0.012, 0.084); lens.scale.z = 0.5; pola.add(lens);
    const fw = mesh(new THREE.PlaneGeometry(0.06, 0.022), flash, 0.03, 0.062, 0.03, false); fw.rotation.x = -0.4; fw.layers.set(NOINK); pola.add(fw); pola.add(box(0.07, 0.03, 0.03, col("polaBody", "#2a2830"), 0.03, 0.055, 0.02));
    pola.add(box(0.12, 0.006, 0.01, col("polaSlot", "#0a0a10"), 0, -0.042, 0.066));
    pola.add(sph(0.009, col("polaBtn", "#e2453c"), 0.065, 0.05, -0.01));
    pola.add(slotPhoto); pola.rotation.order = "YXZ"; pola.visible = false; R.add(pola); }
  // the photo: white card with the image on its face (+z) and a develop veil over the image (opacity 1 = still grey)
  const mkPhoto = (): [THREE.Group, THREE.MeshBasicMaterial] => { const P = new THREE.Group(); P.add(box(PHOTO_W, PHOTO_H, 0.0015, col("photoBack", "#2a2830"), 0, 0, 0)); const f = mesh(new THREE.PlaneGeometry(PHOTO_W, PHOTO_H), new THREE.MeshBasicMaterial({ map: photoTex(), color: new THREE.Color(0.92, 0.9, 0.86) }), 0, 0, 0.0009, false); f.layers.set(NOINK); P.add(f);
    const dv = new THREE.MeshBasicMaterial({ color: "#3a4a44", transparent: true, opacity: 1, depthWrite: false }); const v = mesh(new THREE.PlaneGeometry(PHOTO_W * 0.86, PHOTO_W * 0.884), dv, 0, PHOTO_H / 2 - 0.007 - PHOTO_W * 0.442, 0.0012, false); v.layers.set(NOINK); P.add(v); P.rotation.order = "YXZ"; return [P, dv]; };
  const [sp, devA] = mkPhoto(); slotPhoto.add(sp); sp.rotation.x = -Math.PI / 2; // lying flat, face up, sliding out of the slot along +z
  const [photo, devB] = mkPhoto(); photo.visible = false; R.add(photo);
  // handcuffs: two rings that snap shut (cuffL / cuffR open angle about their hinge), a three-link chain between them
  const cuffs = new THREE.Group(), ring = () => { const g = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 24, Math.PI * 1.3), CHROME()); g.add(t); const j = mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 24, Math.PI * 0.7), CHROME()); j.rotation.z = Math.PI * 1.3; g.add(j); g.add(box(0.03, 0.03, 0.026, CHROME(), 0.05, 0, 0)); return g; };
  const cuffL = ring(), cuffR = ring(); cuffL.position.set(-0.09, 0, 0); cuffR.position.set(0.09, 0, 0); cuffR.rotation.y = Math.PI; cuffs.add(cuffL, cuffR);
  for (let i = 0; i < 3; i++) { const l = mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 12), CHROME(), -0.028 + i * 0.028, 0, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; cuffs.add(l); }
  cuffs.rotation.order = "YXZ"; cuffs.visible = false; R.add(cuffs);
  // the surveillance print slid across the interrogation table: a glossy sheet with his face
  const print = new THREE.Group(); { print.add(box(0.26, 0.2, 0.002, col("printBack", "#f4f1ea"), 0, 0, 0)); const f = mesh(new THREE.PlaneGeometry(0.24, 0.18), new THREE.MeshBasicMaterial({ map: newsScreen(false), color: new THREE.Color(0.95, 0.95, 0.95) }), 0, 0, 0.0015, false); f.layers.set(NOINK); print.add(f); print.rotation.order = "YXZ"; print.visible = false; R.add(print); }
  // the newspaper: a big folded page (double sided: the back is grey columns)
  const news = new THREE.Group(); { const f = mesh(new THREE.PlaneGeometry(0.42, 0.52), new THREE.MeshLambertMaterial({ map: newsPage() }), 0, 0, 0.001, false); news.add(f); const bk = mesh(new THREE.PlaneGeometry(0.42, 0.52), col("newsBack", "#d8d2c2"), 0, 0, -0.001, false); bk.rotation.y = Math.PI; news.add(bk); news.rotation.order = "YXZ"; news.visible = false; R.add(news); }
  return { news, print, cuffs, cuffL, cuffR, lemonA, lemonB, knife, pola, flash, slotPhoto, photo, devA, devB };
};

// ---------------- the family room at night (shot 13): the TV against the back wall, the calendar beside it, the sofa facing it ----------------
/** his grinning CCTV still on the evening news: grey-green picture, "CRIME STOPPERS" bar */
export const newsScreen = (bar = true) => ctex(bar ? "newsFace" : "cctvPrint", 512, 384, (g, r) => {
  g.fillStyle = "#6f8a76"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#4e6656"; g.fillRect(0, 230, 512, 154); for (let i = 0; i < 9; i++) { g.fillStyle = "#5c7664"; g.fillRect(i * 60, 210, 40, 30); }
  g.fillStyle = "#d8e2d0"; g.strokeStyle = "#1c2420"; g.lineWidth = 7; g.beginPath(); g.ellipse(250, 150, 92, 98, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#1c2420"; g.beginPath(); g.ellipse(250, 70, 96, 46, 0, Math.PI, 0); g.fill();
  g.beginPath(); g.arc(215, 140, 9, 0, 7); g.arc(285, 140, 9, 0, 7); g.fill();
  g.lineWidth = 9; g.beginPath(); g.moveTo(200, 172); g.quadraticCurveTo(250, 160, 300, 172); g.stroke(); g.beginPath(); g.arc(250, 190, 38, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = "#b8c890"; g.beginPath(); g.ellipse(250, 300, 120, 80, 0, Math.PI, 0); g.fill();
  g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(205, 110, 18, 8, -0.6, 0, 7); g.fill(); // the shine on his face
  g.strokeStyle = "#ff3a2e"; g.lineWidth = 5; g.strokeRect(150, 40, 200, 220);
  if (bar) { g.fillStyle = "#c8302e"; g.fillRect(0, 312, 512, 72); g.fillStyle = "#ffffff"; g.font = "bold 40px 'Liberation Sans', sans-serif"; g.textAlign = "center"; g.fillText("CRIME STOPPERS", 256, 362); } else { g.fillStyle = "#ffffff"; g.font = "bold 22px 'Liberation Mono', monospace"; g.textAlign = "left"; g.fillText("01-06-95 10:42", 300, 368); }
  g.fillStyle = "#ffffff"; g.font = "bold 22px 'Liberation Mono', monospace"; g.textAlign = "left"; g.fillText("BANK CAM", 14, 30);
  for (let y = 0; y < 384; y += 4) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, y, 512, 2); }
  void r;
});
export type TVRoom = { tv: THREE.MeshBasicMaterial };
export const buildTVRoom = (R: THREE.Object3D, b: Batch, O: V3): TVRoom => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 2.5, wall = lam("tvWall", () => ({ map: tex(ctex("tvPaper", 256, 256, (g, r) => { g.fillStyle = "#3a4a7a"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = "#33416c"; g.fillRect(x, 0, 14, 256); } for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(r() * 256, r() * 256, 2, 8); } }), 1, 1) }));
  { const fl = new THREE.PlaneGeometry(6, 6); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6 / 2, uv.getY(i) * 6 / 2); G.add(mesh(fl, lam("tvCarpet", () => ({ map: tex(ctex("tvCarpetT", 128, 128, (g, r) => { g.fillStyle = "#7a3a3a"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 600; i++) { g.fillStyle = r() < 0.5 ? "#8a4444" : "#6a3030"; g.fillRect(r() * 128, r() * 128, 2, 2); } }), 1, 1) })), 0, 0.002, 0, false)); }
  G.add(mesh(wallG(6, H, 1.2), wall, 0, H / 2, -3, false));
  for (const s of [-1, 1]) { const m = mesh(wallG(6, H, 1.2), wall, s * 3, H / 2, 0, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(wallG(6, H, 1.2), wall, 0, H / 2, 3, false); fw.rotation.y = Math.PI; G.add(fw); }
  { const cg = new THREE.PlaneGeometry(6, 6); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("tvCeil", "#2a3050"), 0, H, 0, false)); }
  bx(-3, 0, -3, 3, 0.1, -2.96, col("tvSkirt", "#e8e2d2"));
  // the TV on a low cabinet against the back wall, facing the sofa
  const tvM = new THREE.MeshBasicMaterial({ map: newsScreen(), color: new THREE.Color(1.2, 1.25, 1.3) });
  { bx(-0.7, 0, -2.95, 0.7, 0.5, -2.45, lam("bankWoodM", () => ({ map: tex(woodDark(), 1, 1) }))); G.add(rbox(0.82, 0.62, 0.55, 0.06, col("tvBox", "#2a2830"), 0, 0.82, -2.68)); const s = mesh(new THREE.PlaneGeometry(0.62, 0.46), tvM, -0.04, 0.83, -2.402, false); s.layers.set(NOINK); G.add(s);
    for (const s2 of [-1, 1]) { const a = cyl(0.006, 0.006, 0.55, CHROME(), 0.12 * s2, 1.35, -2.7, 6); a.rotation.z = -s2 * 0.5; G.add(a); } }
  // the calendar on the back wall, left of the TV (its pages fly off on screen)
  bx(-1.62, 1.18, -2.99, -0.98, 2.02, -2.97, col("calBack", "#c8302e"));
  // a lamp (far, warm), a framed print, curtains on a night window (right wall), a plant, an armchair
  G.add(cyl(0.12, 0.14, 0.02, BRASS(), 2.4, 0.01, -2.4)); G.add(cyl(0.012, 0.012, 1.4, BRASS(), 2.4, 0.71, -2.4, 6)); { const sh = mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.26, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.6), side: THREE.DoubleSide }), 2.4, 1.5, -2.4, false); sh.layers.set(NOINK); G.add(sh); }
  bx(1.85, 1.15, -2.99, 2.55, 1.7, -2.96, col("frame3", "#a8741e")); bx(1.9, 1.2, -2.97, 2.5, 1.65, -2.95, col("print3", "#c8643c"));
  { const w = mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.16, 0.38) }), 2.98, 1.5, -0.8, false); w.rotation.y = -Math.PI / 2; G.add(w); for (const z of [-1.6, 0.0]) { const c = mesh(new THREE.CylinderGeometry(0.13, 0.17, 1.8, 10, 1, true), lam("tvCurtain", () => ({ color: "#d9a520", side: THREE.DoubleSide })), 2.88, 1.3, z); c.scale.x = 0.4; G.add(c); } }
  // the sofa (its back to us when we look at the TV)
  G.add(rbox(2.2, 0.42, 0.8, 0.08, col("famSofa", "#8a5a3a"), 0, 0.21, 0.75)); G.add(rbox(2.2, 0.6, 0.24, 0.08, col("famSofaD", "#7a4a2e"), 0, 0.62, 1.1)); for (const s of [-1, 1]) G.add(rbox(0.2, 0.6, 0.85, 0.07, col("famSofaD", "#7a4a2e"), s * 1.15, 0.3, 0.75));
  bx(-0.5, 0.36, -0.3, 0.5, 0.42, 0.15, lam("bankWoodM", () => ({ map: tex(woodDark(), 1, 1) }))); G.add(cyl(0.13, 0.08, 0.1, col("popBowl", "#e8e2d2"), 0.2, 0.47, -0.08)); for (let i = 0; i < 9; i++) G.add(sph(0.022, col("popcorn", "#fff4c8"), 0.2 + 0.07 * Math.cos(i * 2.1), 0.53 + 0.01 * (i % 2), -0.08 + 0.07 * Math.sin(i * 2.1)));
  { const P = new THREE.Group(); P.add(cyl(0.15, 0.12, 0.3, col("potP", "#c8643c"), 0, 0.15, 0)); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.12, 10, 8), col("rubber" + (i % 2), i % 2 ? "#2f7a3a" : "#3f8f46"), 0, 0, 0); const a = (i / 7) * Math.PI * 2; l.scale.set(0.5, 0.12, 1.2); l.position.set(Math.sin(a) * 0.16, 0.42 + 0.1 * (i % 3), Math.cos(a) * 0.16); l.rotation.set(-0.6, a, 0, "YXZ"); P.add(l); } P.position.set(-2.5, 0, -2.5); G.add(P); }
  return { tv: tvM };
};

// ---------------- the interrogation room (shot 15): a hard lamp over a metal table, grey-green walls, a one-way mirror ----------------
export type Interro = { lamp: THREE.Group };
export const buildInterro = (R: THREE.Object3D, b: Batch, O: V3): Interro => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 2.7, wall = lam("intWall", () => ({ map: tex(ctex("intWallT", 256, 256, (g, r) => { g.fillStyle = "#5f7268"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = "#56685e"; g.fillRect(0, y, 256, 3); } for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.08)"; g.fillRect(r() * 256, r() * 256, 4 + r() * 10, 3); } }), 1, 1) }));
  { const fl = new THREE.PlaneGeometry(6, 6); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6 / 1.2, uv.getY(i) * 6 / 1.2); G.add(mesh(fl, lam("intFloor", () => ({ map: tex(marbleFloor("intFloorT", "#8a8a80", "#6a6e66"), 1, 1) })), 0, 0.002, 0, false)); }
  G.add(mesh(wallG(6, H, 1.6), wall, 0, H / 2, -2.5, false));
  for (const s of [-1, 1]) { const m = mesh(wallG(6, H, 1.6), wall, s * 2.5, H / 2, 0, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(wallG(6, H, 1.6), wall, 0, H / 2, 3, false); fw.rotation.y = Math.PI; G.add(fw); }
  { const cg = new THREE.PlaneGeometry(6, 6); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("intCeil", "#3a423e"), 0, H, 0, false)); }
  // the one-way mirror on the back wall (dark glass, a faint reflection band), a clock, a door with a small window
  { const m = mesh(new THREE.PlaneGeometry(2.2, 1.0), DARKGLASS(), -0.2, 1.55, -2.48, false); G.add(m); bx(-1.35, 1.0, -2.5, 0.95, 1.05, -2.44, col("intTrim", "#2a2e2c")); bx(-1.35, 2.05, -2.5, 0.95, 2.1, -2.44, col("intTrim", "#2a2e2c")); }
  bx(1.4, 0, -2.5, 2.2, 2.1, -2.46, col("intDoor", "#3f4a46")); bx(1.6, 1.5, -2.47, 2.0, 1.85, -2.44, col("intDoorWin", "#9fb8c0"));
  // the metal table and two chairs
  bx(-0.7, 0.72, -0.45, 0.7, 0.76, 0.45, CHROME()); for (const [x, z] of [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]]) bx(x - 0.02, 0, z - 0.02, x + 0.02, 0.72, z + 0.02, col("intLeg", "#3a3e3c"));
  for (const z of [-0.85, 0.85]) { bx(-0.22, 0.42, z - 0.2, 0.22, 0.46, z + 0.2, col("intChair", "#4a4e4c")); bx(-0.22, 0.46, z + (z < 0 ? -0.22 : 0.18), 0.22, 0.95, z + (z < 0 ? -0.18 : 0.22), col("intChair", "#4a4e4c")); for (const [x, dz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) bx(x - 0.015, 0, z + dz - 0.015, x + 0.015, 0.42, z + dz + 0.015, col("intLeg", "#3a3e3c")); }
  G.add(box(0.22, 0.012, 0.3, col("folder", "#d8b47a"), -0.4, 0.77, 0.1)); G.add(cyl(0.04, 0.035, 0.1, col("mug2", "#f4f1ea"), 0.45, 0.81, 0.2));
  // the hanging lamp: a cone shade on a cord, a hot bulb, pivoting from the ceiling (world.ts swings it)
  const lamp = new THREE.Group(); lamp.position.set(0, H, 0); G.add(lamp);
  { lamp.add(cyl(0.006, 0.006, 0.6, col("wire", "#1a1820"), 0, -0.3, 0, 5)); const sh = mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.22, 20, 1, true), lam("intShade", () => ({ color: "#3f6a4a", side: THREE.DoubleSide })), 0, -0.7, 0); lamp.add(sh); const bulb = sph(0.07, new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.4, 2.2) }), 0, -0.77, 0); bulb.layers.set(NOINK); bulb.castShadow = false; lamp.add(bulb); }
  return { lamp };
};

// ---------------- the psychologist's office (shot 16): golden window light, books, a green banker's lamp ----------------
const books = () => ctex("books", 512, 512, (g, r) => {
  g.fillStyle = "#4a2a18"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) { let x = 6; const y0 = row * 128; g.fillStyle = "#6a3a22"; g.fillRect(0, y0 + 116, 512, 12);
    while (x < 500) { const w = 14 + r() * 22, h = 70 + r() * 40; g.fillStyle = ["#8a2f3a", "#2f5f8a", "#3f7a4a", "#c8a046", "#5a3a6a", "#c8643c", "#e8e2d2"][Math.floor(r() * 7)]; g.fillRect(x, y0 + 116 - h, w, h); g.fillStyle = "rgba(255,230,160,.5)"; g.fillRect(x + 2, y0 + 116 - h + 10, w - 4, 3); x += w + 2; } }
});
/** the newspaper he reads: masthead, the headline, his surveillance picture */
export const newsPage = () => ctex("newsPage", 512, 640, (g) => {
  g.fillStyle = "#efe9da"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#1c1a20"; g.textAlign = "center";
  g.font = "bold 50px 'Liberation Serif', serif"; g.fillText("THE EVENING NEWS", 256, 60); g.fillRect(20, 76, 472, 4); g.fillRect(20, 84, 472, 1);
  g.font = "bold 52px 'Liberation Sans', sans-serif"; g.fillText("LEMON JUICE", 256, 146); g.fillText("ROBBER CAUGHT", 256, 202);
  g.drawImage(newsScreen(false).image as HTMLCanvasElement, 40, 230, 260, 195); g.strokeStyle = "#1c1a20"; g.lineWidth = 3; g.strokeRect(40, 230, 260, 195);
  g.font = "16px 'Liberation Serif', serif"; g.textAlign = "left"; for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(28,26,32,.55)"; g.fillRect(318, 236 + i * 14, 160 - (i % 4) * 12, 6); }
  for (let c = 0; c < 3; c++) for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(28,26,32,.5)"; g.fillRect(40 + c * 152, 450 + i * 14, 136 - (i % 5) * 9, 6); }
});
export type Office = { lampGlow: THREE.MeshBasicMaterial };
export const buildOffice = (R: THREE.Object3D, b: Batch, O: V3): Office => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 2.7, wood = lam("bankWoodM", () => ({ map: tex(woodDark(), 1, 1) })), panel = lam("offWall", () => ({ map: tex(panelWall("offPanel", "#8a5a3a", "#6a4028"), 1, 1) }));
  { const fl = new THREE.PlaneGeometry(6, 6); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3); G.add(mesh(fl, lam("offFloor", () => ({ map: tex(woodDark(), 1, 2) })), 0, 0.002, 0, false)); }
  { const rg = new THREE.PlaneGeometry(2.6, 1.8); rg.rotateX(-Math.PI / 2); G.add(mesh(rg, col("offRug", "#2f5f6a"), 0, 0.006, 0.2, false)); }
  // back wall: bookshelves full of books; right wall: a tall window letting the low sun in; left: diplomas
  { const bw = mesh(new THREE.PlaneGeometry(5, H), lam("offBooks", () => ({ map: tex(books(), 2.5, 1.3) })), 0, H / 2, -2.5, false); G.add(bw); }
  for (const s of [-1, 1]) { const m = mesh(wallG(6, H, 2), panel, s * 2.5, H / 2, 0, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(wallG(5, H, 2), panel, 0, H / 2, 3, false); fw.rotation.y = Math.PI; G.add(fw); }
  { const cg = new THREE.PlaneGeometry(5, 6); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("offCeil", "#e8dcc4"), 0, H, 0, false)); }
  { const w = mesh(new THREE.PlaneGeometry(1.4, 1.9), glow([2.8, 2.0, 1.2]), 2.48, 1.5, -0.7, false); w.rotation.y = -Math.PI / 2; w.layers.set(NOINK); G.add(w); bx(2.42, 0.52, -1.45, 2.5, 2.48, -1.38, wood); bx(2.42, 0.52, 0.0, 2.5, 2.48, 0.07, wood); bx(2.42, 1.48, -1.45, 2.5, 1.53, 0.07, wood);
    const sh = mesh(new THREE.PlaneGeometry(1.4, 5.5), new THREE.MeshBasicMaterial({ map: shaftTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 1.3, 1.6, -0.6, false); sh.rotation.z = 0.95; sh.rotation.y = -0.3; sh.layers.set(NOINK); G.add(sh); }
  for (let i = 0; i < 3; i++) { bx(-2.49, 1.4 + (i % 2) * 0.45, -1.6 + i * 0.6, -2.47, 1.75 + (i % 2) * 0.45, -1.2 + i * 0.6, col("diploma", "#a8741e")); bx(-2.47, 1.44 + (i % 2) * 0.45, -1.56 + i * 0.6, -2.46, 1.71 + (i % 2) * 0.45, -1.24 + i * 0.6, col("dipPaper", "#f4ecd8")); }
  // the desk: dark wood, a leather top, the green banker's lamp (glowing), papers, a pipe stand, a mug
  bx(-0.85, 0, -1.25, 0.85, 0.74, -0.55, wood); bx(-0.88, 0.74, -1.28, 0.88, 0.78, -0.52, wood); bx(-0.7, 0.78, -1.15, 0.7, 0.785, -0.65, col("leather", "#2f5a3a"));
  const lampGlow = glow([0.4, 1.7, 0.8]); { const L = new THREE.Group(); L.add(cyl(0.07, 0.09, 0.02, BRASS(), 0, 0.01, 0)); L.add(cyl(0.012, 0.012, 0.25, BRASS(), 0, 0.13, 0, 8)); const s2 = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 14, 1, false, 0, Math.PI), lampGlow, 0, 0.28, 0, false); s2.rotation.z = Math.PI / 2; s2.rotation.y = Math.PI / 2; s2.layers.set(NOINK); L.add(s2); L.position.set(0.5, 0.785, -0.95); G.add(L); }
  for (let i = 0; i < 4; i++) G.add(box(0.21, 0.01, 0.29, col("offPaper" + (i % 2), i % 2 ? "#f4f1ea" : "#e8e2d2"), -0.45 + 0.03 * i, 0.79 + 0.01 * i, -0.85));
  G.add(cyl(0.04, 0.035, 0.1, col("mug3", "#c8302e"), 0.15, 0.835, -1.05));
  // his leather chair behind the desk, a globe, a potted fern
  bx(-0.3, 0.42, -1.75, 0.3, 0.5, -1.35, col("chairL", "#5a2a1e")); G.add(rbox(0.62, 0.8, 0.14, 0.05, col("chairL", "#5a2a1e"), 0, 0.85, -1.82));
  { G.add(cyl(0.02, 0.02, 0.9, BRASS(), -1.9, 0.45, -1.8)); const gl = mesh(new THREE.SphereGeometry(0.22, 20, 14), lam("globe", () => ({ map: ctex("globeT", 256, 128, (g, r) => { g.fillStyle = "#3f7fa8"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 9; i++) { g.fillStyle = "#c8a46a"; g.beginPath(); g.ellipse(r() * 256, 20 + r() * 88, 14 + r() * 26, 8 + r() * 18, r(), 0, 7); g.fill(); } }) })), -1.9, 1.1, -1.8); G.add(gl); }
  return { lampGlow };
};

// ---------------- the lecture hall (shots 18, 20): tiers of desks climbing back from the blackboard ----------------
/** tier i: its floor height and the z of its desk edge (students sit just behind it) */
export const TIER = (i: number) => ({ y: 0.32 * i, z: 0.6 + 1.0 * i });
export const buildHall = (R: THREE.Object3D, b: Batch, O: V3) => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 4.2, pale = lam("hallWood", () => ({ map: tex(ctex("paleWood", 256, 128, (g, r) => { g.fillStyle = "#d8b47a"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 30; i++) { g.strokeStyle = r() < 0.5 ? "rgba(140,90,40,.25)" : "rgba(255,240,200,.25)"; g.lineWidth = 2; const y = r() * 128; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(90, y + 4, 170, y - 4, 256, y); g.stroke(); } }), 1, 1) })), wall = col("hallWall", "#e8dcc0");
  { const fl = new THREE.PlaneGeometry(10, 12); fl.rotateX(-Math.PI / 2); G.add(mesh(fl, col("hallFloor", "#8a5a3a"), 0, 0.002, 2, false)); }
  G.add(mesh(new THREE.PlaneGeometry(10, H), wall, 0, H / 2, -1.8, false));
  for (const s of [-1, 1]) { const m = mesh(new THREE.PlaneGeometry(12, H + 2), wall, s * 4.5, H / 2, 2, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(new THREE.PlaneGeometry(10, H + 2), wall, 0, H / 2, 8, false); fw.rotation.y = Math.PI; G.add(fw); }
  // the blackboard with "TEST" in chalk, a chalk ledge, the lectern
  { const bb = mesh(new THREE.PlaneGeometry(4.2, 1.5), new THREE.MeshLambertMaterial({ map: ctex("blackboard", 512, 192, (g, r) => { g.fillStyle = "#2f5a44"; g.fillRect(0, 0, 512, 192); g.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 40; i++) g.fillRect(r() * 512, r() * 192, 30, 3); g.fillStyle = "#f4f1ea"; g.font = "bold 70px 'Liberation Sans', sans-serif"; g.textAlign = "center"; g.fillText("TEST", 256, 100); g.font = "30px 'Liberation Sans', sans-serif"; g.fillText("1. Logic   2. Grammar   3. Humor", 256, 160); }) }), 0, 1.75, -1.78, false); G.add(bb); }
  bx(-2.15, 0.95, -1.8, 2.15, 1.0, -1.7, pale); bx(-2.2, 2.5, -1.8, 2.2, 2.56, -1.76, col("bbFrame", "#6a4028")); bx(-2.2, 0.95, -1.8, 2.2, 1.0, -1.76, col("bbFrame", "#6a4028"));
  bx(-1.9, 0, -0.9, -1.3, 1.1, -0.5, pale);
  // the tiers: each a raised floor, a long desk at its front, a bench behind
  for (let i = 1; i <= 5; i++) { const { y, z } = TIER(i); bx(-4.4, 0, z - 0.25, 4.4, y, z + 0.75, col("tierStep", "#a87a4a")); bx(-3.6, y, z - 0.25, 3.6, y + 0.72, z - 0.2, pale); bx(-3.6, y + 0.72, z - 0.45, 3.6, y + 0.76, z - 0.12, pale); bx(-3.6, y, z + 0.25, 3.6, y + 0.42, z + 0.5, col("bench", "#8a5a3a")); }
  // a ceiling with rows of light panels, a clock and two pennants on the back wall
  { const cg = new THREE.PlaneGeometry(10, 12); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("hallCeil", "#efe6d0"), 0, 5.2, 2, false)); for (let i = 0; i < 3; i++) for (const x of [-2, 2]) { const l = mesh(new THREE.PlaneGeometry(1.4, 0.4), glow([2.4, 2.4, 2.2]), x, 5.18, 0.5 + i * 2.5, false); l.rotation.x = Math.PI / 2; l.layers.set(NOINK); G.add(l); } }
  { const c = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 28), new THREE.MeshLambertMaterial({ color: "#fbf6e8" }), 0, 4.4, 7.97, false); c.rotation.x = Math.PI / 2; G.add(c); G.add(mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 28), col("hallClk", "#3a2a22"), 0, 4.4, 7.95)); }
  for (const [x, c2] of [[-2.6, "#c8302e"], [2.6, "#2f5f8a"]] as [number, string][]) { const pn = mesh(new THREE.ConeGeometry(0.35, 1.2, 3), col("pennant" + c2, c2), x, 4.2, 7.95, false); pn.rotation.z = Math.PI; pn.scale.z = 0.05; G.add(pn); }
  // tall windows on the left wall, daylight
  for (let i = 0; i < 3; i++) { const w = mesh(new THREE.PlaneGeometry(1.4, 2.4), glow([2.5, 2.5, 2.3]), -4.48, 2.4, 0.6 + i * 2.2, false); w.rotation.y = Math.PI / 2; w.layers.set(NOINK); G.add(w); }
};

// ---------------- the karaoke bar (shots 21-24): a small stage under a neon sign, a disco ball, tables, a bar counter ----------------
export type Bar = { sign: THREE.MeshBasicMaterial; ball: THREE.Mesh; lyrics: THREE.MeshBasicMaterial; micStand: THREE.Group };
export const buildBar = (R: THREE.Object3D, b: Batch, O: V3): Bar => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const ox = O[0], oz = O[2], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(ox + x0, y0, oz + z0), V(ox + x1, y1, oz + z1)), m);
  const H = 3.2, wall = lam("barWall", () => ({ map: tex(ctex("barWallT", 256, 256, (g, r) => { g.fillStyle = "#3a2350"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { g.fillStyle = "#43295c"; g.fillRect(0, i * 30, 256, 14); } for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(r() * 256, r() * 256, 3, 3); } }), 1, 1) }));
  { const fl = new THREE.PlaneGeometry(8, 8); fl.rotateX(-Math.PI / 2); const uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8 / 1.2, uv.getY(i) * 8 / 1.2); G.add(mesh(fl, lam("barFloor", () => ({ map: tex(marbleFloor("barFloorT", "#2a2238", "#4a3a5e"), 1, 1) })), 0, 0.002, 0, false)); }
  G.add(mesh(wallG(8, H, 1.6), wall, 0, H / 2, -3, false));
  for (const s of [-1, 1]) { const m = mesh(wallG(8, H, 1.6), wall, s * 3.5, H / 2, 0, false); m.rotation.y = -s * Math.PI / 2; G.add(m); }
  { const fw = mesh(wallG(8, H, 1.6), wall, 0, H / 2, 4, false); fw.rotation.y = Math.PI; G.add(fw); }
  { const cg = new THREE.PlaneGeometry(8, 8); cg.rotateX(Math.PI / 2); G.add(mesh(cg, col("barCeil", "#1a1228"), 0, H, 0, false)); }
  // the stage: a low platform, a gold fringe curtain behind, a mic stand, the lyrics screen
  bx(-2.2, 0, -3, 2.2, 0.4, -1.3, col("stage", "#2a1a3a")); bx(-2.2, 0.38, -1.32, 2.2, 0.42, -1.28, BRASS());
  { const cu = new THREE.Group(); for (let i = 0; i < 44; i++) { const s = box(0.1, 2.6, 0.01, i % 2 ? BRASS() : col("fringe", "#e8b04a"), -2.15 + i * 0.1, 1.72, -2.92 + 0.004 * (i % 3)); cu.add(s); } G.add(cu); }
  const ms = new THREE.Group(); ms.add(cyl(0.14, 0.16, 0.02, CHROME(), 0, 0.41, -1.75)); ms.add(cyl(0.012, 0.012, 1.3, CHROME(), 0, 1.06, -1.75, 8)); G.add(ms);
  const lyrics = new THREE.MeshBasicMaterial({ map: ctex("lyrics", 256, 160, (g) => { g.fillStyle = "#101040"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#5af0ff"; g.font = "bold 26px 'Liberation Sans', sans-serif"; g.textAlign = "center"; g.fillText("I WILL ALWAYS", 128, 64); g.fillStyle = "#ff6ad5"; g.fillText("LOVE YOOOU", 128, 104); }), color: new THREE.Color(1.3, 1.3, 1.4) });
  { G.add(rbox(0.6, 0.42, 0.3, 0.04, col("tvBox", "#2a2830"), 1.4, 0.75, -1.55)); const s = mesh(new THREE.PlaneGeometry(0.52, 0.34), lyrics, 1.4, 0.76, -1.399, false); s.layers.set(NOINK); G.add(s); bx(1.25, 0.4, -1.65, 1.55, 0.54, -1.45, col("tvCart", "#3a3a44")); }
  // the neon sign over the stage
  const sign = new THREE.MeshBasicMaterial({ map: ctex("neonSign", 512, 128, (g) => { g.fillStyle = "#000000"; g.fillRect(0, 0, 512, 128); g.font = "italic bold 92px 'Liberation Sans', sans-serif"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#ff3ab8"; g.strokeText("KARAOKE", 256, 98); g.fillStyle = "#ffd0f0"; g.fillText("KARAOKE", 256, 98); }), color: new THREE.Color(2.2, 2.2, 2.2), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  { const s = mesh(new THREE.PlaneGeometry(2.4, 0.6), sign, 0, 2.75, -2.88, false); s.layers.set(NOINK); G.add(s); }
  // the disco ball: mirror facets (painted chrome), on a chain
  const ball = mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshMatcapMaterial({ matcap: ctex("discoCap", 256, 256, (g, r) => { for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { const v = 120 + r() * 135; g.fillStyle = `rgb(${v},${v},${v + 20})`; g.fillRect(x, y, 15, 15); } g.fillStyle = "#ffffff"; g.fillRect(80, 64, 16, 16); g.fillRect(160, 112, 16, 16); }), flatShading: true }), 0, 2.55, -0.4, false);
  G.add(ball); G.add(cyl(0.006, 0.006, H - 2.83, CHROME(), 0, (H + 2.83) / 2, -0.4, 5));
  // round tables with glasses and candles, chairs; the bar counter on the right with lit bottles
  for (const [x, z] of [[-1.6, 0.2], [0.2, 0.8], [1.8, 0.1], [-0.9, 1.9], [1.3, 2.0]] as [number, number][]) { G.add(cyl(0.42, 0.42, 0.04, col("barTable", "#1a1a22"), x, 0.74, z, 24)); G.add(cyl(0.04, 0.06, 0.72, CHROME(), x, 0.37, z, 8)); for (let k = 0; k < 2; k++) G.add(cyl(0.035, 0.03, 0.12, new THREE.MeshBasicMaterial({ color: new THREE.Color(k ? 1.6 : 0.4, k ? 0.5 : 1.2, k ? 1.0 : 1.5), transparent: true, opacity: 0.8 }), x + 0.15 * (k ? 1 : -1), 0.82, z + 0.08, 10)); const cnd = sph(0.03, glow([3, 1.8, 0.6]), x, 0.8, z - 0.1); cnd.layers.set(NOINK); G.add(cnd); }
  bx(3.0, 0, -2.5, 3.5, 1.05, 2.5, col("barCounter", "#5a2a3a")); bx(2.95, 1.05, -2.5, 3.5, 1.1, 2.5, BRASS());
  for (let i = 0; i < 14; i++) { const bt = cyl(0.04, 0.045, 0.28, new THREE.MeshBasicMaterial({ color: new THREE.Color(...([[1.6, 0.4, 0.6], [0.4, 1.4, 0.8], [1.5, 1.1, 0.3], [0.5, 0.8, 1.6]][i % 4] as [number, number, number])) }), 3.4, 1.62 + (i % 2) * 0.45, -2.2 + i * 0.32, 8); bt.layers.set(NOINK); G.add(bt); }
  bx(3.38, 1.45, -2.5, 3.5, 1.48, 2.5, wall); bx(3.38, 1.9, -2.5, 3.5, 1.93, 2.5, wall);
  return { sign, ball, lyrics, micStand: ms };
};

// ---------------- the mugshot wall (shots 25-26): height lines on blue-grey, a bright flash ----------------
export const buildMug = (R: THREE.Object3D, b: Batch, O: V3) => {
  const G = new THREE.Group(); G.position.set(...O); R.add(G);
  const chart = ctex("heightChart", 512, 1024, (g) => { g.fillStyle = "#8aa0b4"; g.fillRect(0, 0, 512, 1024); g.fillStyle = "#1c2430"; g.font = "bold 34px 'Liberation Sans', sans-serif"; g.textAlign = "left";
    for (let i = 0; i <= 24; i++) { const y = 1024 - i * 40, ft = 4 + Math.floor(i / 6) * 0.5; g.fillRect(0, y - (i % 2 ? 1 : 2), 512, i % 2 ? 2 : 4); if (i % 3 === 0 && i > 0) { const inch = i * 3; g.fillText(`${Math.floor((36 + inch) / 12)}'${(36 + inch) % 12}"`, 12, y - 8); } void ft; } });
  { const w = mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshLambertMaterial({ map: (() => { const t = chart.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); t.needsUpdate = true; return t; })() }), 0, 4 * 0.5 * 1.0 + 0, -1.2, false); w.scale.y = 0.5; w.position.y = 2.0; G.add(w); }
  { const fl = new THREE.PlaneGeometry(6, 5); fl.rotateX(-Math.PI / 2); G.add(mesh(fl, col("mugFloor", "#5a6470"), 0, 0.002, 1, false)); }
  b.add(boxGeo(V(O[0] - 3, 0, O[2] - 1.25), V(O[0] + 3, 0.1, O[2] - 1.18)), col("mugSkirt", "#3a4450"));
};
