// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LName = "day" | "golden" | "lamp" | "heat" | "dusk" | "night" | "storm" | "snow" | "summer" | "bank" | "neon";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export const LIGHTS: Record<LName, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    // whale short: sand under the bridge's golden lit went neon orange -> warmer-white lit, same violet shade
    lit: [1.42, 0.88, 0.52], shade: [0.24, 0.19, 0.3], lift: [0.04, 0.05, 0.12], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  // a white-hot afternoon: hard high sun, burnt ground, a pale yellow horizon
  heat: {
    az: 110, el: 62,
    lit: [1.72, 1.5, 1.12], shade: [0.34, 0.27, 0.34], lift: [0.05, 0.04, 0.08], lambert: 0.35, sideK: 0.84, term: 0.18,
    charTint: [1.0, 0.92, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.88, 0.92],
    blob: [0.62, 0.56, 0.56], actorShadow: true,
    top: "#2a7ad0", hor: "#f4e6b0", skyCurve: [0.0, 0.5, 0.6], fog: "#f0dfae", fogNear: 25, fogFar: 260, sunDisc: "#fff0c0",
    sunCol: "#fff0cc", sunI: 3.0, sky: "#f0e4c0", ground: "#c49a68", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  // a bank hall by day: warm sun raking in through tall side windows, deep cool shade under the gallery
  bank: {
    az: -120, el: 42,
    lit: [1.5, 1.36, 1.1], shade: [0.2, 0.2, 0.33], lift: [0.04, 0.04, 0.09], lambert: 0.4, sideK: 0.84, term: 0.16,
    charTint: [1.0, 0.94, 0.86], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.98],
    blob: [0.58, 0.56, 0.66], actorShadow: true,
    top: "#1f6cd0", hor: "#cfe2f2", skyCurve: [0.0, 0.5, 0.6], fog: "#d8c8a8", fogNear: 40, fogFar: 300, sunDisc: "#fff0c0",
    sunCol: "#fff0d6", sunI: 3.0, sky: "#dcecff", ground: "#9a8a6a", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015,
  },
  // a karaoke bar: almost no key light, everything comes from the coloured local lights
  neon: {
    az: 150, el: 60,
    lit: [0.5, 0.36, 0.62], shade: [0.1, 0.07, 0.2], lift: [0.03, 0.02, 0.08], lambert: 0.35, sideK: 0.82, term: 0.1,
    charTint: [0.86, 0.72, 0.98], charShade: 0.8, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.7, 0.8, 1.1],
    blob: [0.5, 0.45, 0.7], actorShadow: false,
    top: "#140a2a", hor: "#2a1446", skyCurve: [0.0, 0.5, 0.6], fog: "#1a0e30", fogNear: 12, fogFar: 60, sunDisc: "#000000",
    sunCol: "#c8a0ff", sunI: 1.2, sky: "#5a3a8c", ground: "#2a1838", hemiI: 0.35,
    bias: -0.00025, normalBias: 0.015,
  },
  // outside on the hot afternoon: warm sun, but deep COOL violet-blue shade for contrast (warm/cool, light/dark), no overall push
  summer: {
    az: -125, el: 48,
    lit: [1.62, 1.48, 1.2], shade: [0.22, 0.23, 0.38], lift: [0.03, 0.04, 0.09], lambert: 0.4, sideK: 0.84, term: 0.16,
    charTint: [1.0, 0.94, 0.86], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.98],
    blob: [0.58, 0.56, 0.66], actorShadow: true,
    top: "#1f6cd0", hor: "#cfe2f2", skyCurve: [0.0, 0.5, 0.6], fog: "#cfe2f2", fogNear: 25, fogFar: 300, sunDisc: "#fff0c0",
    sunCol: "#fff0d6", sunI: 3.0, sky: "#dcecff", ground: "#9a8a6a", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015,
  },
  // after sunset: the last orange low down, deep violet above, long cool shade
  dusk: {
    az: 12, el: 5,
    lit: [1.02, 0.56, 0.5], shade: [0.13, 0.13, 0.3], lift: [0.03, 0.04, 0.14], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [0.92, 0.72, 0.72], charShade: 0.86, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.78, 0.76, 0.98],
    blob: [0.7, 0.68, 0.88], actorShadow: true,
    top: "#2a2466", hor: "#ff9a5e", skyCurve: [0.05, 0.6, 1.0], fog: "#b06a78", fogNear: 40, fogFar: 320, sunDisc: "#ff8a4e",
    sunCol: "#ff8a5e", sunI: 3.6, sky: "#6a4a88", ground: "#4a3a50", hemiI: 0.42,
    bias: -0.0006, normalBias: 0.03,
  },
  // a room at night: weak moonlight as the only sun, deep blue shade; the warmth comes from the local lights (shade.ts LOC)
  lamp: {
    az: 150, el: 35,
    lit: [0.3, 0.36, 0.62], shade: [0.11, 0.12, 0.25], lift: [0.012, 0.016, 0.05], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.62, 0.68, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.82, 1.0],
    blob: [0.6, 0.6, 0.75], actorShadow: false,
    top: "#0a1230", hor: "#1b2a58", skyCurve: [0.05, 0.6, 1.0], fog: "#141c3e", fogNear: 40, fogFar: 300, sunDisc: "#000000",
    sunCol: "#8fa8ff", sunI: 1.2, sky: "#26305e", ground: "#141018", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02,
  },
  // polar night: a cold moon as the only sun, deep blue snow; warmth only from lanterns (localsAt)
  night: {
    az: 140, el: 30,
    lit: [0.42, 0.55, 0.95], shade: [0.1, 0.12, 0.28], lift: [0.015, 0.02, 0.07], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.66, 0.74, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.84, 1.0],
    blob: [0.6, 0.62, 0.8], actorShadow: false,
    top: "#06102a", hor: "#2a4a86", skyCurve: [0.05, 0.6, 1.0], fog: "#1c2e5c", fogNear: 40, fogFar: 340, sunDisc: "#000000",
    sunCol: "#a8c0ff", sunI: 1.6, sky: "#2a3a70", ground: "#101828", hemiI: 0.35,
    bias: -0.0004, normalBias: 0.02,
  },
  // a grey-violet Arctic storm at dusk: flat cold light, dark sky
  storm: {
    az: 60, el: 14,
    lit: [0.78, 0.8, 0.98], shade: [0.16, 0.17, 0.3], lift: [0.03, 0.04, 0.1], lambert: 0.35, sideK: 0.84, term: 0.15,
    charTint: [0.82, 0.84, 0.98], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.84, 0.86, 1.0],
    blob: [0.6, 0.6, 0.78], actorShadow: false,
    top: "#2a2f4a", hor: "#8a92b0", skyCurve: [0.05, 0.6, 1.0], fog: "#6a7294", fogNear: 30, fogFar: 260, sunDisc: "#000000",
    sunCol: "#c8d0f0", sunI: 2.0, sky: "#6a7294", ground: "#3a3a50", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02,
  },
  // bright polar day on snow: high clear light, cyan shade
  snow: {
    az: 70, el: 30,
    lit: [1.5, 1.48, 1.42], shade: [0.34, 0.42, 0.62], lift: [0.06, 0.09, 0.16], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.98, 0.98], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.94, 1.0],
    blob: [0.6, 0.66, 0.8], actorShadow: true,
    top: "#2f6fd0", hor: "#cfe4f8", skyCurve: [0.0, 0.5, 0.6], fog: "#cfe4f8", fogNear: 40, fogFar: 420, sunDisc: "#fff6e0",
    sunCol: "#fff8f0", sunI: 2.8, sky: "#e4f0ff", ground: "#c0d0e8", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<LName, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#a6d0f4", "#6fb0f0", "#3388ea", "#1c70e0", "#1558c8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffdc8c", "#ffb868", "#f58a5e", "#a8609a", "#46408f"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  heat: {
    sky: { c: ["#f7ecbc", "#d6e0bc", "#7eb4dc", "#3a8ad8", "#1c64c4"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fff8e8", mid: "#f0e4d0", shade: "#d0c8d8" },
    bounce: [0.03, 0.02, 0.0],
    sat: 1.1,
  },
  bank: {
    sky: { c: ["#d8ecf6", "#a8d2f2", "#5aa2e8", "#2a78d8", "#1858c0"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fffaf0", mid: "#e4e8f2", shade: "#c0c8e0" },
    bounce: [0.03, 0.02, 0.0],
    sat: 1.0,
  },
  neon: {
    sky: { c: ["#2a1446", "#22103c", "#1a0c32", "#140a2a", "#0c0618"], e: [0, 3, 8, 18, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fffaf0", mid: "#e4e8f2", shade: "#c0c8e0" },
    bounce: [0.02, 0.0, 0.04],
    sat: 1.05,
  },
  summer: {
    sky: { c: ["#d8ecf6", "#a8d2f2", "#5aa2e8", "#2a78d8", "#1858c0"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fffaf0", mid: "#e4e8f2", shade: "#c0c8e0" },
    bounce: [0.02, 0.02, 0.0],
    sat: 1.0,
  },
  dusk: {
    sky: { c: ["#ffb06a", "#f07a62", "#b0568a", "#5a3a8c", "#241e5e"], e: [0, 3, 8, 18, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ff9a7a", mid: "#b0608a", shade: "#5a4a90" },
    bounce: [0.04, 0.02, 0.02],
    sat: 1.12,
  },
  lamp: {
    sky: { c: ["#1b2a58", "#16224c", "#101a3e", "#0c1432", "#0a1028"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#1e3a6e", far: "#1e3a6e", crest: "#355f96", trough: "#16294f", glint: "#c0d0ff", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#3a4a80", mid: "#2a3666", shade: "#1a2246" },
    bounce: [0, 0, 0],
    sat: 1.12,
  },
  night: {
    sky: { c: ["#3a5a9a", "#24407a", "#14285a", "#0c1840", "#060c26"], e: [0, 4, 10, 20, 40] },
    water: { near: "#0e2048", mid: "#14295a", far: "#1c3468", crest: "#3a5a9a", trough: "#08142e", glint: "#c8d8ff", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#4a5a90", mid: "#2a3a6a", shade: "#18224a" },
    bounce: [0, 0.01, 0.03],
    sat: 1.1,
  },
  storm: {
    sky: { c: ["#9aa0bc", "#7a809e", "#5a6080", "#3a3f5e", "#262a44"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e2a44", mid: "#2a3656", far: "#5a6488", crest: "#8a92b0", trough: "#141c30", glint: "#d0d8f0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#8a90ac", mid: "#5a607e", shade: "#3a3e58" },
    bounce: [0, 0, 0.02],
    sat: 0.95,
  },
  snow: {
    sky: { c: ["#d8ecfc", "#9fcdf4", "#5aa0ec", "#3080e0", "#1a5ec8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#145a8a", mid: "#0e4a7a", far: "#2a6aa0", crest: "#8fd0f0", trough: "#0a3458", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#ffffff", mid: "#e8eef8", shade: "#c8d4ec" },
    bounce: [0.02, 0.03, 0.05],
    sat: 1.08,
  },
};
