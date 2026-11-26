// The whole place as one three.js scene: sky, sea, beach + dune, the whale (intact / torn / buried), the twenty cases,
// the blubber chunks, the lot with Walter's Oldsmobile, the bulldozer, the news camera, the park sign, the town,
// clouds and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Machinery (sky shader, camera-relative frozen sun, two-tone uniforms, card pool) is the bridge short's world.ts.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, V, lam, buildCoast, Kit, Ray, kitClone } from "./build";
import { ctex, waterNear, waterFar, cloudHD, grassHD, rng } from "./paint";
import { Pen, fxWhaleSign } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3, WHALE, WHALE_L, WHALE_H, CRATES, SHORE, CAR, CAMERAMAN, PARK, DOZER0, duneY,
  whaleState, CHUNKS, CAR_CHUNK, chunkAt, T_CRUSH, smooth, clamp01, liftAt, segT, BURY, UNVEIL, AD, CRATE_SHOTS, CHUNK_SHOTS, CAR_SHOTS,
} from "./story";
const MOUND_X = 9.8, BLADE = 1.9; // mound half-length (m); dozer blade tip ahead of its origin (tractor-shovel at h 3)

// ---------------- assets ----------------
const NATURE = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "grass_large", "grass", "flower_redA", "flower_yellowA", "lantern", "stall-bench", "cart"];
const CARS = ["sedan", "van", "suv", "hatchback-sports", "truck-flat", "tractor-shovel"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    const load = (dir: string, n: string) => loader.loadAsync(staticFile(`${dir}/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const);
    kitP = Promise.all([...NATURE.map((n) => load("bridge", n)), ...CARS.map((n) => load("whale", n))])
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
/** per-shot sun override (camera-relative degrees, lights.ts): front-light the wides, side-light the faces */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 11: { az: 120 }, 17: { az: 125 }, 18: { az: 150, el: 40 }, 22: { az: 140, el: 16 }, 21: { az: 120, el: 10 }, 14: { az: 40, el: 35 } };

// ---------------- painted textures ----------------
/** dry sand: warm ochre-beige with fine speckle, ripple strokes and a few shell flecks (low contrast: the two-tone light models) */
const sandHD = () => ctex("sandHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#e7cf9c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,110,60,0.10)" : "rgba(255,245,215,0.16)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 2); }
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = r() * 1024, y = r() * 1024, w = 60 + r() * 140;
    g.strokeStyle = "rgba(160,118,66,0.16)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 10 - r() * 8, x + w, y); g.stroke();
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(250,240,232,0.7)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3, 2, r() * 3, 0, 7); g.fill(); }
});
const wetHD = () => ctex("wetHD", 512, 512, (g, r) => {
  g.fillStyle = "#c9ab78"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2500; i++) { g.fillStyle = "rgba(120,90,55,0.12)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const dirtHD = () => ctex("dirtHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#b39469"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,66,40,0.14)" : "rgba(235,215,180,0.14)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 3); }
  for (let k = 0; k < 2; k++) { g.strokeStyle = "rgba(90,66,40,0.18)"; g.lineWidth = 22; g.beginPath(); g.moveTo(0, 380 + k * 260); g.bezierCurveTo(300, 330 + k * 260, 700, 430 + k * 260, 1024, 380 + k * 260); g.stroke(); }
});
/** whale skin: slate grey-blue, lighter belly band, long pale scratches and mottling (sperm whales are scarred) */
const whaleTex = () => ctex("whaleHD", 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5f6c7e"); gr.addColorStop(0.62, "#6d7b8d"); gr.addColorStop(0.8, "#8f98a4"); gr.addColorStop(1, "#a7adb5");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "40,48,62" : "150,160,175"},0.10)`; g.beginPath(); g.ellipse(r() * 1024, r() * 400, 8 + r() * 26, 5 + r() * 12, r() * 3, 0, 7); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = r() * 1024, y = 40 + r() * 320, l = 30 + r() * 90, a = (r() - 0.5) * 0.7;
    g.strokeStyle = "rgba(205,212,222,0.55)"; g.lineWidth = 2 + r() * 2.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
});
/** the torn top after the blast: raw pink blubber with darker pits */
const woundTex = () => ctex("woundHD", 512, 256, (g, r) => {
  g.fillStyle = "#d79a92"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.6 ? "rgba(150,70,70,0.25)" : "rgba(255,225,215,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 256, 6 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
/** a case of dynamite, no text: red planks, dark corner battens, a yellow band */
const crateTex = () => ctex("crateHD", 256, 256, (g) => {
  g.fillStyle = "#b8433a"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(90,20,20,0.35)"; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 5);
  g.fillStyle = "#e7c24f"; g.fillRect(0, 108, 256, 40);
  g.strokeStyle = "#4a1e1e"; g.lineWidth = 16; g.strokeRect(8, 8, 240, 240);
});

// ---------------- geometry ----------------
/** sperm whale on its belly: blunt box-like head (+x), tapering tail stock, horizontal flukes, small flippers;
 *  built along +x from a deformed sphere, base flattened into the sand. Smooth normals for clean ink. */
const whaleGeo = () => {
  const g = new THREE.SphereGeometry(1, 64, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const hl = WHALE_L / 2;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const u = x; // -1 tail .. +1 head
    const k = u > 0 ? 1 - 0.08 * u * u : Math.max(0.08, 1 - 0.92 * (-u) ** 1.6); // fat forward, thin tail stock
    const box = u > 0.3 ? 0.35 * smooth((u - 0.3) / 0.5) : 0; // the squared-off sperm-whale head
    const sq = (v: number) => Math.sign(v) * Math.abs(v) ** (1 - box * 0.5);
    y = sq(y) * k; z = sq(z) * k;
    x = u * hl;
    const yy = y * (WHALE_H / 2 + 0.2), zz = z * 1.85;
    p.setXYZ(i, x, Math.max(-0.05, yy + WHALE_H / 2 - 0.25), zz);
  }
  g.computeVertexNormals();
  return g;
};
const flukeGeo = () => {
  const g = new THREE.SphereGeometry(1, 24, 12);
  g.scale(1.1, 0.16, 2.2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) - 0.35 * Math.abs(z)); } // swept back
  g.computeVertexNormals();
  return g;
};

type Mats = Record<string, THREE.Material>;
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private whale = new THREE.Group(); private wound: THREE.Mesh; private mound: THREE.Mesh;
  private crates = new THREE.Group();
  private chunks: THREE.InstancedMesh;
  private car: THREE.Object3D | null = null; private carChunk: THREE.Mesh; private adCar: THREE.Object3D | null = null; private cloth!: THREE.Mesh;
  private dozer: THREE.Object3D | null = null; private pile!: THREE.Mesh;
  private foam: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    // ---- sky + light (bridge world.ts, unchanged) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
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
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground: beach, wet band, dune (height field), lot, inland grass ----
    const b = new Batch();
    const rep = (t: THREE.Texture, k: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 16; return t; };
    M.sand = lam("sandHD", () => ({ map: rep(sandHD(), 1) }));
    M.wet = lam("wetHD", () => ({ map: rep(wetHD(), 1) }));
    M.dirt = lam("dirtHD", () => ({ map: rep(dirtHD(), 1) }));
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    b.add(groundQuad(-900, 900, -52, 33, 0, 12), M.sand);
    b.add(groundQuad(-900, 900, 33, SHORE + 1, 0.005, 12), M.wet);
    b.add(groundQuad(-900, 900, -900, -52, 0, 8), M.grass);
    b.add(groundQuad(22, 52, -42, -12, 0.012, 15), M.dirt);
    b.add(duneGeo(), M.sand);
    // the lot: low timber stops at the bumper line
    M.wood = lam("lotWood", () => ({ color: "#8a6446" }));
    for (let x = 24; x < 51; x += 4.2) b.add(boxGeo(V(x - 0.9, 0, -32.6), V(x + 0.9, 0.18, -32.3)), M.wood);
    b.build(R);
    buildCoast(R, kit, sightLines());

    // ---- sea: the bridge's river shader as surf: depression-angle gradient + drifting marks ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "sea1";
    const wm = new THREE.Mesh(groundQuad(-900, 900, SHORE - 0.4, 900, 0.03, 1), waterM);
    wm.receiveShadow = true;
    R.add(wm);
    // three foam lines rolling in (unlit white, no ink)
    const foamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.98, 1.0, 1.0), side: THREE.DoubleSide });
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(foamGeo(i), foamM); m.layers.set(NOINK); this.foam.push(m); R.add(m); }

    // ---- the whale ----
    const skin = lam("whaleHD", () => ({ map: whaleTex() }));
    const body = new THREE.Mesh(whaleGeo(), skin);
    const fluke = new THREE.Mesh(flukeGeo(), skin); fluke.position.set(-WHALE_L / 2 - 0.6, 0.35, 0);
    const fl = new THREE.SphereGeometry(1, 20, 10); fl.scale(0.9, 0.12, 0.42);
    const finL = new THREE.Mesh(fl, skin); finL.position.set(3.2, 0.25, 1.9); finL.rotation.y = 0.5;
    const finR = new THREE.Mesh(fl, skin); finR.position.set(3.2, 0.25, -1.9); finR.rotation.y = -0.5;
    const eyeM = lam("whaleEye", () => ({ color: "#1d1820" }));
    const eyeG = new THREE.SphereGeometry(0.11, 12, 8);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(eyeG, eyeM); e.position.set(4.6, 1.0, s * 1.62); this.whale.add(e); }
    this.wound = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lam("woundHD", () => ({ map: woundTex() })));
    this.wound.scale.set(3.6, 0.55, 1.5); this.wound.position.set(0.4, WHALE_H * 0.58, 0);
    this.whale.add(body, fluke, finL, finR, this.wound);
    this.whale.position.set(...WHALE);
    this.whale.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(this.whale);
    // the burial mound (golden shots): sand over the whale, grows with the bulldozer
    this.mound = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), lam("mound", () => ({ color: "#9a7048" }))); // fresh dug sand: darker than the beach, reads under golden light; covers the flukes (x -9.5)
    this.mound.position.set(WHALE[0], -0.02, WHALE[2]); this.mound.castShadow = true; this.mound.receiveShadow = true;
    R.add(this.mound);
    // sand rolling in front of the dozer blade (shot 20)
    this.pile = new THREE.Mesh(this.mound.geometry, this.mound.material); this.pile.castShadow = true; this.pile.receiveShadow = true; R.add(this.pile);

    // ---- twenty cases against the landward flank: 5 x 2 x 2 ----
    const crateM = lam("crateHD", () => ({ map: crateTex() })), cg = new THREE.BoxGeometry(0.78, 0.5, 0.5);
    for (let i = 0; i < 20; i++) {
      const c = new THREE.Mesh(cg, crateM), col = i % 5, row = Math.floor(i / 5) % 2, lev = Math.floor(i / 10), r = rng(i + 3);
      c.position.set(CRATES[0] + (col - 2) * 0.82 + (r() - 0.5) * 0.06, 0.25 + lev * 0.5, CRATES[2] + row * 0.54 + (r() - 0.5) * 0.05);
      c.rotation.y = (r() - 0.5) * 0.12; c.castShadow = true; c.receiveShadow = true;
      c.userData.base = c.position.clone(); this.crates.add(c);
    }
    R.add(this.crates);

    // ---- blubber chunks: one instanced mesh, posed every frame ----
    const blubber = lam("blubber", () => ({ color: "#d9a39b" }));
    const cgeo = lumpGeo();
    this.chunks = new THREE.InstancedMesh(cgeo, blubber, CHUNKS.length);
    this.chunks.castShadow = true; this.chunks.receiveShadow = true; this.chunks.frustumCulled = false;
    R.add(this.chunks);
    this.carChunk = new THREE.Mesh(cgeo, blubber); this.carChunk.castShadow = true; R.add(this.carChunk);

    // ---- the lot: Walter's car + a few others; the bulldozer; the news camera ----
    // a long 1970 American sedan: the kit sedan stretched 1.45x, lowered, with chrome bumpers
    const longSedan = () => {
      const c = kitClone(kit, "sedan", 1.45);
      if (!c) return null;
      const g = new THREE.Group(); c.scale.multiply(new THREE.Vector3(1.08, 0.78, 1.6)); g.add(c); // long, low land yacht
      const chrome = lam("chrome", () => ({ color: "#d8dde3" }));
      for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.14), chrome); b.position.set(0, 0.36, s * 2.3); g.add(b); }
      g.traverse((o) => { o.castShadow = true; });
      return g;
    };
    this.car = longSedan();
    if (this.car) { this.car.position.set(...CAR); this.car.rotation.y = Math.PI / 2; R.add(this.car); }
    // ---- the "whale of a deal" ad stage: sunburst backdrop, turntable, the same car brand-new ----
    {
      const burst = ctex("adBurst", 1024, 768, (g) => {
        const cx = 512, cy = 430;
        g.fillStyle = "#ffd75e"; g.fillRect(0, 0, 1024, 768);
        for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI * 2, a1 = a0 + Math.PI / 24; g.fillStyle = i % 2 ? "#ff9a3c" : "#ffb347"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 1400, cy + Math.sin(a0) * 1400); g.lineTo(cx + Math.cos(a1) * 1400, cy + Math.sin(a1) * 1400); g.fill(); }
        g.fillStyle = "#3a6fd0"; g.fillRect(0, 640, 1024, 128); g.fillStyle = "#ffffff"; for (let i = 0; i < 12; i++) g.fillRect(40 + i * 84, 690, 46, 10);
      });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(14, 10.5), new THREE.MeshBasicMaterial({ map: burst, color: 0xe8e8e8 }));
      bd.position.set(AD[0], 4.2, AD[2] - 4.5); bd.layers.set(NOINK); R.add(bd);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 48).rotateX(-Math.PI / 2), lam("adFloor", () => ({ color: "#e86a4a" }))); floor.position.set(AD[0], 0.01, AD[2]); floor.receiveShadow = true; R.add(floor);
      const table = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 0.22, 48), lam("adTable", () => ({ color: "#f4f1ea" }))); table.position.set(AD[0], 0.11, AD[2]); table.receiveShadow = true; table.castShadow = true; R.add(table);
      this.adCar = longSedan();
      if (this.adCar) { this.adCar.position.set(AD[0], 0.22, AD[2]); R.add(this.adCar); }
    }
    for (const [n, x, z, yaw] of [["van", 28.5, -26, Math.PI / 2], ["suv", 43.5, -26.4, Math.PI / 2], ["hatchback-sports", 47.5, -18, -Math.PI / 2], ["truck-flat", 26, -17.5, -Math.PI / 2]] as const) {
      const o = kitClone(kit, n, n === "truck-flat" ? 2.0 : 1.55);
      if (o) { o.position.set(x, 0, z); o.rotation.y = yaw; o.traverse((c) => { c.castShadow = true; }); R.add(o); }
    }
    this.dozer = kitClone(kit, "tractor-shovel", 3.0);
    if (this.dozer) { this.dozer.rotation.y = Math.PI / 2; this.dozer.traverse((o) => { o.castShadow = true; }); R.add(this.dozer); }
    const tv = new THREE.Group(), dark = lam("tvBody", () => ({ color: "#3b3f4a" })), steel = lam("tvSteel", () => ({ color: "#9aa0a8" }));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.62), dark); head.position.y = 1.5;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.3, 14).rotateX(Math.PI / 2), steel); lens.position.set(0, 1.5, 0.45);
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18).rotateZ(Math.PI / 2), dark); reel.position.set(0, 1.78, -0.05);
    tv.add(head, lens, reel);
    for (const a of [0, 2.1, 4.2]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.45, 6), steel); l.position.set(Math.sin(a) * 0.28, 0.66, Math.cos(a) * 0.28 - 0.05); l.rotation.set(-Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); tv.add(l); }
    tv.position.set(CAMERAMAN[0] + 0.8, duneY(CAMERAMAN[0] + 0.8, CAMERAMAN[2] + 0.5), CAMERAMAN[2] + 0.5);
    tv.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(tv);

    // ---- the park sign: unlit painted face (a lit sign goes grey-blue: bridge readability trap) ----
    const sign = new THREE.Group();
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: ctex("whaleSign", 840, 560, (g) => fxWhaleSign(new Pen(g))), alphaTest: 0.5, color: 0xe6e6e6 }));
    board.layers.set(NOINK); board.position.set(0, 1.75, 0.09); // box front face is at z 0.04: coplanar = z-fight flicker
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.7, 0.08), lam("signWood", () => ({ color: "#7a5236" }))); back.position.set(0, 1.75, 0);
    sign.add(board, back);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), lam("signWood", () => ({ color: "#7a5236" }))); p.position.set(s * 1.0, 1.3, -0.06); sign.add(p); }
    // the unveiling cloth (shot 22): drapes the board, slides down on "They picked"
    this.cloth = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.9, 0.06), lam("cloth", () => ({ map: ctex("clothFolds", 256, 256, (g) => { for (let x = 0; x < 256; x++) { const v = 0.75 + 0.25 * Math.sin(x * 0.11) * Math.sin(x * 0.037 + 1); g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(38 * v)},${Math.round(48 * v)})`; g.fillRect(x, 0, 1, 256); } g.fillStyle = "#e0b64a"; g.fillRect(0, 236, 256, 20); }) })));
    this.cloth.position.set(0, 1.75, 0.14); sign.add(this.cloth);
    sign.position.set(...PARK);
    sign.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(sign);
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2), M.grass); lawn.position.set(PARK[0], 0.02, PARK[2] + 3); lawn.receiveShadow = true; R.add(lawn);

    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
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
    const az = THREE.MathUtils.degToRad(s.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau(t), L = LIGHTS[s.light], ws = whaleState(id, t);
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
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
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- sea + foam ----
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    this.foam.forEach((m, i) => {
      const u = (t * 0.16 + i / 2) % 1; // each line rolls in from 14 m out and thins on the sand
      m.position.set(0, 0.035, SHORE + 14 * (1 - u) - 0.9);
      m.scale.set(1, 1, 0.5 + 0.8 * (1 - u) * Math.sin(Math.PI * u));
    });
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- whale: intact, torn (lower, raw top), lifted by the blast for a moment, buried ----
    const lift = liftAt(ws.tb); // peaks on "up"
    const flat = ws.torn ? 0.66 : 1;
    this.whale.position.set(WHALE[0], WHALE[1] + lift - ws.sink * WHALE_H * 0.9, WHALE[2]);
    this.whale.scale.set(1, flat, 1);
    this.whale.visible = ws.sink < 0.999;
    this.wound.visible = ws.torn > 0;
    // burial (shot 21): the whale stays; each dozer push drops a load of sand on it (mound 0 -> 0.5 -> 1)
    const seg = (r: readonly [number, number]) => segT(t, r[0], r[1]);
    const mk = id === 21 ? 0.5 * seg(BURY.m1) + 0.5 * seg(BURY.m2) : 0;
    this.mound.visible = mk > 0.001;
    this.mound.scale.set(MOUND_X * (0.85 + 0.15 * mk), 0.2 + 2.6 * mk, 3.6 * (0.75 + 0.25 * mk));
    // the cases: shot 8 builds the stack one case at a time (pop with overshoot), bottom row first
    this.crates.visible = ws.intact && CRATE_SHOTS.has(id);
    this.crates.children.forEach((c, i) => {
      const k = id === 8 ? clamp01((t - (612 + 1.3 * i) / FPS) / 0.16) : 1, o = k < 1 ? 1 + 0.25 * Math.sin(Math.PI * k) : 1;
      c.scale.setScalar(Math.max(0.001, k * o));
      const b = c.userData.base as THREE.Vector3; c.position.set(b.x, b.y + (1 - k) * 0.6, b.z);
    });
    // ---- chunks: soft lumps that wobble in flight and squash on landing (6 f), then rest flat ----
    const q = new THREE.Quaternion(), e3 = new THREE.Euler(), pos = V(0, 0, 0), scl = V(1, 1, 1);
    const ct = id === 20 ? tau : t; // the replay plays the chunks on story time
    const sq = (since: number) => { const n = since * FPS; return n < 0 ? 0 : n < 6 ? Math.sin((Math.PI * n) / 6) * (1 - n / 6) : 0; };
    CHUNKS.forEach((ch, i) => {
      const a = CHUNK_SHOTS.has(id) ? chunkAt(ch, ct) : null;
      if (!a) { this.chunks.setMatrixAt(i, this.m4.makeScale(0, 0, 0)); return; }
      const r = ch.s, sp = Math.min(ct - ch.t0, ch.T), since = ct - ch.t0 - ch.T;
      q.setFromEuler(e3.set(ch.spin[0] * sp, ch.spin[1] * sp, ch.spin[2] * sp));
      const ax = 0.7 + 0.25 * Math.abs(ch.spin[0]) / 4.5, az = 0.6 + 0.3 * Math.abs(ch.spin[2]) / 4.5;
      const wob = a.landed ? 0 : 0.12 * Math.sin(ct * 14 + i), s0 = a.landed ? 0.4 * (1 - 0.6 * sq(since)) : 0.62 * (1 + wob);
      const spread = a.landed ? 1.3 * (1 + 0.35 * sq(since)) : 1 - wob * 0.5;
      pos.set(a.p[0], a.p[1] + (a.landed ? r * s0 * 0.8 : 0), a.p[2]);
      scl.set(r * ax * spread, r * s0, r * az * (a.landed ? 1.2 * (1 + 0.3 * sq(since)) : 1));
      this.chunks.setMatrixAt(i, this.m4.compose(pos, a.landed ? q.identity() : q, scl));
    });
    this.chunks.instanceMatrix.needsUpdate = true;
    const cc = id === 12 || CAR_SHOTS.has(id) ? chunkAt(CAR_CHUNK, t) : null;
    this.carChunk.visible = !!cc;
    if (cc) {
      const r = CAR_CHUNK.s, since = t - T_CRUSH, k = cc.landed ? 1 - 0.5 * sq(since) : 1 + 0.12 * Math.sin(t * 12);
      this.carChunk.position.set(cc.p[0], cc.p[1] + (cc.landed ? 0.3 * r * k : 0), cc.p[2]);
      this.carChunk.scale.set(r * 1.3 * (cc.landed ? 1.25 / k ** 0.5 : 1), r * (cc.landed ? 0.6 * k : 0.9 * k), r * 1.1 * (cc.landed ? 1.2 / k ** 0.5 : 1));
      this.carChunk.rotation.set(0.3, cc.landed ? 0.5 : t * 2, 0.1);
    }
    // the crush in 3 beats: roof caves (3 f), body bounces on its springs (to 9 f), settles low and splayed
    if (this.car) {
      const n = (t - T_CRUSH) * FPS, on = CAR_SHOTS.has(id) && n >= 0;
      const ys = !on ? 1 : n < 3 ? 1 - 0.32 * (n / 3) : n < 9 ? 0.68 + 0.1 * Math.sin((Math.PI * (n - 3)) / 6) : 0.72;
      const xs = !on ? 1 : 1 + 0.06 * (1 - ys) / 0.32;
      this.car.scale.set(xs, ys, xs);
      this.car.position.set(CAR[0], on && n < 9 ? -0.05 * Math.sin((Math.PI * Math.min(n, 9)) / 9) : 0, CAR[2]);
    }
    if (this.adCar) this.adCar.rotation.y = 0.9 + 0.35 * t; // the ad: the brand-new car turns on its stand
    this.cloth.visible = id === 22 && t < UNVEIL[1] / FPS + 0.2;
    { const u = segT(t, UNVEIL[0], UNVEIL[1]); this.cloth.position.set(0.15 * u, 1.75 - 1.6 * u * u, 0.14 + 0.25 * u); this.cloth.scale.set(1 - 0.15 * u, Math.max(0.05, 1 - 0.85 * u), 1); this.cloth.rotation.z = -0.25 * u; }
    // ---- bulldozer: idles beside the whale, pushes sand over it on "Bury them" ----
    if (this.dozer) {
      this.dozer.visible = id === 21;
      // two pushes; the blade (BLADE m ahead of the origin) stops at the mound's foot, never inside it
      const stop = -MOUND_X - 0.2 - BLADE, x0 = -15.5, back = -14;
      const x = x0 + (stop - x0) * seg(BURY.p1) - (stop - back) * seg(BURY.back) + (stop - back) * seg(BURY.p2);
      this.dozer.position.set(x, 0, DOZER0[2]);
      const g = Math.max(seg([BURY.p1[0] + 6, BURY.p1[1] - 3]) * (1 - seg([BURY.p1[1], BURY.p1[1] + 10])), seg([BURY.p2[0] + 6, BURY.p2[1] - 3]) * (1 - seg([BURY.p2[1], BURY.p2[1] + 10])));
      this.pile.visible = id === 21 && g > 0.01;
      this.pile.position.set(x + BLADE + 0.6 * g, -0.02, DOZER0[2]);
      this.pile.scale.set(0.9 * g, 0.75 * g, 1.5 * g);
    } else this.pile.visible = false;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, ws, { pos: cam.position, right });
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

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  wc = mix(wc, wNearC * 1.25 + vec3(0.04, 0.06, 0.03), (1.0 - smoothstep(40.0, 55.0, vWP.z)) * 0.6); // shallow turquoise at the shore
  vec2 wp = vWP.xz + vec2(0.0, -0.45 * wTime);                          // swell rolling in toward the beach (-z)
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

/** horizontal quad at height y covering x0..x1, z0..z1 (z0 < z1), uv tiled every `tile` metres */
function groundQuad(x0: number, x1: number, z0: number, z1: number, y: number, tile: number) {
  const g = new THREE.BufferGeometry(), u = (x1 - x0) / tile, v = (z1 - z0) / tile, U0 = x0 / tile, V0 = z0 / tile;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([U0, V0 + v, U0 + u, V0 + v, U0 + u, V0, U0, V0 + v, U0 + u, V0, U0, V0], 2));
  return g;
}
/** the dune crest as a height field (duneY), x -110..30, z -56..-20, 0.75 m cells, smooth normals */
function duneGeo() {
  const nx = 188, nz = 48, x0 = -110, x1 = 30, z0 = -56, z1 = -20;
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, duneY(x, z) + 0.008); uv.setXY(i, x / 12, z / 12); }
  g.computeVertexNormals();
  return g;
}

/** a blubber lump: an icosphere pushed in and out by a few hashed bumps (smooth normals, clean ink) */
function lumpGeo() {
  const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); // detail 5: no facets (V2 chunks read as stones)
  const D: V3[] = [[0.8, 0.3, 0.5], [-0.4, 0.9, -0.2], [0.1, -0.6, 0.8], [-0.7, -0.2, -0.7]];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1;
    D.forEach(([x, y, z], j) => { k += (j % 2 ? -0.16 : 0.2) * Math.max(0, v.x * x + v.y * y + v.z * z) ** 3; });
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}
/** a wavy foam line across the beach (local z 0..0.5 m, sinuous along x) */
function foamGeo(seed: number) {
  const n = 600, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const x = -900 + (1800 * i) / n, w = 1.4 * Math.sin(x * 0.11 + seed * 2) + 0.6 * Math.sin(x * 0.37 + seed), th = 0.28 + 0.18 * Math.sin(x * 0.23 + seed * 5);
    pos.push(x, 0, w, x, 0, w + th);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}
