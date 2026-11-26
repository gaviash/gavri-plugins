// "The Bridge That Fell for a Song": our original 67 s short in the flat-characters-in-a-3D-toon-world style.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain (look-match pass):
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus with their
// source; the grade is display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so stills at --scale 0.5 and the 1440x2560 final match.
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { OUT_TOTAL, layersAt, dofAt, WF, SHOTS } from "./story";
/** [word, frames, "r,g,b", strength]: edge flushes on the strong words */
const VIGS: [number, number, string, number][] = [[6, 22, "255,214,40", 0.3], [33, 20, "255,214,40", 0.25], [60, 24, "255,190,40", 0.35], [78, 26, "255,40,40", 0.45], [89, 22, "90,160,255", 0.35], [95, 24, "255,40,60", 0.4], [160, 20, "255,40,40", 0.35], [174, 20, "255,214,40", 0.3], [182, 20, "255,40,40", 0.3], [191, 22, "120,220,255", 0.35], [198, 22, "255,214,40", 0.35]];
/** [word, frame offset, colour]: a 2-frame flash on an impact */
const FLASHES: [number, number, string][] = [[2, -1, "#fff2c0"], [5, -3, "#fff7a0"], [40, -2, "#ffffff"], [204, -2, "#ffffff"]];

export const BRIDGE_FRAMES = OUT_TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("bridge kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit; lf: number }> = ({ id, kit, lf: f }) => {
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  // R3F 8: <primitive dispose={null}> overwrites object.dispose with null, so call the class method
  useEffect(() => () => InkPass.prototype.dispose.call(fx.ink), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
      {on.grain ? <primitive object={fx.grain} dispose={null} /> : null}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(id, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number; lf: number }> = ({ id, kit, alpha, lf }) => (
  <AbsoluteFill style={{ opacity: alpha, filter: SHOTS[id - 1]?.base === 11 ? "grayscale(0.85) sepia(0.35) hue-rotate(45deg) saturate(1.4) contrast(1.25) brightness(1.05)" : undefined }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} lf={lf} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const BridgeShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;
  const layers = layersAt(f);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layers.map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} lf={l.lf} />)}
      {FLASHES.map(([w, off, col], i) => { const n = f - (WF[w] + off); return n === 0 || n === 1 ? <AbsoluteFill key={"fl" + i} style={{ background: col, opacity: n === 0 ? 0.6 : 0.28 }} /> : null; }) /* impact flashes */}
      {VIGS.map(([w, d, rgb, a], i) => { const f0 = WF[w] - 3, n = f - f0; if (n < 0 || n >= d) return null; const k = Math.min(1, n / 3) * Math.min(1, (d - n) / 10);
        return <AbsoluteFill key={"v" + i} style={{ background: `radial-gradient(ellipse at center, rgba(${rgb},0) 48%, rgba(${rgb},${0.45 * a}) 80%, rgba(${rgb},${0.85 * a}) 100%)`, opacity: k }} />; }) /* strong words: the frame edges flush yellow (juice), gold (his certainty) or red (reality) */}
      <Cctv f={f} />
      <Freeze f={f} />
    </AbsoluteFill>
  );
};
/** the last word: the mugshot freezes inside a white photo border */
const Freeze: React.FC<{ f: number }> = ({ f }) => {
  const f0 = WF[204] - 1; if (f < f0) return null; const k = Math.min(1, (f - f0) / 4);
  return <AbsoluteFill style={{ border: `${Math.round(46 * k)}px solid #fbf8ef`, boxShadow: "inset 0 0 0 6px #241726" }} />;
};
/** shot 11: the security monitor's overlay: scanlines, a rolling bar, REC, the running timestamp, the camera number */
const Cctv: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[10]; if (f < s.a || f >= s.b) return null;
  const n = f - s.a, sec = 7 + Math.floor(n / 30), fr = n % 30, mono: React.CSSProperties = { position: "absolute", fontFamily: "'Liberation Mono', monospace", fontWeight: 700, color: "#e8ffe8", textShadow: "0 0 6px rgba(160,255,160,.7)" };
  return (<AbsoluteFill>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0px, rgba(0,0,0,.22) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 7px)" }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,255,255,0) ${(n * 37) % 120 - 20}%, rgba(255,255,255,.08) ${(n * 37) % 120 - 10}%, rgba(255,255,255,0) ${(n * 37) % 120}%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
    <div style={{ ...mono, left: 70, top: 110, fontSize: 64, color: "#ff3a2e", textShadow: "0 0 8px rgba(255,60,40,.8)" }}>{Math.floor(n / 10) % 2 ? "●" : " "} REC</div>
    <div style={{ ...mono, right: 70, top: 116, fontSize: 52 }}>CAM 02</div>
    <div style={{ ...mono, left: 70, bottom: 150, fontSize: 50 }}>{`01-06-1995  10:42:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`}</div>
  </AbsoluteFill>);
};
