---
name: cartoon-3d-short
description: Make a short vertical cartoon story in the "2D characters in a colourful 3D world" style (flat bean-head cartoon cards with ink outlines, painted 3D town/world with black ink lines, saturated sky, depth-of-field backgrounds, gliding cameras, voice narration, synthesized SFX + march-style music), rendered with three.js inside Remotion. Proven on "The Bridge That Fell for a Song" (2026-10-31). Use when the user asks for another video "like the bridge video", "like the soldiers/bridge short", "in that cartoon 3D style", a history/science story short with cartoon characters in 3D, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

User rules that apply:
- No labels in the 3D world. Subtitles: Gavri wants them (2026-11-03): word-by-word, white + black outline, burned at the end with `templates/scripts/make_subs.py words.json subs.ass 16` then `ffmpeg -vf ass=subs.ass` (no 3D re-render). Keep `video.mp4` without subs as the splice master.
- Explanations should be lively and readable: animate the physical cause and result, then use graphic reveals and purposeful camera moves to clarify them. `goArrow` in whale `cast.ts` supplies animated arrows; choose moves and SFX for the beat rather than moving the camera on every word.
- Audio standard (Gavri): music at voice -14 LU, master -14 LUFS (voice up, music down vs the old -10 / -15). SFX at voice -6 LU.
- Pauses between sentences (Gavri 2026-11-03: "ça va des fois trop vite pour comprendre"): Piper leaves 0.06-0.2 s between sentences. Add 6-15 frames at every sentence end (longer after a punchline or before the snap / the explanation), see "Pauses" below. Plan them BEFORE the first full render.
- English only.
- Voice: one steady tone.
- Jokes are researched real facts.
- Final export 1080p vertical: 1080x1920, `--scale 1` (user rule, 2026-11-03: 1080p is enough, 2K costs ~2x the render time). Only if 2K is asked: `--scale 1.3333333333333333` (1.3333 gives 2559.94 px and the stitch fails after every frame).
- Re-render only the shots that changed: render their frame ranges (`--frames=a-b`, a/b from `SHOTS` in story.ts, widened by the crossfade) and splice them into the last full render (see step 10). Never re-render the whole film for a local fix.
- Opus max verifies every check.
- Save after every step.
- "Just do it" once the script is approved.

## This PC (Linux, Intel HD 620, no NVIDIA) — read first
Details and install commands: `DEPENDENCIES.md`.
- Remotion project: `~/remotion-shorts` (compositions `BridgeShort`, `WhaleShort` in `src/Root.tsx`). Kenney GLBs: `public/bridge/kenney/` (nature + town kit, + `Textures/colormap.png`), `public/whale/kenney/` (car kit, own `Textures/`). Source zips: `assets-src/`.
- Python: `~/.local/share/cartoon-short-venv` (3.13: numpy, scipy, piper-tts, pillow). System python is 3.15 (no wheels): never pip into it.
- Voice: `templates/scripts/make_voice.sh` (Piper `en_US-ryan-high` + Whisper). `LENGTH_SCALE=0.95` gives ~3.7 words/s.
- Example project: whale short. Script/voice/audio in `~/whale-short/` (`audio/whale_audio.py` = one-file score + SFX + mix built on dsp/instruments/sfx_gen). Code in `src/videos/whale/`.
- Disk: ~33 GB free. `REMOTION_TMP=~/remotion-tmp` (stills), `TEMP=TMP=~/remotion-tmp` (renders).
- Long jobs: launch renders with `setsid nohup script.sh > log 2>&1 < /dev/null &` and write a DONE/FAILED marker file; a session teardown kills plain background jobs. Never `pkill -f <pattern>` (it matched its own shell).
- Google Drive upload: `~/.local/bin/rclone copyto file.mp4 "drive:Shorts/<name>.mp4"` (remote `drive:` is configured). NEVER `rclone link`: it makes the file public, and `--unlink` does not work on Drive (remove the `anyoneWithLink` permission through the Drive API). The shared rclone client_id is rate-limited and retired during 2026: retry with backoff, or make an own client_id. Check with `rclone md5sum`.
- Speed: still ~21 s at 0.5 (only ~3-7 s when the bundle is warm). Full 1080p render ~2.5 s/frame averaged (~90 min for 70 s: crowds, close-ups and crossfades cost 3x a simple shot; a 60-frame test on one shot under-estimates). Chrome takes all 4 cores. Don't pass `--log=error` (it hides the progress). A 3 s shot re-render takes ~5 min.

## Errors met and how to avoid them
- **Blank frames (only the `#cfe3f2` background), no error**: React 19 / fiber 9 / postprocessing 3 break the EffectComposer. Use `react@18 react-dom@18 @react-three/fiber@8 @react-three/postprocessing@2`.
- **`Could not create a WebGL context`**: the default `gl: angle` fails here. Use `GL=angle-egl` (stills) or `--gl=angle-egl` (render). `swangle` works but is slower.
- **`bridge-stills.mjs` pointed at a Windows Chrome**: now reads `BROWSER`, `GL`, `COMP` (composition id) and `INPUT` (inputProps JSON, e.g. `{"post":{"ink":false}}` to bisect the post chain).
- **Final render dies AFTER all frames at the stitch**: `height ... must be an integer` with `--scale 1.3333`. Use `--scale 1.3333333333333333`. Test with `--frames=0-30` first.
- **Kenney download returns no URL**: `kenney.nl/download-link/<hex("assets/<kit>")>` needs the cookie from the asset page first (`curl -c/-b`).
- **Kenney fantasy-town / car GLBs render untextured**: copy `Textures/colormap.png` next to the GLBs. The two kits have different atlases, so keep them in separate folders.
- **Whisper word errors** (e.g. "air above" -> "Arab of", "forty-five" -> "four to five"): fix the `w` text in `words.json` by hand. Keep the timings.
- **`python -I` breaks local imports** of dsp/instruments: run your own audio scripts without `-I`.
- **Sample-peak limiter at -1.2 dB gave -0.34 dBTP**: set the ceiling to -2.0 to reach <= -1 dBTP.
- **Ink lines show through semi-transparent smoke cards**: the ink is masked by depth only. Make big smoke/dust cards opaque alpha-test puffs that shrink out (not `soft`), so they write depth.
- **A camera looking +z flips screen x** (+x is screen LEFT): project key points before framing (three `Vector3.project` in node) instead of guessing.
- **Golden light on sand turns neon orange** with the bridge's `lit` [1.5, .68, .24]: whale copy uses [1.42, .88, .52] (`lights.ts`).
- **Billboards face the lens even from behind**: shoot crowds from the front or side, never from behind them.
- **Full render crashes with `fx.ink.dispose is not a function`** (stills never hit it: it fires when a crossfade layer unmounts): R3F 8 `<primitive dispose={null}>` sets `object.dispose = null`. Fixed in `templates/bridge/Bridge.tsx` (calls `InkPass.prototype.dispose`). Before a full render, test one crossfade range with `--frames`.
- **Flat face on a box flickers** (park sign): a plane exactly on the box's front face z-fights. Put it 5 cm in front.
- **Burst/flash cards are sized in metres**: move the lens closer and a 30 m star fills the screen. Re-size them per shot.
- **Blast smoke fills the frame when the lens is close and low** (whale replay, ~10 m): the puff cards (9-25 m wide) pass in front of the lens. Scale them per shot (`blast(..., size=0.4)` in whale `cast.ts`). QA flags it as a POP; always look at every POP frame.
- **Bulldozer drove into the burial mound; the whale "turned into" sand**: the whale sank while the mound grew, and the dozer stop ignored the blade length and the flukes. Keep the whale in place, grow the mound only when a push arrives, stop the blade 0.2 m before the mound foot (`MOUND_X`, `BLADE` in whale `world.ts`, measured from the GLB bounds), cover the flukes too.
- **Same-colour sand mound is invisible under golden light**: give dug sand its own darker colour (`#9a7048`).
- **Long props in a vertical frame**: try a three-quarter or lengthwise view when a distant broadside makes the action too small; choose the angle that preserves the needed silhouette, comparison and contact point.
- **QA POPs after burning subtitles** are the subtitle changes: run `short_qa.py` on the no-subs `video.mp4` (muxed with the mix) to see real pops.
- **Audio cues written in seconds** (`t = 31.8`) don't follow a timing change: write every time as `fr(story_frame)`, and durations as `fr(b) - fr(a)`, never `fr(b - a)`.
- **`make_voice.sh` writes voice.wav but no words.json, silently**: `whisper` is in Homebrew (`/home/linuxbrew/.linuxbrew/bin`), not on the agent shell's PATH: `export PATH=/home/linuxbrew/.linuxbrew/bin:$PATH` first.
- **Render speed with GPU access** (DEPENDENCIES.md GPU section): the whole 70 s whale V4 (2090 frames) rendered in ~7 min; `render-ranges.mjs` ~0.3-0.5 s/frame. Re-render whole films freely when most shots changed; splice when few did.
- **A 1 frame/s review misses motion and framing problems** (whale V4 shipped with an unreadable opening close-up and a crowd sliding in from both sides): review every full render at 1 frame every 6-14 (shot by shot) and judge each shot: what is it about, is the subject readable and in frame, does anything slide or pop. Feet must follow the distance walked (`phase = distance / stride`), never a time clock. Never open on an extreme close-up: establish the subject whole first.
- **System python has no numpy**: run audio/voice scripts with `~/.local/share/cartoon-short-venv/bin/python`.
- **SendUserFile limit 30 MB**: a 70 s crf 16 master is ~47 MB; send a `-crf 24 -preset slow` copy (~20 MB) and put the master on Drive.
- `npx tsc` shows `Element | null` errors in Bridge.tsx: types only, the bundle is fine. Real errors are in your own files.
- `bridge_shots.py` is bridge-specific (fixed `out/bridge`, SNAP/DROP constants). Write `shots.json` per project for `short_qa.py`.

## Explanations: make them flashy and readable
- One idea per beat, each with its own motion: an arrow that pops in (overshoot), streams (chevrons running to the tip) and pulses; blocked directions = grey arrows that judder then shrink; the winning direction = one big yellow arrow. Code: `goArrow` + `pop` in `templates/whale/cast.ts`, drawing `fxArrowGo` in `templates/whale/toon.ts`.
- Reveal arrows on the relevant causal/narration beat and align their SFX; keep origin, direction and outcome clear. The whale example uses these colours: yellow #ffd23f = the result, orange #f08a2c = force from the ground, light blue #8fd0ff = weak air, red #e0352b = ketchup, grey #a7b0ba = blocked.
- Reframe when it reveals the next cause or result: ground-level detail, sky, wider relationship or followed trajectory. Settle the camera while the viewer reads the diagram; animate the explanatory event itself.
- Keep subtitles clear of the decisive action and diagram. Start near y 1470 of 1920, then check the actual framed gesture and final export; adapt placement when needed.

## Acting, gags and impacts (whale V4, after an outside review of V2)
- Script first: a text change moves every timing, so rewrite the script, then do all the visual work, then ONE full render. Get the snap (the boom) to ~22-25 s: one sentence for size/weight/smell, short setup beats, few pauses before the snap.
- Make the personal thread explicit ("The man who warned them? A piece of whale landed on his brand-new Oldsmobile.").
- Play every joke in the picture, not just the narration: a gesture (boss strolling off whistling, notes floating), a reveal (cases popping in one by one with a knock each, then back to the deadpan face), a callback (thought bubble with gulls eating the pieces -> the gulls fly off in a V), an insert (a stylised 1970 ad for "Get a whale of a deal", flash-cut back to the wreck, then a 15 f breath).
- Body acting on the 2D cards (`FrontOpts.pose` + `poseK` blend + `gaze` in `templates/whale/toon.ts`): armsUp (protect the head), shrug, crossed (sceptical), hips (confident), point, nose (bad smell), cheer. Always an anticipation (4-6 f: lean back with `tilt`, pose ramp), the action, a hold, a reaction (look at the damage with `look`, then turn to the lens). Eyes follow what matters (`gaze` up at the incoming chunk).
- Analogies step by step, each beat visible without narration: foot up (11 f) -> stomp (4 f) -> packet flattens -> the jet -> he looks at his leg; then the arrows.
- One diagram, every arrow with one job: blocked directions are grey, judder, then SHATTER (`shatter()`); the open direction is a pale ghost path; the result is one big yellow arrow. Never arrows coming from the sky (read as "the air pushes").
- One impact treatment per kind: blast = star + flat shock ring on the sand + smoke; metal = jagged star + bolts (`fxCrash`) + a 3-beat crush (cave 3 f, bounce to 9 f, settle); flesh = soft lumps (icosphere detail 5, never facets) that wobble in flight and squash 6 f on landing, plus drops (`fxDrops`).
- Link places by following one object: the car chunk leaves the whale at the blast and lands on the roof on "landed"; the chase camera sits far beyond the target (60 m) so ground + dunes stay in the lower frame and the chunk crosses the sky with a puff trail.
- Peak the big motion ON its word (`liftAt`: the whale's lift peaks on "up").
- Period: dress the cast and the town for the year (1970: knits, denim, long hair or caps, lap-siding bungalows with low roofs, a long low sedan = kit sedan x1.6 long, x0.78 high + chrome bumpers). Kenney cars are long along local z.
- Vertical framing: the subject takes >= 35 % of the height, <= 25 % sky unless the action is in the sky; long props are shot along their axis.

## Pauses between sentences
- `PAUSES: [story frame, added frames][]` in `story.ts` (one line: python parses it). At a shot's first frame the outgoing shot runs on for n frames (the shot continues naturally; do not insert a duplicated-frame freeze). Inside a shot, story time runs at 0.4x over n/0.6 frames centred on the gap (no freeze, no jump).
- `outOf(storyFrame)` -> output frame, `localOf(shot, outputFrame)` -> the shot's own clock, `layersAt(F)` returns `lf` per layer; `Bridge.tsx` renders each layer at its `lf` and keeps the shot's focus past its end. Composition length = `OUT_TOTAL`. All other code (CAMS, cast, KICKS) stays in story frames.
- Voice: `templates/scripts/make_pauses.py` inserts silence at the quietest point of each gap (voice untouched otherwise) -> `voice_paused.wav`, `words_paused.json`. Subtitles from `words_paused.json`.
- Audio: `fr = lambda f: PZ.out_of(f) / FPS` in the sound script: every cue, section and duck follows. `pauses.py` mirrors the TS map (self-check: `python3 pauses.py`).
- Re-render only new frames: `plan_frames.py` compares every output frame's (shot, local frame, alpha) with the old timeline and lists what can be reused; `assemble.py ranges` gives the ranges, `render-ranges.mjs` renders them with one bundle + one browser (~1-3 s/frame, no per-range startup), `assemble.py build old.mp4 parts/ new.mp4` splices frame-exact through a raw pipe. 23 pauses on the whale: 400 frames rendered, 1901 reused.
- Remap `shots.json` for QA with `out_of` (shot starts, xfade centres, flash).
- Example numbers (whale): 6-8 frames after plain sentences, 10-12 before the snap and the explanation, 15 after a punchline; 69.7 s -> 76.7 s.

## Story, comedy and staging
Read [references/STAGING.md](references/STAGING.md) before writing the script, blocking cameras or reviewing animation. Plan the expectation, visible action, consequence and reaction of each important beat. Current user choices and these staging criteria take precedence over template-specific recipes and old reference measurements.

## Pipeline
1. **Topic and facts.** Pick a surprising true story with visible causes and consequences. Use an everyday analogy when the mechanism needs clarification.
   - Write the facts with their source at the top of `SCRIPT.md`.
2. **Script.** Choose the length and speaking pace from the brief and intelligibility, including the requested pauses. The bridge used about 3.7 words/s; its structure below is an example, not a mandatory sequence:
   - **Hook:** the absurd fact in one line ("Seventy-four soldiers knocked down an iron bridge just by walking across it.").
   - **Setting:** the place, people and goal needed to understand the stakes.
   - **Action:** escalation over three or four beats, each a little bigger.
   - **Snap:** the decisive event and its immediate consequence.
   - **Deadpan double line (optional):** "Luckily ... / Unluckily ...", when the facts support it.
   - **Explanation (when needed):** one causal idea, with an analogy that adds clarity rather than repeats the same explanation.
   - **Consequence:** what changed; include a resulting rule only when supported by the facts.
   - **Callback twist:** the ending.
   - Use narration for context, causality and irony; concise verbal cues may identify or time a visible event. Cut repeated exposition.
3. **Voice.** Record or generate `voice.wav`, then make its word timings `words.json` (any speech-to-text with word times).
   - Local generator: `templates/scripts/make_voice.sh script.txt ~/<name>-short/voice` (Piper TTS + Whisper, venv `~/.local/share/cartoon-short-venv`, also has numpy/scipy for the audio scripts).
   - Put them in the project folder, e.g. `~/bridge-short/voice/`.
   - Hand-fix the word timings. Everything is timed to words.json.
4. **Shot plan.** For each beat, identify the new information, physical cause/result, character reaction and framing needed to read them at phone size. Preview a rough animatic with narration before committing to detailed rendering. In `story.ts`: copy `templates/bridge/` (the final bridge source, same as `src/videos/bridge/` of your Remotion project) to `src/videos/<name>/`, register a new composition next to `BridgeShort` in `src/Root.tsx`, and rename it.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: a white flash after the hook.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Time preparation, contact, result and reaction in causal order. Align their important accents with narration/SFX; anticipation may lead a cue, while a reaction follows the perceived event. A universal 0-3-frame lead is not a rule.
5. **World.**
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.**
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. Stage gaze, posture and gestures so characters act through the beat; expressions support the performance. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → synthesized SFX plus an original score ducked under the voice.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Copy the current `templates/scripts/bridge-stills.mjs`: it reuses one Chrome instance across stills, closes it on failure, and defaults to `angle-egl` on Linux. Use `COMP` for another composition, `INPUT` for JSON input props, `BROWSER` for another executable, and `GL` to override the renderer.
   - On Linux, check GPU device access first; follow `DEPENDENCIES.md` if Chrome reports `llvmpipe` instead of the hardware GPU.
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Use stills for the look verdict. For animation, review moving shots with narration and consecutive frames around key events; include acting, causality, camera placement and graphic legibility in the requested Opus max review. Report missing playback, audio or independent-review evidence.
10. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1` (Linux Intel GPU: add `--gl=angle-egl`).
    - The CLI already reuses Chrome within one render; H.264 encoding remains a separate FFmpeg workload. With GPU access set up (DEPENDENCIES.md) the whale ranges rendered at ~1-3 s/frame.
    - Fix one shot: `npx remotion render ... out/<name>/part.mp4 --frames=<a>-<b-1> ...`, then splice: `trim=end_frame=a` / `trim=start_frame=b` + `concat` in one ffmpeg filter graph (re-encode libx264 crf 16), re-mux the audio. Check the frame count is unchanged. Many ranges: `render-ranges.mjs` + `assemble.py` (see Pauses).
    - Subtitles last: `make_subs.py words.json subs.ass 16`, then `ffmpeg -i video.mp4 -i mix.wav -vf ass=subs.ass -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -c:a aac -b:a 256k final.mp4`.
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Fix anything it finds, then run a deep Opus audit.
11. **Deliver.** SendUserFile the final mp4 (limit 30 MB: send a `-crf 24 -preset slow` copy, keep the master), update memory, write notes.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/bridge/` (or `templates/whale/`: the whale V4, same look + pauses, acting poses, gags, impacts, animated arrows, beach/sea world, blast, bulldozer, ad stage, park unveiling) (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): the bridge used cuts on big jumps, smootherstep glides of 18-40 f and brief impact kicks.
  Reframe to reveal information; allow held framing for readable action or a comic pause. Roll and foreground props are choices for the shot, not quotas.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - For close reference matching, use [the motion report](references/reports/motion.md) to calibrate moves; its speeds and durations describe that sample.
  - Choose a hold, cut or move for the information being revealed; continuous push-ins and a minimum movement frequency are not required.
  - Use roll or brief impact shake only when it helps the event remain readable. Recheck the full camera path at phone size.
- **Characters:**
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** In a delegated look-match pass, each authorized worker measures its topic (motion, depth, textures, characters, lighting, outlines, grade) and writes to `references/reports/<topic>.md`. Share the current brief; `references/reports/CONTEXT.md` records the original bridge study, not current execution instructions. Reports ground reference measurements; the current brief and `references/STAGING.md` govern staging decisions.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify the look** with a fresh Opus max agent; use `references/STAGING.md` for the separate temporal checks. For the look, use side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~4 fps (≈10 min for 67 s). Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Freeze alerts require visual review: preserve intentional comic holds; fix an unintended frozen render at its cause. Do not add camera drift just to clear the detector.
