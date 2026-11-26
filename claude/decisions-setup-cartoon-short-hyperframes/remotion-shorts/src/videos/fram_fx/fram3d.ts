// Hero props of the Fram short, in real volume: the Fram (round "half walnut" hull, three masts, red deckhouse, canvas windmill),
// the Jeannette (steam barque, straighter sides, funnel), ice floes and pressure-ridge slabs, palms, lanterns.
// Ships are built along local +x (bow), deck up, waterline at y 0. Everything casts shadows; ink comes from the world pass.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lam } from "./build";
import { ctex, rng } from "./paint";

export const col = (key: string, color: string) => lam(key, () => ({ color }));
const sh = (o: THREE.Object3D) => { o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
export const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return sh(o); };
export const cy = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); return sh(o); };
/** a thin rope / spar between two points */
export const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), m);
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  o.castShadow = true; return o;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- painted hull planks ----------------
const hullTex = (key: string, base: string, seam: string) => ctex(key, 1024, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = seam; g.fillRect(0, y, 1024, 3); for (let x = (y / 32) % 2 ? 0 : 150; x < 1024; x += 300) g.fillRect(x, y, 3, 32); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 1024, r() * 512, 8 + r() * 30, 2); }
});
const deckTex = () => ctex("framDeck", 1024, 1024, (g, r) => {
  g.fillStyle = "#b08a5c"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 40) { g.fillStyle = "#6a4a2c"; g.fillRect(0, y, 1024, 3); g.fillStyle = r() < 0.5 ? "rgba(255,240,210,.08)" : "rgba(60,40,20,.08)"; g.fillRect(0, y + 3, 1024, 37); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = "rgba(60,40,20,0.08)"; g.fillRect(r() * 1024, r() * 1024, 20 + r() * 40, 1.5); }
});
const tex = (t: THREE.Texture, rx: number, ry: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

/** hull surface: stations along x, each a U section from keel to rail. halfB(x) half beam, depth below waterline D, freeboard F.
 *  `round` 1 = Fram bowl (width grows smoothly with height: the ice slides under), 0 = straight, near-vertical sides */
const hullGeo = (L: number, B: number, D: number, F: number, round: number, sharp: number) => {
  const NS = 40, NT = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const halfB = (u: number) => (B / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), sharp)), 0.5); // u in [-1, 1]
  for (let i = 0; i <= NS; i++) {
    const u = -1 + (2 * i) / NS, x = (u * L) / 2, b = Math.max(0.02, halfB(u)), keel = -D * (1 - 0.35 * u * u);
    for (let s = 0; s < 2; s++) for (let j = 0; j <= NT; j++) {
      const t = j / NT, th = (t * Math.PI) / 2;
      // round: half-width b*sin(th), height from keel up by (1-cos th); straight: width jumps out fast then rises vertically
      const w = round ? b * Math.sin(th) : b * Math.min(1, t * 4), y = round ? keel + (F - keel) * (1 - Math.cos(th)) : keel + (F - keel) * Math.max(0, (t - 0.12) / 0.88);
      pos.push(x, y, (s ? -1 : 1) * w); uv.push(x / 6, y / 1.5);
    }
  }
  const row = (NT + 1) * 2;
  for (let i = 0; i < NS; i++) for (let s = 0; s < 2; s++) for (let j = 0; j < NT; j++) {
    const a = i * row + s * (NT + 1) + j, b2 = a + row, c = b2 + 1, d = a + 1;
    if (s) idx.push(a, d, b2, b2, d, c); else idx.push(a, b2, d, d, b2, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // deck outline at y = F
  const shape = new THREE.Shape();
  for (let i = 0; i <= NS; i++) { const u = -1 + (2 * i) / NS, x = (u * L) / 2, b = halfB(u); if (i) shape.lineTo(x, b); else shape.moveTo(x, b); }
  for (let i = NS; i >= 0; i--) { const u = -1 + (2 * i) / NS, x = (u * L) / 2, b = halfB(u); shape.lineTo(x, -b); }
  const deck = new THREE.ShapeGeometry(shape); deck.rotateX(-Math.PI / 2); deck.scale(1, 1, -1); deck.translate(0, F, 0);
  { const p = deck.attributes.position, u2: number[] = []; for (let i = 0; i < p.count; i++) u2.push(p.getX(i) / 5, p.getZ(i) / 5); deck.setAttribute("uv", new THREE.Float32BufferAttribute(u2, 2)); }
  return { hull: g, deck, halfB };
};

export type Ship = { g: THREE.Group; rotor?: THREE.Object3D; masts: THREE.Object3D[]; hull: THREE.Mesh; L: number; B: number; F: number };

/** the Fram: 39 m x 11 m, freeboard ~2.4 m. `bare` = the hull on the slip without rig (shipyard) */
export const buildFram = (bare = false): Ship => {
  const L = 34, B = 11, D = 4.2, F = 2.5, g = new THREE.Group();
  const { hull, deck, halfB } = hullGeo(L, B, D, F, 1, 2.6);
  const hm = bare ? lam("framHullBare", () => ({ map: tex(hullTex("framHullB", "#c08a54", "#7a5230"), 1, 1) })) : lam("framHull", () => ({ map: tex(hullTex("framHullT", "#4e3628", "#21160f"), 1, 1) }));
  const hmesh = new THREE.Mesh(hull, hm); hmesh.material.side = THREE.DoubleSide; g.add(sh(hmesh));
  g.add(sh(new THREE.Mesh(deck, lam("framDeck", () => ({ map: tex(deckTex(), 1, 1) })))));
  // rail cap and a pale band under it, so the round belly reads against dark water
  const railM = col("framRail", "#d8c49a"), band = col("framBand", "#e8dcc0");
  for (const s of [-1, 1]) for (let i = 0; i < 24; i++) {
    const u0 = -1 + (2 * i) / 24, u1 = u0 + 2 / 24, a = V((u0 * L) / 2, F + 0.45, s * halfB(u0)), b = V((u1 * L) / 2, F + 0.45, s * halfB(u1));
    g.add(rod(a, b, 0.09, railM));
    g.add(rod(V(a.x, F - 0.25, a.z * 1.0), V(b.x, F - 0.25, b.z), 0.16, band));
    if (i % 2 === 0) g.add(rod(V(a.x, F, a.z), a, 0.05, railM));
  }
  if (bare) return { g, masts: [], hull: hmesh, L, B, F };
  // red deckhouse aft (Nansen), skylight, a small black funnel, boats in davits
  const red = col("framHouse", "#a8402e"), dark = col("framDark", "#1d1b22"), white = col("framWhite", "#ece4d0"), wood = col("framSpar", "#c8a46a");
  g.add(bx(9, 2.0, 6.2, red, -9, F + 1.0, 0)); g.add(bx(9.4, 0.18, 6.6, white, -9, F + 2.05, 0));
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) g.add(bx(0.7, 0.55, 0.06, col("winGlow", "#ffd88a"), -12 + k * 2, F + 1.2, s * 3.12));
  g.add(cy(0.38, 0.42, 3.2, dark, -5.2, F + 3.6, 0)); g.add(cy(0.44, 0.44, 0.2, white, -5.2, F + 5.1, 0));
  for (const s of [-1, 1]) { const bt = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), white); bt.scale.set(2.6, 0.45, 0.7); bt.position.set(-2, F + 2.0, s * 4.6); g.add(sh(bt)); g.add(rod(V(-3.2, F, s * 4.9), V(-3.2, F + 2.6, s * 4.7), 0.06, wood)); g.add(rod(V(-0.8, F, s * 4.9), V(-0.8, F + 2.6, s * 4.7), 0.06, wood)); }
  g.add(bx(3, 1.0, 3, red, 7, F + 0.5, 0)); // forward hatch house
  // three masts (schooner), fore yards, bowsprit, furled sails, shrouds and stays
  const masts: THREE.Object3D[] = [], sail = col("framSail", "#ece0c4"), rope = col("framRope", "#3a2a22");
  const MX = [10, 1.5, -13], MH = [22, 24, 18];
  MX.forEach((x, i) => {
    const m = new THREE.Group(); m.position.set(x, F, 0);
    m.add(cy(0.28, 0.2, MH[i], wood, 0, MH[i] / 2, 0)); m.add(cy(0.36, 0.36, 0.5, dark, 0, MH[i] * 0.62, 0));
    m.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 8, 8).rotateZ(Math.PI / 2), wood)).translateY(MH[i] * 0.3).translateX(-4));   // boom
    const furl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 7.4, 10).rotateZ(Math.PI / 2), sail); furl.position.set(-4, MH[i] * 0.3 + 0.55, 0); m.add(sh(furl));
    if (i === 0) for (const [y, w] of [[MH[i] * 0.55, 11], [MH[i] * 0.75, 8.5], [MH[i] * 0.92, 6]] as const) {
      m.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, w, 8).rotateX(Math.PI / 2), wood)).translateY(y));
      const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, w * 0.92, 10).rotateX(Math.PI / 2), sail); fs.position.set(0.25, y - 0.3, 0); m.add(sh(fs));
    }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.add(rod(V(-1.2 + k * 1.2, 0, s * (halfB((2 * x) / L) - 0.2)), V(0, MH[i] * 0.62, 0), 0.035, rope));
    g.add(m); masts.push(m);
  });
  g.add(rod(V(L / 2 - 1, F + 0.8, 0), V(L / 2 + 8, F + 4.5, 0), 0.22, wood)); // bowsprit
  g.add(rod(V(L / 2 + 8, F + 4.5, 0), V(MX[0], F + MH[0] * 0.92, 0), 0.04, rope));
  g.add(rod(V(MX[0], F + MH[0] * 0.95, 0), V(MX[1], F + MH[1] * 0.95, 0), 0.04, rope));
  g.add(rod(V(MX[1], F + MH[1] * 0.95, 0), V(MX[2], F + MH[2] * 0.95, 0), 0.04, rope));
  // the windmill (Nansen: canvas sails, port side of the fore deck): a lattice pole and a 4-sail rotor facing the bow
  const wm = new THREE.Group(); wm.position.set(5, F, 3.4);
  for (const [a, b] of [[V(-0.9, 0, -0.9), V(0, 9, 0)], [V(0.9, 0, -0.9), V(0, 9, 0)], [V(0, 0, 1.0), V(0, 9, 0)]] as const) wm.add(rod(a, b, 0.09, wood));
  for (let y = 2; y < 9; y += 2.2) wm.add(bx(1.6 * (1 - y / 10), 0.08, 0.08, wood, 0, y, 0));
  const rotor = new THREE.Group(); rotor.position.set(0.6, 9, 0);
  const canvasM = lam("windSail", () => ({ color: "#efe4c8", side: THREE.DoubleSide }));
  for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.x = (k * Math.PI) / 2; arm.add(bx(0.1, 4.2, 0.1, wood, 0, 2.1, 0)); const s2 = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.4), canvasM); s2.rotation.y = Math.PI / 2 + 0.25; s2.position.set(0, 2.4, 0.5); arm.add(sh(s2)); rotor.add(arm); }
  rotor.add(cy(0.25, 0.25, 0.5, dark, 0, 0, 0).rotateZ(Math.PI / 2));
  wm.add(rotor); g.add(wm);
  return { g, rotor, masts, hull: hmesh, L, B, F };
};

/** the Jeannette: steam barque, 44 m, straighter sides, a tall funnel. Pieces named for the crush. */
export const buildJeannette = (): Ship => {
  const L = 40, B = 8.5, D = 4.0, F = 2.6, g = new THREE.Group();
  const { hull, deck, halfB } = hullGeo(L, B, D, F, 0, 3.4);
  const hm = new THREE.Mesh(hull, lam("jeanHull", () => ({ map: tex(hullTex("jeanHullT", "#1e2230", "#0c0e16"), 1, 1), side: THREE.DoubleSide })));
  g.add(sh(hm)); g.add(sh(new THREE.Mesh(deck, lam("framDeck", () => ({ map: tex(deckTex(), 1, 1) })))));
  const white = col("jeanWhite", "#e8e2d6"), wood = col("framSpar", "#c8a46a"), dark = col("framDark", "#1d1b22"), rope = col("framRope", "#3a2a22"), sail = col("framSail", "#ece0c4");
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const u0 = -1 + (2 * i) / 20, u1 = u0 + 0.1; g.add(rod(V((u0 * L) / 2, F + 0.1, s * halfB(u0)), V((u1 * L) / 2, F + 0.1, s * halfB(u1)), 0.2, white)); }
  g.add(cy(0.7, 0.7, 6, dark, -2, F + 3, 0)); g.add(cy(0.75, 0.75, 0.4, col("jeanBand", "#c8a040"), -2, F + 5.2, 0));
  g.add(bx(6, 1.8, 4.5, white, -11, F + 0.9, 0));
  const masts: THREE.Object3D[] = [];
  [[12, 24], [1, 26], [-12, 20]].forEach(([x, h], i) => {
    const m = new THREE.Group(); m.position.set(x, F, 0); m.add(cy(0.26, 0.18, h, wood, 0, h / 2, 0));
    if (i < 2) for (const [y, w] of [[h * 0.5, 13], [h * 0.7, 10], [h * 0.88, 7]] as const) { m.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, w, 8).rotateX(Math.PI / 2), wood)).translateY(y)); const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, w * 0.9, 10).rotateX(Math.PI / 2), sail); fs.position.set(0.25, y - 0.3, 0); m.add(sh(fs)); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.add(rod(V(-1 + k, 0, s * (B / 2 - 0.3)), V(0, h * 0.6, 0), 0.035, rope));
    g.add(m); masts.push(m);
  });
  g.add(rod(V(L / 2 - 1, F + 0.8, 0), V(L / 2 + 9, F + 4, 0), 0.2, wood));
  // the US flag at the gaff (38 stars, 1879: drawn as a striped flag with a blue canton)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), new THREE.MeshBasicMaterial({ map: ctex("usFlag", 300, 180, (c) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#f4f1ea" : "#b8302a"; c.fillRect(0, i * 180 / 13, 300, 180 / 13 + 1); } c.fillStyle = "#26406e"; c.fillRect(0, 0, 130, 97); c.fillStyle = "#f4f1ea"; for (let i = 0; i < 30; i++) c.fillRect(8 + (i % 6) * 20, 8 + Math.floor(i / 6) * 18, 5, 5); }), side: THREE.DoubleSide }));
  fl.position.set(-21, F + 9, 0); g.add(fl); g.add(rod(V(-12, F + 6, 0), V(-21.5, F + 10, 0), 0.08, wood));
  return { g, masts, hull: hm, L, B, F };
};

// ---------------- ice ----------------
/** one floe: a jittered polygon extruded th metres, top at y 0; two groups: [0] top+bottom caps, [1] sides */
export const floeGeo = (seed: number, r: number, th: number, n = 9) => {
  const R = rng(seed), s = new THREE.Shape();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + R() * 0.3, rr = r * (0.65 + R() * 0.45); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.18, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, -th, 0);
  return g;
};
export const ICE_TOP = () => col("iceTop", "#f2f7fb");
export const ICE_SIDE = () => col("iceSide", "#8fc8e4");
export const iceMats = () => [ICE_TOP(), ICE_SIDE()];
/** a static field of floes around (cx, cz) in a ring r0..r1, merged per material. keep(x, z) false = leave water there */
export const iceField = (cx: number, cz: number, r0: number, r1: number, n: number, seed: number, keep: (x: number, z: number) => boolean = () => true) => {
  const R = rng(seed), tops: THREE.BufferGeometry[] = [], sides: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = r0 + (r1 - r0) * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (!keep(x, z)) continue;
    const rr = 2 + R() * (d < r0 + 40 ? 6 : 14), g = floeGeo(seed * 1000 + i, rr, 0.5 + R() * 0.7).toNonIndexed();
    g.translate(x, 0.12 + R() * 0.25, z); g.rotateY(0);
    // split by material group
    for (const gr of g.groups) { const part = new THREE.BufferGeometry(); for (const k of ["position", "normal", "uv"]) { const at = g.attributes[k] as THREE.BufferAttribute; part.setAttribute(k, new THREE.Float32BufferAttribute(Array.from(at.array).slice(gr.start * at.itemSize, (gr.start + gr.count) * at.itemSize), at.itemSize)); } (gr.materialIndex ? sides : tops).push(part); }
  }
  const out = new THREE.Group();
  if (tops.length) { const m = new THREE.Mesh(mergeGeometries(tops), ICE_TOP()); m.receiveShadow = true; m.castShadow = true; out.add(m); }
  if (sides.length) { const m = new THREE.Mesh(mergeGeometries(sides), ICE_SIDE()); m.receiveShadow = true; m.castShadow = true; out.add(m); }
  return out;
};
/** a tilted slab for pressure ridges: a thick plate, own mesh so it can move */
export const slab = (seed: number, w: number, h: number, th: number) => {
  const g = floeGeo(seed, 1, th, 8); g.scale(w, 1, h);
  const m = new THREE.Mesh(g, iceMats()); m.castShadow = true; m.receiveShadow = true; return m;
};

// ---------------- palms, a lantern ----------------
export const palm = (seed: number, h: number) => {
  const R = rng(seed), g = new THREE.Group(), bark = col("palmBark", "#8a6a48"), leaf = lam("palmLeaf", () => ({ color: "#3f9a4a", side: THREE.DoubleSide }));
  const lean = (R() - 0.5) * 0.5; let p = V(0, 0, 0);
  for (let i = 0; i < 6; i++) { const q = V(lean * (i + 1) * (i + 1) * 0.06 * h / 6, ((i + 1) * h) / 6, 0); g.add(rod(p, q, 0.22 - i * 0.02, bark)); p = q; }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + R(); const fr = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.9, 6, 1), leaf);
    const pp = fr.geometry.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) + 2.1; pp.setY(i, pp.getY(i) - 0.08 * x * x); pp.setX(i, x); }
    fr.geometry.computeVertexNormals(); fr.position.copy(p); fr.rotation.set(-0.2, a, -0.2); g.add(sh(fr)); }
  return g;
};
