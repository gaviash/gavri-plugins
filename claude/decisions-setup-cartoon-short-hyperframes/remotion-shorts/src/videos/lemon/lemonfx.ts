// Drawings of the lemon short (Pen canvases, plum ink like the cast).
import { Pen } from "./toon";
import { txt } from "./framfx";
type P2 = [number, number];

/** a lemon half seen from the cut side (200 x 200): rind, pith, segments; sq 0..1 squashes it */
export const fxLemonHalf = (p: Pen, sq = 0) => {
  const ry = 78 * (1 - 0.22 * sq), rx = 84 * (1 + 0.1 * sq);
  p.ell(100, 100, rx, ry, "#f2c21c", 9);
  p.ell(100, 100, rx - 12, ry - 12, "#fff3b8", 0);
  p.ell(100, 100, rx - 20, ry - 20, "#ffe14a", 0);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.2; p.line([[100, 100], [100 + Math.cos(a) * (rx - 20), 100 + Math.sin(a) * (ry - 20)]], "#fff3b8", 5, false); }
  p.ell(100, 100, 9, 9, "#fff8d8", 0);
  p.ell(72, 74, 12, 7, "#ffffff", 0, 0, 360, -0.6);
};
/** a whole lemon (200 x 160) */
export const fxLemon = (p: Pen) => {
  const pts: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nip = Math.abs(c) > 0.9 ? 1 + 0.16 * (Math.abs(c) - 0.9) / 0.1 : 1; pts.push([100 + 78 * c * nip, 80 + 56 * s]); }
  p.poly(pts, "#f6d21f", 9); p.ell(74, 56, 22, 10, "#fff6b0", 0, 0, 360, -0.5);
  p.arc(100, 80, 60, 42, 20, 100, 6, "#d8a814");
};
/** a money sack (300 x 360): tied neck, a big $, bills peeking out when open 0..1 */
export const fxBag = (p: Pen, open = 0) => {
  if (open > 0) for (let k = 0; k < 3; k++) { const x = 104 + k * 34, y = 66 - 30 * open - (k % 2) * 10; p.poly([[x, y], [x + 54, y - 8], [x + 62, y + 70], [x + 8, y + 78]], k % 2 ? "#7fc46a" : "#9ad880", 6); }
  p.poly([[112, 92], [70, 150], [38, 236], [52, 318], [150, 344], [250, 318], [264, 236], [232, 150], [190, 92]], "#d8b47a", 11);
  p.poly([[98, 58], [150, 76], [204, 56], [192, 96], [110, 96]], "#c49a5c", 10);
  p.stroke([[104, 96], [198, 96]], 12, "#8a4a2c");
  p.ell(92, 216, 16, 40, "#ecd09c", 0, 0, 360, 0.3);
  txt(p, "$", 152, 232, 130, "#3f8a3c", 0, true);
};
/** the wet lemon-juice sheen over a face (300 x 340, soft): a yellow glaze, wet highlights, drips; k 0..1 strength */
export const fxSheen = (p: Pen, k: number, drip: number) => {
  const g = p.g;
  const r = g.createRadialGradient(150, 176, 10, 150, 176, 112); r.addColorStop(0, `rgba(255,232,70,${0.3 * k})`); r.addColorStop(0.75, `rgba(255,220,50,${0.2 * k})`); r.addColorStop(1, "rgba(255,220,50,0)");
  g.fillStyle = r; g.fillRect(0, 0, 300, 300);
  g.strokeStyle = `rgba(255,255,255,${0.85 * k})`; g.lineCap = "round";
  g.lineWidth = 7; g.beginPath(); g.arc(150, 160, 84, -2.75, -2.3); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(150, 160, 88, 0.35, 0.65); g.stroke();
  g.fillStyle = `rgba(255,255,255,${0.9 * k})`; g.beginPath(); g.ellipse(84, 150, 8, 4.5, -0.9, 0, 7); g.fill(); g.beginPath(); g.ellipse(222, 196, 6, 4, 0.5, 0, 7); g.fill();
  // two wet trails running down the cheek from the lemon side, of different lengths, each ending in a bead (drip 0..1 grows them)
  for (const [x0, y0, l, bend] of [[226, 190, 54, -16], [204, 214, 30, -8]] as [number, number, number, number][]) { const d = l * (0.45 + 0.55 * drip);
    g.strokeStyle = `rgba(250,216,60,${0.9 * k})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + bend * 0.3, y0 + d * 0.5, x0 + bend, y0 + d); g.stroke();
    g.fillStyle = `rgba(250,216,60,${0.95 * k})`; g.beginPath(); g.ellipse(x0 + bend, y0 + d + 3, 5.5, 7.5, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${0.85 * k})`; g.beginPath(); g.ellipse(x0 + bend - 1.5, y0 + d + 1, 1.8, 2.6, 0, 0, 7); g.fill(); }
};
/** a juice squirt (400 x 400, soft card): a rounded splash thrown to the right (away from the face) with beads, t 0..1 */
export const fxJuice = (p: Pen, t: number) => {
  const g = p.g, e = 1 - (1 - t) ** 3, al = Math.max(0, 1 - t * t);
  g.save(); g.globalAlpha = al; g.lineJoin = "round";
  const lobes: [number, number, number][] = [[-0.5, 1, 30], [-0.15, 1.25, 38], [0.2, 1.1, 32], [0.55, 0.85, 26], [-0.85, 0.7, 22]];
  g.beginPath();
  for (const [a, len, w] of lobes) { const L = (70 + 150 * e) * len, x1 = 90 + Math.cos(a) * L, y1 = 200 + Math.sin(a) * L, nx = -Math.sin(a) * w * (1 - 0.3 * e), ny = Math.cos(a) * w * (1 - 0.3 * e);
    g.moveTo(90 + nx, 200 + ny); g.quadraticCurveTo(90 + Math.cos(a) * L * 0.6 + nx * 0.5, 200 + Math.sin(a) * L * 0.6 + ny * 0.5, x1, y1); g.quadraticCurveTo(90 + Math.cos(a) * L * 0.6 - nx * 0.5, 200 + Math.sin(a) * L * 0.6 - ny * 0.5, 90 - nx, 200 - ny); g.closePath(); }
  g.fillStyle = "#ffe14a"; g.strokeStyle = "#241726"; g.lineWidth = 7; g.stroke(); g.fill();
  g.beginPath(); g.ellipse(100, 200, 40 + 14 * e, 34 + 12 * e, 0, 0, 7); g.fill();
  g.fillStyle = "#fff8c8"; g.beginPath(); g.ellipse(112, 190, 20, 12, -0.4, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, r = 150 + 130 * e * (0.8 + 0.25 * Math.sin(i * 2.1)); g.fillStyle = "#ffd62a"; g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.ellipse(90 + Math.cos(a) * r, 200 + Math.sin(a) * r, 9, 12, a + Math.PI / 2, 0, 7); g.stroke(); g.fill(); }
  g.restore();
};
/** a juice drop (60 x 80): a round bead with a pointed tail and a highlight */
export const fxJDrop = (p: Pen) => {
  const g = p.g; g.beginPath(); g.moveTo(30, 5); g.bezierCurveTo(34, 26, 52, 38, 52, 54); g.arc(30, 54, 22, 0, Math.PI); g.bezierCurveTo(8, 38, 26, 26, 30, 5); g.closePath();
  g.fillStyle = "#ffd92e"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#241726"; g.lineJoin = "round"; g.stroke();
  g.fillStyle = "#fffbe0"; g.beginPath(); g.ellipse(22, 50, 5, 8, 0.4, 0, 7); g.fill();
};

// ---------------- full-frame paper inserts (1080 x 1890 canvas = a 2.4 x 4.2 m card; keep the action in y 200-1320, subtitles sit near 1380) ----------------
const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return 1 - (1 - c) ** 3; };
/** pop 0 -> 1.15 -> 1 */
const pp = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c < 0.7 ? (c / 0.7) * 1.15 : 1.15 - 0.15 * (c - 0.7) / 0.3; };
const paper = (p: Pen, seed: number) => {
  const g = p.g; g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 1080, 1890);
  g.strokeStyle = "rgba(90,140,200,.18)"; g.lineWidth = 3; for (let y = 120; y < 1890; y += 72) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  g.strokeStyle = "rgba(220,80,80,.3)"; g.beginPath(); g.moveTo(150, 0); g.lineTo(150, 1890); g.stroke();
  for (let i = 0; i < 260; i++) { const r1 = Math.sin(i * 91.7 + seed) * 4e4, r2 = Math.sin(i * 37.3 + seed) * 4e4; g.fillStyle = "rgba(120,90,50,.05)"; g.fillRect((r1 - Math.floor(r1)) * 1080, (r2 - Math.floor(r2)) * 1890, 6, 6); }
};
/** a bean face as a doodle (centre, size); eyes "dot" | "star" | "shut" */
const doodleFace = (p: Pen, cx: number, cy: number, r: number, eyes: "dot" | "star" | "shut" = "dot", col = "#ffe2c2") => {
  p.ell(cx, cy, r, r * 1.06, col, r * 0.07);
  for (const s of [-1, 1]) { const ex = cx + s * r * 0.32, ey = cy - r * 0.12;
    if (eyes === "dot") p.dot(ex, ey, r * 0.09); else if (eyes === "shut") p.arc(ex, ey, r * 0.12, r * 0.08, 200, 340, r * 0.05);
    else { const pts: [number, number][] = []; for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.07 : r * 0.17, b = (k * 36 - 90) * Math.PI / 180; pts.push([ex + rr * Math.cos(b), ey + rr * Math.sin(b)]); } p.poly(pts, "#ffd23f", r * 0.04); } }
  p.arc(cx, cy + r * 0.2, r * 0.32, r * 0.22, 20, 160, r * 0.06);
  p.stroke([[cx - r * 0.5, cy + r * 0.12], [cx - r * 0.1, cy + r * 0.04], [cx + r * 0.3, cy + r * 0.12]], r * 0.07, "#2a201a"); // his moustache
};
const dashedHead = (p: Pen, cx: number, cy: number, r: number, k: number) => { const g = p.g; g.save(); g.setLineDash([r * 0.18, r * 0.14]); g.lineWidth = r * 0.06; g.strokeStyle = "#241726"; g.globalAlpha = k; g.beginPath(); g.ellipse(cx, cy, r, r * 1.06, 0, 0, 7); g.stroke(); g.restore(); };
const camDoodle = (p: Pen, cx: number, cy: number, s: number, ang = 0) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(ang); g.scale(s, s);
  p.poly([[-90, -50], [80, -50], [80, 50], [-90, 50]], "#eceae2", 8); p.poly([[80, -30], [130, -46], [130, 46], [80, 30]], "#26242c", 8); p.ell(130, 0, 14, 40, "#5aa0e0", 6);
  p.stroke([[-20, -50], [-20, -110]], 12, "#3a3a44"); p.dot(55, -30, 9, "#e2453c"); g.restore();
};
/** shot 3, the buddy's pitch: a face + lemon = an empty dashed outline (HIDES), a camera that can't see it (cameras). u = shot frame; hides / cams = local word frames */
export const fxPitch = (p: Pen, u: number, hides: number, cams: number) => {
  paper(p, 3);
  const g = p.g;
  { const bk = pp(u / 6); if (bk > 0) { g.save(); g.translate(170, 300); g.scale(bk, bk); p.ell(0, 0, 95, 100, "#c99067", 8); p.poly([[-100, -30], [-90, -95], [0, -120], [90, -95], [105, -30]], "#b8453c", 8); p.poly([[60, -40], [190, -30], [180, -5], [60, -15]], "#b8453c", 7); p.dot(-30, 10, 9); p.dot(30, 10, 9); p.arc(0, 38, 34, 22, 20, 160, 8); p.g.restore(); } }
  { g.save(); g.strokeStyle = "#241726"; g.lineWidth = 8; g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.roundRect(80, 470, 920, 560, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(190, 470); g.lineTo(175, 400); g.lineTo(260, 470); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); g.restore(); }
  txt(p, "HIS TIP:", 640, 300, 96, "#c8302e", -0.03, false, "'Liberation Serif', serif");
  // row: face + lemon = ...
  const a1 = pp((u - 0) / 6), a2 = pp((u - 4) / 6), a3 = pp((u - 8) / 6), hid = ease((u - hides + 2) / 5);
  if (a1 > 0) { if (hid < 1) { g.save(); g.globalAlpha = 1 - hid; doodleFace(p, 245, 680, 110 * a1); g.restore(); } dashedHead(p, 245, 680, 110, hid); }
  if (a2 > 0) txt(p, "+", 405, 680, 120 * a2, "#241726", 0, false);
  if (a3 > 0) { g.save(); g.translate(560, 680); g.scale(0.9 * a3, 0.9 * a3); g.translate(-100, -80); fxLemon(p); g.restore(); }
  // on HIDES: the face pops into a dashed outline with a puff of sparkles, and the label
  if (hid > 0) { for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.3, r = 140 + 90 * hid; const s = 22 * (1 - Math.abs(hid - 0.5)); p.ell(245 + Math.cos(an) * r, 680 + Math.sin(an) * r, s, s, "#ffe14a", 4); }
    txt(p, "INVISIBLE!", 540, 900, 78 * pp((u - hides + 1) / 6), "#3f9c52", -0.08);
    txt(p, "*trust me", 780, 990, 58 * pp((u - hides - 3) / 6), "#c8302e", -0.06, false, "'Liberation Serif', serif"); }
  txt(p, "=", 715, 680, 120 * pp((u - 12) / 6), "#241726", 0, false);
  if (u >= 14) dashedHead(p, 845, 680, 80, ease((u - 14) / 6));
  // the camera, pointing at the outline, can't see a thing: a big "?"
  const c1 = pp((u - cams + 10) / 7);
  if (c1 > 0) { camDoodle(p, 760, 1130, 1.3 * c1, 2.7); p.g.save(); p.g.setLineDash([22, 18]); p.g.strokeStyle = "rgba(36,23,38,.6)"; p.g.lineWidth = 7; p.g.beginPath(); p.g.moveTo(600, 1090); p.g.lineTo(390, 1120); p.g.stroke(); p.g.restore();
    dashedHead(p, 280, 1130, 110, 1); }
  const qk = pp((u - cams + 5) / 6); if (qk > 0) txt(p, "?", 500, 1000, 260 * qk, "#ffd23f", 0.12 + 0.05 * Math.sin(u * 0.5));
  if (u >= cams + 6) txt(p, "100% GUARANTEED*", 540, 1560, 64, "#241726", -0.02, false);
};
/** shot 8, three panels: old film / aimed at the ceiling / nobody knows. u = shot frame, b1 / b2 = local frames of the 2nd and 3rd panels, stamps = word frames */
export const fxDoubt = (p: Pen, u: number, b1: number, b2: number, sFilm: number, sAim: number, sNo: number) => {
  paper(p, 8);
  const g = p.g, slide = (u0: number) => 1080 * (1 - ease((u - u0) / 6));
  const panel = (u0: number, u1: number, draw: () => void) => { if (u < u0 - 1 || u >= u1 + 6) return; g.save(); const out = u >= u1 ? -1080 * ease((u - u1) / 6) : 0; g.translate(u0 > 0 ? slide(u0) + out : out, 0); draw(); g.restore(); };
  // 1. the film pack, cobwebbed, "EXPIRED 1987"
  panel(0, b1, () => { txt(p, "BAD FILM?", 540, 260, 96, "#c8302e", -0.03, false, "'Liberation Serif', serif");
    p.poly([[290, 470], [790, 440], [810, 1060], [300, 1090]], "#2a2830", 10); p.poly([[330, 520], [760, 496], [770, 700], [338, 720]], "#f2ead8", 6);
    ["#e2453c", "#f08a2c", "#f2c230", "#3f9c52", "#3f6fb5"].forEach((c, i) => p.poly([[340 + i * 40, 740], [378 + i * 40, 738], [384 + i * 40, 1040], [346 + i * 40, 1044]], c, 0));
    txt(p, "INSTANT FILM", 548, 610, 54, "#241726", -0.05, false);
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(800, 450); g.lineTo(800 - 200 * Math.cos(k * 0.3), 450 + 200 * Math.sin(k * 0.3)); g.stroke(); } for (let r = 50; r < 200; r += 45) { g.beginPath(); g.arc(800, 450, r, Math.PI / 2, Math.PI); g.stroke(); }
    const sk = pp((u - sFilm + 2) / 5); if (sk > 0) { g.save(); g.translate(560, 900); g.rotate(-0.18); g.scale(sk * 1.0, sk * 1.0); p.poly([[-260, -70], [260, -70], [260, 70], [-260, 70]], null, 10); g.strokeStyle = "#c8302e"; g.lineWidth = 12; g.strokeRect(-250, -60, 500, 120); txt(p, "EXPIRED 1987", 0, 4, 76, "#c8302e", 0, false); g.restore(); } });
  // 2. him, eyes shut, the camera aimed at the ceiling lamp, dotted aim line
  panel(b1, b2, () => { txt(p, "BAD AIM?", 540, 260, 96, "#c8302e", -0.03, false, "'Liberation Serif', serif");
    const sw = 0.12 * Math.sin(u * 0.32); g.save(); g.translate(540, 360); g.rotate(sw); g.translate(-540, -360); p.stroke([[540, 360], [540, 470]], 6, "#241726"); p.poly([[460, 470], [620, 470], [660, 540], [420, 540]], "#c8302e", 8); g.restore(); const gl = g.createRadialGradient(540, 560, 10, 540, 600, 220); gl.addColorStop(0, "rgba(255,230,140,.8)"); gl.addColorStop(1, "rgba(255,230,140,0)"); g.fillStyle = gl; g.fillRect(300, 520, 480, 320);
    doodleFace(p, 470, 1090, 120, "shut"); p.poly([[400, 1210], [540, 1210], [580, 1340], [360, 1340]], "#d9a520", 8);
    const wb = 0.05 * Math.sin(u * 0.45); p.line([[560, 1230], [650 + 40 * wb, 1060]], "#5a3a20", 18); camDoodle(p, 690 + 40 * wb, 990, 0.8, -1.25 + wb);
    const ak = Math.max(0, Math.min(1, (u - sAim + 8) / 7)); if (ak > 0) { g.save(); g.setLineDash([24, 20]); g.strokeStyle = "#e2453c"; g.lineWidth = 9; g.beginPath(); g.moveTo(720, 900); g.lineTo(720 - 170 * ak, 900 - 320 * ak); g.stroke(); g.restore(); if (ak >= 1) { p.ell(550, 580, 46, 46, null, 8); p.stroke([[550, 520], [550, 640]], 6, "#e2453c"); p.stroke([[490, 580], [610, 580]], 6, "#e2453c"); } } });
  // 3. the empty photo, three "?" spinning round it
  panel(b2, 9999, () => { txt(p, "NOBODY KNOWS", 540, 260, 92, "#c8302e", -0.03, false, "'Liberation Serif', serif");
    g.save(); g.translate(540, 760); g.rotate(-0.06); p.poly([[-230, -280], [230, -280], [230, 290], [-230, 290]], "#f8f6ee", 8); const im = g.createLinearGradient(0, -240, 0, 160); im.addColorStop(0, "#d89a62"); im.addColorStop(1, "#8a5a44"); g.fillStyle = im; g.fillRect(-195, -245, 390, 400); const lg = g.createRadialGradient(60, -150, 5, 60, -150, 140); lg.addColorStop(0, "rgba(255,250,220,1)"); lg.addColorStop(1, "rgba(255,230,160,0)"); g.fillStyle = lg; g.fillRect(-195, -245, 390, 400); g.restore();
    for (let k = 0; k < 3; k++) { const s = pp((u - sNo + 2 - k * 3) / 6); if (s <= 0) continue; const an = u * 0.09 + k * 2.09; txt(p, "?", 540 + Math.cos(an) * 330, 760 + Math.sin(an) * 330 * 0.9, 190 * s, "#ffd23f", 0.2 * Math.sin(an)); } });
};

/** a calendar page (300 x 400): red header with the month, a 1995 grid */
export const fxCalPage = (p: Pen, month: string) => {
  const g = p.g; p.poly([[6, 6], [294, 6], [294, 394], [6, 394]], "#fbf6e8", 6); g.fillStyle = "#c8302e"; g.fillRect(9, 9, 282, 110);
  txt(p, month, 150, 60, 72, "#ffffff", 0, false); txt(p, "1995", 150, 104, 30, "#ffe2c2", 0, false);
  g.fillStyle = "#2a2230"; for (let d = 0; d < 30; d++) { const i = d % 7, j = Math.floor(d / 7); g.fillRect(28 + i * 36, 146 + j * 48, 18, 14); }
};
/** a phone receiver (300 x 140), cream with its coiled cord */
export const fxPhone = (p: Pen) => { p.poly([[30, 40], [80, 20], [220, 20], [270, 40], [270, 90], [220, 80], [80, 80], [30, 90]], "#efe6d2", 7); p.ell(55, 82, 30, 26, "#efe6d2", 7); p.ell(245, 82, 30, 26, "#efe6d2", 7); for (let k = 0; k < 6; k++) p.arc(150 + k * 10, 110, 8, 12, 0, 360, 4, "#d8cdb6"); };
/** a wall clock (400 x 400): face, numerals as ticks; minute and hour hand angles in radians (0 = 12 o'clock, clockwise) */
export const fxClock = (p: Pen, mAng: number, hAng: number) => {
  p.ell(200, 200, 186, 186, "#c8302e", 10); p.ell(200, 200, 160, 160, "#fbf6e8", 6);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r0 = i % 3 ? 136 : 122; p.stroke([[200 + Math.sin(a) * r0, 200 - Math.cos(a) * r0], [200 + Math.sin(a) * 150, 200 - Math.cos(a) * 150]], i % 3 ? 6 : 12); }
  p.stroke([[200, 200], [200 + Math.sin(hAng) * 85, 200 - Math.cos(hAng) * 85]], 16); p.stroke([[200, 200], [200 + Math.sin(mAng) * 135, 200 - Math.cos(mAng) * 135]], 9, "#c8302e"); p.dot(200, 200, 14);
};
/** a popcorn kernel (60 x 60) */
export const fxPop = (p: Pen) => { p.ell(24, 30, 16, 14, "#fff4c8", 4); p.ell(38, 24, 14, 13, "#fff8dc", 4); p.ell(34, 40, 12, 11, "#f6e2a0", 4); };

/** shot 17: "can you be SO bad you can't SEE it?": a doodle man throws darts that land everywhere but the board, pins a medal on himself, a blindfold drops. u = shot frame; hits = frames of the 3 impacts; medal, see, qq = frames */
export const fxDarts = (p: Pen, u: number, hits: number[], medal: number, see: number, qq: number) => {
  paper(p, 17);
  const g = p.g;
  // the board, untouched, top right; a lamp top left; a cat on a cushion; a potted plant
  p.ell(800, 520, 140, 140, "#2a2230", 8); for (const [r, c] of [[118, "#f4ecd8"], [92, "#c8302e"], [66, "#f4ecd8"], [40, "#3f9c52"], [16, "#c8302e"]] as [number, string][]) p.ell(800, 520, r, r, c, 4);
  p.stroke([[230, 160], [230, 260]], 6); p.poly([[160, 260], [300, 260], [330, 330], [130, 330]], "#e8b04a", 7);
  p.ell(780, 1110, 150, 40, "#c25a7a", 7); p.ell(760, 1050, 80, 55, "#e8a24a", 7); p.poly([[700, 1010], [715, 960], [735, 1005]], "#e8a24a", 6); p.poly([[785, 1005], [805, 960], [820, 1010]], "#e8a24a", 6);
  const catShock = u >= hits[1]; p.dot(740, 1045, 7); p.dot(790, 1045, 7); if (catShock) { p.ell(740, 1045, 13, 13, "#ffffff", 4); p.ell(790, 1045, 13, 13, "#ffffff", 4); p.dot(740, 1045, 5); p.dot(790, 1045, 5); }
  p.poly([[480, 760], [580, 760], [565, 860], [495, 860]], "#c8643c", 7); for (let k = 0; k < 5; k++) p.ell(530 + (k - 2) * 28, 720 - (k % 2) * 30, 22, 48, "#3f8f46", 5, 0, 360, (k - 2) * 0.35);
  // the thrower, bottom left: arm swings back then forward on each throw
  const throwK = (h: number) => { const m = u - h + 8; return m < 0 ? 0 : m < 3 ? -m / 3 : m < 6 ? -1 + 2 * (m - 3) / 3 : Math.max(0, 1 - (m - 6) / 6); };
  let arm = 0; for (const h of hits) { const v = throwK(h); if (v !== 0) arm = v; } // the active throw: wind up, release 4 frames before the hit
  const hx = 300, hy = 1180, blind = u >= see - 2 ? Math.min(1, (u - see + 2) / 4) : 0;
  p.poly([[200, 1480], [400, 1480], [380, 1260], [220, 1260]], "#3f6fb5", 8);
  { const sx = 380, sy = 1290, a = -0.9 + 1.4 * Math.max(-1, Math.min(1, arm)); p.line([[sx, sy], [sx + Math.cos(a) * 160, sy - Math.sin(a) * 160]], "#3f6fb5", 26); }
  const eyes = u >= medal && u < see ? "star" : "dot"; g.save(); g.translate(hx, hy); g.translate(-hx, -hy); g.restore();
  { const r = 100; p.ell(hx, hy, r, r * 1.06, "#ffe2c2", 7); for (const s of [-1, 1]) { const ex = hx + s * 32, ey = hy - 12; if (eyes === "dot") p.dot(ex, ey, 9); else txt(p, "★", ex, ey, 40, "#ffd23f", 0, false); } p.arc(hx, hy + 22, 34, 22, 20, 160, 7); }
  if (blind > 0) { const y = hy - 140 + 128 * blind; p.poly([[hx - 112, y - 26], [hx + 112, y - 26], [hx + 112, y + 26], [hx - 112, y + 26]], "#241726", 0); p.stroke([[hx + 108, y], [hx + 160, y + 40]], 10); }
  // the darts: each flies from his hand to its target with a short trail, sticks, a red star on impact
  const T: [number, number][] = [[260, 300], [760, 1000], [540, 700]];
  hits.forEach((h, i) => { const m = u - h; if (m < -4) return; const k = Math.min(1, (m + 4) / 4), x0 = 470, y0 = 1130, [tx, ty] = T[i], x = x0 + (tx - x0) * k, y = y0 + (ty - y0) * k - 160 * Math.sin(Math.PI * k);
    const ang = Math.atan2(ty - y0, tx - x0); g.save(); g.translate(x, y); g.rotate(ang); p.poly([[-70, -6], [0, -4], [14, 0], [0, 4], [-70, 6]], "#2a2230", 3); p.poly([[-80, -16], [-58, 0], [-80, 16]], "#c8302e", 4); g.restore();
    if (m >= 0 && m < 10) { const s = 1 - m / 10; for (let r = 0; r < 8; r++) { const a = r * 0.785; p.stroke([[tx + Math.cos(a) * 30, ty + Math.sin(a) * 30], [tx + Math.cos(a) * (50 + 50 * s), ty + Math.sin(a) * (50 + 50 * s)]], 8, "#e2302a"); } } });
  // the medal he pins on himself
  if (u >= medal) { const k = pp((u - medal) / 6); g.save(); g.translate(300, 1330); g.scale(k, k); p.poly([[-30, -70], [-10, -10], [10, -10], [30, -70]], "#c8302e", 5); p.ell(0, 20, 44, 44, "#ffd23f", 6); txt(p, "#1", 0, 22, 44, "#a8741e", 0, false); g.restore(); }
  if (u >= qq - 1) txt(p, "??", 560, 420, 280 * pp((u - qq + 1) / 6), "#ffd23f", 0.1 + 0.05 * Math.sin(u * 0.4));
};
/** a test sheet (300 x 400): kind 0 logic (gears), 1 grammar (red circles), 2 humor (a joke and stars) */
export const fxTest = (p: Pen, kind: number) => {
  p.poly([[8, 8], [292, 8], [292, 392], [8, 392]], "#fbf8ef", 6); const g = p.g;
  txt(p, ["LOGIC", "GRAMMAR", "HUMOR"][kind], 150, 46, 40, "#c8302e", 0, false);
  if (kind === 0) { for (const [x, y, r] of [[100, 170, 50], [190, 200, 38], [150, 280, 30]] as [number, number, number][]) { for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; p.ell(x + Math.cos(a) * r, y + Math.sin(a) * r, 9, 9, "#9aa4b0", 3); } p.ell(x, y, r, r, "#b8c0c8", 5); p.dot(x, y, 8); } txt(p, "?", 250, 120, 70, "#241726", 0, false); }
  if (kind === 1) { for (let i = 0; i < 6; i++) { g.fillStyle = "#2a2230"; g.fillRect(30, 100 + i * 46, 200 - (i % 3) * 30, 10); } for (const [x, y] of [[90, 105], [170, 197], [70, 289]]) { g.strokeStyle = "#e2302a"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 40, 22, 0, 0, 7); g.stroke(); } txt(p, "their / there?", 150, 370, 26, "#241726", 0, false); }
  if (kind === 2) { for (let i = 0; i < 4; i++) { g.fillStyle = "#2a2230"; g.fillRect(30, 100 + i * 36, 230 - (i % 2) * 40, 10); } txt(p, "Funny? 1-10", 150, 290, 32, "#241726", 0, false); for (let k = 0; k < 5; k++) txt(p, "☆", 60 + k * 45, 340, 40, "#e8b04a", 0, false); }
};
/** a rubber chicken (300 x 300) */
export const fxChicken = (p: Pen) => { p.poly([[60, 200], [120, 120], [200, 110], [250, 60], [270, 90], [250, 140], [230, 220], [140, 250]], "#f6d21f", 8); p.poly([[250, 60], [262, 30], [276, 52], [290, 40], [282, 75]], "#e2302a", 5); p.poly([[270, 90], [300, 96], [272, 108]], "#f08a2c", 4); p.dot(254, 80, 6); p.stroke([[110, 245], [100, 290]], 8, "#f08a2c"); p.stroke([[170, 245], [175, 290]], 8, "#f08a2c"); };
/** shots 19-20: the ranking out of 100 (10 x 10 little figures, rank 1 bottom left). The worst student's marker drops to 13 (he beats 12);
 *  TWELVE: the 12 he beats turn blue, a red "12"; hundred: a wave runs over all 100; guess: his gold ghost rockets to 62 with a crown, the gap bracketed */
export const fxRank = (p: Pen, u: number, drop: number, twelve: number, hundred: number, guess = 1e9) => {
  paper(p, 19); const g = p.g;
  txt(p, "RANK OUT OF 100", 540, 300, 70, "#241726", -0.02, false, "'Liberation Serif', serif");
  const at = (r: number): [number, number] => { const i = r - 1; return [130 + (i % 10) * 92, 1290 - Math.floor(i / 10) * 84]; };
  for (let r = 1; r <= 100; r++) { const [x, y] = at(r), beaten = r <= 12 && u >= twelve - 2 + r * 0.6, w = u - hundred - r * 0.35, lit = w > 0 && w < 6;
    const c = lit ? "#ffd23f" : beaten ? "#3f6fb5" : "#c8bca4"; const b = lit ? -10 * Math.sin(Math.PI * w / 6) : 0;
    p.poly([[x - 20, y + 34 + b], [x + 20, y + 34 + b], [x + 15, y + 2 + b], [x - 15, y + 2 + b]], c, 3); p.ell(x, y - 14 + b, 16, 16, lit ? "#fff4b0" : "#ffe2c2", 3); }
  // his marker: red-outlined bean with a red cap, falls into rank 13
  const k = drop > 1e8 ? 1 : Math.min(1, Math.max(0, (u - drop) / 10)), bounce = k >= 1 ? 8 * Math.exp(-(u - drop - 10) / 4) * Math.abs(Math.sin((u - drop - 10) * 0.8)) : 0;
  const [mx, my0] = at(13), my = 380 + (my0 - 380) * (k * k) - bounce;
  if (u >= drop - 1 || drop > 1e8) { p.ell(mx, my - 24, 42, 42, "#ffe2c2", 8); p.poly([[mx - 42, my - 38], [mx - 34, my - 72], [mx + 34, my - 72], [mx + 42, my - 38]], "#e2302a", 7); p.dot(mx - 14, my - 26, 6); p.dot(mx + 14, my - 26, 6); p.g.strokeStyle = "#e2302a"; p.g.lineWidth = 8; p.g.beginPath(); p.g.ellipse(mx, my - 22, 58, 64, 0, 0, 7); p.g.stroke(); }
  // TWELVE: a brace under the twelve he beats, "BEAT 12" tied to them
  if (u >= twelve - 2) { const s = pp((u - twelve + 2) / 5), [x1] = at(1), [x10] = at(10), y0 = at(1)[1] + 52; p.stroke([[x1 - 20, y0], [x1 - 20, y0 + 22], [x10 + 20, y0 + 22], [x10 + 20, y0]], 9, "#3f6fb5"); p.stroke([[x1 - 20, y0 - 84], [x1 - 34, y0 - 84], [x1 - 34, y0 - 10]], 7, "#3f6fb5");
    txt(p, "BEAT 12", 540, y0 + 240, 96 * s, "#e2302a", -0.03); p.stroke([[540, y0 + 30], [540, y0 + 185]], 7, "#3f6fb5"); }
  if (u >= guess) { const gk = Math.min(1, (u - guess) / 7), [gx, gy] = at(62), sy = my0 + (gy - my0) * (1 - (1 - gk) ** 3);
    // what he THINKS: a dashed gold ghost of the same face, the real red one stays down at 13
    g.save(); g.setLineDash([18, 14]); g.strokeStyle = "#e8b020"; g.lineWidth = 8; g.beginPath(); g.moveTo(mx, my0 - 40); g.lineTo(gx, sy - 40); g.stroke(); g.beginPath(); g.ellipse(gx, sy - 24, 46, 46, 0, 0, 7); g.fillStyle = "rgba(255,230,120,.55)"; g.fill(); g.stroke(); g.restore();
    p.dot(gx - 14, sy - 26, 6, "#a8741e"); p.dot(gx + 14, sy - 26, 6, "#a8741e");
    const s = pp((u - guess) / 5); txt(p, "THOUGHT 62", 540, 520, 92 * s, "#e8b020", 0.02); } 
};
/** a thought bubble with a "?" (600 x 500), t 0..1 grows */
export const fxThinkQ = (p: Pen, t: number) => {
  if (t <= 0.02) return; const k = Math.min(1, t);
  for (const [x, y, r] of [[110, 460, 16], [165, 405, 26]] as const) p.ell(x, y, r * k, r * k, "#ffffff", 7);
  const pts: [number, number][] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = (1 + 0.09 * Math.cos(9 * a)) * k; pts.push([340 + Math.cos(a) * 220 * r, 210 + Math.sin(a) * 160 * r]); }
  p.poly(pts, "#ffffff", 9); if (k > 0.6) txt(p, "?", 340, 220, 230 * k, "#ffd23f", 0.1);
};
/** a sheet of paper flying (80 x 100) */
export const fxSheet = (p: Pen) => { p.poly([[4, 4], [76, 4], [76, 96], [4, 96]], "#fbf8ef", 4); for (let i = 0; i < 5; i++) p.stroke([[14, 22 + i * 14], [60 - (i % 2) * 14, 22 + i * 14]], 4, "#8a8a94"); };
/** his guess held up (300 x 220): "62" in thick marker */
export const fxGuess = (p: Pen) => { p.poly([[6, 6], [294, 10], [290, 214], [10, 210]], "#fbf8ef", 6); txt(p, "62", 150, 116, 150, "#3f6fb5", -0.06, false); };

/** an off-key note (200 x 200): a red jagged quaver with zigzag edges */
export const fxNoteBad = (p: Pen) => { const pts: [number, number][] = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 30 : 44; pts.push([80 + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.8]); } p.poly(pts, "#e2302a", 6); p.poly([[112, 140], [124, 140], [128, 30], [116, 30]], "#e2302a", 5); p.poly([[116, 30], [170, 54], [160, 76], [124, 60]], "#e2302a", 5); };
/** an on-key note (200 x 200): a round gold quaver */
export const fxNoteGood = (p: Pen) => { p.ell(80, 140, 40, 30, "#ffd23f", 6, 0, 360, -0.4); p.poly([[110, 132], [120, 132], [120, 30], [110, 30]], "#ffd23f", 5); p.arc(150, 50, 36, 26, 180, 300, 12, "#ffd23f"); };
/** a heart (200 x 200), gold */
export const fxHeart = (p: Pen, col = "#ffd23f") => { const pts: [number, number][] = []; for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; pts.push([100 + 70 * Math.pow(Math.sin(t), 3), 95 - (56 * Math.cos(t) - 22 * Math.cos(2 * t) - 9 * Math.cos(3 * t) - 4 * Math.cos(4 * t))]); } p.poly(pts, col, 7); };
/** a big red X stamp (400 x 400) */
export const fxRedX = (p: Pen) => { p.line([[60, 60], [340, 340]], "#e2302a", 54); p.line([[340, 60], [60, 340]], "#e2302a", 54); };
/** shot 23 insert: his ear in cross-section (X-ray blue). Jagged red notes fly in from the left; inside the ear they turn into gold hearts. u = shot frame; hear = HEAR, off = off-key */
export const fxEar = (p: Pen, u: number, hear: number, off: number) => {
  const g = p.g; g.fillStyle = "#0e2440"; g.fillRect(0, 0, 1080, 1890); g.strokeStyle = "rgba(120,200,255,.12)"; g.lineWidth = 2; for (let x = 0; x < 1080; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1890); g.stroke(); } for (let y = 0; y < 1890; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  txt(p, "HIS EAR", 540, 300, 80, "#9fe0ff", -0.02, false);
  // the ear: outer shell, the canal, the snail
  g.save(); g.strokeStyle = "#9fe0ff"; g.lineWidth = 14; g.shadowColor = "#5ac8ff"; g.shadowBlur = 20;
  g.beginPath(); g.moveTo(330, 520); g.bezierCurveTo(120, 560, 120, 1060, 360, 1120); g.bezierCurveTo(420, 1130, 430, 1060, 400, 1010); g.stroke();
  g.beginPath(); g.moveTo(330, 820); g.lineTo(640, 820); g.moveTo(330, 900); g.lineTo(640, 900); g.stroke();
  g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.22, r = 120 - i * 1.8; const x = 740 + Math.cos(a) * r, y = 860 + Math.sin(a) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.restore();
  const ring = u - hear; if (ring >= 0 && ring < 14) { g.strokeStyle = `rgba(90,240,255,${1 - ring / 14})`; g.lineWidth = 10; g.beginPath(); g.arc(740, 860, 60 + ring * 22, 0, 7); g.stroke(); }
  // the notes: jagged red outside, golden hearts once inside the snail
  for (let i = 0; i < 6; i++) { const m = u - i * 6; if (m < 0) continue; const k = (m % 36) / 36, x = -80 + 900 * k, y = 860 + 40 * Math.sin(k * 9 + i);
    g.save(); g.translate(x, y); g.scale(0.9, 0.9); g.translate(-100, -100); fxNoteBad(p); g.restore(); }
  // the wrong notes reach his ear untouched: it is his judgement that turns them gold, in his thought bubble
  if (u >= off - 4) { const s = pp((u - off + 4) / 7); g.save(); g.translate(540, 1330); g.scale(s, s); p.ell(-200, -150, 22, 22, "#ffffff", 6); p.ell(-140, -100, 32, 32, "#ffffff", 6); p.ell(60, 0, 380, 170, "#fff8e0", 8);
    txt(p, "TO HIM:", 60, -70, 60, "#241726", 0, false); txt(p, "PERFECT!", 60, 30, 110, "#ffd23f", -0.04); for (let k = 0; k < 3; k++) { g.save(); g.translate(-220 + k * 140 + 60, 120); g.scale(0.4, 0.4); g.translate(-100, -100); fxHeart(p); g.restore(); } g.restore(); }
};
/** the booking placard (400 x 260) */
export const fxPlacard = (p: Pen) => { p.poly([[8, 8], [392, 8], [392, 252], [8, 252]], "#1c1a20", 6); txt(p, "POLICE DEPT", 200, 60, 44, "#f4f1ea", 0, false); txt(p, "042095", 200, 140, 74, "#f4f1ea", 0, false); txt(p, "PITTSBURGH  PA", 200, 214, 30, "#f4f1ea", 0, false); };

/** the date card of shot 2 (420 x 560): a tear-off wall calendar, "JANUARY" in the red header, a huge "1995", a small grid,
 *  a "PITTSBURGH" ribbon; glow 0..1 makes the year shine gold (on "ninety-five") */
export const fxDateCard = (p: Pen, glow: number) => {
  const g = p.g;
  p.poly([[20, 40], [400, 40], [400, 520], [20, 520]], "#fbf6e8", 10);
  g.fillStyle = "#c8302e"; g.fillRect(25, 45, 370, 120); for (let i = 0; i < 6; i++) { p.ell(70 + i * 56, 40, 10, 16, "#9aa4b0", 5); }
  txt(p, "JANUARY", 210, 110, 64, "#ffffff", 0, false);
  if (glow > 0) { const r = g.createRadialGradient(210, 260, 10, 210, 260, 200); r.addColorStop(0, `rgba(255,214,63,${0.7 * glow})`); r.addColorStop(1, "rgba(255,214,63,0)"); g.fillStyle = r; g.fillRect(25, 170, 370, 200); }
  txt(p, "1995", 210, 262, 150 * (1 + 0.08 * glow), glow > 0.3 ? "#ffd23f" : "#241726", 0, glow > 0.3);
  g.fillStyle = "#2a2230"; for (let d = 0; d < 21; d++) { const i = d % 7, j = Math.floor(d / 7); g.fillRect(62 + i * 44, 370 + j * 36, 22, 16); }
  p.poly([[-10, 470], [430, 470], [415, 540], [5, 540]], "#2f5f8a", 7); txt(p, "PITTSBURGH", 210, 506, 52, "#ffffff", 0, false);
};
/** his hand pointing straight at the viewer (300 x 300): mustard cuff, fist, the index foreshortened toward us */
export const fxPointYou = (p: Pen) => {
  p.ell(150, 250, 95, 60, "#d9a520", 8);
  p.poly([[70, 230], [72, 140], [100, 110], [210, 110], [232, 140], [230, 230]], "#f2c49a", 8);
  for (let k = 0; k < 3; k++) p.arc(108 + k * 42, 150, 18, 12, 200, 340, 5, "#c8906a");
  p.ell(150, 100, 52, 52, "#f2c49a", 8); p.ell(150, 92, 30, 24, "#ffe2c8", 4); p.arc(150, 120, 34, 14, 20, 160, 5, "#c8906a");
};

// ---------------- shot 27: the book "THE DUNNING-KRUGER EFFECT", held up by its two authors, then its cover filling the frame ----------------
const DKTEAL = "#1d5b60", DKGOLD = "#f2c23a";
const dkLeather = (p: Pen, w: number, h: number) => {
  const g = p.g; g.fillStyle = DKTEAL; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) { const r1 = Math.sin(i * 71.3) * 4e4, r2 = Math.sin(i * 29.9) * 4e4; g.fillStyle = i % 2 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.04)"; g.fillRect((r1 - Math.floor(r1)) * w, (r2 - Math.floor(r2)) * h, w / 120, w / 120); }
  g.strokeStyle = DKGOLD; g.lineWidth = w / 70; g.strokeRect(w * 0.06, w * 0.06, w * 0.88, h - w * 0.12); g.lineWidth = w / 200; g.strokeRect(w * 0.085, w * 0.085, w * 0.83, h - w * 0.17);
};
/** the shining doodle of him on the cover (gold medallion), sheen pulsing with s */
const dkFace = (p: Pen, cx: number, cy: number, r: number, s = 0) => {
  p.ell(cx, cy, r * 1.32, r * 1.32, "#f7e7b0", r * 0.06); p.ell(cx, cy, r * 1.2, r * 1.2, null, r * 0.025);
  doodleFace(p, cx, cy, r, "dot", "#ffe9a0");
  const g = p.g; g.save(); g.globalAlpha = 0.55 + 0.25 * s; g.fillStyle = "#fff8d0"; g.beginPath(); g.ellipse(cx - r * 0.42, cy - r * 0.5, r * 0.2, r * 0.1, -0.6, 0, 7); g.fill(); g.restore();
  for (const [dx, dy] of [[0.62, 0.35], [-0.7, 0.48]]) { const x = cx + dx * r, y = cy + dy * r; g.beginPath(); g.moveTo(x, y - r * 0.1); g.bezierCurveTo(x + r * 0.07, y, x + r * 0.07, y + r * 0.08, x, y + r * 0.08); g.bezierCurveTo(x - r * 0.07, y + r * 0.08, x - r * 0.07, y, x, y - r * 0.1); g.fillStyle = "#ffd92e"; g.fill(); g.lineWidth = r * 0.025; g.strokeStyle = "#241726"; g.stroke(); }
};
/** the book held up in shot 27 (300 x 400): same cover as the insert, the title as gold bars too small to read */
export const fxDKBook = (p: Pen) => {
  dkLeather(p, 300, 400); const g = p.g;
  g.fillStyle = DKGOLD; g.fillRect(70, 52, 160, 14); g.fillRect(48, 80, 204, 26); g.fillRect(80, 118, 140, 18);
  dkFace(p, 150, 262, 62);
  g.lineWidth = 6; g.strokeStyle = "#241726"; g.strokeRect(3, 3, 294, 394); g.fillStyle = "#f4ecd8"; g.fillRect(292, 10, 6, 382);
};
/** the cover insert (1080 x 1890). u = shot-local frame since the cut; the / dk / eff / ex = local frames of THE, DUNNING-KRUGER, EFFECT, the stamp */
export const fxDKCover = (p: Pen, u: number, the: number, dk: number, eff: number, ex: number) => {
  dkLeather(p, 1080, 1890); const g = p.g;
  // rays behind the title on EFFECT
  if (u >= eff - 1) { const k = ease((u - eff + 1) / 8); g.save(); g.translate(540, 470); g.rotate(u * 0.01); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = `rgba(255,214,90,${0.22 * k})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -900 * k); g.lineTo(60, -900 * k); g.closePath(); g.fill(); } g.restore(); }
  const t1 = pp((u - the + 1) / 5), t2 = pp((u - dk + 2) / 6), t3 = pp((u - eff + 2) / 6);
  if (t1 > 0) txt(p, "THE", 540, 270, 84 * t1, DKGOLD, 0, false, "'Liberation Serif', serif");
  if (t2 > 0) { txt(p, "DUNNING-", 540, 400, 150 * t2, DKGOLD, -0.02); txt(p, "KRUGER", 540, 550, 170 * t2, DKGOLD, -0.02); }
  if (t3 > 0) txt(p, "EFFECT", 540, 710, 130 * t3, "#fbf3dc", 0.0);
  dkFace(p, 540, 1010, 175, 0.5 + 0.5 * Math.sin(u * 0.35));
  // sparkles around the medallion
  for (let k = 0; k < 5; k++) { const a = u * 0.05 + k * 1.26, ph = ((u + k * 7) % 20) / 20, s = 34 * Math.sin(Math.PI * ph); if (s < 2) continue; const x = 540 + Math.cos(a) * 300, y = 1010 + Math.sin(a) * 270;
    p.poly([[x, y - s], [x + s * 0.25, y - s * 0.25], [x + s, y], [x + s * 0.25, y + s * 0.25], [x, y + s], [x - s * 0.25, y + s * 0.25], [x - s, y], [x - s * 0.25, y - s * 0.25]], "#fff3b0", 3); }
  // EXHIBIT A: a red rubber stamp slams across the medallion
  const sk = u >= ex ? Math.max(1, 1.6 - 0.6 * ease((u - ex) / 4)) : 0;
  if (sk > 0) { g.save(); g.translate(560, 1190); g.rotate(-0.16); g.scale(sk, sk); g.globalAlpha = Math.min(1, (u - ex + 1) / 2); g.strokeStyle = "#d8322c"; g.lineWidth = 12; g.strokeRect(-260, -66, 520, 132); txt(p, "EXHIBIT A", 0, 6, 92, "#d8322c", 0, false); g.restore(); }
};
