import json,os
I=json.load(open(os.path.expanduser('~/ice-short/open/open.json')))
os.chdir(os.path.expanduser('~/remotion-shorts/src/videos/ice'))
s=open('story.ts').read()
def sub(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
sub('  { id: 19, a: 1937, b: TOTAL, light: "day", tau: live },  // NO JOKE.\n','''  { id: 19, a: 1937, b: TOTAL, light: "day", tau: live },  // NO JOKE.
  // the opening's new shots run on their own clock (see OPEN): frames 3000+ never reach the v1 timeline
  { id: 20, a: 3000, b: 3200, light: "winter", tau: live }, // Boston's ponds freeze solid
  { id: 21, a: 3000, b: 3200, light: "day", tau: live },    // the Caribbean is hot all year
  { id: 22, a: 3000, b: 3200, light: "day", tau: live },    // cut it here, ship it there
  { id: 23, a: 3000, b: 3200, light: "day", tau: live },    // sell them winter
''')
sub('XFADE: Record<number, number> = { 5: 8, 8: 8,','XFADE: Record<number, number> = { 8: 8,')
sub('export const OUT_TOTAL = TOTAL + PAUSES.reduce((a, [, n]) => a + n, 0);',f'''// v2 opening: output frames A..A+N play these segments [output frame, shot, shot clock]; everything after is the v1 film, E frames later
export const OPEN_E = {I['E']};
export const OPEN = {{ A: {I['A']}, N: {I['N']}, segs: {json.dumps(I['segs'])} as [number, number, number][] }};
export const CUE = {{ here: {I['here']}, ship: {I['ship']}, there: {I['there']}, winter: {I['winter']}, solid: {I['solid']}, hot: {I['hot']} }}; // frames after the shot's own start
export const OUT_TOTAL = TOTAL + PAUSES.reduce((a, [, n]) => a + n, 0) + OPEN_E;''')
sub('export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {','const layersOld = (F: number): { id: number; alpha: number; lf: number }[] => {')
a=s.index('// ---------------- camera ----------------')
s=s[:a]+'''export const layersAt = (F: number): { id: number; alpha: number; lf: number }[] => {
  if (F < OPEN.A) return layersOld(F);
  if (F >= OPEN.A + OPEN.N) return layersOld(F - OPEN_E);
  let g = OPEN.segs[0];
  for (const x of OPEN.segs) if (F >= x[0]) g = x;
  return [{ id: g[1], alpha: 1, lf: g[2] + F - g[0] }];
};

'''+s[a:]
sub('export const STORE: V3','export const POND: V3 = [-130, 0, -70];          // the frozen pond, Boston\nexport const STORE: V3')
sub('  19: [{ f: 1937,','''  20: [{ f: 3000, s: (f) => dolly(at(POND, -0.4, 1.9, -8.2), at(POND, -0.4, 1.7, 0), pushK(f, 3000, 0.0012), { fov: 44 }) }],
  21: [{ f: 3000, s: (f) => dolly(at(MAR, -3.2, 1.3, 20.5), at(MAR, -3.6, 3.5, 40), pushK(f, 3000, 0.0012), { fov: 56 }) }],
  22: [{ f: 3000, s: () => dolly(at(MAP, 0, 0, -3.95), at(MAP, 0, 0, 0), 1, { fov: 42 }) }],
  23: [{ f: 3000, s: (f) => dolly(at(BLOCK_M, 0.72, 1.55, -8.0), at(BLOCK_M, 0.72, 1.75, 0), pushK(f, 3000, 0.0012), { fov: 44 }) }],
  19: [{ f: 1937,''')
open('story.ts','w').write(s)
p=open('props.ts').read()
def sp(a,b):
    global p
    assert p.count(a)==1,a
    p=p.replace(a,b)
sp('SHOP, RICH, CAL, GAZETTE,','SHOP, RICH, CAL, POND, CUE, GAZETTE,')
sp('  coins: THREE.InstancedMesh; glass = new THREE.Group();','  coins: THREE.InstancedMesh; glass = new THREE.Group(); saleSign!: THREE.Object3D;')
sp('    sightSet([]);\n','''    // ---- the frozen pond: a painted ice sheet with saw lines, snowy firs, a stack of cut blocks ----
    const pondTex = ctex("pondHD", 1024, 1024, (g, r) => {
      g.fillStyle = "#cfeaf6"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.4})`; g.lineWidth = 3 + r() * 5; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + r() * 150, y + (r() - 0.5) * 80); g.stroke(); }
      g.strokeStyle = "#7eb6d4"; g.lineWidth = 7; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(k * 205, 0); g.lineTo(k * 205, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 205); g.lineTo(1024, k * 205); g.stroke(); }
    });
    const sheet = new THREE.Mesh(new THREE.CircleGeometry(15, 64).rotateX(-Math.PI / 2), lam("pondM", () => ({ map: pondTex }))); sheet.position.set(POND[0], 0.03, POND[2] + 3); sheet.receiveShadow = true; R.add(sheet);
    for (let i = 0; i < 26; i++) { const a = Math.PI * (0.05 + (i / 25) * 0.9), d = 19 + (i % 3) * 3.5; prop(batchless, kit, "tree_cone", POND[0] + Math.cos(a) * d * 1.2, 0, POND[2] + 3 + Math.sin(a) * d, 8 + (i % 4) * 1.6, i); }
    for (const [dx, dz, y] of [[-1.9, 1.6, 0.55], [-3.3, 1.6, 0.55], [-2.6, 1.7, 1.65]] as const) { const b = iceBlock(1.35, 1.1, 1.2); b.position.set(POND[0] + dx, y, POND[2] + dz); R.add(b); }
    // ---- the stand of the plan: a painted sign (unlit, a lit sign goes grey) ----
    const signTex = ctex("saleSign", 768, 512, (g) => { g.fillStyle = "#f6edd6"; g.fillRect(0, 0, 768, 512); g.strokeStyle = "#7a4a2e"; g.lineWidth = 22; g.strokeRect(14, 14, 740, 484); g.fillStyle = "#1f5f9e"; g.textAlign = "center"; g.font = font(150); g.fillText("WINTER", 384, 220); g.fillStyle = "#c0352b"; g.font = font(104); g.fillText("FOR SALE", 384, 390); });
    const sf = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: signTex })); sf.rotation.y = Math.PI; sf.position.set(0, 3.55, -0.05); sf.layers.set(NOINK);
    const postM = col("signPost", "#7a4a2e");
    const sign = group([BLOCK_M[0], 0, BLOCK_M[2] + 0.9], box(0.12, 3.0, 0.12, postM, 0.7, 1.5, 0), box(0.12, 3.0, 0.12, postM, -0.7, 1.5, 0), box(1.94, 1.32, 0.05, postM, 0, 3.55, 0.03), sf);
    shadow(sign); sf.castShadow = false; this.saleSign = sign; R.add(sign);
    sightSet([]);
''')
sp('this.marBlock.visible = this.marCoat.visible = id === 18;','''this.marBlock.visible = id === 18 || id === 23; this.marCoat.visible = id === 18;
    this.saleSign.visible = id === 23 && f >= 3000 + CUE.winter - 2;
    if (this.saleSign.visible) { const u = clamp01((f - (3000 + CUE.winter - 2)) / 5), s = u < 1 ? 0.7 + 0.5 * Math.sin((Math.PI / 2) * u) - 0.2 * u * u : 1; this.saleSign.scale.set(s, s, s); }''')
open('props.ts','w').write(p)
c=open('cast.ts').read()
def sc(a,b):
    global c
    assert c.count(a)==1,a
    c=c.replace(a,b)
sc('MAP, HOIST, Light } from "./story";','MAP, HOIST, POND, MAR, CUE, Light } from "./story";')
sc('    case 19: break;\n','''    case 19: break;
    case 20: { // Boston's ponds freeze solid: the saw goes through the ice; Tudor counts blocks
      snow(cam, out, t, POND, 46, 8);
      stand(cam, out, 1, TUDOR, "tudor", [POND[0] + 1.5, 0, POND[2] - 0.6], { expr: "grin", prop: "clipboard", look: -0.5, gaze: -0.2 }, t);
      const wk: V3 = [POND[0] - 0.75, 0, POND[2] - 0.4]; stand(cam, out, 2, BOS2, "bos2", wk, { expr: "smile_closed", gaze: -0.6, look: 0.2 }, t);
      { const y = 0.42 + 0.16 * Math.sin(t * 15), p = on(cam, wk, 0.56, 0, 0.1); out.fx.push({ key: "saw", cw: 120, ch: 420, draw: (pn) => { pn.poly([[48, 110], [76, 110], [76, 410], [62, 410], [48, 395]], "#c9d2db", 7); pn.poly([[22, 30], [98, 30], [98, 110], [22, 110]], "#8a5f3b", 7); }, x: p[0], y, z: p[2], w: 0.2, h: 0.72 }); }
      break; }
    case 21: { // the Caribbean is hot all year: a big sun, someone fanning himself
      const c: V3 = [MAR[0] - 3.2, 0, 26.5], hotK = clamp01((t - (3000 + CUE.hot) / FPS + L2) / 0.2), sun: V3 = on(cam, [MAR[0] - 3.5, 8.2, 48], -0.6, 0, 0);
      const u = q((t * 0.5) % 1, 20); out.fx.push({ key: `sunfx${u}`, cw: 500, ch: 500, draw: (pn) => { fxBurst(pn, 0.42 + 0.06 * Math.sin(u * 6.283), "#ffcf3f", 14, 90, 225); pn.ell(250, 250, 92, 92, "#fff0a8", 9); }, x: sun[0], y: sun[1], z: sun[2], w: 9, h: 9 });
      stand(cam, out, 2, BOS2, "bos2", c, { expr: "pained", wave: q(0.45 * Math.sin(t * 13), 16), gaze: 0.3 }, t);
      if (hotK > 0) for (const [dx, ph] of [[-0.32, 0], [0.32, 0.4]] as const) { const v = q((t * 1.5 + ph) % 1, 16); const p = on(cam, c, dx, 1.74 - 0.5 * v, 0.2); out.fx.push({ key: `sweat${Math.round(v * 3)}`, cw: 80, ch: 120, draw: (pn) => pn.poly([[40, 8], [66, 70], [40, 108], [14, 70]], "#8fd0ff", 7), x: p[0], y: p[1], z: p[2], w: 0.1, h: 0.15 }); }
      break; }
    case 22: { // cut it here (a block at Boston), ship it there (the line down to the Caribbean)
      const f = (t * FPS) - 3000, k = q(clamp01((f - CUE.ship) / (CUE.there + 10 - CUE.ship)), 40), bk = clamp01((f - CUE.here + 3) / 5);
      if (bk > 0) { const p = pg(MAP, 0.27, 0.115), m = backOut(bk); out.fx.push({ key: "miniIce", cw: 160, ch: 160, draw: (pn) => pn.poly([[22, 44], [100, 28], [140, 56], [140, 124], [58, 140], [22, 112]], "#cfeefa", 9), x: p[0], y: p[1], z: p[2], w: 0.3 * m, h: 0.3 * m }); }
      out.fx.push({ key: `line22|${k}`, cw: 700, ch: 1240, draw: (pn) => { const g = pn.g, x0 = 0.28 * 700, y0 = 0.15 * 1240, x1 = 0.3 * 700, y1 = 0.355 * 1240, xc = 0.46 * 700, yc = 0.25 * 1240; g.setLineDash([24, 14]); g.strokeStyle = "#e0352b"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 30 && i / 30 <= k + 1e-6; i++) { const u = i / 30; g.lineTo((1 - u) ** 2 * x0 + 2 * (1 - u) * u * xc + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * yc + u * u * y1); } g.stroke(); g.setLineDash([]); }, x: MAP[0], y: MAP[1], z: MAP[2] - 0.02, w: 1.75, h: 3.1 });
      if (k > 0) { const u = k, X = (1 - u) ** 2 * 0.28 + 2 * (1 - u) * u * 0.46 + u * u * 0.3, Y = (1 - u) ** 2 * 0.15 + 2 * (1 - u) * u * 0.25 + u * u * 0.355, p = pg(MAP, X, Y - 0.035); out.fx.push({ key: "ship", cw: 200, ch: 180, draw: (pn) => shipIcon(pn), x: p[0], y: p[1], z: p[2], w: 0.3, h: 0.27 }); }
      break; }
    case 23: { // sell them winter: the plan on the quay, the sign drops on the word and it snows on one block in the sun
      const on_ = t * FPS >= 3000 + CUE.winter - 2;
      stand(cam, out, 1, TUDOR, "tudor", TUDOR_M, { expr: on_ ? "grin" : "smile", pose: "point", poseK: clamp01((t * FPS - 3000) / 6), look: 0.6 }, t);
      if (on_) snow(cam, out, t, BLOCK_M, 34, 3.5);
      break; }
''')
open('cast.ts','w').write(c)
w=open('world.ts').read()
a='const SUN_SHOT: Record<number, { az?: number; el?: number }> = {'; assert a in w
w=w.replace(a,a+' 20: { az: 125, el: 34 }, 21: { az: 130, el: 62 }, 23: { az: 125, el: 58 },'); open('world.ts','w').write(w)
