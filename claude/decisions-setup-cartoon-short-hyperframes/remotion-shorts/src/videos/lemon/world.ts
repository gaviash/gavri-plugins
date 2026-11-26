// The world of the lemon short, one three.js scene holding every place 60 m apart; sky, fog, a camera-relative sun
// frozen per shot, the animated props, the cast cards. update(id, f, camera) poses everything.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, V, lam, Kit } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LOC, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { SHOTS, camAt, ShotDef, localsAt, charAmb, WF, BANK, BANK2, FLAT, TVROOM, POLICE, OFFICE, HALL, BAR, MUG, HERO, CCTV, HOOK, cctvAt, flick } from "./story";
import { buildBank, BANK_A, BANK_B, Bank, buildFlat, Flat, buildHeroProps, HeroProps, buildTVRoom, TVRoom, buildInterro, Interro, buildOffice, buildHall, buildBar, Bar, buildMug } from "./sets";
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
  private bankA: Bank; private bankB: Bank; private flat: Flat; private hp: HeroProps; private tvr: TVRoom; private intr: Interro; private bar: Bar;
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
    this.bankA = buildBank(R, b, BANK, BANK_A);
    this.bankB = buildBank(R, b, BANK2, BANK_B);
    this.flat = buildFlat(R, b, FLAT);
    this.tvr = buildTVRoom(R, b, TVROOM);
    this.intr = buildInterro(R, b, POLICE);
    buildOffice(R, b, OFFICE);
    buildHall(R, b, HALL);
    this.bar = buildBar(R, b, BAR);
    buildMug(R, b, MUG);
    b.build(R);
    this.hp = buildHeroProps(R);
    void col; void bx; void cy; void groundQuad; void V; void ctex; void lam; void twoTone; void smoothK;
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    if (s.base === 1 || s.base === 10 || s.base === 11 || s.base === 12) { fx = 0; fz = -1; } // the banks: the sun always comes through the same windows
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** the animated props of each place: where and how they are in this shot */
  private posProps(base: number, u: number, f: number) {
    const A = this.bankA;
    // bank A: the security camera sweeps the hall, then (hook) swivels onto him and its light blinks; the clock runs
    { const aim = Math.atan2(HERO[0] - CCTV[0], -(HERO[2] - CCTV[2])), dist = Math.hypot(HERO[0] - CCTV[0], HERO[2] - CCTV[2]), pitch = -Math.atan2(CCTV[1] - 1.6, dist);
      const c = base === 1 ? cctvAt(f) : { yaw: 0.5 * Math.sin(f * 0.03), rec: Math.floor(f / 15) % 2 ? 1 : 0.3 };
      A.cctv.rotation.set(pitch, -aim + c.yaw, 0); A.led.color.setRGB(0.25 + 3.4 * c.rec, 0.03, 0.03); }
    A.clockM.rotation.z = -f * 0.004; A.vaultWheel.rotation.z = 0.2 * Math.sin(f * 0.02);
    A.bell.rotation.x = base === 1 && f >= HOOK.wide ? 0.25 * Math.sin(f * 2.4) : 0; // the alarm bell shakes once the robbery is on
    A.rope.forEach((s, i) => { s.position.x = -2.3 + 0.012 * Math.sin(f * 0.11 + i * 0.4); });
    this.bankB.clockM.rotation.z = -f * 0.004;
    // shot 10: the street doors burst open on MARCHES (overshoot, then a little swing back); shot 12: bank B's doors are open, its alarm rings
    { const s10 = SHOTS[9], o = base === 10 ? (() => { const n = f - s10.a - (WF[63] - 3 - s10.a); return n < 0 ? 0 : 1.75 * (1 - Math.exp(-n / 2)) - 0.25 * Math.sin(Math.min(n, 30) * 0.35) * Math.exp(-n / 10); })() : 0;
      A.doors.forEach((d, i) => { d.rotation.y = (i === 0 ? 1 : -1) * o; }); }
    this.bankB.doors.forEach((d, i) => { d.rotation.y = base === 12 ? (i === 0 ? 1 : -1) * 1.3 : 0; });
    this.bankB.bell.rotation.x = base === 12 ? 0.3 * Math.sin(f * 2.4) : 0;
    // the flat: the TV flickers, the lamp breathes
    { const k = flick(f, 3, 0.12); this.flat.tv.color.setRGB(1.2 * k, 1.25 * k, 1.4 * k); this.tvr.tv.color.setRGB(1.15 * k, 1.2 * k, 1.3 * k); }
    // the karaoke bar: the disco ball turns; the neon sign flickers on at "karaoke" (shot 21), then hums
    { this.bar.micStand.visible = base !== 25; // the lineup glide: the stand would cross the student's 62
      this.bar.ball.rotation.y = f * 0.05; const n = f - (WF[157] - 4), on = base === 21 && n < 0 ? 0.08 : n < 8 && base === 21 ? ([0.1, 1, 0.2, 1, 0.4, 1, 1, 1][Math.max(0, n)] ?? 1) : 1; this.bar.sign.color.setScalar(2.2 * on * flick(f, 7, 0.04)); }
    // the interrogation lamp: a slow sway, jolted on CAN'T
    { const n = f - (WF[97] - 2); this.intr.lamp.rotation.z = 0.03 * Math.sin(f * 0.07) + (n >= 0 ? 0.16 * Math.exp(-n / 14) * Math.sin(n * 0.45) : 0); }
    void u; void WF;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], u = f - s.a, base = s.base;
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
    { const H2 = this.hp, all: Record<string, THREE.Object3D> = { lemonA: H2.lemonA, lemonB: H2.lemonB, knife: H2.knife, pola: H2.pola, photo: H2.photo, cuffs: H2.cuffs, print: H2.print, news: H2.news };
      for (const o of Object.values(all)) o.visible = false;
      const list = [...(st.props ?? [])]; if (st.lemon) list.push({ n: "lemonA", ...st.lemon, rz: st.lemon.roll });
      for (const pr of list) { const o = all[pr.n]; if (!o) continue; o.visible = true; o.position.set(...pr.p);
        const face = pr.abs ? 0 : Math.atan2(cam.position.x - pr.p[0], cam.position.z - pr.p[2]); o.rotation.set(pr.rx ?? 0, face + (pr.yaw ?? 0), pr.rz ?? 0);
        const sq = pr.sq ?? 0, sc = pr.s ?? 1; if (pr.n.startsWith("lemon")) o.scale.set(sc * (1 + 0.12 * sq), sc * (1 + 0.12 * sq), sc * (1 - 0.35 * sq)); else o.scale.setScalar(sc);
        if (pr.n === "pola") { H2.slotPhoto.visible = (pr.out ?? 0) > 0; H2.slotPhoto.position.set(0, -0.042, 0.06 + (pr.out ?? 0) * (0.121 / 2 + 0.005) - 0.121 / 2 * (1 - (pr.out ?? 0))); H2.flash.color.setRGB(0.9 + 6 * (pr.flash ?? 0), 0.9 + 6 * (pr.flash ?? 0), 0.85 + 5 * (pr.flash ?? 0)); H2.devA.opacity = 1 - (pr.dev ?? 0); }
        if (pr.n === "photo") H2.devB.opacity = 1 - (pr.dev ?? 1);
        if (pr.n === "cuffs") { const op = pr.out ?? 0; (H2.cuffL.children[1] as THREE.Object3D).rotation.z = Math.PI * 1.3 + 1.3 * op; (H2.cuffR.children[1] as THREE.Object3D).rotation.z = Math.PI * 1.3 + 1.3 * op; } } }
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
    return focus;
  }
}