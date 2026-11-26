// Render many frame ranges of one composition with a single bundle + browser (no per-range startup cost).
// Usage: COMP=WhaleShort GL=angle-egl node render-ranges.mjs out/<name>/parts "118-127,295-300,..."
// Writes <dir>/<a>-<b>.mp4 (b inclusive) for each range, h264 crf 16, scale 1. Skips ranges whose file exists.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [dir, list] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const chromiumOptions = { gl: process.env.GL || "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, puppeteerInstance: browser, chromiumOptions });
for (const r of list.split(",")) {
  const [a, b] = r.split("-").map(Number);
  const out = path.join(dir, `${a}-${b}.mp4`);
  if (fs.existsSync(out)) continue;
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, scale: 1, frameRange: [a, b], outputLocation: out + ".tmp.mp4", puppeteerInstance: browser, chromiumOptions });
  fs.renameSync(out + ".tmp.mp4", out);
  console.log(`range ${a}-${b} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await browser.close({ silent: true });
