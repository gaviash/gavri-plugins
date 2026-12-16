---
name: cartoon-3d-short
description: Make a short vertical cartoon story in the "2D characters in a colourful 3D world" style (flat bean-head cartoon cards with ink outlines, painted 3D world with black ink lines, saturated sky, depth-of-field backgrounds, gliding cameras, voice narration, SFX + music), rendered with three.js inside Remotion. Use when the user asks for another video "like the bridge video", "like the Fram / marathon / soldiers short", "in that cartoon 3D style", a history/science story short with cartoon characters in 3D, an absurd, lunar, brainrot or "what if" short, science explained through a ridiculous situation, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

**Goal (Gavri, 2026-11-07): get as close as possible to the reference channel, in graphics, motion and narration, with our own stories and characters.**

Latest example: **The Ship Built to Get Stuck** (Fram, 2026-11-08). Code `~/remotion-shorts/src/videos/fram/` (composition `FramShort`, 1080x1920, 30 fps), production `~/claude-server/fram-short/`.

**Which rule wins:** 1. Gavri's rules below. 2. The rules of this file and of `references/` (STAGING, DENSITY, ABSURD). 3. STYLE_BIBLE.md and `references/reports/`, which are measurements of the reference, used to calibrate.

**Reference channel:** studied privately (`references/`). Never upload, publish or send its videos. Never copy its scripts, characters or shots. Never say its name in a voice-over or a description.

Files to read:
| When | File |
|---|---|
| Before the script | `references/STAGING.md` (story, comedy, recipes, acting) |
| Absurd, lunar, brainrot, "what if" | `references/ABSURD.md` |
| Before the shot plan and the final review | `references/DENSITY.md` (picture, camera, effects, review) |
| When something breaks, before a new kind of prop | `references/ERRORS.md` |
| Old projects (pause insertion, look-match loop) | `references/LEGACY.md` |

## Gavri's rules

**Story**
- English only. Every film runs about 65 s, whatever its mode (2026-11-06).
- Modes: true story, invented story, "Imagine you're...", absurd science, lunar (STAGING "Story modes", ABSURD.md). In a true story, facts are documented and sourced; never invent an event or a historical quotation.

**Voice (Fish Audio)**
- Fish Audio replaces Piper (2026-11-04). Default delivery in every mode (2026-11-09): a very dynamic storyteller, see "Directing the voice".
- Pauses (2026-11-07 and 2026-11-09): almost continuous speech. Real silences only after the hook (0.4-0.5 s), on a reversal, a punchline and the last line. About 6 s of programmed silence at most in a film. Check with `templates/scripts/pause_report.py voice.wav words.json`. Aim for 3.5 to 4 words/s.

**Picture**
- Dense and dynamic (2026-11-05, 2026-11-07): many different images, constant action, varied colour, full sets. Apply `references/DENSITY.md`.
- No explanatory labels in the 3D world (naming a place or person). Signs and props that carry a gag are welcome. Graphic inserts (X-ray, cross-section, map, blueprint, phone screen) may carry short labels, ideally funny ones (2026-11-07).
- Explanations are lively: animate the physical cause and result first, then the graphics.
- Premium exteriors (2026-11-10): outdoor shots look as good as the interiors: beautiful light and saturation, but a contrasted, pleasant, realistic colour, never garish and never flat. Sun behind the camera and to the side (`sunAz` about ±125-140) so the facades take the light, never a backlit flat facade. Cold blue-violet shadows clearly darker than the lit side. Large surfaces in calm tones (sand, old rose, deep green), vivid accents on 1-2 objects only. Motivated cast shadows (dappled foliage, eaves), a local light on the hero object, a light depth blur. Compare side by side with an interior shot before validating. Preset `summer`: `~/remotion-shorts/src/videos/fridge/lights.ts` (not yet in the templates: copy it).

**Subtitles (2026-11-03)**
- Word by word, white with a black outline, burned last: `templates/scripts/make_subs.py words.json subs.ass 16`, then `/usr/bin/ffmpeg -vf ass=subs.ass` (no 3D re-render). Keep `video.mp4` without subtitles as the master.
- Keywords in colour (2026-11-09): `make_subs.py words.json subs.ass 16 keys.txt`, one `word colour` per line (gold, red, green, cyan, pink). Colour the 5-8 words that carry the story (danger red, win gold, the comparison cyan), never two in one phrase. Everything else stays white.

**Sound**
- Master -14 LUFS. SFX at voice -6 LU. Music at least 24 LU under the voice.
- No background ambience bed (2026-11-08). A light airy whoosh on every cut, crossfade and deliberate camera move, starting on its first frame and peaking at its fastest point. Every visible action gets its own discreet SFX, frame-exact.
- Music: a very light, calm "explainer" bed, like the vibes section of the Tudor film (`~/ice-short/audio/ice_audio.py`, `music()` section F: plucked bass + vibraphone, G-Em-C-D, 118 BPM). Or a free track (Openverse, Free To Use, Jamendo, Freesound).
- Sound comes last, once the picture is locked.

**Output**
- 1080x1920, `--scale 1` (2026-11-03). 2K only if asked: `--scale 1.3333333333333333` (1.3333 makes the stitch fail).
- Re-render only the shots that changed (`--frames=a-b` from `SHOTS`, widened by the crossfade) and splice them into the last full render.

**Workflow**
- Codex does every script and video review, never an Opus agent (2026-11-04). Every Codex prompt starts by asking it to read this skill and the references it needs (2026-11-08), and says what it must not modify:
  ```
  ~/.npm-global/bin/codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox -C <project> - < prompt.md
  codex exec resume <session id>     # continue the same conversation
  ```
- Save after every step. "Just do it" once the script is approved.

## This PC (Linux, Intel HD 620, no NVIDIA)
- Remotion project `~/remotion-shorts`. Kenney GLBs in `public/bridge/kenney/` and `public/whale/kenney/`. Install details: `DEPENDENCIES.md`.
- Python: `~/.local/share/cartoon-short-venv/bin/python` (3.13: numpy, scipy, pillow, piper-tts). System python is 3.15: never pip into it.
- Fish key: `~/.config/fish-audio/api_key` (or `FISH_API_KEY`). Whisper (`whisper`, `whisper-cli`) is in `~/.local/bin`. Which one to use: `DEPENDENCIES.md`, section Transcription.
- Temp: `export REMOTION_TMP=~/remotion-tmp TEMP=~/remotion-tmp TMP=~/remotion-tmp` before any still or render.
- Long jobs: `setsid nohup script.sh > log 2>&1 < /dev/null &` with a DONE/FAILED marker. Never `pkill -f <pattern>` (it matches its own shell). Chrome takes all 4 cores. Don't pass `--log=error` (it hides the progress). If Chrome reports `llvmpipe`, see DEPENDENCIES.md.
- Drive: one folder per film (Gavri, 2026-11-09), holding everything of that film (voice takes, hooks, animatics, final, thumbnail, description): `~/.local/bin/rclone copyto file.mp4 "drive:Shorts/<film>/<name>.mp4"`, check with `rclone md5sum`. Never `rclone link` (it makes the file public).
- SendUserFile limit 30 MB: send a `-crf 24 -preset slow` copy, master on Drive.

| Speed | Without GPU access (default) | With GPU access (DEPENDENCIES.md) |
|---|---|---|
| Still at scale 0.5 | ~21 s, 3-7 s with a warm bundle | — |
| Full 1080p render | ~2.5 s/frame, ~90 min for 70 s | ~0.3-0.5 s/frame, 70 s in ~7 min |
| A 3 s shot re-render | ~5 min | ranges at ~1-3 s/frame |
| 2K | not advised | ~4 frames/s |

What costs: on Fram, stills at scale 0.5 take ~7 s to start, then ~3.2 s each; turning off all post (`INPUT='{"post":{"ink":false,"lens":false,"pre":false,"bloom":false,"grade":false,"dpr":0.5}}'`) saves only ~7 % (2026-11-09). The time goes into the per-frame scene update and the character cards, not the post: speed up by rendering only the changed shots.

## Pipeline

**1. Topic and facts.** Absurd science or lunar: follow ABSURD.md. Otherwise pick a story with visible causes and consequences and an exploitable contradiction: a solution that worsens the problem, an overconfident person, a rule got around, a small action with huge consequences. A surprising fact alone is not a story.
- Research 8 to 10 candidates and give Gavri **3 options**, each with: the hook, the story in 8 beats (STAGING "Script recipes"), 2+ reliable sources, the hardest shot to animate, and a score out of 30 (1-5 each): one-picture strangeness, real doubt, proof with a number, science in 2 sentences, an ending people will argue about, can our templates draw it.
- Fridge-like pitches (invented hero + real mechanism, the mode of our best film and of the reference's biggest hits): give the confident wrong fix, how the same mistake escalates, the mute doubter object, the re-hook question, the reframe sentence ("X doesn't do A, it does B"), the rival's one line, and the pending action the last line finishes (STAGING "Ideas that worked" and "What the reference's biggest films do").
- Skip the topics in `~/claude-server/topics_used.txt` (ours, and the reference channel's own topics). Add the chosen topic there.
- Check that the doubt really happened: many "everyone laughed" stories are myths.
- Write the facts with their sources at the top of `SCRIPT.md`, then fill the comedy plan (STAGING).

**2. Script.** About 65 s, 220-250 words, 3.5-4 words/s, sentences of about 13 words linking a cause to its effect, one thread, simple words.
- **Short cut sentences on punchlines and gags (Gavri, 2026-11-09):** small fragments, easy to understand ("By morning, the butter has melted. Inside the fridge."). The ~13 words are a median for cause-effect sentences, not a duty to merge fragments: tell Codex not to regroup them. Sentence length is a diagnostic, never a target (2026-11-11): in a review, never merge a clear fragment to improve the median, and keep a sensory image when it gives the setting, the stakes or a drawable gag ("his little kitchen feels like an oven"). Every proposed cut or merge names the confusion or delay it fixes; a shorter count alone is not a reason.
- **Hook (Gavri, 2026-11-08):** one punch under 3 s (6-11 words), one clause, the shocking claim itself. No setup-then-reveal, no colon, no date or name first. Write 6 to 10 candidates; at least 3 take the form **"He / She / They + a strange action in the past tense + its object"** ("He sawed gaps into a perfectly good railroad."). Keep the hardest. The first image shows the action in progress.
- **Visual hook (Gavri, 2026-11-09):** the picture hooks as hard as the words. Frame 1 is a character in close-up doing the hook's action, confident, never an empty set. The hook's strong word gets the biggest effect of the first 5 s (a burst, a glow, a splash, a freeze). A witness shows astonishment within 3-5 s (eyes pop, "!", punch zoom). 3-4 images in 3 s: the action close, its absurd consequence wide, a reaction. The first 5 s carry 2-3 effects, not only camera. Still test: frame 0.5 s, sound off, must make a viewer ask "why is he doing that?". Every dynamism and sound rule applies to the hook too (characters 40-60 % of the frame, camera never still, a whoosh on each cut inside it, an impact sound on the strong word). Catalogue and code: DENSITY "Visual hook".
- **Anonymous hero by default** ("he", "a young engineer", "his rival"). A name only if it carries the payoff, a date only if the story needs it, never before the hero's plan.
- Then: fast setup inside the action, escalation over 3-6 beats with doubters, the decisive event, "how is that possible?", the real cause with an everyday analogy, the consequence, a payoff that answers the question or re-reads something planted. Recipes and sentence patterns: STAGING "Script recipes".
- Run the humour check (STAGING) before recording.
- Measure words, words/s and median sentence length on the **chosen take**, not on the draft. After a cut, update `SCRIPT.md`. After any approved edit, bring `SCRIPT.md` (script, comedy plan, humour check, measures), `lines.tsv` and `keys.txt` back in line with the spoken text: the current script outranks older notes, and timings say whether they are measured or estimated (2026-11-11).
- A text change moves every timing: lock the script before the visual work, then make one full render.

**3. Voice.** Fish, line by line: see "Directing the voice". Each line is cached with a signature of its text and settings: a changed line is generated again, the old take moves to `lines/old/`. Hand-fix `words.json`; everything is timed to it. Piper (`make_voice.sh`) is only a scratch voice for an animatic.

**4. Shot plan and animatic.** Follow DENSITY.md: 11 to 25 shots for 65 s, several images per shot, a visible change for every sentence. Write `PLAN.md` first (strong word → effect table, three channels per shot), then build and render the hardest shot (3-5 s) before the sets.
- Before each animatic: `python templates/scripts/check_film.py <project> --video animatic.mp4`. It counts what can be counted (comedy plan fields, sources, words and words/s on the take, hook, date, pauses, `[emphasis]`, strong words without an effect, long or tiny shots, frozen picture via `alive.py`). Fix each ERR; answer each WARN in `check_status.md` (`W-id: fixed` or `W-id: justified, <reason>`). Copy `templates/marathon_style/` (default) to `src/videos/<name>/`; `templates/whale/` adds acting, gags and impact tools. In `story.ts`:
- `SHOTS`: id, a/b frames, light regime, crowd mode, `tau` story time.
- `XFADE_IN`: 6-10 frame crossfades with the camera moving on both sides, or a raccord on an object. A hard cut only for a shock or a gag.
- `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`; `rv()` reveals and `chain()`.
- `KICKS` impact shakes, `FLASH_AT` optional white flash, `dofAt` lens blur, `FOREGROUND` near props, `localsAt()` local lights.
Preview a rough animatic with the narration before detailed work.

**5. World.** Full sets per DENSITY.md: depth layers, varied facades, extras, props, shadow patterns, local lights, 4-8 places with their own light. Files: `lights.ts` (presets and `LOOK` palettes), `shade.ts`, `build.ts` (sets, Kenney props, sight-line culling), `paint.ts` (painted textures), `world.ts` (sky, fog, water, per-frame posing).

**6. Characters.** Every actor has a job, a prop or a reaction. Four views (front, profile, three-quarter, back). Files: `toon.ts` (drawing, poses, faces), `cast.ts` (billboards on the `NOINK` layer, crowds, effect cards, blinks, walks), `cardshade.ts` (cards lit by the scene).

**7. Post** (`Bridge.tsx`, `ink.ts`, `lensblur.ts`, `grade.ts`). Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade, MSAA 4. Every pixel parameter scales with output height / 1920.

**8. Sound.** Event table, a sound for every visible event, the music bed under the voice (Gavri's rules). Latest example: `~/claude-server/fram-short/audio/fram_audio.py`. Output `mix.wav` (48 kHz, exact length), stems and `cues.md`. Listen for balance and check a mono downmix.

**9. Look checks.** Stills: `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5` (copy the current `templates/scripts/bridge-stills.mjs`; `COMP` for another composition). Side-by-sides: `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`. Key moments (strong words, shot starts and ends, crossfades): `COMP=<Comp> bash templates/scripts/st.sh keys "$(python templates/scripts/key_frames.py <project> | tail -1)"`. Stills judge the look; motion is judged on moving shots (DENSITY "Review").

**10. Final render.**
```
npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl
/usr/bin/ffmpeg -i video.mp4 -i mix.wav -vf ass=subs.ass -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -c:a aac -b:a 256k final.mp4
python scripts/short_qa.py final.mp4 out/<name>/qa shots.json
python templates/scripts/density_check.py final.mp4
```
- Fix one shot: render `--frames=<a>-<b-1>`, then splice with `trim` + `concat` in one ffmpeg graph (libx264 crf 16), re-mux the audio, check the frame count.
- `python templates/scripts/alive.py video.mp4`: the picture must stay alive (limits of the reference: dead ≤ 2 %, almost still ≤ 12 %, no dead run over 1 s; each listed run > 0.5 s gets an answer: what does the viewer watch?).
- Record the files that are the film: `python templates/scripts/film_manifest.py <project> set script SCRIPT.md lines lines.tsv take voice/voice.wav words voice/words.json mix mix.wav video video.mp4 final final.mp4`. `check` before delivery; a changed file means redo what depends on it.
- Inspect every QA, density and alive FAIL, then the Codex review with `templates/review_prompt_template.md` (three verdicts, the final's fingerprint) and `templates/mistakes_round_template.md`.

**11. Deliver.** Send the final (see the 30 MB limit), update memory, write notes, and write `upload.txt`: 3 title ideas, a 2-3 sentence description, sources, audio credits, 5 hashtags. Title patterns: "Why [group] [did a strange thing]", "Why Perfect [thing] Don't Work", "What the [object] Really Meant", "The [object] That [did the impossible]". Titles stay true to the facts. Before publishing, note in `upload.txt` what makes the film our own (topic, hero, look) and the rights of each element (Fish voice and model, CC0 sounds, music).

## Directing the voice (Fish Audio)
**Default (Gavri, 2026-11-09): a very dynamic storyteller, in every mode.** The energy comes from emphasis and rhythm: lean hard on key words, big pitch changes, speed up and slow down, hush for suspense, punch the surprises. A calm, even read is a failure. It is storytelling, not theatre: the narrator tells the story, he does not live it. No crying, sobbing, screaming or groaning. The emotion follows the meaning of the sentence (amused, intrigued, ominous, amazed, dry, triumphant) at storyteller size; stress, pitch and tempo carry the intensity. A short in-character colour only for a quoted line or a real peak, and always light. `templates/lines_theatre_example.tsv` is theatre (sobs, screams, many pauses): it is NOT the default.

Generate **sentence by sentence** with `templates/scripts/make_fish_lines.py`. `lines.tsv` = `speed <tab> silence after (s) <tab> text with cues`.

Every line:
1. **A delivery tag at the start**, in square brackets: how to say it + the attitude. `[energetic storyteller, hitting the key words hard]`, `[hushed, leaning in, slow, building suspense]`, `[dry, amused, slow deadpan]`. A bare `[excited]` is too weak.
2. **A new tag where the sentence turns**: `[intrigued] His plan? [sudden punch, louder] Get his ship FROZEN in!`
3. **`[emphasis]` before the key word**, at least once, and the word in CAPITALS: `That ice [emphasis] CRUSHES ships.`
4. **Few pauses.** At most one per sentence, right before the reveal; never an ellipsis next to a `[break]`; `[long-break]` once or twice per film. The hook and the first 2-3 sentences have no inner pause. The hook's silence goes in its "silence after" column (0.4-0.5 s, kept ≥ 0.4 after `--gap-scale`). Good: `[hushed, leaning in] This goat was hired to cut the [emphasis] GRASS.` Bad: `This goat… [break] was hired… to cut the GRASS.`
5. **Punctuation directs too**: `!` for punches, quotes around a character's words.
6. **Contrast between neighbouring lines**: hush → punch → fast list → slow reveal → dry punchline. Two flat lines in a row: rewrite one.

| The line does | Speed | Silence after | Tag example |
|---|---|---|---|
| Hook | 1.1 | 0.4-0.5 s | `[hushed, leaning in, building intrigue]` |
| Quick fact | 1.15-1.4 | 0 | `[brisk, energetic, rattling it off]` |
| Picture or feeling | 0.9-1.0 | 0.1 | `[slow, big, full of wonder]` |
| Bad news | 1.0-1.15 | 0.2 | `[sudden drop, low and ominous]` |
| Question | 1.0 | 0.2 | `[leaning in, sly, rising pitch]` |
| List | 1.1 | 0.1 | `[rhythmic, punching each item]` |
| Payoff | 1.0 | 0.4-0.5 | `[big, triumphant, loud]` |
| Punchline | 0.85-0.9 | 0.4-0.6 | `[dry, amused, slow deadpan]` |
| Closing line | 0.9 | 0.6-0.9 | `[slow, warm, savoring each word]` |

Example:
```
1.2	0.45	[hushed, leaning in, building intrigue] This ship was built to get [emphasis] STUCK in the ice.
1.35	0	[brisk, energetic storyteller, hitting the key words] Because its captain wants to reach the [emphasis] NORTH POLE.
1.25	0.1	[big, full of wonder, stretching the key word] And the Arctic ice slowly [emphasis] DRIFTS across the top of the world.
1.25	0.2	[sly, rising pitch] So his plan? [sudden punch, louder] Get his ship [emphasis] FROZEN in and let the ice carry him!
1.15	0.4	[sudden drop, low and ominous] The problem? [long-break] That ice [emphasis] CRUSHES ships.
```

**Length.** Strong direction is slow (about 2 words/s raw on "Le phare"). Measure the first take, then reshape the chosen take with `--tempo` up to 1.25 and `--gap-scale` 0.4-0.6. Above 1.25 the voice blurs: cut words instead. Generate neighbouring lines together when they must flow.

**Settings and checks**
- API: `POST https://api.fish.audio/v1/tts/stream/with-timestamp` (audio + word timings), header `model: s2.1-pro-free`, temperature 0.85, `--top-p 0.8`, latency "normal". Voice: Ethan `536d3a5e000945adb7038665781a4aca` (Gavri's choice, 2026-11-06; it replaced Jordan). To compare others: `GET https://api.fish.audio/model?language=en&sort_by=task_count`, same text and direction; speech rate varies from 2.6 to 3.3 words/s. Exclude voices cloning real people.
- Square brackets only (S2). Generate 3 takes (A, B, C), let Gavri choose, then reshape it; never regenerate a chosen take. One bad sentence: delete its files in `lines/` and rerun.
- Check every take with `whisper --word_timestamps`: capitals can garble a word ("UPWARD" heard "you board"), a hush can lose one. Whisper's digits and spellings are not errors. Gavri's ear decides.
- A misread name ("Fram" heard "frame"): spell it phonetically in `lines.tsv` ("Frahm"), put the real spelling back in `words.json`. No phonemes unless the name is really wrong (they break timings).
- Convert the voice to 48 kHz for the mix. Subtitles come from the script's words, never from cues.
- Before publishing, check the commercial rights of the free model and the voice (support@fish.audio).

## Look values (in `templates/marathon_style/`)
`marathon_style` (2026-11-07) has the reveal camera `rv()`, crossfades, local lights `localsAt()`/`LOC`, the lamp regime, deep skies, hero props with painted matcaps, costumes, `back`/`grip`/`offer` poses and the X-ray insert `fxXray`. `bridge` and `whale` hold the original look and the acting/impact tools. The look lives in these values; the story lives in story.ts, build.ts layout and cast.ts.
- **Light** (`lights.ts`, sun camera-relative, frozen per shot). Day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], cool tint only in shade, sky #3e7fd2 → #b8d0ec, fog = horizon. Golden: az 6 / el 7 backlit, key #FFB36B ×1.5, violet-blue shade (never brown), sky #ffc47c → #8a6f8a, peach horizon. Each sequence gets its own regime (DENSITY "Light").
- **Ink** (`ink.ts`): #030303, 5.1 px near → 3.3 px far at 1080, no line on wall/floor joins or the horizon. Characters are on `NOINK` and carry their own plum ink (#201628-#2f1d28, thicker on the shadow side).
- **Colour**: day median luma ~.57 for a plain day scene only; night, lamps and storms go much darker (reference .45 over whole films). No crushed blacks (non-ink p5 ~.23). Choose new facade, roof and costume colours for each story. Never lavender lit faces.
- **Depth**: DOF on about 1/3 of screen time, focus on the eyes, cInf px at 1080: hook close-up 15-16, close-ups 12-14, medium shots 10-12, wides and aerials 0. Bloom only on HDR emissives (threshold 1.0). Grain off.
- **Characters**: bean heads h/w ~.93, 3.5 head-heights, stick limbs ~.055 of head width, ink-dot hands, no blush, no eye highlights, 14 expressions, walk bob 3-7 %, lean 1-7°, planted feet, blinks every 0.5-2.3 s (4 frames), tight contact shadow plus a sun tail by day, golden rim inner only.
- **Camera**: rules and numbers in DENSITY "Camera and editing".

## Errors to avoid (more in `references/ERRORS.md`)
- **`Could not create a WebGL context`**: use `--gl=angle-egl` (render) or `GL=angle-egl` (stills).
- **Render dies at the stitch** with `--scale 1.3333`: use `1.3333333333333333`, test with `--frames=0-30`.
- **Disk fills / ENOSPC**: always export the temp variables above.
- **Remotion writes a silent audio track**: mux with `-map 0:v:0 -map 1:a:0`.
- **`No option name near 'subs.ass'`**: burn subtitles with `/usr/bin/ffmpeg` (the Homebrew ffmpeg has no libass).
- **Words with no duration vanish from the subtitles**: give each word at least 0.12 s in `words_subs.json`. Raise the subtitles (`\pos(540,1350)`) where an insert carries a label at the bottom.
- **`make_voice.sh` writes no words.json, silently**: whisper is not on the PATH (see "This PC").
- **Feet skate**: legs follow the distance walked (`phase = distance / stride`), never a time clock.
- **Icons advance in steps**: a moving item drawn in a quantized cached texture (`q(...)`); move the mesh instead.
- **A 1 frame/s review misses motion and framing problems**: review moving shots as DENSITY "Review" says. Never open on an extreme close-up.
- Run `npx tsc --noEmit` before every render; real errors are in your own files.
