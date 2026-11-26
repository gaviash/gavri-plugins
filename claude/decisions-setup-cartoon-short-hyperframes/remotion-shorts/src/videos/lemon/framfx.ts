// Drawings of the Fram short: the maps, the cross-section, the soap, Greely's page, cracks, splinters, dogs, flags.
// All on Pen canvases (plum ink like the cast). Inserts are 720 x 1280 cards that fill the frame.
import { Pen, INK } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const txt = (p: Pen, s: string, x: number, y: number, size: number, fill: string, rot = 0, stroke = true, font = "'Liberation Sans', sans-serif") => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = size * 0.16; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
};
/** a fat arrow along a polyline, drawn to fraction k (0..1), head at the tip */
const arrowPath = (p: Pen, pts: P2[], k: number, col: string, w: number) => {
  if (k <= 0.01) return;
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * k, out: P2[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) { if (L[i] <= T) out.push(pts[i]); else { const t = (T - L[i - 1]) / (L[i] - L[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)]); break; } }
  if (out.length < 2) return;
  const [a, b] = [out[out.length - 2], out[out.length - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const body = out.slice(0, -1).concat([[b[0] - Math.cos(ang) * w * 1.1, b[1] - Math.sin(ang) * w * 1.1]]);
  p.line(body, col, w);
  const hl = w * 2.2, hw = w * 1.6;
  p.poly([[b[0] + Math.cos(ang) * hl * 0.4, b[1] + Math.sin(ang) * hl * 0.4], [b[0] - Math.cos(ang) * hl + Math.cos(ang + Math.PI / 2) * hw, b[1] - Math.sin(ang) * hl + Math.sin(ang + Math.PI / 2) * hw], [b[0] - Math.cos(ang) * hl - Math.cos(ang + Math.PI / 2) * hw, b[1] - Math.sin(ang) * hl - Math.sin(ang + Math.PI / 2) * hw]], col, 8);
};
const along = (pts: P2[], k: number): [number, number, number] => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * cl(k);
  for (let i = 1; i < pts.length; i++) if (L[i] >= T) { const t = (T - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; }
  const n = pts.length - 1; return [pts[n][0], pts[n][1], 0];
};
const curve = (a: P2, b: P2, c: P2, n = 20): P2[] => { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]]); } return o; };
const blob = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 28): P2[] => { const o: P2[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 7 + seed * 2); o.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } return o; };
/** a tiny round ship seen from above, nose along ang */
const shipIcon = (p: Pen, x: number, y: number, ang: number, s = 1) => {
  const pts: P2[] = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = 1; pts.push([Math.cos(a) * 30 * s * r, Math.sin(a) * 14 * s]); }
  const c = Math.cos(ang), sn = Math.sin(ang);
  p.poly(pts.map(([u, v]) => [x + u * c - v * sn, y + u * sn + v * c] as P2), "#3a2c26", 6);
  p.ell(x, y, 5 * s, 5 * s, "#a8402e", 3);
};
const parchment = (p: Pen, w: number, h: number) => {
  const g = p.g; g.fillStyle = "#efe2c0"; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, h * 0.75); gr.addColorStop(0, "rgba(255,250,230,0)"); gr.addColorStop(1, "rgba(150,110,60,0.35)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
};

/** the Arctic seen from above (720 x 1280). drift 0..1 arrows grow; ship -1 hidden else 0..1 along the route; frozen 0..1 ice ring;
 *  miss 0..1 draws the real drift passing below the Pole */
export const fxArctic = (p: Pen, drift: number, ship: number, frozen: number, miss: number, pulse: number) => {
  parchment(p, 720, 1280);
  const cx = 360, cy = 600, R = 300;
  p.ell(cx, cy, R + 40, R + 40, "#7fb8d8", 10); // the Arctic Ocean
  // land around it: Greenland top-left, Canada left, Siberia right/bottom, Scandinavia bottom-left
  p.poly(blob(170, 310, 120, 150, 1), "#c9b27a", 9); p.poly(blob(80, 640, 90, 220, 2), "#b8a46e", 9);
  p.poly(blob(600, 760, 160, 240, 3), "#c4ab72", 9); p.poly(blob(260, 1000, 140, 120, 4), "#bfa66e", 9);
  txt(p, "GREENLAND", 170, 300, 38, "#5a4630", -0.2, false); txt(p, "SIBERIA", 600, 900, 44, "#5a4630", 0.1, false); txt(p, "NORWAY", 250, 1040, 38, "#5a4630", 0, false);
  // pack ice
  p.poly(blob(cx, cy, R * 0.86, R * 0.8, 7, 40), "#f6fbff", 8);
  for (let i = 0; i < 18; i++) { const a = i * 2.1, d = 60 + (i * 37) % 200; p.stroke([[cx + Math.cos(a) * d, cy + Math.sin(a) * d], [cx + Math.cos(a) * d + 30, cy + Math.sin(a) * d + 8]], 4, "#b8d8ec"); }
  // the Pole
  const PX = cx, PY = cy - 20;
  p.stroke([[PX, PY], [PX, PY - 80]], 7); p.poly([[PX, PY - 80], [PX + 50, PY - 66], [PX, PY - 52]], "#d8362f", 6); p.ell(PX, PY, 9, 9, INK, 0);
  txt(p, "NORTH POLE", PX, PY + 34, 34, "#26406e", 0, false);
  // drift arrows: Siberia -> past the Pole -> Greenland
  const routes: P2[][] = [curve([610, 760], [430, 480], [210, 380]), curve([560, 860], [330, 660], [130, 520]), curve([660, 620], [520, 360], [300, 250])];
  const flow = (pulse % 1) * 0.12;
  routes.forEach((rt, i) => arrowPath(p, rt, cl(drift * 1.4 - i * 0.2), i === 0 ? "#ffd23f" : "#8fd0ff", i === 0 ? 22 : 15));
  if (drift > 0.9) for (let k = 0; k < 3; k++) { const [x, y] = along(routes[0], (flow + k / 3) % 1); p.ell(x, y, 7, 7, "#ffffff", 3); }
  if (ship >= 0) {
    const [x, y, a] = along(routes[0], 0.04 + 0.42 * ship);
    if (frozen > 0) { const fr = blob(x, y, 60 * frozen + 10, 46 * frozen + 8, 9, 20); p.poly(fr, "rgba(255,255,255,0.9)", 6); for (let k = 0; k < 6; k++) { const aa = k * 1.05; p.stroke([[x + Math.cos(aa) * 30 * frozen, y + Math.sin(aa) * 24 * frozen], [x + Math.cos(aa) * 52 * frozen, y + Math.sin(aa) * 40 * frozen]], 4, "#8fc8e4"); } }
    shipIcon(p, x, y, a, 1.4);
    if (frozen > 0.6 && ship < 0.05) txt(p, "FROZEN IN", x + 20, y + 80, 40, "#ffffff", -0.05);
  }
  if (miss > 0) {
    const real = curve([610, 800], [470, 760], [170, 560]);
    for (let i = 0; i < 24; i++) { if (i / 24 > miss) break; const [x, y] = along(real, i / 24); p.ell(x, y, 8, 8, "#3a2c26", 0); }
    if (miss > 0.95) { const [x, y, a] = along(real, 0.55); shipIcon(p, x, y, a, 1.4); p.stroke([[PX, PY + 14], [PX, PY + 130]], 5, "#d8362f"); txt(p, "MISSED!", PX - 120, PY + 80, 50, "#ffffff", -0.06); }
  }
};

/** the Atlantic in 1910 (720 x 1280): Norway at the top, Madeira, Antarctica at the bottom. north 0..1 an arrow up from Norway;
 *  turn 0..1 the arrow from Madeira swings from north to south; dest 0..1 the South Pole flag pops */
export const fxAtlantic = (p: Pen, north: number, turn: number, dest: number, first = 0) => {
  parchment(p, 720, 1280);
  p.g.fillStyle = "#8ec4e0"; p.g.fillRect(40, 40, 640, 1200);
  p.poly(blob(470, 170, 110, 120, 11), "#c9b27a", 8); txt(p, "NORWAY", 470, 170, 40, "#5a4630", 0, false);
  p.poly(blob(600, 520, 120, 260, 12), "#c4ab72", 8); txt(p, "AFRICA", 600, 560, 40, "#5a4630", 0, false);
  p.poly(blob(120, 640, 90, 240, 13), "#bfa66e", 8);
  p.poly(blob(360, 1190, 300, 90, 14), "#f4f8fc", 8); txt(p, "ANTARCTICA", 360, 1180, 44, "#26406e", 0, false);
  const MX = 400, MY = 470; p.ell(MX, MY, 14, 14, "#c0583a", 5); txt(p, "MADEIRA", MX - 110, MY, 34, "#5a4630", 0, false);
  if (north > 0 && turn <= 0) arrowPath(p, [[470, 260], [470, 60]], north, "#ffd23f", 26);
  if (north > 0 && turn <= 0 && north > 0.8) txt(p, "NORTH POLE?", 470, 330, 46, "#ffffff", -0.04);
  if (turn > 0) {
    const ang = lerp(-Math.PI / 2, Math.PI / 2, cl(turn)), Lr = lerp(260, 640, cl(turn));
    arrowPath(p, [[MX, MY], [MX + Math.cos(ang) * Lr, MY + Math.sin(ang) * Lr]], 1, turn > 0.6 ? "#e0352b" : "#ffd23f", 28);
  }
  if (dest > 0) { const s = cl(dest * 1.3); const fx = 380, fy = 1150; p.stroke([[fx, fy], [fx, fy - 90 * s]], 8); p.poly([[fx, fy - 90 * s], [fx + 60 * s, fy - 74 * s], [fx, fy - 58 * s]], "#d8362f", 6); txt(p, "SOUTH POLE!", 360, 1040, 60 * s, "#ffffff", -0.05); }
  if (first > 0) { const s = first < 0.6 ? first / 0.6 * 1.2 : 1.2 - 0.2 * (first - 0.6) / 0.4; p.g.save(); p.g.translate(360, 700); p.g.rotate(-0.12); p.g.scale(s, s); p.poly([[-250, -90], [250, -90], [250, 90], [-250, 90]], "#e0352b", 12); txt(p, "FIRST!", 0, -10, 130, "#ffffff", 0); txt(p, "14 DEC 1911", 0, 62, 40, "#ffd23f", 0, false); p.g.restore(); }
};

/** cross-section (720 x 1280, blueprint): the bowl hull in the ice. slope 0..1 traces the widening side; push 0..1 contact arrows;
 *  split 0..1 the arrow splits into in (grey) + UP (yellow); rise 0..1 the hull lifts */
export const fxSection = (p: Pen, slope: number, push: number, g1: number, g2: number, rise: number, t: number, trail = 0) => {
  const split = g1;
  const g = p.g; g.fillStyle = "#1f4f8f"; g.fillRect(0, 0, 720, 1280);
  g.strokeStyle = "rgba(200,225,255,0.18)"; g.lineWidth = 2; for (let x = 0; x < 720; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1280); g.stroke(); } for (let y = 0; y < 1280; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(720, y); g.stroke(); }
  txt(p, "FRAM — CROSS-SECTION", 360, 110, 40, "#e8f2ff", 0, false);
  const cx = 360, lift = 150 * rise, deckY = 520 - lift, keelY = 930 - lift, B = 250;
  g.fillStyle = "rgba(120,190,240,0.35)"; g.fillRect(0, 760, 720, 520);
  // the hull: a bowl, widest at the deck
  const hull: P2[] = []; for (let i = 0; i <= 30; i++) { const th = (i / 30) * Math.PI; hull.push([cx - Math.cos(th) * B, deckY + (keelY - deckY) * Math.sin(th) ** 0.85]); }
  // the ice stays at the waterline; as the hull lifts, its ends slide in to keep touching the narrower part of the bowl
  const yIce = 520 + (930 - 520) * Math.sin(Math.PI * 6 / 30) ** 0.85; // contact height at rest
  const xAt = (side: number) => { for (let i = 0; i < 15; i++) { const a2 = side < 0 ? hull[i] : hull[30 - i], b2 = side < 0 ? hull[i + 1] : hull[29 - i]; if ((a2[1] - yIce) * (b2[1] - yIce) <= 0) { const k = (yIce - a2[1]) / (b2[1] - a2[1] || 1); return a2[0] + (b2[0] - a2[0]) * k; } } return cx + side * 60; };
  const cL: P2 = [xAt(-1), yIce], cR: P2 = [xAt(1), yIce];
  for (const s of [-1, 1]) {
    const c = s < 0 ? cL : cR, x0 = s < 0 ? -20 : 740, gap = 26 * (1 - push);
    const xe = c[0] + s * gap, yc = c[1];
    const blk: P2[] = [[x0, yc - 70], [xe + s * 30, yc - 60], [xe, yc], [xe + s * 24, yc + 80], [x0, yc + 90]];
    p.poly(blk, "#e8f4ff", 8); txt(p, "ICE", lerp(x0, xe, 0.45), yc + 10, 46, "#26406e", 0, false);
  }
  const hp: P2[] = [[cx - B, deckY], ...hull, [cx + B, deckY]];
  p.poly(hp, "#3a2c26", 9); p.poly([[cx - B - 10, deckY - 16], [cx + B + 10, deckY - 16], [cx + B + 10, deckY], [cx - B - 10, deckY]], "#b08a5c", 6);
  p.poly([[cx - 90, deckY - 16], [cx - 90, deckY - 90], [cx + 70, deckY - 90], [cx + 70, deckY - 16]], "#a8402e", 7);
  for (let k = 1; k <= 2; k++) { const inner = hull.map(([x, y]) => [cx + (x - cx) * (1 - k * 0.07), deckY + (y - deckY) * (1 - k * 0.06)] as P2); p.stroke(inner, 4, k === 1 ? "#c8955c" : "#8a6038"); }
  // "the sides WIDEN as they go up": a light runs up both flanks, from the keel to the deck
  if (trail > 0) { const up = hull.slice(15).map(([x, y]) => [x, y] as [number, number]); fxTrail(p, up, trail); fxTrail(p, up.map(([x, y]) => [2 * cx - x, y] as [number, number]), trail); }
  // the slope: the side widens as it goes up (label in the top margin)
  if (slope > 0) { const side = hull.slice(18, 31).map(([x, y]) => [x + 6, y] as P2); const n = Math.max(2, Math.round(side.length * slope)), drR = side.slice(0, n), drL = drR.map(([x, y]) => [2 * cx - x, y] as P2);
    /* both yellow sides shine: a pulsing glow under them and a glint running up them again and again */
    const pu = 0.8 + 0.2 * Math.sin(t * 9), gg = p.g;
    for (const dr of [drL, drR]) {
      gg.save(); gg.lineCap = "round"; gg.lineJoin = "round";
      for (const [w, a] of [[64, 0.22], [40, 0.4], [24, 0.7]] as [number, number][]) { gg.beginPath(); dr.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.strokeStyle = `rgba(255,214,90,${a * pu})`; gg.lineWidth = w; gg.stroke(); }
      gg.restore();
      p.line(dr, "#ffd23f", 12);
      const [gx, gy] = along(dr, (t * 0.6) % 1), r = gg.createRadialGradient(gx, gy, 0, gx, gy, 50); r.addColorStop(0, "rgba(255,255,240,0.95)"); r.addColorStop(1, "rgba(255,214,90,0)"); gg.fillStyle = r; gg.fillRect(gx - 50, gy - 50, 100, 100);
    } if (slope > 0.9 && g2 <= 0) { txt(p, "SIDES WIDEN ↑", 360, 210, 50, "#ffd23f", 0); } }
  // the ice push: one arrow from the ice onto each contact point, square to the hull (in and up)
  for (const s of [-1, 1]) {
    const c = s < 0 ? cL : cR, nx = -s * 0.55, ny = -0.83, L0 = 170;
    if (push > 0 && split < 0.05) { const a = cl(push * 1.3), jit = 3 * Math.sin(t * 9 + s); arrowPath(p, [[c[0] - nx * L0 + jit, c[1] - ny * L0], [c[0] - nx * L0 * (1 - a) + jit, c[1] - ny * L0 * (1 - a)]], 1, "#ffffff", 20); }
    // the same push split at the contact: a grey part inward (the ice squeezes), a yellow part upward (the ice lifts)
    if (split > 0) {
      arrowPath(p, [[c[0], c[1]], [c[0] - s * 80 * split, c[1]]], 1, "#a7b0ba", 16);
      if (g2 > 0) arrowPath(p, [[c[0], c[1]], [c[0], c[1] - 220 * g2]], 1, "#ffd23f", 26);
      void g1;
    }
  }
  if (g2 > 0.5) txt(p, "UP!", cx, deckY - 170, 100 * cl((g2 - 0.5) * 2), "#ffd23f", -0.06);
};

/** the soap (720 x 1280): squeeze 0..1 the hands close; shoot 0..1 it flies up out of frame */
export const fxSoap = (p: Pen, squeeze: number, shoot: number, t: number) => {
  const g = p.g; g.fillStyle = "#cfe8e4"; g.fillRect(0, 0, 720, 1280);
  for (let y = 0; y < 1280; y += 90) for (let x = (y / 90) % 2 ? 45 : 0; x < 720; x += 90) { g.fillStyle = (x + y) % 180 ? "#d8eeea" : "#c4e0dc"; g.fillRect(x + 3, y + 3, 84, 84); }
  g.fillStyle = "rgba(255,240,210,0.25)"; g.fillRect(0, 0, 720, 1280);
  const cy = 760 - 1150 * shoot * shoot, sq = 1 - 0.18 * squeeze * (1 - shoot), rx = 150 * sq, ry = 95 / sq;
  // the soap: a rounded bar, wet shine
  if (cy > -200) { const rot = shoot * 2.2; p.ell(360, cy, rx, ry, "#f7a8c4", 10, 0, 360, rot * 57); p.ell(330, cy - 30 / sq, rx * 0.45, ry * 0.25, "#fff0f6", 0, 0, 360, rot * 57); txt(p, "SOAP", 360, cy + 10, 52, "#d0507a", rot * 0.6, false); }
  // two hands from the sides: fingertips touch the bar, sleeves run off the frame edge
  for (const s of [-1, 1]) {
    const gap = (1 - squeeze) * 110 + shoot * 60, xi = 360 + s * (150 * (1 - 0.18 * squeeze) + 6 + gap), xo = s < 0 ? -30 : 750;
    p.poly([[xo, 650], [xi - s * 40, 662], [xi, 700], [xi, 830], [xi - s * 40, 860], [xo, 870]], "#ffe2c2", 9);
    for (let k = 0; k < 4; k++) p.ell(xi - s * 6, 690 + k * 44, 26, 20, "#ffe2c2", 7);
    const xs = s < 0 ? xo + 150 : xo - 150; p.poly([[xo, 640], [xs, 640], [xs, 880], [xo, 880]], "#3f6fb5", 9); // sleeve
  }
  // bubbles
  for (let k = 0; k < 10; k++) { const a = k * 2.4 + t * 0.6, up = ((t * 0.02 + k / 10) % 1); const bx2 = 360 + Math.cos(a) * (170 + 40 * (k % 3)), by = 760 - up * 500 - shoot * 300; const r = 12 + (k % 4) * 8; if (squeeze > 0.2) p.ell(bx2, by, r, r, "rgba(255,255,255,0.75)", 4); }
  if (shoot > 0.05 && shoot < 0.7) for (let k = 0; k < 5; k++) p.stroke([[300 + k * 30, 640 + 60 * shoot], [300 + k * 30, 740 + 60 * shoot]], 7, "#ffffff");
};

/** Greely's page (1024 x 768): a magazine column; underline 0..1 runs under the quoted fragment */
export const fxForum = (p: Pen, underline: number) => {
  const g = p.g; g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = "rgba(120,90,50,0.12)"; g.fillRect(0, 0, 1024, 768);
  txt(p, "THE FORUM", 512, 70, 64, "#2a2020", 0, false, "'Liberation Serif', serif");
  g.fillStyle = "#2a2020"; g.fillRect(80, 110, 864, 5);
  txt(p, "Will Dr. Nansen Succeed?", 512, 160, 44, "#2a2020", 0, false, "'Liberation Serif', serif");
  for (let i = 0; i < 9; i++) { if (i === 5) continue; g.fillStyle = "rgba(60,50,40,0.55)"; for (let k = 0; k < 6; k++) g.fillRect(90 + k * 140 + (i % 2) * 20, 240 + i * 52, 110 - (k * 13) % 40, 12); }
  const y = 240 + 5 * 52 + 6; g.font = "italic bold 46px 'Liberation Serif', serif"; g.fillStyle = "#1a1414"; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("…an illogical scheme of self-destruction.", 70, y);
  if (underline > 0) { g.fillStyle = "#c8302a"; g.fillRect(150, y + 30, 820 * cl(underline), 9); }
  txt(p, "— A. W. Greely", 800, 720, 34, "#2a2020", 0, false, "'Liberation Serif', serif");
};

/** a yardstick label (300 x 120) */
export const fxRuler = (p: Pen) => {
  p.poly([[10, 30], [290, 30], [290, 90], [10, 90]], "#f2c230", 7);
  for (let k = 1; k < 14; k++) p.stroke([[10 + k * 20, 30], [10 + k * 20, k % 5 ? 48 : 60]], 4);
  txt(p, "70 cm!", 150, 72, 34, "#1a1414", 0, false);
};
/** zigzag ice cracks on a 400 x 400 flat card (t 0..1 grows) */
export const fxCracks = (p: Pen, t: number, seed: number) => {
  for (let k = 0; k < 5; k++) { const a = seed + k * 1.3, pts: P2[] = [[200, 200]]; let x = 200, y = 200; for (let i = 1; i <= 6; i++) { if (i / 6 > t) break; x += Math.cos(a + (i % 2 ? 0.5 : -0.5)) * 30; y += Math.sin(a + (i % 2 ? 0.5 : -0.5)) * 30; pts.push([x, y]); } if (pts.length > 1) p.stroke(pts, 7, "#3a6a9a"); }
};
/** a splinter / ice chip on a 120 x 120 card */
export const fxChip = (p: Pen, col: string, v: number) => p.poly([[20, 60 + v * 10], [60, 14], [104, 50], [70, 106]], col, 7);
/** a big question mark (300 x 400) popping (t 0..1) */
export const fxQuestion = (p: Pen, t: number, ch = "?") => { const s = t < 0.6 ? t / 0.6 * 1.15 : 1.15 - 0.15 * (t - 0.6) / 0.4; txt(p, ch, 150, 210, 300 * s, "#ffd23f", 0.1); };
/** a husky running, side view, on a 400 x 260 card; ph 0..1 gait */
export const fxDog = (p: Pen, ph: number, col = "#8a8a94") => {
  const a = ph * Math.PI * 2, lg = (o: number) => 26 * Math.sin(a + o);
  for (const [x, o] of [[140, 0], [170, Math.PI], [270, Math.PI], [300, 0]] as const) p.line([[x, 160], [x + lg(o), 220]], col, 16);
  p.ell(220, 140, 110, 46, col, 8); p.ell(220, 160, 80, 20, "#f4f4f4", 0);
  p.ell(330, 104, 44, 36, col, 8); p.poly([[312, 76], [322, 44], [338, 74]], col, 6); p.poly([[340, 76], [354, 46], [362, 80]], col, 6);
  p.ell(360, 116, 26, 16, "#f4f4f4", 6); p.dot(374, 110, 6); p.dot(338, 98, 5);
  p.line([[112, 120], [80, 90 + 10 * Math.sin(a * 2)], [70, 70]], col, 18);
};
/** a sledge with a load (420 x 200) and a small Norwegian flag (1911) */
export const fxSledge = (p: Pen, flag: boolean) => {
  p.stroke([[20, 170], [380, 170], [404, 146]], 10, "#8a6a48"); for (const x of [60, 200, 340]) p.stroke([[x, 170], [x, 130]], 8, "#8a6a48");
  p.poly([[50, 130], [360, 130], [350, 70], [70, 70]], "#c8b48a", 8); p.stroke([[60, 100], [350, 100]], 5, "#6a5a3a");
  if (flag) { p.stroke([[90, 70], [90, -10 + 20]], 6); const fx = 90, fy = 10; p.poly([[fx, fy], [fx + 80, fy], [fx + 80, fy + 54], [fx, fy + 54]], "#ba0c2f", 5); p.poly([[fx + 22, fy], [fx + 34, fy], [fx + 34, fy + 54], [fx + 22, fy + 54]], "#ffffff", 0); p.poly([[fx, fy + 21], [fx + 80, fy + 21], [fx + 80, fy + 33], [fx, fy + 33]], "#ffffff", 0); p.poly([[fx + 25, fy], [fx + 31, fy], [fx + 31, fy + 54], [fx + 25, fy + 54]], "#00205b", 0); p.poly([[fx, fy + 24], [fx + 80, fy + 24], [fx + 80, fy + 30], [fx, fy + 30]], "#00205b", 0); }
};
/** wood splinters bursting (500 x 500, t 0..1) */
export const fxSplinters = (p: Pen, t: number) => {
  for (let i = 0; i < 10; i++) { const a = rad(-170 + i * 18), d = 40 + 210 * (1 - (1 - t) ** 2), x = 250 + Math.cos(a) * d, y = 260 + Math.sin(a) * d + 180 * t * t, r = rad(i * 40 + t * 300);
    const w = 40, h = 10; p.poly([[x - Math.cos(r) * w, y - Math.sin(r) * w], [x + Math.cos(r) * w - Math.sin(r) * h, y + Math.sin(r) * w + Math.cos(r) * h], [x + Math.cos(r) * w, y + Math.sin(r) * w]], i % 3 ? "#c8955c" : "#3a2c26", 5); }
};
/** creak lines (300 x 300), t pulses */
export const fxCreakLines = (p: Pen, t: number) => { const k = 0.6 + 0.4 * Math.sin(t * 20); for (let i = 0; i < 3; i++) p.arc(150, 150, 50 + i * 34 * k, 40 + i * 30 * k, 200, 340, 7, "#ffffff"); };

/** a dog team (1200 x 300): sledge at the left, traces, four dogs in pairs running right; ph 0..1 gait */
export const fxTeam = (p: Pen, ph: number) => {
  p.stroke([[40, 250], [330, 250], [356, 226]], 10, "#8a6a48"); for (const x of [70, 190, 310]) p.stroke([[x, 250], [x, 210]], 8, "#8a6a48");
  p.poly([[60, 210], [320, 210], [306, 150], [74, 150]], "#c8b48a", 8); p.stroke([[70, 180], [314, 180]], 5, "#6a5a3a");
  p.stroke([[330, 215], [1110, 200]], 4, "#3a2a22");
  for (let d = 0; d < 4; d++) { const g = p.g; g.save(); g.translate(420 + d * 180, 110); g.scale(0.62, 0.62); fxDog(p, (ph + d * 0.23) % 1, d % 2 ? "#8a8a94" : "#6a5a4a"); g.restore(); }
};

/** a vertical brace measuring the three layers (360 x 300): brace on the right edge (next to the planks), label to its left */
export const fxBrace = (p: Pen) => {
  p.stroke([[320, 20], [290, 20], [290, 280], [320, 280]], 9, "#ffd23f"); p.stroke([[290, 150], [265, 150]], 9, "#ffd23f");
  p.poly([[10, 105], [258, 105], [258, 195], [10, 195]], "#f2c230", 7); txt(p, "70 cm!", 134, 152, 58, "#1a1414", 0, false);
};

/** soft radial halo (300 x 300, use with soft: true): rgb 0-255, alpha at the centre a */
export const fxHalo = (p: Pen, rgb: [number, number, number], a: number) => {
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, r = g.createRadialGradient(150, 150, 0, 150, 150, 150);
  r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(0.45, `rgba(${c},${a * 0.45})`); r.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 300, 300);
};

/** a light running along a path ("highlight inside the matter"): pts in card units, k 0..1 = how far the light has run.
 *  Soft wide glow + bright core, with a hot head at the front. Draw it on the object's own card or an fx card above it. */
export const fxTrail = (p: Pen, pts: [number, number][], k: number, rgb: [number, number, number] = [255, 214, 120]) => {
  if (k <= 0 || pts.length < 2) return;
  const g = p.g, c = `${rgb[0]},${rgb[1]},${rgb[2]}`, L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const end = L[L.length - 1] * Math.min(1, k); let hx = pts[0][0], hy = pts[0][1];
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { if (L[i] <= end) { g.lineTo(pts[i][0], pts[i][1]); hx = pts[i][0]; hy = pts[i][1]; } else { const f = (end - L[i - 1]) / (L[i] - L[i - 1]); hx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f; hy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f; g.lineTo(hx, hy); break; } } };
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, a] of [[34, 0.18], [18, 0.35], [7, 0.95]] as [number, number][]) { path(); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.stroke(); }
  const r = g.createRadialGradient(hx, hy, 0, hx, hy, 40); r.addColorStop(0, "rgba(255,255,240,0.95)"); r.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = r; g.fillRect(hx - 40, hy - 40, 80, 80); g.restore();
};

/** a pencil that enters a map or a page (120 x 420 card, tip at the bottom centre: place the card so the tip is on the point) */
export const fxPencil = (p: Pen) => {
  p.poly([[40, 20], [80, 20], [80, 330], [60, 405], [40, 330]], "#f2c23a", 7);
  p.poly([[40, 330], [80, 330], [60, 405]], "#f3dcb0", 6); p.poly([[52, 375], [68, 375], [60, 405]], "#2a2230", 4);
  p.poly([[40, 20], [80, 20], [80, 60], [40, 60]], "#d98c9a", 6); p.poly([[40, 60], [80, 60], [80, 78], [40, 78]], "#b8b8c0", 5);
};
