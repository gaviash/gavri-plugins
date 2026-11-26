// The world of the fridge short, one three.js scene: the little kitchen and the garden behind it, the garage; sky, fog,
// a camera-relative sun frozen per shot, the two fridges, the cast cards. update(id, f, camera) poses everything.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, Kit } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LOC, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { SHOTS, camAt, ShotDef, localsAt, charAmb, FRIDGE, FRIDGE2, GARAGE, WF, door1At, freezer1At, door2At, freezer2At, heatAt, K, BACK_Z, WIN_X0, WIN_X1, FD, flick } from "./story";
import { Fridge, buildKitchen, buildGarage, Kitchen } from "./kitchen";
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


const smoothK = (u: number, u0: number, n: number) => { const x = Math.max(0, Math.min(1, (u - u0) / n)); return x * x * (3 - 2 * x); };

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
  private f1: Fridge; private f2: Fridge; private kit: Kitchen;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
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
    const b = new Batch();
    this.kit = buildKitchen(R, b);
    buildGarage(R, b);
    b.build(R);
    this.f1 = new Fridge("#f3e8cc", "1"); R.add(this.f1.g); this.f1.g.position.set(...FRIDGE);
    this.f2 = new Fridge("#9fdcc4", "2"); R.add(this.f2.g);
    void col; void bx; void cy; void groundQuad; void V; void ctex;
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

  /** both fridges, the clock, the thermometer, the fan, the plant, the oven, the roof: where and how they are in this shot */
  private posProps(base: number, u: number, f: number) {
    const F1 = this.f1, F2 = this.f2, k = this.kit;
    // fridge 1: standing at FRIDGE until shot 19, then shoved onto the counter and through the window on its side
    F1.g.visible = true; F1.g.rotation.set(0, 0, 0); F1.g.position.set(...FRIDGE); F1.butter.visible = true; F1.butterPool.visible = false; F1.butter.scale.set(1, 1, 1);
    const night = base === 10, inWin = base >= 20, wl = (w: number) => WF[w] - (f - u);
    let d1 = base === 1 ? door1At(f) : base === 3 ? 1.85 * smoothK(u, 6, 6) + 0.35 * (u < 6 ? u / 6 : 0) : base === 2 ? 0 : 1.8 + 0.03 * Math.sin(f * 0.07);
    let z1 = base >= 9 && base <= 12 ? freezer1At(f) : base > 12 ? 1.6 : 0;
    if (base === 2 || base === 16) { d1 = 0; z1 = 0; }
    if (base >= 9 && base <= 11) { d1 = 2.05; if (z1 > 0.5) z1 = 2.3; } // wider: the door bins and the freezer door clear his face while he sits inside // 16: closed, so the doors never cross the sweeping
    let heat = base === 1 ? heatAt(f) : base === 2 ? 0.4 : base === 18 ? 1.25 : base === 17 ? 1.1 : base === 10 ? 1.0 : 0.85;
    if (base === 12) heat = 0.85 + 0.6 * smoothK(u, wl(116) - 6, 6);
    if (base === 17) heat = 1.0 + 0.7 * smoothK(u, wl(184) - 3, 6);
    if (base === 19) { // he slams its door as he arrives, then one continuous shove from his contact (SHOVES) to the WINDOW
      const sv = wl(199), t = smoothK(u, sv - 2, wl(205) - sv + 2), lift = smoothK(u, sv + 2, 12); // 4 frames of visible pressing before it tips
      // the group is built from its base: on its side its body runs to -x, so the body centre is x - 0.89
      F1.g.position.set(FRIDGE[0] + (1.45 - FRIDGE[0]) * t + 0.89 * Math.sin(Math.PI / 2 * lift), (0.96 + FW_2()) * lift, FRIDGE[2] + (BACK_Z + FD / 2 - 0.35 - FRIDGE[2]) * t);
      F1.g.rotation.set(0, 0, Math.PI / 2 * lift); d1 = 1.8 * (1 - smoothK(u, sv - 13, 5)); z1 = 0; /* slammed as he runs past, shut before he arrives */
    }
    if (inWin) { F1.g.position.set(2.34, 0.96 + FW_2(), BACK_Z + FD / 2 - 0.35); F1.g.rotation.set(0, 0, Math.PI / 2); d1 = base === 20 ? 1.2 : 1.4; z1 = 0; heat = 1.0; }
    F1.set(d1, z1, heat * flick(f, 5, 0.04), base === 2 ? 0 : night ? 0.65 : base >= 13 && base <= 16 ? 0 : 1);
    { const red = base === 18 && u >= wl(192) - 2; F1.setBody(red ? "#f0835b" : "#f3e8cc"); F2.setBody(red ? "#e98b62" : "#9fdcc4"); } // HEATERS: both turn heater-red
    if (F1.midBin) F1.midBin.visible = !(base >= 9 && base <= 11); // the middle bin would cut his arm while he sits
    if (base === 9) { const m = smoothK(u, wl(96) - 1, 3); F1.butter.scale.set(1 + 0.35 * m, 1 - 0.55 * m, 1 + 0.3 * m); }
    if (base === 10) F1.butter.scale.set(1.35, 0.45, 1.3);
    if (base === 11) { const m = smoothK(u, wl(107) - 8, 16); F1.butter.scale.set(1.35 + 0.3 * m, 0.45 - 0.37 * m, 1.3 + 0.25 * m); }
    if (base === 10 || base === 17) F1.g.position.x += 0.004 * Math.sin(f * 3.1);
    // fridge 2: dragged across the garage (shot 7), then standing open in the middle of the kitchen until he unplugs it
    F2.g.visible = base >= 7 && base <= 11 || base >= 17 && base <= 19;
    F2.g.scale.x = base === 7 ? 1 : -1; // in the kitchen its door hinges on the right and swings away from him and the lens
    if (base === 7) { const x = GARAGE[0] + 0.6 - 0.018 * u; F2.g.position.set(x, 0, GARAGE[2] - 0.3); F2.g.rotation.set(0, 0.5, 0.06 * Math.sin(u * 0.5) * smoothK(u, 20, 6)); F2.set(0, 0, 0.1, 0); }
    else { F2.g.position.set(...FRIDGE2); F2.g.rotation.set(0, -0.35, 0); if (base === 19) F2.g.position.set(2.6, 0, -0.5); /* out of the push line of sight (the 18->19 crossfade changes angle) */ if (base === 8) { const k = smoothK(u, 0, 7); F2.g.position.x += 0.5 * (1 - k); F2.g.rotation.z = 0.04 * Math.sin(Math.min(1, u / 10) * Math.PI) * (1 - k); } const unplug = base === 19 ? smoothK(u, wl(195) - 1, 4) : 0, shut = base === 19 ? 1 - smoothK(u, wl(195) + 8, 5) : 1; F2.set(base === 7 ? 0 : door2At(f) * shut, freezer2At(f), (1 - unplug) * (base === 18 ? 1.25 : 0.8) * flick(f, 7, 0.05), (1 - unplug) * (night ? 0.65 : 1)); }
    // the clock races on "an hour later"; the mercury climbs; the fan turns weakly; the plant wilts as the film goes
    const race = base === 5 ? smoothK(u, 0, 30) : 0, hrs = (base === 5 ? 15.2 + race : base > 5 ? 16.2 : 15.2) + (base === 10 ? 6 : base === 11 ? 12 : 0) + f * 0.0004;
    k.clockH.rotation.z = -(hrs / 12) * Math.PI * 2; k.clockM.rotation.z = -hrs * Math.PI * 2;
    const merc = base < 5 ? 0.42 : base === 5 ? 0.42 + 0.26 * smoothK(u, WF[63] - this.a5 - 6, 7) + 0.03 * Math.sin(u * 0.8) * smoothK(u, WF[63] - this.a5, 4) : 0.72;
    k.mercury.scale.y = merc;
    k.fanBlades.rotation.z = -f * 0.08;
    k.plant.children.forEach((l, i) => { if (i === 0) return; const wilt = Math.min(1, 0.25 + f / 1400), a = ((i - 1) / 6) * Math.PI * 2; l.position.set(Math.cos(a) * 0.04, 0.2 - 0.04 * wilt, Math.sin(a) * 0.04); l.rotation.set(Math.sin(a) * (0.3 + 1.1 * wilt), 0, Math.cos(a) * (0.3 + 1.1 * wilt)); });
    const oven = 0; // Codex: the oven stays off (the OVEN gag is an overlay), or it would be another cause for the heat
    k.ovenGlow.color.setRGB(0.15 + 3.2 * oven, 0.08 + 1.0 * oven, 0.05 + 0.15 * oven);
    k.sunbeam.visible = base !== 10 && base !== 7 && base !== 21 && base !== 22;
    k.roof.visible = base === 21 || base === 22;
    k.backWall.forEach((m) => { m.visible = base !== 17 && !(base === 12 && u >= 35 && u < wl(116) + 7) && !(base === 10 && u < 16); });
    F2.plug.visible = F2.cord.visible = base !== 19; // shot 19: the one plug is the drawn one in his hand
    k.blinds.visible = base < 19; // rolled up for the window job // shot 17: a cutaway, the camera looks at the fridge's back from behind the wall
    k.cardboard.visible = inWin; k.tape.visible = inWin;
    k.tape.children.forEach((t, i) => { t.rotation.z = (i % 2 ? 1 : -1) * 0.3 + (base === 22 && i === 2 ? 0.25 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - wl(224) + 3) / 6))) * Math.exp(-Math.max(0, u - wl(224) - 3) / 10) + (u > wl(224) + 3 ? 0.12 : 0) : 0); }); // UGLIEST: a tape corner peels up and stays half off
    if (base === 20) k.tape.children.forEach((t, i) => { t.visible = i < 5 || u >= wl(210); }); // he lays the last strip on GAP
    k.meterDisc.rotation.y = f * (base === 17 ? 0.6 * (0.3 + smoothK(u, 60, 10)) : 0.05);
    k.outsideAC.children[1].rotation.z = f * 0.4;
    { const sm = lam("lawn", () => ({})); void sm; }
  }
  private a2 = 0; private a5 = 0;

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], u = f - s.a, base = s.base;
    this.a2 = SHOTS.find((x) => x.base === 2)!.a; this.a5 = SHOTS.find((x) => x.base === 5)!.a;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const Kl = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 8, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 260); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 560; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    { const loc = localsAt(base, u, f); for (let i = 0; i < 3; i++) { const l = loc[i]; LOC.uLocR.value[i] = l ? l.r : 0; if (l) { LOC.uLocPos.value[i].set(...l.p).applyMatrix4(cam.matrixWorldInverse); LOC.uLocCol.value[i].set(...l.c); } } LOC.uCharAmb.value = charAmb(s.light); }
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...Kl.bounce); TONE.uSat.value = Kl.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    Kl.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = Kl.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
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
    if (this.moon.visible) { const md = new THREE.Vector3(-0.3 + 0.6 * smoothK(u, 0, 90), 0.35, -1).normalize(); this.moon.position.copy(cam.position).addScaledVector(md, 900); this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(3.2))); }
    const cloudy = s.light !== "night" && s.light !== "lamp";
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = cloudy; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light === "golden" || s.light === "dusk" || s.light === "storm" ? "golden" : "day"][i % 4];
      mat.color.setScalar(1.1);
    }
    this.posProps(base, u, f);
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
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, kk, p.draw);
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
    void WIN_X0; void WIN_X1; void K; void door2At;
    return focus;
  }
}
const FW_2 = () => 0.41;
