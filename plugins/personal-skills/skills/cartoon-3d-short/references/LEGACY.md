# Legacy techniques

Kept for old projects. New films generate the voice line by line with Fish and do not need them.

## Inserting pauses into a whole voice file

Only for a voice generated as one file.
- `PAUSES: [story frame, added frames][]` in `story.ts` (one line: python parses it). At a shot's first frame the outgoing shot runs on for n frames (no duplicated-frame freeze). Inside a shot, story time runs at 0.4x over n/0.6 frames centred on the gap.
- `outOf(storyFrame)` gives the output frame, `localOf(shot, outputFrame)` the shot's own clock, `layersAt(F)` returns `lf` per layer; `Bridge.tsx` renders each layer at its `lf`. Composition length = `OUT_TOTAL`. CAMS, cast and KICKS stay in story frames.
- `templates/scripts/make_pauses.py` inserts silence at the quietest point of each gap: `voice_paused.wav`, `words_paused.json`. Subtitles come from `words_paused.json`. Hand-place wrong cuts in `voice/cuts.json` (`{pause frame: seconds in voice.wav}`).
- Audio: `fr = lambda f: PZ.out_of(f) / FPS` in the sound script. `pauses.py` mirrors the TS map (self-check: `python3 pauses.py`).
- Re-render only new frames: `plan_frames.py` lists reusable frames, `assemble.py ranges` gives the ranges, `render-ranges.mjs` renders them with one bundle and one browser, `assemble.py build old.mp4 parts/ new.mp4` splices frame-exact. Whale: 400 frames rendered, 1901 reused.
- Remap `shots.json` for QA with `out_of`.
- Tudor numbers (before continuous speech, 2026-11-07; not targets): 12-18 frames after plain sentences, 18-24 before an explanation or a new place, 24-36 after a punchline, 6-10 at commas.

## Look-match loop (how the bridge look was reached)

1. Measure the reference first: one worker per topic (motion, depth, textures, characters, lighting, outlines, grade) writes `references/reports/<topic>.md`.
2. Sandboxes, one owner per file: copy the project to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx`.
   - cam: story.ts · world: world.ts, lights.ts, shade.ts, grade.ts · mat: paint.ts, build.ts · char: toon.ts, cast.ts, cardshade.ts · post: ink.ts, Bridge.tsx, lensblur.ts.
   - Stills: `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. Merge with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs up main), run `npx tsc --noEmit`, then re-sync every sandbox from main.
4. Verify with a Codex review on side-by-side sheets (`sbs_sheet.py`), a score out of 10 per area and a numbered fix list per owner.
5. Contracts between owners live in exported constants (`NOINK`, `dofAt`, `FOREGROUND`, `LIGHTS`, `LOOK`). Changing one means telling every owner that reads it.
