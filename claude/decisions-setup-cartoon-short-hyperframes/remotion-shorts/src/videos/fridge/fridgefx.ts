// Drawings of the fridge short (Pen canvases, plum ink like the cast): the cat, cold mist and flakes, heat ripples,
// a heat star, sweat, steam, banknotes, crumbs, confetti, the X-ray insert.
import { Pen, INK } from "./toon";
type P2 = [number, number];
const cl = (x: number) => Math.max(0, Math.min(1, x));

/** the ginger cat, sitting, seen from the front (300 x 300 card, paws at the bottom centre).
 *  eyes 0 asleep, 1 open, 2 shocked (huge, fur bristling); ear 0..1 flattening; tail 0..1 swish phase */
export const fxCat = (p: Pen, eyes: number, tail: number) => {
  const O = "#f08a2c", OD = "#c8641e", W = "#fff4e2", shock = eyes === 2;
  const fur = shock ? 1.12 : 1;
  // tail behind
  const ta = -0.6 + 0.9 * Math.sin(tail * Math.PI * 2);
  p.line([[188, 250], [228, 236], [250 + 18 * Math.cos(ta), 200 + 30 * Math.sin(ta)]], O, 22);
  // body (a pear) with a white bib
  const body: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = (1 + (shock ? 0.06 * Math.sin(a * 11) : 0)) * fur; body.push([150 + Math.cos(a) * 62 * r * (Math.sin(a) > 0 ? 1.1 : 0.85), 205 + Math.sin(a) * 66 * r]); }
  p.poly(body, O, 8);
  p.poly([[128, 170], [172, 170], [166, 240], [134, 240]], W, 0);
  for (const s of [-1, 1]) p.ell(150 + s * 26, 266, 20, 11, W, 6); // paws
  // head
  const hx = 150, hy = 118 - (shock ? 10 : 0);
  for (const s of [-1, 1]) p.poly([[hx + s * 30, hy - 30], [hx + s * 58, hy - 72 - (shock ? 12 : 0)], [hx + s * 62, hy - 20]], O, 8); // ears
  for (const s of [-1, 1]) p.poly([[hx + s * 38, hy - 34], [hx + s * 54, hy - 58 - (shock ? 10 : 0)], [hx + s * 55, hy - 28]], "#f4a8a0", 0);
  const head: P2[] = []; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r = 1 + (shock ? 0.07 * Math.sin(a * 13) : 0); head.push([hx + Math.cos(a) * 64 * r, hy + Math.sin(a) * 52 * r]); }
  p.poly(head, O, 8);
  for (const s of [-1, 1]) p.stroke([[hx + s * 50, hy - 18], [hx + s * 40, hy - 6]], 5, OD); // stripes
  p.ell(hx, hy + 22, 26, 16, W, 0);
  // eyes
  if (eyes === 0) for (const s of [-1, 1]) p.arc(hx + s * 24, hy - 2, 12, 7, 20, 160, 6);
  else if (eyes === 1) for (const s of [-1, 1]) { p.ell(hx + s * 24, hy - 4, 11, 13, "#fff9d8", 5); p.ell(hx + s * 24, hy - 4, 3, 10, INK, 0); }
  else for (const s of [-1, 1]) { p.ell(hx + s * 26, hy - 8, 22, 26, "#ffffff", 6); p.dot(hx + s * 26, hy - 6, 5); }
  // nose, mouth, whiskers
  p.poly([[hx - 7, hy + 12], [hx + 7, hy + 12], [hx, hy + 19]], "#e8707a", 4);
  if (shock) p.ell(hx, hy + 34, 9, 12, "#5a1e28", 5); else { p.arc(hx - 7, hy + 22, 7, 6, 0, 160, 4); p.arc(hx + 7, hy + 22, 7, 6, 20, 180, 4); }
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) p.stroke([[hx + s * 30, hy + 18 + k * 6], [hx + s * (78 + (shock ? 16 : 0)), hy + 12 + k * 14]], 3);
};

/** a soft cold-mist puff (soft card, 256 x 256): white core, icy blue rim */
export const fxMist = (p: Pen, seed: number, a = 1) => {
  const g = p.g;
  for (let k = 0; k < 6; k++) {
    const x = 128 + 50 * Math.sin(seed * 3.1 + k * 1.7), y = 128 + 34 * Math.cos(seed * 2.3 + k * 2.1), r = 48 + 22 * Math.sin(seed + k);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(245,253,255,${0.8 * a})`); gr.addColorStop(0.6, `rgba(185,230,255,${0.45 * a})`); gr.addColorStop(1, "rgba(170,220,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
};
/** an ice flake that sparkles (120 x 120, cut-out) */
export const fxFlake = (p: Pen, v: number) => {
  const c = "#dff6ff";
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI + v * 0.4; p.line([[60 - 44 * Math.cos(a), 60 - 44 * Math.sin(a)], [60 + 44 * Math.cos(a), 60 + 44 * Math.sin(a)]], c, 9); }
  p.dot(60, 60, 9, "#ffffff");
};
/** heat ripples rising (soft card 200 x 400): 3 wavy orange-red strands, t = phase */
export const fxHeat = (p: Pen, t: number, a = 1) => {
  const g = p.g; g.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let y = 390; y > 10; y -= 6) { const x = 50 + k * 50 + 16 * Math.sin(y * 0.05 + t * 6 + k * 2); y === 390 ? g.moveTo(x, y) : g.lineTo(x, y); }
    const gr = g.createLinearGradient(0, 400, 0, 0); gr.addColorStop(0, `rgba(255,90,40,${0.75 * a})`); gr.addColorStop(0.6, `rgba(255,150,60,${0.45 * a})`); gr.addColorStop(1, "rgba(255,200,80,0)");
    g.strokeStyle = gr; g.lineWidth = 10; g.stroke();
  }
};
/** a hot star burst (cut-out 300 x 300): jagged orange star with a yellow core, t 0..1 grows then thins */
export const fxHotStar = (p: Pen, t: number) => {
  const n = 12, r1 = 60 + 90 * Math.min(1, t * 2), r0 = 26 + 20 * t, pts: P2[] = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 2.3)); pts.push([150 + Math.cos(a) * r, 150 + Math.sin(a) * r]); }
  p.poly(pts, t < 0.5 ? "#ffd23f" : "#ff8a2a", 8);
  p.ell(150, 150, r0 * 0.9, r0 * 0.9, "#fff6c0", 0);
};
/** a cold star burst (cut-out): spiky icy cyan */
export const fxColdStar = (p: Pen, t: number) => {
  const n = 10, r1 = 70 + 70 * Math.min(1, t * 2), r0 = 30, pts: P2[] = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + 0.2, r = i % 2 ? r0 : r1; pts.push([150 + Math.cos(a) * r, 150 + Math.sin(a) * r]); }
  p.poly(pts, "#9fe6ff", 8); p.ell(150, 150, 24, 24, "#ffffff", 0);
};
/** a fat sweat drop (100 x 100) */
export const fxDrop = (p: Pen) => { p.poly([[50, 6], [78, 56], [76, 80], [50, 94], [24, 80], [22, 56]], "#9fdcf5", 7); p.ell(40, 62, 8, 12, "#ffffff", 0); };
/** a speed/shock line fan around a face (soft-ish cut-out 400 x 400), t 0..1 */
export const fxShockLines = (p: Pen, t: number) => {
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.3, r0 = 120 + 30 * t, r1 = r0 + 40 + 30 * Math.sin(k * 3); p.line([[200 + Math.cos(a) * r0, 200 + Math.sin(a) * r0], [200 + Math.cos(a) * r1, 200 + Math.sin(a) * r1]], "#ffffff", 8); }
};
/** a soft coloured glow (soft card 300 x 300) */
export const fxGlowSoft = (p: Pen, rgb: [number, number, number], a: number) => {
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, r = g.createRadialGradient(150, 150, 0, 150, 150, 150);
  r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(0.4, `rgba(${c},${a * 0.5})`); r.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 300, 300);
};
export { cl };

const txt = (p: Pen, s: string, x: number, y: number, size: number, fill: string, rot = 0, stroke = true) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px 'Liberation Sans', sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = size * 0.16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
};
/** a round kitchen timer (300 x 300) showing a number, with a glint */
export const fxTimer = (p: Pen, n: number, glint: number) => {
  p.ell(150, 160, 120, 120, "#e8434a", 10); p.ell(150, 160, 92, 92, "#fbf6e8", 7);
  p.poly([[130, 30], [170, 30], [176, 46], [124, 46]], "#3a3a44", 6);
  txt(p, String(n), 150, 165, 96, "#2a2230", 0, false);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; p.stroke([[150 + Math.cos(a) * 80, 160 + Math.sin(a) * 80], [150 + Math.cos(a) * 88, 160 + Math.sin(a) * 88]], 4); }
  if (glint > 0) { const g = p.g, x = 70 + 160 * glint; const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); p.path(Array.from({ length: 40 }, (_, i) => [150 + 118 * Math.cos(i / 40 * Math.PI * 2), 160 + 118 * Math.sin(i / 40 * Math.PI * 2)] as P2), true); g.clip(); g.fillStyle = gr; g.fillRect(x - 30, 0, 60, 300); g.restore(); }
};
/** a folded newspaper used as a fan (200 x 260) */
export const fxNewspaper = (p: Pen) => {
  p.poly([[20, 20], [180, 10], [190, 240], [30, 250]], "#f2eedd", 7);
  for (let k = 0; k < 7; k++) p.stroke([[40, 70 + k * 24], [170, 64 + k * 24]], 6, "#9a9488");
  p.poly([[40, 26], [170, 18], [172, 52], [42, 58]], "#3a3a44", 0);
};
/** the oven-window frame laid over him for the "like an OVEN" gag (720 x 1280): a rounded black frame, two glowing elements */
export const fxOvenFrame = (p: Pen, glow: number) => {
  const g = p.g; g.save(); g.fillStyle = "#26242c"; g.fillRect(0, 0, 720, 1280);
  g.globalCompositeOperation = "destination-out"; g.beginPath(); g.roundRect(70, 190, 580, 900, 70); g.fill(); g.restore();
  p.g.lineWidth = 16; p.g.strokeStyle = "#9aa4b0"; p.g.beginPath(); p.g.roundRect(70, 190, 580, 900, 70); p.g.stroke();
  for (const y of [240, 1040]) { const c = `rgb(255,${Math.round(90 + 80 * glow)},${Math.round(40 + 30 * glow)})`; g.save(); g.shadowColor = "rgba(255,120,40,.9)"; g.shadowBlur = 40 * glow; g.strokeStyle = c; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); for (let x = 110; x <= 610; x += 10) { const yy = y + 18 * Math.sin((x - 110) / 500 * Math.PI * 6); x === 110 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); g.restore(); }
  const r = g.createRadialGradient(360, 640, 200, 360, 640, 620); r.addColorStop(0, "rgba(255,140,40,0)"); r.addColorStop(1, `rgba(255,120,30,${0.45 * glow})`); g.fillStyle = r; g.fillRect(70, 190, 580, 900);
  for (let k = 0; k < 4; k++) { g.fillStyle = "#3a3a44"; g.beginPath(); g.arc(150 + k * 140, 1180, 32, 0, 7); g.fill(); g.fillStyle = "#d8503a"; g.beginPath(); g.arc(150 + k * 140, 1180, 18, 0, 7); g.fill(); }
};
/** "Zzz" (200 x 200), t phase */
export const fxZzz = (p: Pen, t: number) => { for (let k = 0; k < 3; k++) txt(p, "z", 60 + k * 45, 160 - k * 50 - 10 * Math.sin(t * 6 + k), 40 + k * 14, "#dfe8ff", -0.2); };
/** a butter splat (300 x 200) */
export const fxButterSplat = (p: Pen, t: number) => {
  const pts: P2[] = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = (i % 2 ? 50 : 80 + 40 * Math.sin(i * 1.7)) * (0.5 + 0.5 * Math.min(1, t * 2)); pts.push([150 + Math.cos(a) * r * 1.4, 110 + Math.sin(a) * r * 0.6]); }
  p.poly(pts, "#e9bb32", 7); p.ell(150, 104, 40, 18, "#fff2a8", 0);
};
/** a yellow drop (60 x 80) */
export const fxYDrop = (p: Pen) => p.poly([[30, 4], [50, 40], [48, 60], [30, 74], [12, 60], [10, 40]], "#f8dc5a", 6);
/** a big "?" or "!" (uses txt) */
export const fxMark = (p: Pen, ch: string, s: number) => txt(p, ch, 150, 200, 260 * s, "#ffd23f");
/** a banknote (240 x 120), v variant */
export const fxBill = (p: Pen, v: number) => { p.poly([[10, 14], [230, 6], [234, 104], [14, 112]], v ? "#7fc46a" : "#8fd07a", 6); p.ell(122, 58, 26, 30, "#5aa84a", 5); txt(p, "$", 122, 60, 40, "#2f6a2a", 0, false); };
/** confetti (60 x 60) */
export const fxConf = (p: Pen, c: string) => p.poly([[8, 14], [52, 6], [54, 30], [10, 40]], c, 4);
/** a light bulb "ding" (240 x 320), on 0..1 */
export const fxBulbIdea = (p: Pen, on: number) => {
  const g = p.g;
  if (on > 0) { const r = g.createRadialGradient(120, 120, 10, 120, 120, 120); r.addColorStop(0, `rgba(255,240,150,${0.9 * on})`); r.addColorStop(1, "rgba(255,220,100,0)"); g.fillStyle = r; g.fillRect(0, 0, 240, 240); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; p.line([[120 + Math.cos(a) * 92, 120 + Math.sin(a) * 92], [120 + Math.cos(a) * (110 + 12 * on), 120 + Math.sin(a) * (110 + 12 * on)]], "#ffd23f", 8); } }
  p.ell(120, 120, 62, 66, on > 0.5 ? "#fff6b0" : "#f4f1e6", 8); p.poly([[94, 178], [146, 178], [140, 232], [100, 232]], "#9aa4b0", 7);
  p.arc(120, 128, 20, 26, 200, 340, 6);
};
/** strip of tape (200 x 60) */
export const fxTape = (p: Pen) => { p.poly([[6, 12], [194, 6], [196, 46], [8, 54]], "#e2d2a4", 5); for (let k = 0; k < 5; k++) p.stroke([[30 + k * 36, 14], [26 + k * 36, 48]], 2, "rgba(120,100,60,.4)"); };
/** a little electric pulse ball (soft 200 x 200) */
export const fxPulse = (p: Pen) => { const g = p.g, r = g.createRadialGradient(100, 100, 2, 100, 100, 100); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(150,230,255,.9)"); r.addColorStop(1, "rgba(80,180,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 200, 200); };
/** a crumb (60 x 60) */
export const fxCrumb = (p: Pen, v: number) => p.poly(v ? [[10, 20], [40, 8], [52, 34], [24, 50]] : [[14, 12], [46, 16], [44, 46], [12, 40]], v ? "#c8843c" : "#e0a858", 4);
/** a wallet (260 x 200) open */
export const fxWallet = (p: Pen) => { p.poly([[20, 40], [240, 30], [244, 170], [24, 180]], "#7a4a2c", 8); p.poly([[30, 50], [230, 42], [232, 90], [32, 96]], "#5a3420", 5); };

// ---------------- the X-ray insert (720 x 1280): blueprint of the fridge, the closed refrigerant loop, energy dots ----------------
/** mode 13: the box, NOPE stamp on cold, dots inside glow on HEAT and start to leave; mode 14: the dots enter the inner plate,
 *  a light runs round the closed loop through the compressor to the back coils, the coils glow, ripples out the back;
 *  mode 15: the room outline appears round the whole fridge, the door opens, dots come from the room in at the front,
 *  out at the back and back into the same room: the big yellow loop arrow closes on IN.
 *  k: 0..1 progress of the shot; s: stamp 0..1; hot: 0..1 dots glowing; door 0..1; loop 0..1; t: phase */
export const fxXray = (p: Pen, mode: number, k: number, s: number, hot: number, door: number, loop: number, t: number) => {
  const g = p.g;
  g.fillStyle = "#123a6a"; g.fillRect(0, 0, 720, 1280);
  g.strokeStyle = "rgba(160,210,255,.16)"; g.lineWidth = 2; for (let x = 0; x <= 720; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1280); g.stroke(); } for (let y = 0; y <= 1280; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(720, y); g.stroke(); }
  const zoom = mode === 15 ? 1 - 0.35 * Math.min(1, k * 2.5) : 1, cx = 360, cy = 640;
  g.save(); g.translate(cx, cy); g.scale(zoom, zoom); g.translate(-cx, -cy);
  const W = "#e8f4ff", bx0 = 200, bx1 = 520, by0 = 280, by1 = 1040; // the cabinet
  if (mode === 15) { // the kitchen around it
    const a = Math.min(1, k * 3); g.globalAlpha = a; g.strokeStyle = "#ffd23f"; g.setLineDash([26, 16]); g.lineWidth = 10; g.strokeRect(-120, 120, 960, 1060); g.setLineDash([]);
    txt(p, "YOUR KITCHEN", 360, 70 + 20, 64, "#ffd23f"); g.globalAlpha = 1;
  }
  // inside: the cold zone tinted cyan
  g.fillStyle = "rgba(120,220,255,.22)"; g.fillRect(bx0 + 14, by0 + 14, bx1 - bx0 - 28, by1 - by0 - 28);
  g.strokeStyle = W; g.lineWidth = 10; g.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
  for (const y of [520, 700, 860]) { g.lineWidth = 4; g.beginPath(); g.moveTo(bx0 + 14, y); g.lineTo(bx1 - 14, y); g.stroke(); }
  // the door (front = left side of the drawing), swinging open in mode 15
  { const ang = -door * 1.1; g.save(); g.translate(bx0, by0); g.rotate(ang); g.fillStyle = "rgba(232,244,255,.15)"; g.fillRect(-24, 0, 24, by1 - by0); g.strokeStyle = W; g.lineWidth = 8; g.strokeRect(-24, 0, 24, by1 - by0); g.restore(); }
  // the closed loop: inner plate (top inside) -> down the back -> compressor (bottom) -> coils on the back (outside) -> back up
  const loopPts: P2[] = [[260, 320], [460, 320], [500, 340], [500, 980], [560, 1000], [600, 960], [600, 360], [560, 330], [500, 300], [260, 300]];
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); loopPts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
  // coils zigzag on the back, outside the box, glowing with the heat they dump
  const coilHot = mode === 13 ? 0.15 : mode === 14 ? Math.min(1, Math.max(0, (k - 0.45) * 2.4)) : 1;
  g.save(); if (coilHot > 0) { g.shadowColor = "rgba(255,110,40,1)"; g.shadowBlur = 40 * coilHot; }
  g.strokeStyle = `rgb(${Math.round(230 + 25 * coilHot)},${Math.round(240 - 150 * coilHot)},${Math.round(255 - 215 * coilHot)})`; g.lineWidth = 10; g.beginPath();
  for (let i = 0; i <= 12; i++) { const y = 380 + i * 48, x = i % 2 ? 640 : 584; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
  // compressor
  g.fillStyle = "#26242c"; g.beginPath(); g.ellipse(560, 1010, 54, 40, 0, 0, 7); g.fill(); g.strokeStyle = W; g.lineWidth = 6; g.stroke();
  txt(p, "PUMP", 560, 1010, 26, "#ffffff", 0, false);
  // a light runs round the loop (mode 14, 15)
  if (mode !== 13) { const L: number[] = [0]; for (let i = 1; i <= loopPts.length; i++) { const a = loopPts[i - 1], b = loopPts[i % loopPts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const T = L[L.length - 1];
    for (let n = 0; n < 3; n++) { const d = ((t * 900 + n * T / 3) % T); let i = 1; while (L[i] < d) i++; const a = loopPts[i - 1], b = loopPts[i % loopPts.length], f = (d - L[i - 1]) / (L[i] - L[i - 1]); const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; const r = g.createRadialGradient(x, y, 0, x, y, 40); r.addColorStop(0, "rgba(255,240,200,1)"); r.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = r; g.fillRect(x - 40, y - 40, 80, 80); } }
  // energy dots: little hot blobs with faces
  const dot = (x: number, y: number, hotK: number, r = 26) => { g.save(); g.shadowColor = "rgba(255,90,40,.9)"; g.shadowBlur = 30 * hotK; p.ell(x, y, r, r, hotK > 0.5 ? "#ff6a2a" : "#ff9a5a", 5); g.restore(); p.dot(x - 8, y - 4, 3.5); p.dot(x + 8, y - 4, 3.5); p.arc(x, y + 4, 7, 5, 20, 160, 3); };
  if (mode === 13) for (let i = 0; i < 7; i++) { const leave = Math.max(0, (k - 0.75) * 4); const x0 = 260 + (i % 4) * 60 + 14 * Math.sin(t * 5 + i), y0 = 420 + Math.floor(i / 4) * 260 + 20 * Math.cos(t * 4 + i * 2); const x = x0 + (300 - x0) * leave * (i < 3 ? 1 : 0), y = y0 + (320 - y0) * leave * (i < 3 ? 1 : 0); dot(x, y, hot); }
  // a point at fraction f (0..1) along a polyline: dots follow one continuous path (no jumps)
  const along = (pts: P2[], f: number): P2 => { const L = [0]; for (let n = 1; n < pts.length; n++) L.push(L[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1])); const d = Math.max(0, Math.min(1, f)) * L[L.length - 1]; let n = 1; while (n < L.length - 1 && L[n] < d) n++; const a = pts[n - 1], b = pts[n], e = (d - L[n - 1]) / Math.max(1e-6, L[n] - L[n - 1]); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; };
  // mode 14: each dot: its spot inside -> the inner plate -> down the back pipe -> the pump -> up the coils -> out the back
  if (mode === 14) for (let i = 0; i < 7; i++) { const ph = Math.min(1, Math.max(0, k * 1.6 - i * 0.08)); const [x, y] = along([[280 + (i % 4) * 50, 440 + Math.floor(i / 4) * 260], [300 + i * 20, 330], [480, 325], [500, 400], [500, 980], [560, 1000], [600, 960], [612, 520 + i * 40], [720, 520 + i * 40]], ph); dot(x, y, 1, 22); }
  // mode 15: the kitchen's heat goes IN at the open door, through the plate, the pipe, the pump, the coils, OUT the back, and round to the same kitchen
  if (mode === 15) { const R: P2[] = [[40, 700], [190, 640], [300, 330], [480, 325], [500, 400], [500, 980], [560, 1000], [600, 960], [612, 600], [700, 420], [660, 150], [360, 110], [60, 300], [40, 700]];
    for (let i = 0; i < 8; i++) { const [x, y] = along(R, (t * 0.22 + i / 8) % 1); dot(x, y, 1, 22); }
    if (loop > 0) { g.save(); g.strokeStyle = "#ffd23f"; g.lineWidth = 30; g.lineCap = "round"; g.shadowColor = "rgba(255,210,60,.9)"; g.shadowBlur = 30; g.beginPath(); g.ellipse(360, 660, 470, 520, 0, Math.PI * 0.9, Math.PI * 0.9 + Math.PI * 1.8 * loop); g.stroke(); g.restore();
      const ea = Math.PI * 0.9 + Math.PI * 1.8 * loop, ex = 360 + 470 * Math.cos(ea), ey = 660 + 520 * Math.sin(ea), ta = ea + Math.PI / 2; p.poly([[ex + Math.cos(ta) * 50, ey + Math.sin(ta) * 50], [ex + Math.cos(ta + 2.4) * 40, ey + Math.sin(ta + 2.4) * 40], [ex + Math.cos(ta - 2.4) * 40, ey + Math.sin(ta - 2.4) * 40]], "#ffd23f", 6); } }
  // heat ripples leaving the back
  if (coilHot > 0.3) for (let n = 0; n < 3; n++) { g.strokeStyle = `rgba(255,120,50,${0.6 * coilHot})`; g.lineWidth = 8; g.beginPath(); for (let y = 420; y < 940; y += 8) { const x = 680 + n * 26 + 10 * Math.sin(y * 0.04 + t * 8 + n); y === 420 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.restore();
  // labels
  if (mode === 13) { txt(p, "INSIDE", 360, 230, 52, "#9fe6ff"); if (s > 0) { g.save(); g.translate(360, 640); g.rotate(-0.25); g.scale(1.6 - 0.6 * Math.min(1, s), 1.6 - 0.6 * Math.min(1, s)); g.globalAlpha = s <= 1 ? Math.min(1, s * 2) : Math.max(0, 2 - s); g.fillStyle = "rgba(18,58,106,0.96)"; g.fillRect(-260, -80, 520, 160); g.strokeStyle = "#ff4a3a"; g.lineWidth = 14; g.strokeRect(-260, -80, 520, 160); txt(p, "NO COLD", 0, -22, 70, "#ff4a3a", 0, false); txt(p, "MADE HERE", 0, 44, 50, "#ff4a3a", 0, false); g.restore(); } }
  if (mode === 14) { txt(p, "GRAB", 300, 230, 56, "#9fe6ff"); if (k > 0.5) txt(p, "OUT THE BACK", 420, 1170, 52, "#ff8a4a"); }
  if (mode === 15 && loop > 0.9) txt(p, "STILL IN HERE!", 360, 1200, 60, "#ffd23f");
};

/** the blazing sun (400 x 400) with a smug face and sunglasses, rays turning by `rot`, `t` 0..1 pop */
export const fxSunFace = (p: Pen, rot: number) => {
  const g = p.g;
  { const r = g.createRadialGradient(200, 200, 60, 200, 200, 200); r.addColorStop(0, "rgba(255,230,120,.9)"); r.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = r; g.fillRect(0, 0, 400, 400); }
  for (let k = 0; k < 12; k++) { const a = rot + (k / 12) * Math.PI * 2, r0 = 98, r1 = k % 2 ? 170 : 150; p.poly([[200 + Math.cos(a - 0.13) * r0, 200 + Math.sin(a - 0.13) * r0], [200 + Math.cos(a) * r1, 200 + Math.sin(a) * r1], [200 + Math.cos(a + 0.13) * r0, 200 + Math.sin(a + 0.13) * r0]], k % 2 ? "#ffb02e" : "#ffd23f", 6); }
  p.ell(200, 200, 96, 96, "#ffd84a", 8);
  p.poly([[128, 176], [192, 172], [188, 206], [134, 208]], "#2a2230", 0); p.poly([[208, 172], [272, 176], [266, 208], [212, 206]], "#2a2230", 0);
  p.stroke([[190, 182], [210, 182]], 8); p.ell(156, 182, 10, 6, "#ffffff", 0);
  p.arc(214, 236, 30, 18, 20, 150, 7);
};
/** a broom (200 x 500): stick up, bristles at the bottom */
export const fxBroom = (p: Pen) => {
  p.poly([[92, 10], [108, 10], [110, 330], [90, 330]], "#c8843c", 6);
  p.poly([[60, 320], [140, 320], [176, 480], [24, 480]], "#e8c45a", 7);
  for (let k = 0; k < 7; k++) p.stroke([[50 + k * 16, 340], [34 + k * 22, 474]], 3, "rgba(150,110,40,.7)");
  p.poly([[56, 310], [144, 310], [144, 336], [56, 336]], "#d8503a", 6);
};
/** a glowing ray burst (500 x 500, see-through): white flash core, thick coloured wedges with a thin ink line, fading out (t 0..1) */
export const fxRays = (p: Pen, t: number, col: string) => {
  const g = p.g, c = 250, e = 1 - (1 - t) ** 3;
  g.save(); g.globalAlpha = Math.max(0, 1 - t * t);
  const r = g.createRadialGradient(c, c, 0, c, c, 240); r.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - t)})`); r.addColorStop(0.3, col + "99"); r.addColorStop(1, col + "00"); g.fillStyle = r; g.fillRect(0, 0, 500, 500);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, r0 = 40 + 60 * e, r1 = (110 + 130 * e) * (i % 2 ? 0.78 : 1), w = 0.12 * (1 - 0.4 * t);
    p.poly([[c + Math.cos(a - w) * r0, c + Math.sin(a - w) * r0], [c + Math.cos(a) * r1, c + Math.sin(a) * r1], [c + Math.cos(a + w) * r0, c + Math.sin(a + w) * r0]], col, 4); }
  if (t < 0.45) p.ell(c, c, 58 * (1 - t), 58 * (1 - t), "#ffffff", 0);
  g.restore();
};
