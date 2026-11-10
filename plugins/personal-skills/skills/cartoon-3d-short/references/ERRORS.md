# Errors met, gotchas and readability traps

The most frequent ones are in SKILL.md, "Errors to avoid". Read this file when something breaks or before building a new kind of prop or shot.

## Rendering and build
- **Blank frames (only the `#cfe3f2` background), no error**: React 19 / fiber 9 / postprocessing 3 break the EffectComposer. Use `react@18 react-dom@18 @react-three/fiber@8 @react-three/postprocessing@2`.
- **`fx.ink.dispose is not a function`** at a crossfade during a full render: fixed in `templates/bridge/Bridge.tsx`. Before a full render, test one crossfade range with `--frames`.
- **`bridge-stills.mjs`** reads `BROWSER`, `GL`, `COMP` (composition id) and `INPUT` (inputProps JSON, e.g. `{"post":{"ink":false}}`).
- A comment inside a one-line TypeScript expression breaks the bundle ("Transform failed"): comments go at the end of the statement or on their own line.
- `npx tsc` shows `Element | null` errors in Bridge.tsx: types only. Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- Pixel-sized post parameters scale with resolution. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- Ink in the same merged pass as DOF gets overwritten: ink is its own pass, before the blur.
- Every Remotion bundle copies `public/` (~1.3 GB) into the temp folder and never deletes it. When a project is finished and nothing renders, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders in `~/remotion-tmp`.
- In JS strings write `/`, never `\r` in a Windows path (it becomes a carriage return).
- Film grain is off: 2.5 % grain made a 2K file 910 MB instead of ~250 MB, and the reference has none.
- `short_qa.py` wants `{"shots": [...], "xfade": [...]}`. `bridge_shots.py` is bridge-specific: write `shots.json` per project.
- `full.sh LAST` renders the film in 10 s chunks, skips done chunks and stops on a failing one.

## Assets
- **Kenney download returns no URL**: `kenney.nl/download-link/<hex("assets/<kit>")>` needs the cookie from the asset page first (`curl -c/-b`).
- **Kenney GLBs render untextured**: copy `Textures/colormap.png` next to the GLBs; keep kits with different atlases in separate folders.
- Kenney nature-kit materials are teal: recolour them by material name in build.ts. Kenney cars are long along local z.

## Timing, voice and subtitles
- **Whisper word errors** ("air above" heard "Arab of"): fix the `w` text in `words.json` by hand, keep the timings.
- **Whisper squeezes a sentence's first word**: fix its `s` in `words.json` before pauses and subtitles.
- **`python -I` breaks local imports** of dsp/instruments: run your own audio scripts without `-I`.
- **Audio cues written in seconds** don't follow a timing change: write every time as `fr(story_frame)`, durations as `fr(b) - fr(a)`.
- **Sample-peak limiter at -1.2 dB gave -0.34 dBTP**: ceiling at -2.0 to reach ≤ -1 dBTP.
- **QA POPs after burning subtitles** are the subtitle changes: run `short_qa.py` on the no-subs `video.mp4` muxed with the mix.
- **A cut pause runs the outgoing shot on**: a kick timed for the next shot also shakes the outgoing one. Limit it by shot id in `camAt`.
- **Cutting a sentence from a finished film** can shift a spliced piece 1-2 frames: check the first frames after every join.
- Added shots on a separate clock (id 20+ at frame 3000+) lose their DOF: give them their own DOF by shot id.
- With time warps in `EDL`, a gesture can be squeezed or stretched: check gestures in output frames.
- Crossfades are keyed by the shot's first word (`XFADE_W` in `story.ts`), so merging or splitting shots does not shift them.

## Picture
- **Ink lines show through semi-transparent smoke cards**: make big smoke cards opaque alpha-test puffs that shrink out, so they write depth.
- **A camera looking +z flips screen x** (+x is screen left): project key points (`Vector3.project` in node) instead of guessing.
- **Golden light on sand turns neon orange** with lit [1.5, .68, .24]: use [1.42, .88, .52].
- **Billboards face the lens even from behind**: shoot crowds from the front or side.
- **A flat face on a box flickers** (z-fight): put it 5 cm in front.
- **Burst/flash cards are sized in metres**: re-size them per shot when the lens is close.
- **Blast smoke fills the frame when the lens is close and low**: scale the puffs per shot (`blast(..., size=0.4)` in whale `cast.ts`). Always look at every QA POP frame.
- **Objects sliding into each other** (whale: the dozer drove into the mound): stop moving parts from measured bounds (blade length, tail), 0.2 m before contact.
- **A same-colour pile is invisible under golden light**: give dug material its own darker colour.
- `actorShadow` is false by default for day and winter in `lights.ts`: actors only get a contact blob unless you turn it on per shot.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking a camera ray.

## Readability traps (check every new prop and shot)
- A swing drawn as one rope that disappears behind the kid reads as a hanging: two ropes, a wide plank, an A-frame.
- Props closer than ~2 m to a lens become huge cut-off blobs: re-check props near every new camera position.
- A foreground bush cut by the frame edge reads as a "green ball": a foreground prop is recognisable or gone.
- Flags: red with a yellow star reads as Vietnam's. Use a period-correct flag.
- Painted signs lit by a side sun go grey-blue: give the sign face an unlit material.
- A golden rim done as an offset outer copy turns every hat into a picture frame: inner rim only, head and torso.
- Railings at chest height cross torsos: put the lens ~2.5 m up so rails cross legs.
- Check contacts at full resolution, not on contact sheets: `templates/scripts/st.sh tag f1,f2,…` (half-resolution tiles), `crop.sh tag frames x0,y0,x1,y1` (full-resolution crops).
