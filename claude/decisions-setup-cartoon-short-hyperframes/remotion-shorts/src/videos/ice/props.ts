// Everything specific to the Tudor story that is not a character: ground, quays, the brig, ice blocks, the coat, rooms,
// cutaways, printed pages. pose(id, t) only moves or swaps what the story changes (pure function of shot + time).
import * as THREE from "three";
import { Kit, V, lam, prop, house, boxGeo, sightSet, Ray } from "./build";
import { ctex, stoneHD, planksHD, grassHD, rng } from "./paint";
import { NOINK } from "./ink";
import { FPS, SHORE, SHIP_B, SHIP_M, HOIST, BLOCK_M, TUDOR_M, CELL, WORK, COAT, HOLD, HOUSE, STORE, SHOP, RICH, CAL, POND, CUE, GAZETTE, MAP, MAP2, LEDGER, QUOTE, OLDPAPER, W, clamp01, segT, V3 } from "./story";

const shadow = (o: THREE.Object3D) => { o.traverse((c) => { c.castShadow = true; c.receiveShadow = true; }); return o; };
const col = (key: string, color: string) => lam(key, () => ({ color }));
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = h / 2, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 12) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
const group = (p: V3 | [number, number, number], ...kids: THREE.Object3D[]) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); g.add(...kids); return g; };

// ---------------- painted textures ----------------
const snowHD = () => ctex("snowHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#f4f7fb"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(170,190,225,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 110, 12 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(150,170,205,0.22)"; g.lineWidth = 4; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + r() * 90, y + (r() - 0.5) * 20); g.stroke(); }
});
const sandHD = () => ctex("sandMar", 1024, 1024, (g, r) => {
  g.fillStyle = "#ecd39c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,110,60,0.10)" : "rgba(255,245,215,0.16)"; g.fillRect(r() * 1024, r() * 1024, 3, 2); }
});
const dirtHD = () => ctex("dirtCal", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9a26e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,66,40,0.14)" : "rgba(235,215,180,0.14)"; g.fillRect(r() * 1024, r() * 1024, 4, 3); }
});
/** near-opaque toon ice: pale blue, whiter top, a few cracks and a diagonal highlight (no transparency: ink and DOF stay clean) */
const iceTex = () => ctex("iceHD", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#e4f6fd"); gr.addColorStop(0.55, "#bfe6f5"); gr.addColorStop(1, "#9fd4ec");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(150, 0); g.lineTo(0, 240); g.lineTo(0, 70); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineCap = "round";
  for (let i = 0; i < 7; i++) { g.lineWidth = 2 + r() * 3; let x = 80 + r() * 350, y = 60 + r() * 380; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 90; y += 20 + r() * 50; g.lineTo(x, y); } g.stroke(); }
});
const coatTex = () => ctex("coatFront", 512, 512, (g) => {
  g.fillStyle = "#7a4a2e"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#5e3621"; g.beginPath(); g.moveTo(120, 0); g.lineTo(256, 210); g.lineTo(392, 0); g.fill();               // lapels
  g.fillStyle = "#8e5a3a"; g.beginPath(); g.moveTo(60, 0); g.lineTo(256, 250); g.lineTo(190, 300); g.lineTo(20, 60); g.fill(); g.beginPath(); g.moveTo(452, 0); g.lineTo(256, 250); g.lineTo(322, 300); g.lineTo(492, 60); g.fill();
  g.strokeStyle = "#3a2214"; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 240); g.lineTo(256, 512); g.stroke();
  for (const y of [300, 380, 460]) { g.fillStyle = "#e0c25a"; g.beginPath(); g.arc(285, y, 15, 0, 7); g.fill(); g.strokeStyle = "#3a2214"; g.lineWidth = 5; g.stroke(); }
  for (const x of [50, 350]) { g.strokeStyle = "#3a2214"; g.lineWidth = 7; g.strokeRect(x, 390, 112, 60); }
});
const SERIF = "bold %px 'Liberation Serif','DejaVu Serif',serif";
const font = (n: number) => SERIF.replace("%", String(n));
const lines = (g: CanvasRenderingContext2D, r: () => number, x: number, y0: number, y1: number, w: number, c = "rgba(60,48,34,0.55)") => {
  for (let y = y0; y < y1; y += 26) { g.fillStyle = c; g.fillRect(x, y, w * (0.72 + 0.28 * r()), 9); }
};
const pageBase = (g: CanvasRenderingContext2D, r: () => number, bg: string, W_ = 700, H_ = 1240) => {
  g.fillStyle = bg; g.fillRect(0, 0, W_, H_);
  for (let i = 0; i < 2500; i++) { g.fillStyle = "rgba(120,90,50,0.05)"; g.fillRect(r() * W_, r() * H_, 3, 3); }
};
const gazette = (key: string, bg: string, stamp: boolean, r0 = 3) => ctex(key, 700, 1240, (g) => {
  const r = rng(r0); pageBase(g, r, bg);
  g.fillStyle = "#2a2118"; g.textAlign = "center"; g.font = font(68); g.fillText("BOSTON GAZETTE", 350, 110);
  g.fillRect(40, 132, 620, 6); g.font = font(30); g.fillText("February, 1806", 350, 176); g.fillRect(40, 192, 620, 3);
  lines(g, r, 40, 220, 400, 290); lines(g, r, 370, 220, 400, 290);
  g.strokeStyle = "#2a2118"; g.lineWidth = 5; g.strokeRect(40, 420, 620, 390);
  if (stamp) { g.fillStyle = "#2a2118"; g.font = font(124); g.fillText("NO JOKE.", 350, 570); }
  lines(g, r, 70, stamp ? 620 : 470, 790, 560);
  lines(g, r, 40, 840, 1200, 290); lines(g, r, 370, 840, 1200, 290);
});
const quoteTex = (hi: boolean) => ctex("quote" + hi, 700, 1240, (g) => {
  const r = rng(9); pageBase(g, r, "#efe6cf");
  lines(g, r, 50, 90, 400, 600);
  g.textAlign = "left";
  g.font = font(74);
  const QL = ["the public", "requires to be", "habituated to it"];
  if (hi) { g.fillStyle = "#ffe36b"; QL.forEach((l, i) => g.fillRect(36, 462 + i * 108, g.measureText(l).width + 28, 100)); }
  g.fillStyle = "#2a2118";
  g.fillText("the public", 50, 526); g.fillText("requires to be", 50, 634); g.fillText("habituated to it", 50, 742);
  lines(g, r, 50, 800, 1190, 600);
});
const blobLand = (g: CanvasRenderingContext2D, pts: number[][], c: string) => {
  g.fillStyle = c; g.strokeStyle = "#4a3a22"; g.lineWidth = 6; g.beginPath();
  pts.forEach(([u, v], i) => { const [a, b] = pts[(i + 1) % pts.length]; const mx = ((u + a) / 2) * 700, my = ((v + b) / 2) * 1240; if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(u * 700, v * 1240, mx, my); });
  const [u0, v0] = pts[0], [a0, b0] = pts[1]; g.quadraticCurveTo(u0 * 700, v0 * 1240, ((u0 + a0) / 2) * 700, ((v0 + b0) / 2) * 1240);
  g.closePath(); g.fill(); g.stroke();
};
/** painted world map (route points in cast.ts use the same page coordinates): the Americas left, Africa middle, India right */
const mapTex = (key = "mapHD", labels: [string, number, number][] = [["Boston", 0.02, 0.165], ["Havana", 0.03, 0.31], ["Calcutta", 0.75, 0.19]]) => ctex(key, 700, 1240, (g, r) => {
  g.fillStyle = "#a9d3e0"; g.fillRect(0, 0, 700, 1240);
  for (let i = 0; i < 90; i++) { g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; const x = r() * 700, y = r() * 1240; g.beginPath(); g.arc(x, y, 14, 3.5, 5.6); g.stroke(); }
  const L = "#e4cf95";
  blobLand(g, [[0, 0.02], [0.2, 0], [0.26, 0.13], [0.2, 0.2], [0.17, 0.29], [0.13, 0.33], [0.06, 0.36], [0, 0.34]], L);   // North America
  blobLand(g, [[0.13, 0.42], [0.25, 0.44], [0.32, 0.51], [0.26, 0.64], [0.2, 0.78], [0.15, 0.78], [0.13, 0.6]], L);          // South America
  blobLand(g, [[0.44, 0.2], [0.62, 0.2], [0.68, 0.34], [0.73, 0.42], [0.66, 0.54], [0.6, 0.7], [0.55, 0.76], [0.5, 0.62], [0.44, 0.45], [0.38, 0.38], [0.38, 0.27]], L); // Africa
  blobLand(g, [[0.68, 0.02], [1, 0.02], [1, 0.3], [0.9, 0.33], [0.85, 0.42], [0.8, 0.33], [0.72, 0.28], [0.67, 0.14]], L);  // Asia + India
  blobLand(g, [[0.17, 0.335], [0.23, 0.33], [0.25, 0.35], [0.19, 0.355]], L);                                                 // Cuba
  g.setLineDash([26, 18]); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0.5 * 1240); g.lineTo(700, 0.5 * 1240); g.stroke(); g.setLineDash([]); // the equator
  g.fillStyle = "#2a2118"; g.textAlign = "left"; g.font = font(40);
  labels.forEach(([l, u, v]) => g.fillText(l, u * 700, v * 1240));
});
const ledgerTex = () => ctex("ledgerHD", 700, 1240, (g, r) => {
  pageBase(g, r, "#f3ecd8");
  g.strokeStyle = "rgba(90,120,170,0.35)"; g.lineWidth = 2; for (let y = 60; y < 1240; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(700, y); g.stroke(); }
  g.strokeStyle = "rgba(200,60,60,0.5)"; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, 1240); g.stroke();
  g.fillStyle = "#2a2118"; g.textAlign = "center"; g.font = font(58); g.fillText("Profits", 215, 1060); g.fillText("Debts", 495, 1060);
});
const skyWall = () => ctex("tropicWall", 768, 1280, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1280); gr.addColorStop(0, "#f69a4a"); gr.addColorStop(0.5, "#fbc26a"); gr.addColorStop(1, "#ffdf95");
  g.fillStyle = gr; g.fillRect(0, 0, 768, 1280);
  const cx = 384, cy = 330;
  g.fillStyle = "rgba(255,240,170,0.45)"; for (let i = 0; i < 20; i += 2) { const a0 = (i / 20) * Math.PI * 2, a1 = ((i + 1) / 20) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 1400, cy + Math.sin(a0) * 1400); g.lineTo(cx + Math.cos(a1) * 1400, cy + Math.sin(a1) * 1400); g.fill(); }
  g.fillStyle = "#fff0a8"; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill();
});
const unlit = (map: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, fog: false })); m.rotation.y = Math.PI; m.layers.set(NOINK); return m; };

// ---------------- builders ----------------
const iceM = () => lam("iceHD", () => ({ map: iceTex() }));
export const iceBlock = (w: number, h: number, d: number) => shadow(box(w, h, d, iceM()));
/** the gag prop: coat + sleeves + scarf, sized for a block w x h x d standing on its base */
const coatOn = (w: number, h: number, d: number) => {
  const front = lam("coatFront", () => ({ map: coatTex() })), cloth = col("coatCloth", "#7a4a2e"), red = col("scarf", "#d9352b");
  const H = h * 0.76, m = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, H, d + 0.08), [cloth, cloth, cloth, cloth, cloth, front]);
  m.position.y = H / 2 - 0.02; // the buttoned front (face 5, -z) faces the lens
  const sl = (s: number) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, H * 0.72, 6, 14), cloth); a.position.set(s * (w / 2 + 0.17), H * 0.52, -0.1); a.rotation.z = s * 0.05; return a; };
  const sc = box(w + 0.2, 0.24, d + 0.2, red, 0, H + 0.08, 0);
  const tail = box(0.28, 0.72, 0.09, red, -w * 0.18, H - 0.3, -(d / 2 + 0.11));
  return shadow(group([0, 0, 0], m, sl(-1), sl(1), sc, tail));
};
const hullGeo = (L: number, Bm: number, H: number, k0: number, y0: number, y1: number) => {
  const s = new THREE.Shape(); const hl = L / 2, b = Bm / 2;
  s.moveTo(-hl, -b * 0.8); s.bezierCurveTo(-hl * 0.5, -b * 1.05, hl * 0.25, -b * 1.1, hl * 0.55, -b * 0.82); s.quadraticCurveTo(hl * 0.85, -b * 0.42, hl, 0);
  s.quadraticCurveTo(hl * 0.85, b * 0.42, hl * 0.55, b * 0.82); s.bezierCurveTo(hl * 0.25, b * 1.1, -hl * 0.5, b * 1.05, -hl, b * 0.8); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, steps: 3, curveSegments: 14 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = clamp01((y + 1.2) / H), k = k0 + (1 - k0) * u; p.setZ(i, p.getZ(i) * k); p.setY(i, y + 0.42 * (x / hl) ** 2 * u); }
  g.computeVertexNormals(); return g;
};
const sailGeo = (w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h, 12, 8), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getY(i) / (h / 2); p.setZ(i, 0.75 * (1 - u * u) * (1 - v * v * 0.4)); } g.computeVertexNormals(); return g; };
/** a simplified brig: hull along x, two masts, braced square sails so they read from the quay */
const brig = () => {
  const wood = col("hullWood", "#6b432a"), band = col("hullBand", "#e9dcb6"), deck = col("deckWood", "#b98a55"), spar = col("spar", "#4f3421"), canvas = lam("sail", () => ({ color: "#f3e9d2", side: THREE.DoubleSide }));
  const G = new THREE.Group(), H = 4.3;
  G.add(new THREE.Mesh(hullGeo(23, 6.4, H, 0.68, -1.2, 2.2), wood), new THREE.Mesh(hullGeo(23.1, 6.5, H, 0.68, 2.2, 2.75), band), new THREE.Mesh(hullGeo(23, 6.4, H, 0.68, 2.75, 3.1), wood));
  const d = box(19, 0.1, 5.2, deck, -1, 3.0, 0); G.add(d);
  const castle = box(4.4, 1.1, 4.6, wood, -8.2, 3.6, 0); G.add(castle);
  for (const [x, h] of [[4.4, 19], [-3.4, 20.5]] as const) {
    const m = cyl(0.14, 0.26, h, spar); m.position.set(x, 2.8 + h / 2, 0); G.add(m);
    for (const [y, w, sh] of [[9.2, 9.6, 4.6], [13.5, 7.8, 3.7], [17.0, 6.0, 2.8]] as const) {
      const pivot = new THREE.Group(); pivot.position.set(x, y, 0); pivot.rotation.y = 0.82;   // braced round: broad to the quay
      const yard = cyl(0.08, 0.1, w + 0.8, spar); yard.rotation.z = Math.PI / 2; yard.position.y = sh / 2;
      const sail = new THREE.Mesh(sailGeo(w, sh), canvas); sail.rotation.y = 0;
      pivot.add(yard, sail); G.add(pivot);
    }
  }
  const bow = cyl(0.06, 0.15, 8, spar); bow.rotation.z = -1.2; bow.position.set(14, 4.8, 0); G.add(bow);
  const rope = col("rope", "#3a2c20");
  const line = (a: THREE.Vector3, b: THREE.Vector3) => { const L = a.distanceTo(b), m = cyl(0.025, 0.025, L, rope, 5); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); G.add(m); };
  for (const x of [4.4, -3.4]) for (const s of [-1, 1]) { line(V(x, 19, 0), V(x + 3.5, 3.1, s * 2.7)); line(V(x, 19, 0), V(x - 3.5, 3.1, s * 2.7)); }
  line(V(4.4, 21, 0), V(17.6, 6.6, 0));
  return shadow(G);
};
const palm = (seed: number, h = 7.5) => {
  const r = rng(seed), bark = col("palmBark", "#9a7b58"), leaf = lam("palmLeaf", () => ({ color: "#3f9a4a", side: THREE.DoubleSide }));
  const lean = (r() - 0.5) * 1.6, c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(lean * 0.3, h * 0.4, 0), V(lean * 0.8, h * 0.8, 0), V(lean * 1.3, h, 0)]);
  const G = new THREE.Group(); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.17, 8), bark));
  const top = c.getPoint(1);
  for (let i = 0; i < 8; i++) {
    const g = new THREE.PlaneGeometry(0.85, 3.4, 1, 7); g.translate(0, 1.7, 0); const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) { const u = p.getY(k) / 3.4; p.setX(k, p.getX(k) * (1 - u ** 2)); p.setZ(k, -u * u * 1.9); }
    g.rotateX(Math.PI / 2.2); g.computeVertexNormals();
    const f = new THREE.Mesh(g, leaf); f.position.copy(top); f.rotation.y = (i / 8) * Math.PI * 2 + r(); G.add(f);
  }
  return shadow(G);
};
/** a room you look into along +z: floor, back wall (z = back), side walls */
const room = (o: V3, w: number, back: number, h: number, floor: THREE.Material, wall: THREE.Material) => {
  const g = group(o);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, back + 12).rotateX(-Math.PI / 2), floor); f.position.set(0, 0.02, back / 2 - 6);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), wall); b.position.set(0, h / 2, back);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(back + 12, h).rotateY(-Math.PI / 2), wall); l.position.set(w / 2, h / 2, back / 2 - 6);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(back + 12, h).rotateY(Math.PI / 2), wall); r.position.set(-w / 2, h / 2, back / 2 - 6);
  g.add(f, b, l, r);
  return shadow(g);
};
const texM = (key: string, make: () => THREE.Texture, k = 1) => lam(key, () => { const t = make(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 16; return { map: t }; });

export class Props {
  hoist = iceBlock(2.6, 2.2, 2.2); rope!: THREE.Mesh;
  melt = iceBlock(1.5, 1.7, 1.4); puddle!: THREE.Mesh;
  stageBlock = iceBlock(1.5, 1.7, 1.4); stageCoat = coatOn(1.5, 1.7, 1.4);
  marBlock = iceBlock(1.5, 1.7, 1.4); marCoat = coatOn(1.5, 1.7, 1.4);
  bars = new THREE.Group();
  rice!: THREE.Mesh; chaff!: THREE.Mesh; benchBlock = iceBlock(0.95, 0.95, 0.95); coalM = col("coalBlock", "#26262c");
  dust: THREE.Mesh[] = []; bark!: THREE.Mesh; hay: THREE.Mesh[] = []; pile: THREE.Mesh[] = [];
  outer = new THREE.Group(); inner = new THREE.Group(); fill = new THREE.Group(); roofScarf!: THREE.Object3D;
  stamp!: THREE.Mesh; hi!: THREE.Mesh; old!: THREE.Mesh; barP!: THREE.Mesh; barD!: THREE.Mesh;
  coins: THREE.InstancedMesh; glass = new THREE.Group(); saleSign!: THREE.Object3D;
  constructor(R: THREE.Object3D, kit: Kit, rays: Ray[]) {
    sightSet(rays);
    const rep = (t: THREE.Texture, k: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 16; return t; };
    const snow = lam("snowM", () => ({ map: rep(snowHD(), 1) })), sand = lam("sandM", () => ({ map: rep(sandHD(), 1) })), dirt = lam("dirtM", () => ({ map: rep(dirtHD(), 1) }));
    const planks = lam("planksM", () => ({ map: rep(planksHD(), 1) })), stone = lam("stoneM", () => ({ map: rep(stoneHD("quayHD"), 1) }));
    const ground = (x0: number, x1: number, z0: number, z1: number, m: THREE.Material, tile: number, y = 0) => {
      const g = new THREE.BufferGeometry(), u = (x1 - x0) / tile, v = (z1 - z0) / tile;
      g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, v, u, v, u, 0, 0, v, u, 0, 0, 0], 2));
      const q = new THREE.Mesh(g, m); q.receiveShadow = true; R.add(q);
    };
    ground(-900, 200, -160, SHORE, snow, 14); ground(200, 620, -160, SHORE, sand, 12); ground(620, 1000, -160, SHORE, dirt, 12);
    ground(-1000, 1000, -800, -160, lam("farFloor", () => ({ map: grassHD() })), 8);
    // quay edges: a dressed stone wall dropping to the water, bollards
    for (const [x0, x1] of [[-200, 200], [200, 620], [620, 1000]]) R.add(shadow(box(x1 - x0, 1.6, 1.2, stone, (x0 + x1) / 2, -0.75, SHORE - 0.6)));
    const iron = col("bollard", "#3a3d47");
    for (const x of [-6, 9, 22, 390, 408]) { const b = cyl(0.17, 0.2, 0.8, iron); b.position.set(x, 0.4, SHORE - 1.0); R.add(shadow(b)); }
    ground(380, 430, 22, SHORE, planks, 6, 0.02);
    // the brig, twice
    R.add(group(SHIP_B, brig()), group(SHIP_M, brig()));
    // Boston: warehouses along the quay, screen left; a far shore
    for (let i = 0; i < 6; i++) house(batchless, 22 + (i % 2) * 2, 2 + i * 10.5, -Math.PI / 2, 9.5, 9, 7 + (i % 3) * 1.6, (i * 3) % 8, 0);
    const hill = (x: number, z: number, rx: number, ry: number, m: THREE.Material) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), m); s.scale.set(rx, ry, 30); s.position.set(x, -1, z); R.add(s); };
    hill(-40, 300, 170, 26, col("farSnow", "#cbd9ea")); hill(160, 340, 140, 18, col("farSnow", "#cbd9ea"));
    // crates and a stack of blocks on the Boston quay
    for (const [dx, dz, s] of [[0.9, 0.3, 1], [-0.75, 0.25, 1], [0.1, -1.3, 1], [2.5, -1.2, 0.8]] as const) { const b = iceBlock(1.5 * s, 1.3 * s, 1.3 * s); b.position.set(HOIST[0] + dx, 0.65 * s, HOIST[2] + dz - 2.5); R.add(b); }
    R.add(this.hoist, (this.rope = cyl(0.025, 0.025, 1, col("rope", "#3a2c20"), 5)));
    // Martinique: pastel houses screen left, palms, the block + its puddle
    for (let i = 0; i < 5; i++) house(batchless, 422 + (i % 2) * 2, 2 + i * 10.5, -Math.PI / 2, 9.5, 9, 6 + (i % 2) * 2, (i * 5 + 1) % 8, 0);
    for (const [x, z, h] of [[394, 33, 8], [391, 26, 7], [388, 35, 9], [414, 24, 7.5], [376, 30, 8]] as const) { const p = palm(x + z, h); p.position.set(x, 0, z); R.add(p); }
    hill(380, 330, 150, 44, col("farGreen", "#5fa86a"));
    this.melt.position.set(BLOCK_M[0], 0.85, BLOCK_M[2]); R.add(this.melt);
    this.puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), lam("puddleM", () => ({ color: "#a9dcf0" })));
    this.puddle.position.set(BLOCK_M[0], 0.035, BLOCK_M[2] - 0.15); this.puddle.receiveShadow = true; this.puddle.layers.set(NOINK); R.add(this.puddle);
    this.marBlock.position.set(BLOCK_M[0], 0.85, BLOCK_M[2]); this.marCoat.position.set(BLOCK_M[0], 0, BLOCK_M[2]); R.add(this.marBlock, this.marCoat);
    // ---- the cell ----
    const cellStone = col("cellWall", "#4a4d5e"), cellFloor = col("cellFloor", "#5c5a62");
    R.add(room(CELL, 6, 3.2, 6, cellFloor, cellStone));
    const win = unlit(ctex("cellWin", 256, 256, (g) => { g.fillStyle = "#cfe6ff"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#1f2029"; for (let x = 40; x < 256; x += 60) g.fillRect(x, 0, 16, 256); }), 1.1, 1.1);
    win.position.set(CELL[0] + 1.1, 3.15, CELL[2] + 3.15); R.add(win);
    const barM = col("barIron", "#1f2029");
    for (let i = -4; i <= 4; i++) { const b = cyl(0.03, 0.03, 5.2, barM, 8); b.position.set((i + 0.5) * 0.56, 2.6, 0); this.bars.add(b); }
    for (const y of [0.9, 3.6]) { const c = box(4.6, 0.07, 0.07, barM, 0, y, 0); this.bars.add(c); }
    this.bars.position.set(CELL[0], 0, CELL[2] - 0.9); shadow(this.bars); R.add(this.bars);
    // ---- the workshop ----
    R.add(room(WORK, 7, 2.6, 6, planks, lam("workWall", () => ({ map: rep(stoneHD("workHD", ["#b98a62", "#a67a55", "#c49a70", "#a9805a"], "#6b4d36"), 1) }))));
    const bench = col("bench", "#8a5f3b");
    const top = box(2.5, 0.14, 1.4, bench, WORK[0] + 0.45, 0.86, WORK[2] + 0.5); R.add(shadow(top));
    for (const [dx, dz] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]]) R.add(shadow(box(0.14, 0.82, 0.14, bench, WORK[0] + 0.45 + dx, 0.41, WORK[2] + 0.5 + dz)));
    this.benchBlock.position.set(WORK[0] + 0.45, 1.4, WORK[2] + 0.5); R.add(this.benchBlock);
    const mound = (c: string, key: string) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), col(key, c)); m.position.set(WORK[0] + 0.45, 0.93, WORK[2] + 0.5); m.castShadow = true; R.add(m); return m; };
    this.rice = mound("#f3efe2", "riceM"); this.chaff = mound("#d9b24f", "chaffM");
    for (const [dx, sc, c] of [[-2.2, 0.8, "#c9b48a"], [-2.9, 1.0, "#b39a70"], [2.9, 0.9, "#c9b48a"]] as const) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), col("sack" + c, c)); s.scale.set(sc, sc * 1.25, sc); s.position.set(WORK[0] + dx, 0.55 * sc, WORK[2] + 1.8); R.add(shadow(s)); }
    // ---- the warm stage ----
    const wall = unlit(skyWall(), 11, 18); wall.position.set(COAT[0] + 0.5, 6, COAT[2] + 3.2); R.add(wall);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), col("stageFloor", "#e7a968")); fl.position.set(COAT[0], 0.02, COAT[2] - 3.5); fl.receiveShadow = true; R.add(fl);
    this.stageBlock.position.set(COAT[0] + 0.2, 0.85, COAT[2]); this.stageCoat.position.set(COAT[0] + 0.2, 0, COAT[2]); R.add(this.stageBlock, this.stageCoat);
    // ---- the hold, cut open ----
    R.add(room(HOLD, 8, 1.6, 16, col("holdFloor", "#8a6242"), lam("holdWall", () => ({ map: rep(planksHD(), 1) }))));
    const sdM = col("sawdust", "#e0b566"), barkM = col("barkM", "#7a4f2e"), hayM = col("hayM", "#e7cf63");
    for (let i = 0; i < 6; i++) { const b = iceBlock(1.1, 0.95, 0.9); b.position.set(HOLD[0] + (i % 3 - 1) * 1.28, 0.75 + Math.floor(i / 3) * 1.13, HOLD[2]); R.add(b); }
    for (const dx of [-0.64, 0.64]) { const s = box(0.18, 2.1, 0.9, sdM, HOLD[0] + dx, 1.3, HOLD[2]); s.castShadow = true; this.dust.push(s); R.add(s); }
    { const s = box(3.7, 0.18, 0.9, sdM, HOLD[0], 1.32, HOLD[2]); this.dust.push(s); R.add(s); }
    this.bark = box(5.2, 0.3, 1.5, barkM, HOLD[0], 0.17, HOLD[2]); R.add(shadow(this.bark));
    for (const [w, h, dx, y] of [[0.5, 2.9, -2.35, 1.75], [0.5, 2.9, 2.35, 1.75], [5.2, 0.5, 0, 3.0]] as const) { const m = box(w, h, 1.5, hayM, HOLD[0] + dx, y, HOLD[2]); m.castShadow = true; this.hay.push(m); R.add(m); }
    // ---- the ice house, cut open ----
    const brown = col("ihOuter", "#7d5a3c"), tan = col("ihInner", "#c9a877");
    const wallset = (g: THREE.Group, w: number, h: number, m: THREE.Material) => { g.add(box(0.3, h, 3.2, m, -w / 2, h / 2, 0), box(0.3, h, 3.2, m, w / 2, h / 2, 0), box(w, h, 0.3, m, 0, h / 2, 1.6)); };
    wallset(this.outer, 8, 5.2, brown); wallset(this.inner, 6.2, 4.6, tan);
    for (const [w, x] of [[0.6, -3.55], [0.6, 3.55]] as const) this.fill.add(box(w, 5, 3, sdM, x, 2.5, 0));
    const gable = new THREE.Mesh(new THREE.ConeGeometry(6.3, 2.4, 4).rotateY(Math.PI / 4), col("ihRoof", "#8a4a36")); gable.scale.z = 0.5; gable.position.y = 6.4;
    this.outer.add(gable);
    for (const g of [this.outer, this.inner, this.fill]) { shadow(g); g.position.set(HOUSE[0], 0, HOUSE[2]); R.add(g); }
    for (let i = 0; i < 12; i++) { const b = iceBlock(1.25, 1.1, 1.4); b.position.set(HOUSE[0] + (i % 4 - 1.5) * 1.33, 0.58 + Math.floor(i / 4) * 1.14, HOUSE[2] + 0.3); R.add(b); }
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), col("ihBack", "#cfe0ef")); fw.rotation.y = Math.PI; fw.position.set(HOUSE[0], 10, HOUSE[2] + 12); R.add(fw);
    const fg2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), col("ihGround", "#d9c49a")); fg2.position.set(HOUSE[0], 0.02, HOUSE[2]); fg2.receiveShadow = true; R.add(fg2);
    const scarf = shadow(group([HOUSE[0], 6.0, HOUSE[2] - 0.2], box(6.6, 0.42, 0.5, col("scarf", "#d9352b"), 0, 0, -1.4)));
    this.roofScarf = scarf; R.add(scarf);
    // ---- Calcutta: storage, shop, veranda ----
    const warm = col("calWall", "#e6c999");
    R.add(room(STORE, 12, 4.4, 8, col("calFloor", "#8c6a48"), warm));
    for (let i = 0; i < 36; i++) { const b = iceBlock(1.3, 1.0, 1.1); b.position.set(STORE[0] + (i % 6 - 2.5) * 1.33, 0.52 + Math.floor(i / 6) * 1.02, STORE[2] + 2.6); R.add(b); }
    R.add(room(SHOP, 7, 2.5, 6, col("calFloor", "#8c6a48"), warm));
    R.add(shadow(box(6.6, 0.82, 0.8, col("counter", "#8a6242"), SHOP[0], 0.41, SHOP[2] - 0.3)));
    for (let i = 0; i < 8; i++) { const b = iceBlock(1.0, 0.9, 0.8); b.position.set(SHOP[0] + (i % 4 - 1.5) * 1.05, 0.47 + Math.floor(i / 4) * 0.92, SHOP[2] + 1.8); R.add(b); }
    R.add(room(RICH, 18, 3, 6, col("richFloor", "#a97f4d"), col("richWall", "#efe1bf")));
    const coinM = col("coin", "#e2b93f");
    this.coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.055, 18), coinM, 240); this.coins.castShadow = true; this.coins.frustumCulled = false; R.add(this.coins);
    const calFloor = col("verandaFloor", "#d8c7a4");
    ground(CAL[0] - 30, CAL[0] + 30, 24, 36, calFloor, 6, 0.03);
    for (let i = -3; i <= 3; i++) { const c = cyl(0.26, 0.3, 4.6, col("column", "#f3ead6"), 16); c.position.set(CAL[0] + i * 3.4, 2.3, 35); R.add(shadow(c)); }
    R.add(shadow(box(30, 0.8, 0.6, col("column", "#f3ead6"), CAL[0], 5, 35)));
    for (const [x, z] of [[-6, 38], [5, 38.6], [12, 37]] as const) { const p = palm(x + z + 9, 8); p.position.set(CAL[0] + x, 0, z); R.add(p); }
    const table = shadow(group([CAL[0] + 0.1, 0, 31], (() => { const t = cyl(0.42, 0.42, 0.06, col("tableTop", "#7a5233"), 24); t.position.y = 0.92; return t; })(), (() => { const t = cyl(0.04, 0.05, 0.9, col("tableTop", "#7a5233")); t.position.y = 0.46; return t; })()));
    R.add(table);
    // ---- printed pages ----
    const PW = 1.75, PH = 3.1;
    const page = (o: V3, t: THREE.Texture) => { const m = unlit(t, PW, PH); m.position.set(...o); R.add(m); return m; };
    page(GAZETTE, gazette("gaz0", "#efe6cf", false)); this.stamp = page([GAZETTE[0], GAZETTE[1], GAZETTE[2] - 0.01], gazette("gaz1", "#efe6cf", true));
    page(MAP, mapTex()); page(MAP2, mapTex("mapPlan", [["Boston", 0.02, 0.165], ["Caribbean", 0.03, 0.408]])); page(LEDGER, ledgerTex());
    page(QUOTE, quoteTex(false)); this.hi = page([QUOTE[0], QUOTE[1], QUOTE[2] - 0.01], quoteTex(true));
    page(OLDPAPER, gazette("old0", "#d8c48f", false)); this.old = page([OLDPAPER[0], OLDPAPER[1], OLDPAPER[2] - 0.01], gazette("old1", "#d8c48f", true));
    const bar = (c: string, x: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.rotation.y = Math.PI; m.layers.set(NOINK); m.position.set(LEDGER[0] + x, LEDGER[1], LEDGER[2] - 0.01); R.add(m); return m; };
    this.barP = bar("#54a24b", 0.34); this.barD = bar("#e0352b", -0.34);
    // ---- the frozen pond: a painted ice sheet with saw lines, snowy firs, a stack of cut blocks ----
    const pondTex = ctex("pondHD", 1024, 1024, (g, r) => {
      g.fillStyle = "#cfeaf6"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.4})`; g.lineWidth = 3 + r() * 5; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + r() * 150, y + (r() - 0.5) * 80); g.stroke(); }
      g.strokeStyle = "#7eb6d4"; g.lineWidth = 7; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(k * 205, 0); g.lineTo(k * 205, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 205); g.lineTo(1024, k * 205); g.stroke(); }
    });
    const sheet = new THREE.Mesh(new THREE.CircleGeometry(15, 64).rotateX(-Math.PI / 2), lam("pondM", () => ({ map: pondTex }))); sheet.position.set(POND[0], 0.03, POND[2] + 3); sheet.receiveShadow = true; R.add(sheet);
    for (let i = 0; i < 26; i++) { const a = Math.PI * (0.05 + (i / 25) * 0.9), d = 19 + (i % 3) * 3.5; const h = 6 + (i % 4) * 1.3, tr = group([POND[0] + Math.cos(a) * d * 1.2, 0, POND[2] + 3 + Math.sin(a) * d]); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.32 - k * 0.07), h * 0.42, 14), col("firGreen", "#3f6f62")); c.position.y = h * (0.3 + k * 0.24); tr.add(c); const w = new THREE.Mesh(new THREE.ConeGeometry(h * (0.2 - k * 0.04), h * 0.2, 14), col("firSnow", "#f4f7fb")); w.position.y = h * (0.42 + k * 0.24); tr.add(w); } R.add(shadow(tr)); }
    for (const [dx, dz, y] of [[-1.9, 1.6, 0.55], [-3.3, 1.6, 0.55], [-2.6, 1.7, 1.65]] as const) { const b = iceBlock(1.35, 1.1, 1.2); b.position.set(POND[0] + dx, y, POND[2] + dz); R.add(b); }
    // ---- the stand of the plan: a painted sign (unlit, a lit sign goes grey) ----
    const signTex = ctex("saleSign", 768, 512, (g) => { g.fillStyle = "#f6edd6"; g.fillRect(0, 0, 768, 512); g.strokeStyle = "#7a4a2e"; g.lineWidth = 22; g.strokeRect(14, 14, 740, 484); g.fillStyle = "#1f5f9e"; g.textAlign = "center"; g.font = font(150); g.fillText("WINTER", 384, 220); g.fillStyle = "#c0352b"; g.font = font(104); g.fillText("FOR SALE", 384, 390); });
    const sf = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: signTex })); sf.rotation.y = Math.PI; sf.position.set(0, 3.55, -0.05); sf.layers.set(NOINK);
    const postM = col("signPost", "#7a4a2e");
    const sign = group([BLOCK_M[0], 0, BLOCK_M[2] + 0.9], box(0.12, 3.0, 0.12, postM, 0.7, 1.5, 0), box(0.12, 3.0, 0.12, postM, -0.7, 1.5, 0), box(1.94, 1.32, 0.05, postM, 0, 3.55, 0.03), sf);
    shadow(sign); sf.castShadow = false; this.saleSign = sign; R.add(sign);
    sightSet([]);
    void kit; void prop; void boxGeo; void TUDOR_M; void SHIP_M;
  }

  pose(id: number, t: number) {
    const f = t * FPS;
    // hoist: the block rises beside the hull and swings out over the deck ("sailed it")
    const up = segT(t, 6, 66), swing = segT(t, 62, 100);
    const hx = HOIST[0] + 3.6 * swing, hz = HOIST[2] + 7.2 * swing, hy = 0.75 + 8.4 * up;
    this.hoist.visible = id === 1 || id === 2;
    this.hoist.position.set(hx, hy + 0.04 * Math.sin(t * 2.2), hz); this.hoist.rotation.y = 0.25 + 0.08 * Math.sin(t * 1.1);
    const a = V(hx, hy + 0.75, hz), b = V(HOIST[0] + 3.6, 15.4, SHIP_B[2]), L = a.distanceTo(b);
    this.rope.visible = this.hoist.visible; this.rope.scale.set(1, L, 1); this.rope.position.copy(a).add(b).multiplyScalar(0.5); this.rope.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    // melt: nothing until "heads", then the block sags and the puddle reaches his shoes
    const m = segT(t, W.heads, 540), m2 = segT(t, 540, 650), k = 1 - 0.5 * m - 0.14 * m2;
    this.melt.visible = id === 5;
    this.melt.scale.set(0.82 + 0.18 * k, k, 0.82 + 0.18 * k); this.melt.position.y = 0.85 * k;
    this.puddle.visible = id === 5 && m > 0.001;
    const pr = 0.75 + 1.65 * (m * 0.82 + m2 * 0.18); this.puddle.scale.set(pr, 1, pr * 0.75);
    this.marBlock.visible = id === 18 || id === 23 || id === 24; this.marCoat.visible = id === 18 || id === 24; this.marCoat.scale.y = id === 24 ? 0.74 : 1; // thumbnail: more of the ice shows above the scarf
    this.saleSign.visible = id === 18 || id === 24 || (id === 23 && f >= 3000 + CUE.winter - 2);
    this.saleSign.scale.setScalar(1);
    if (id === 23 && this.saleSign.visible) { const u = clamp01((f - (3000 + CUE.winter - 2)) / 5), s = u < 1 ? 0.7 + 0.5 * Math.sin((Math.PI / 2) * u) - 0.2 * u * u : 1; this.saleSign.scale.set(s, s, s); }
    // the cell door slams on "prison"
    this.bars.position.x = CELL[0] + 5.2 * (1 - segT(t, W.prison - 7, W.prison));
    // workshop: what the block is packed in
    const riceOn = id === 9 && f >= W.rice && f < W.wheat, chaffOn = id === 9 && f >= W.wheat && f < W.coal, coal = id === 9 && f >= W.coal;
    this.rice.visible = riceOn; this.chaff.visible = chaffOn;
    const popK = (f0: number) => { const u = clamp01((f - f0) / 5); return u < 1 ? 1 + 0.25 * Math.sin(Math.PI * u) - 0.3 * (1 - u) : 1; };
    if (riceOn) this.rice.scale.set(0.82 * popK(W.rice), 0.56 * popK(W.rice), 0.82 * popK(W.rice));
    if (chaffOn) this.chaff.scale.set(0.82 * popK(W.wheat), 0.56 * popK(W.wheat), 0.82 * popK(W.wheat));
    this.benchBlock.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.material = coal ? this.coalM : iceM(); });
    // the coat appears on the word; only the gag frame cuts in, no transition
    const coatOn_ = (id === 10 && f >= W.coat) || id === 12;
    this.stageCoat.visible = coatOn_;
    // hold: sawdust climbs between the blocks; bark goes under, hay around
    const sd = id === 11 ? segT(t, W.sawdust + 2, W.sawdust + 26) : 0;
    this.dust.forEach((d, i) => { d.visible = sd > 0.01; d.scale.y = i < 2 ? Math.max(0.01, sd) : 1; if (i < 2) d.position.y = 0.25 + 1.05 * sd; else d.visible = sd > 0.6; });
    const barkK = segT(t, W.bark, W.bark + 6), hayK = segT(t, W.hay, W.hay + 8);
    this.bark.visible = id === 11 && barkK > 0.01; this.bark.scale.x = Math.max(0.01, barkK);
    this.hay.forEach((h, i) => { h.visible = id === 11 && hayK > 0.01; if (i < 2) h.scale.y = Math.max(0.01, hayK); else h.scale.x = Math.max(0.01, hayK); });
    // ice house: outer wall, then the inner one, then the fill; the scarf last
    const iK = segT(t, W.double + 12, W.double + 18), oK = segT(t, W.double, W.double + 6);
    this.outer.scale.y = Math.max(0.01, oK); this.inner.scale.y = Math.max(0.01, iK); this.fill.visible = f > W.double + 18; this.roofScarf.visible = f > 1185;
    this.stamp.visible = f >= W.noJoke; { const u = clamp01((f - W.noJoke) / 4); const s = 1 + 0.12 * (1 - u); this.stamp.scale.set(s, s, 1); }
    this.hi.visible = f >= 1769; this.old.visible = f >= W.no;
    // ledger bars: profits climb, debts stay above them
    const P = segT(t, W.profits, W.profits + 16), D = 0.9 + 0.5 * segT(t, W.debts, W.debts + 14);
    this.barP.scale.y = Math.max(0.001, 0.8 * P); this.barP.position.y = LEDGER[1] - 0.72 + 0.4 * P;
    this.barD.scale.y = D; this.barD.position.y = LEDGER[1] - 0.72 + D / 2;
    // the coins pile up on "makes him rich"
    const M = new THREE.Matrix4(); let n = 0;
    const piles: [number, number, number][] = [[-0.5, 0.2, 18], [-0.05, 0.4, 34], [1.05, -0.1, 22], [1.4, 0.4, 36], [0.85, 0.7, 14], [-0.75, 0.7, 26]];
    piles.forEach(([dx, dz, c], i) => { const on = id === 17 ? segT(t, W.makes + 2 + i * 3, W.rich + 8 + i * 2) : 0; for (let j = 0; j < c; j++) { const vis = j < on * c; M.makeScale(vis ? 1 : 0, vis ? 1 : 0, vis ? 1 : 0).setPosition(RICH[0] + dx, 0.05 + j * 0.056, RICH[2] + dz); this.coins.setMatrixAt(n++, M); } });
    this.coins.count = n; this.coins.instanceMatrix.needsUpdate = true;
  }
}
// house() needs a Batch; one shared batch is built by World right after the constructor
import { Batch } from "./build";
export const batchless = new Batch();
