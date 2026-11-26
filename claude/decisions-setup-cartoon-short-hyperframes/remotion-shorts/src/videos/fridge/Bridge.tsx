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
import { OUT_TOTAL, SHOTS, layersAt, dofAt, flashAt, WF } from "./story";
/** [word, frames, "r,g,b", strength]: edge flushes on the strong words */
const VIGS: [number, number, string, number][] = [[11, 24, "255,150,40", 0.7], [48, 40, "255,210,63", 0.6], [51, 22, "255,210,63", 0.8], [63, 26, "255,90,40", 0.8], [116, 26, "255,90,40", 0.8],
  [192, 30, "255,80,30", 0.9], [215, 26, "255,210,63", 0.8], [216, 30, "255,210,63", 0.6]];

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
  const d = dofAt(id);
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
  <AbsoluteFill style={{ opacity: alpha }}>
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
      {SHOTS[layers[0].id - 1].base === 1 && f >= WF[1] - 3 && f < 60 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,120,40,0) 50%, rgba(255,110,30,0.45) 82%, rgba(255,80,20,0.8) 100%)", opacity: Math.min(1, (f - WF[1] + 3) / 3) * Math.min(1, Math.max(0, (60 - f) / 18)) }} /> : null /* HEATED: a hot vignette flares in from the edges */}
      {SHOTS[layers[0].id - 1].base === 1 && (f === WF[1] - 1 || f === WF[1]) ? <AbsoluteFill style={{ background: "#ffd9a0", opacity: f === WF[1] - 1 ? 0.55 : 0.25 }} /> : null /* the impact flash */}
      {SHOTS[layers[0].id - 1].base === 1 && f >= WF[8] - 2 && f < WF[8] + 30 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(200,240,255,0) 52%, rgba(190,236,255,0.5) 85%, rgba(230,250,255,0.85) 100%)", opacity: Math.min(1, (f - WF[8] + 2) / 3) * Math.min(1, Math.max(0, (WF[8] + 30 - f) / 14)) }} /> : null /* FRIDGE: frost creeps in from the edges */}
      {VIGS.map(([w, d, rgb, a], i) => { const f0 = WF[w] - 3, n = f - f0; if (n < 0 || n >= d) return null; const k = Math.min(1, n / 3) * Math.min(1, (d - n) / 10);
        return <AbsoluteFill key={"v" + i} style={{ background: `radial-gradient(ellipse at center, rgba(${rgb},0) 48%, rgba(${rgb},${0.45 * a}) 80%, rgba(${rgb},${0.85 * a}) 100%)`, opacity: k }} />; }) /* strong words: the frame edges flush gold (win) or red-orange (heat) */}
      {f >= WF[23] - 3 && f < WF[24] - 2 ? (() => { const n = f - WF[23] + 3, s = n < 4 ? 1.35 - 0.4 * (n / 4) : 0.95 + 0.05 * Math.min(1, (n - 4) / 3), g = 0.75 + 0.25 * Math.sin(n * 0.8);
        return <AbsoluteFill style={{ transform: `scale(${s})` }}>
          <div style={{ position: "absolute", left: "9%", top: "14%", width: "82%", height: "68%", borderRadius: "7%", border: "1.6vh solid #9aa4b0", boxShadow: `0 0 0 200vh #26242c, inset 0 0 12vh rgba(255,120,30,${0.55 * g})` }} />
          {[["11%"], ["79%"]].map(([t], j) => <div key={j} style={{ position: "absolute", left: "16%", width: "68%", top: t, height: "1.4vh", borderRadius: "1vh", background: "#ffb060", boxShadow: `0 0 ${4 * g}vh ${1.2 * g}vh rgba(255,110,30,.95)` }} />)}
          {[0, 1, 2, 3].map((j) => <div key={"k" + j} style={{ position: "absolute", left: `${17 + j * 19}%`, top: "88%", width: "4.4vh", height: "4.4vh", borderRadius: "50%", background: "#d8503a", border: "1.2vh solid #3a3a44" }} />)}
        </AbsoluteFill>; })() : null /* OVEN: he is framed in an oven window, the elements glowing (a comparison overlay: the real oven stays off) */}
      {(SHOTS[layers[0].id - 1].light as string) === "storm" && flashAt(f) > 0 ? <AbsoluteFill style={{ background: "#dfe8ff", opacity: 0.45 * flashAt(f), mixBlendMode: "screen" }} /> : null /* lightning */}
    </AbsoluteFill>
  );
};
