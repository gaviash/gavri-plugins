import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const template = new URL("../plugins/personal-skills/skills/cartoon-3d-short/templates/scripts/bridge-stills.mjs", import.meta.url);
const dataUrl = (source) => `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const bundler = dataUrl('export const bundle = async () => "http://test-bundle";');
const renderer = dataUrl(["openBrowser", "selectComposition", "renderStill"].map((name) =>
  `export const ${name} = (...args) => globalThis.bridgeStillsTest.${name}(...args);`
).join("\n"));
const source = (await readFile(template, "utf8"))
  .replace('from "@remotion/bundler"', `from "${bundler}"`)
  .replace('from "@remotion/renderer"', `from "${renderer}"`);
let runId = 0;

async function run(t, { gl, fail } = {}) {
  const argv = process.argv;
  const keys = ["GL", "BROWSER", "COMP", "INPUT", "REMOTION_TMP"];
  const env = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  t.after(() => {
    process.argv = argv;
    for (const key of keys) {
      if (env[key] === undefined) delete process.env[key];
      else process.env[key] = env[key];
    }
    delete globalThis.bridgeStillsTest;
  });
  for (const key of keys) delete process.env[key];
  if (gl) process.env.GL = gl;
  process.env.COMP = "WhaleShort";
  process.env.INPUT = '{"post":{"ink":false}}';
  process.argv = [process.execPath, template.pathname, "out/", "100,400", "0.25"];
  const opens = [], selections = [], renders = [];
  let closes = 0;
  const browser = { close: async () => { closes++; } };
  globalThis.bridgeStillsTest = {
    openBrowser: async (...args) => { opens.push(args); return browser; },
    selectComposition: async (options) => {
      selections.push(options);
      if (fail === "select") throw new Error("select failed");
      return { id: options.id };
    },
    renderStill: async (options) => {
      renders.push(options);
      if (fail === "render") throw new Error("render failed");
    },
  };
  const execution = import(`${dataUrl(source)}#${runId++}`);
  if (fail) await assert.rejects(execution, new RegExp(`${fail} failed`));
  else await execution;
  assert.equal(opens.length, 1);
  assert.equal(closes, 1);
  return { opens, selections, renders, browser };
}

test("reuses one browser at the requested scale and forwards composition props", async (t) => {
  const { opens, selections, renders, browser } = await run(t);
  assert.deepEqual(opens[0], ["chrome", {
    browserExecutable: null,
    chromiumOptions: { gl: process.platform === "linux" ? "angle-egl" : "angle" },
    forceDeviceScaleFactor: 0.25,
  }]);
  assert.equal(selections[0].id, "WhaleShort");
  assert.deepEqual(selections[0].inputProps, { post: { ink: false } });
  assert.equal(selections[0].puppeteerInstance, browser);
  assert.deepEqual(renders.map(({ frame, output, scale }) => [frame, output, scale]), [
    [100, "out/100.jpg", 0.25], [400, "out/400.jpg", 0.25],
  ]);
  for (const options of renders) {
    assert.equal(options.puppeteerInstance, browser);
    assert.deepEqual(options.inputProps, selections[0].inputProps);
  }
});

test("honors the GL override and closes Chrome when rendering fails", async (t) => {
  const { opens, renders } = await run(t, { gl: "swangle", fail: "render" });
  assert.equal(opens[0][1].chromiumOptions.gl, "swangle");
  assert.equal(renders.length, 1);
});

test("closes Chrome when composition selection fails", async (t) => {
  const { renders } = await run(t, { fail: "select" });
  assert.equal(renders.length, 0);
});
