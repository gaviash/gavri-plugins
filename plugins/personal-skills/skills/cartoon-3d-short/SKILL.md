---
name: cartoon-3d-short
description: Make a short vertical cartoon story in the "2D characters in a colourful 3D world" style (flat bean-head cartoon cards with ink outlines, painted 3D town/world with black ink lines, saturated sky, depth-of-field backgrounds, gliding cameras, voice narration, SFX + music), rendered with three.js inside Remotion. Proven on "The Bridge That Fell for a Song" (2026-10-31). Use when the user asks for another video "like the bridge video", "like the soldiers/bridge short", "in that cartoon 3D style", a history/science story short with cartoon characters in 3D, an absurd, lunar, brainrot or "what if" short, science explained through a ridiculous situation, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

**Goal (Gavri, 2026-11-07): get as close as possible to the reference, in graphics, motion and narration, with our own stories and characters.** Keep what this skill already does and close the gaps listed in [references/DENSITY.md](references/DENSITY.md). When rules conflict, the current user choices come first, then the 26-film section of [references/STYLE_BIBLE.md](references/STYLE_BIBLE.md), then the other files.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

User rules that apply:
- No explanatory labels in the 3D world (naming a place or person for the viewer). Signs and props that belong in the scene and carry a gag are welcome (a funny shop name, an absurd warning, an odds board). Graphic inserts (X-ray, cross-section, map, blueprint, phone screen) may carry short labels, ideally funny ones (Gavri, 2026-11-07). Subtitles: Gavri wants them (2026-11-03): word-by-word, white + black outline, burned at the end with `templates/scripts/make_subs.py words.json subs.ass 16` then `ffmpeg -vf ass=subs.ass` (no 3D re-render). Keep `video.mp4` without subs as the splice master.
- Explanations should be lively and readable: animate the physical cause and result, then use graphic reveals and purposeful camera moves to clarify them. `goArrow` in whale `cast.ts` supplies animated arrows; choose moves and SFX for the beat rather than moving the camera on every word.
- Audio standard (Gavri): music at voice -14 LU, master -14 LUFS (voice up, music down vs the old -10 / -15). SFX at voice -6 LU.
- Sound design (Gavri, 2026-11-08): no background ambience bed (no continuous wind, sea or crowd). A light airy whoosh, like a breath of wind, on every cut, crossfade and camera move, timed to the move (start on the move's first frame, peak at its fastest point). Every visible action gets its own discreet SFX, just audible, frame-exact. Music: a very light, calm "explainer" bed far under the voice (at least as low as -24 LU under it), like the vibes section of the Tudor film (`~/ice-short/audio/ice_audio.py`, `music()` section F: plucked bass + vibraphone arpeggio G-Em-C-D, 118 BPM). Sounds are added last, once the picture is locked.
- Pauses: speech is almost continuous, like the reference (Gavri, 2026-11-07, replaces "every sentence gets its own silence"). Link sentences without a gap. Keep a real silence only on a reversal, a punchline or the last line. Pauses must be coherent (Gavri, 2026-11-07): choose each silence from the sentence's meaning, about 6 s of programmed silence at most in a 65 s film, and list them with `templates/scripts/pause_report.py voice.wav words.json` before building on the take. Aim for 3.5 to 4 words/s overall. Check by ear: clarity still decides.
- English only.
- Length: every film runs about 65 s, whatever its mode (Gavri, 2026-11-06).
- Voice: Fish Audio replaces Piper (Gavri, 2026-11-04). Direct every sentence for its meaning: a stress or a different tempo, a pause only where the rule above allows it. A flat read or one global style is a failure, see "Directing the voice".
- Each film is a true story, an invented story, an "Imagine you're..." situation, absurd science or lunar (rules in [references/STAGING.md](references/STAGING.md), "Story modes and truth"; the last two are in [references/ABSURD.md](references/ABSURD.md)). In a true story, facts are documented and humour comes from the wording, comparisons and visual play; never invent an event or a historical quotation to make a joke.
- Final export 1080p vertical: 1080x1920, `--scale 1` (user rule, 2026-11-03: 1080p is enough, 2K costs ~2x the render time). Only if 2K is asked: `--scale 1.3333333333333333` (1.3333 gives 2559.94 px and the stitch fails after every frame).
- Re-render only the shots that changed: render their frame ranges (`--frames=a-b`, a/b from `SHOTS` in story.ts, widened by the crossfade) and splice them into the last full render (see step 10). Never re-render the whole film for a local fix.
- Codex does every script and video review, never an Opus agent (Gavri, 2026-11-04). Run it with `~/.npm-global/bin/codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox -C <project> - < prompt.md` (not on the agent PATH), give it the context, and state in the prompt what it must not modify. Every Codex prompt (ideas, script, review) starts by telling it to read this skill first: `~/.claude/skills/cartoon-3d-short/SKILL.md` and the references it needs (STAGING.md, ABSURD.md, DENSITY.md, STYLE_BIBLE.md), so it has the full rules and context (Gavri, 2026-11-08). Continue the same conversation with `codex exec resume <session id>`.
- Dense and dynamic (Gavri, 2026-11-05; updated 2026-11-07): many different images, constant action, varied colour, full sets. Count the images a shot really gives, through its camera move and its action, not the number of cuts. Apply [references/DENSITY.md](references/DENSITY.md) to every film.
- Save after every step.
- "Just do it" once the script is approved.

## This PC (Linux, Intel HD 620, no NVIDIA) — read first
Details and install commands: `DEPENDENCIES.md`.
- Remotion project: `~/remotion-shorts` (compositions `BridgeShort`, `WhaleShort` in `src/Root.tsx`). Kenney GLBs: `public/bridge/kenney/` (nature + town kit, + `Textures/colormap.png`), `public/whale/kenney/` (car kit, own `Textures/`). Source zips: `assets-src/`.
- Python: `~/.local/share/cartoon-short-venv` (3.13: numpy, scipy, piper-tts, pillow). System python is 3.15 (no wheels): never pip into it.
- Voice: Fish Audio (`make_fish_lines.py`, key in `~/.config/fish-audio/api_key`). Piper `make_voice.sh` is only a scratch voice for an animatic. Run the scripts with the venv python below.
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
- **`No option name near 'subs.ass'`**: the Homebrew ffmpeg first on PATH has no libass. Burn subtitles with `/usr/bin/ffmpeg`.
- **Inserted pauses can land inside a word**: Whisper's word edges drift, and widening the search lands on stop consonants. Check every cut against the voice, and hand-place the wrong ones in `voice/cuts.json` (`{pause frame: seconds in voice.wav}`, read by `make_pauses.py`).
- **Whisper squeezes a sentence's first word** (`You@1048 give@1048`): fix its `s` in `words.json` before the pauses and subtitles. For a cut pause, the shot's `a` must match that word.
- **Words with no duration vanish from the subtitles** (Fish timestamps give two words the same start, e.g. "pushes her"): before `make_subs.py`, give each word at least 0.12 s after the previous one in `words_subs.json`. Raise the subtitle groups (`\pos(540,1350)`) where an insert carries a label at the bottom (Fram, 2026-11-08).
- **`short_qa.py` wants** `{"shots": [...], "xfade": [...]}`, not a bare list.
- **A cut pause runs the outgoing shot on**: a kick timed for the next shot also shakes the outgoing one. Limit it by shot id in `camAt`.
- **Cutting a sentence from a finished film**: Whisper's first-word timing and the pause table make a spliced piece start 1-2 frames in the removed shot. Check the first frames after every join.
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
- Script first: a text change moves every timing, so rewrite the script, then do all the visual work, then ONE full render. Example specific to the whale: the boom at ~24 s, reached with one sentence for size/weight/smell and short setup beats. Choose each film's timing from its own progression ([references/STAGING.md](references/STAGING.md)).
- Make the personal thread explicit ("The man who warned them? A piece of whale landed on his brand-new Oldsmobile.").
- Play every joke in the picture, not just the narration: a gesture (boss strolling off whistling, notes floating), a reveal (cases popping in one by one with a knock each, then back to the deadpan face), a callback (thought bubble with gulls eating the pieces -> the gulls fly off in a V), an insert (a stylised 1970 ad for "Get a whale of a deal", flash-cut back to the wreck, then a 15 f breath).
- Body acting on the 2D cards (`FrontOpts.pose` + `poseK` blend + `gaze` in `templates/whale/toon.ts`): armsUp (protect the head), shrug, crossed (sceptical), hips (confident), point, nose (bad smell), cheer. Always an anticipation (4-6 f: lean back with `tilt`, pose ramp), the action, a hold, a reaction (look at the damage with `look`, then turn to the lens). Eyes follow what matters (`gaze` up at the incoming chunk).
- More one-hand gestures in `templates/marathon_style/toon.ts` (2026-11-08, taken from the ReachMora kit after a side-by-side test): `cheek` (hand on the cheek: embarrassed, dreamy, "oh no"), `temple` (finger at the temple + a "cuckoo" swirl, animate with `swirl: f * 0.3`), `thumb` (thumbs up), `belly` (both hands: sick, full, laughing). `point` and `temple` now draw an index finger. All blend with `poseK` like the others.
- Aged surfaces and carved text in `templates/marathon_style/paint.ts` (same test): `mossOver(baseTex, amt, key)` adds muted moss + ivy at the foot of any painted texture (keeps its repeat; 0.3-0.5 is enough, 1+ looks like stickers), `rottenHD()` for a rotting post or pile (map v along the height), `carvedHD(key, lines, {base, lip})` for a message carved in stone, iron or wood (an insert prop; check it is not mirrored). Use them only where age or the carving is a story beat, never as decoration everywhere.
- Analogies step by step, each beat visible without narration: foot up (11 f) -> stomp (4 f) -> packet flattens -> the jet -> he looks at his leg; then the arrows.
- One diagram, every arrow with one job: blocked directions are grey, judder, then SHATTER (`shatter()`); the open direction is a pale ghost path; the result is one big yellow arrow. Never arrows coming from the sky (read as "the air pushes").
- One impact treatment per kind: blast = star + flat shock ring on the sand + smoke; metal = jagged star + bolts (`fxCrash`) + a 3-beat crush (cave 3 f, bounce to 9 f, settle); flesh = soft lumps (icosphere detail 5, never facets) that wobble in flight and squash 6 f on landing, plus drops (`fxDrops`).
- Link places by following one object: the car chunk leaves the whale at the blast and lands on the roof on "landed"; the chase camera sits far beyond the target (60 m) so ground + dunes stay in the lower frame and the chunk crosses the sky with a puff trail.
- Peak the big motion ON its word (`liftAt`: the whale's lift peaks on "up").
- Period: dress the cast and the town for the year (1970: knits, denim, long hair or caps, lap-siding bungalows with low roofs, a long low sedan = kit sedan x1.6 long, x0.78 high + chrome bumpers). Kenney cars are long along local z.
- Vertical framing: the subject takes >= 35 % of the height, <= 25 % sky unless the action is in the sky; choose a broadside, three-quarter or lengthwise view for long props according to the silhouette and action.

## Directing the voice (Fish Audio)
Gavri chose this after hearing it: tone words alone are not what "intonation" means here. It means stressing a word, pausing at a moment, changing the tempo. Keep one general tone for the film, and on top give each sentence its own direction.

Generate **sentence by sentence** with `templates/scripts/make_fish_lines.py` (key: `~/.config/fish-audio/api_key` or `FISH_API_KEY`). `lines.tsv` holds `speed <tab> silence after in s <tab> text` (example: `templates/lines_tudor_example.tsv`). A whole-script generation offers no per-sentence speed or exact silence, and one bad sentence means redoing everything.

Read each sentence and ask what it does, then direct it:
| The sentence | Speed | Silence after | Example |
|---|---|---|---|
| Hook, short and hard | 1.0 | 0.2 s | `[punchy] No joke.` |
| Quick fact | 1.15 | 0 s | `[punchy] [quick] It's eighteen oh six.` |
| Contrast, a place you should feel | 0.9 | 0.1 s | `[punchy] [slow and warm] The Caribbean is [emphasis] hot [break] all year.` |
| List in beats | 1.0 | 0.1 s | `... the ice [emphasis] here, [break] ship it [emphasis] there, [break] and sell them [emphasis] winter.` |
| Bad news | 0.9-0.95 | 0.1 s | `[punchy] [blunt] He loses [emphasis] money.` |
| Question that opens the explanation | 1.0 | 0.2 s | `[leaning in] So how do you keep ice [emphasis] cold [break] in the [emphasis] heat?` |
| Punchline | 0.85 | 0.4-0.6 s | `[deadpan] You give it [break] a [emphasis] coat.` |
| Quick list items | 1.15 | 0 s | one per sentence, linked |
| Closing line | 0.85-0.9 | 0.6-0.9 s | `[slow, savoring it] He was selling [emphasis] winter [break] to the tropics.` |

Total the silences and the gap scale before generating: about 6 s of programmed silence at most, then read `pause_report.py`. If a line needs generating with its neighbour to flow, generate them together: one thought, one take.

Free direction (Gavri, 2026-11-08, Fram take D): give each sentence a short free description of its INTENTION in English, in square brackets at the start, and make it change with the story: `[dramatic, slow, building intrigue]`, `[sudden, ominous]`, `[mocking a pompous expert]`, `[hushed, then amazed]`, `[secretive whisper, then the reveal]`, `[slow, triumphant, savoring it]`. Keep each one short and consistent; S2 reads square brackets only (S1 used parentheses: never mix them). Settings: temperature 0.8-0.85, `--top-p 0.8`, latency "normal" (already in `make_fish_voice.py`). Temperature adds variation; it never replaces direction. Example file: `~/claude-server/fram-short/lines_v2.tsv`.
- Theatrical level (Gavri, 2026-11-08): emotion + rhythm + manner in each tag (`[slow, terrified whisper]`, `[suddenly gentle and embarrassed]`), a new tag at every emotional switch, most of all on punchlines and surprises. Punctuation directs too: ellipses (…) for suspense pauses, CAPITALS to stress a word, very short sentences for rhythm, quotation marks around quoted speech. Fram take G: `~/claude-server/fram-short/lines_v3.tsv`. Capitals can garble a word ("UPWARD" came out as "you board"): check every capitalised word with Whisper, and lower-case the subtitles back to the script's casing. Gavri's reference speed is 0.95, but Ethan at 0.95 gave 93.5 s for 247 words: for a 65 s film keep the per-line speeds and `--tempo`, or cut words.
- A name the voice misreads ("Fram" heard as "frame" or "from"): spell it phonetically in `lines.tsv` ("Frahm"), redo only those lines, check with Whisper, then put the real spelling back in `words.json` for the subtitles.

Rules that came out of the tests:
- API: `POST https://api.fish.audio/v1/tts/stream/with-timestamp` with plain HTTP. It returns audio and word timings in one stream; the SDK documents no timestamp call. Header `model: s2.1-pro-free` (the model Gavri chose). Use temperature 0.85.
- Cues: `[emotion or free description]` at the start of a sentence, `[emphasis]` right before the word, `[break]` and `[long-break]`. Put every stress on the word that carries the meaning; at least one per sentence.
- Generation is not reproducible: generate 3 takes (`A`, `B`, `C`), let Gavri choose, keep the files. Reshape a chosen take with `--tempo` (ffmpeg atempo, keeps the pitch) and `--gap-scale`; do not generate again. One bad sentence: delete its files in `lines/` and rerun.
- Length: slow direction adds up, so measure the take against the target and adjust. The Tudor take: 74.7 s at full direction, 67 s with `--tempo 1.09 --gap-scale 0.78`.
- Voices: benchmark generic narrators from `GET https://api.fish.audio/model?language=en&sort_by=task_count`, with the same text and the same direction, using subtitled clips. Exclude voices cloning real people. Speech rate differs a lot between voices (2.6 to 3.3 words/s), which changes the film's length. Gavri's first choice: Jordan, `79d0bd3e4e5444b18f7b6d89b5927bf1`.
- Check every take: compare `words.json` with `whisper --word_timestamps` (median gap about 0.06 s on Jordan; look at words after a long pause), and read what Whisper heard against the script to catch a blurred word. Whisper writes numbers as digits and "Frederick" for Frederic: those are not errors. Nobody here can listen, so Gavri's ear decides.
- Do not use phonemes unless the name is really wrong: they broke the word timings ("Tudor" with zero duration), and the plain read was already right.
- Before publishing, check the commercial rights of the free model and of the voice: the docs do not cover them (support@fish.audio).

Build the film on the voice: Fish words replace the old timings, and `voice_fish/words.json` drives subtitles and shots. Convert the voice to 48 kHz for the mix (`dsp.py` asserts it). Subtitles come from the script's words, never from cues.

## Pauses between sentences (older technique: inserting silence into a whole voice file)
- `PAUSES: [story frame, added frames][]` in `story.ts` (one line: python parses it). At a shot's first frame the outgoing shot runs on for n frames (the shot continues naturally; do not insert a duplicated-frame freeze). Inside a shot, story time runs at 0.4x over n/0.6 frames centred on the gap (no freeze, no jump).
- `outOf(storyFrame)` -> output frame, `localOf(shot, outputFrame)` -> the shot's own clock, `layersAt(F)` returns `lf` per layer; `Bridge.tsx` renders each layer at its `lf` and keeps the shot's focus past its end. Composition length = `OUT_TOTAL`. All other code (CAMS, cast, KICKS) stays in story frames.
- Only for a voice generated as one file: `templates/scripts/make_pauses.py` inserts silence at the quietest point of each gap (voice untouched otherwise) -> `voice_paused.wav`, `words_paused.json`. Subtitles from `words_paused.json`.
- Audio: `fr = lambda f: PZ.out_of(f) / FPS` in the sound script: every cue, section and duck follows. `pauses.py` mirrors the TS map (self-check: `python3 pauses.py`).
- Re-render only new frames: `plan_frames.py` compares every output frame's (shot, local frame, alpha) with the old timeline and lists what can be reused; `assemble.py ranges` gives the ranges, `render-ranges.mjs` renders them with one bundle + one browser (~1-3 s/frame, no per-range startup), `assemble.py build old.mp4 parts/ new.mp4` splices frame-exact through a raw pipe. 23 pauses on the whale: 400 frames rendered, 1901 reused.
- Remap `shots.json` for QA with `out_of` (shot starts, xfade centres, flash).
- Historical numbers from the Tudor film (before the 2026-11-07 rule on continuous speech, do not use them as targets): 12-18 frames after plain sentences, 18-24 before the explanation or a new place, 24-36 after a punchline, 6-10 at clause commas. Choose new pauses by checking the voice, and give each cut a check against words (see the Errors section).

## Story, comedy and staging
Read [references/STAGING.md](references/STAGING.md) before writing the script, blocking cameras or reviewing animation, [references/ABSURD.md](references/ABSURD.md) before writing an absurd, brainrot, lunar or "what if" film, and [references/DENSITY.md](references/DENSITY.md) before the shot plan. Plan the expectation, visible action, consequence and reaction of each important beat. Current user choices and these staging criteria take precedence over template-specific recipes and old reference measurements.

## Pipeline
1. **Topic and facts.** For absurd science or a lunar film, build the premise and script with [references/ABSURD.md](references/ABSURD.md); its recipes and formats replace the script structure of step 2. Otherwise pick a true story, an invented story or an "Imagine you're..." situation, with visible causes and consequences and an exploitable contradiction: a solution that worsens the problem, an overconfident person, a rule got around, a small action with huge consequences. A surprising fact alone does not make a funny story. Use an everyday analogy when the mechanism needs clarification.
   - Write the real facts and mechanisms with their source at the top of `SCRIPT.md`.
   - Fill the comedy plan in `SCRIPT.md` (template in [references/STAGING.md](references/STAGING.md)) before writing the script.
2. **Script.** Write for about 65 s and 220 to 250 words, about 3.5 to 4 words/s, sentences around 13 words that link a cause to its effect (median of the 26 reference films: 218 words, 3.7 words/s, 13 words per sentence, in films of 31 to 78 s). Stay on one thread in simple words. Fill the question plan in [references/STAGING.md](references/STAGING.md) first. The structure below is one possible construction, not a mandatory sequence:
   - **Hook (Gavri, 2026-11-08):** ONE punch, said in under 3 s (about 6 to 11 words), one clause, the shocking claim itself. No two-part hook: no setup then reveal, no "one job: X", no colon, no date or name first. It may be incomplete on its own (the next sentence explains); it must shock and make the viewer stay. Examples: "This ship was built to get stuck in the ice." / "Seventy-four soldiers knocked down a bridge by walking." Write 6 to 10 candidates, read each aloud in 3 s, keep the hardest; ideally the last line calls it back.
   - **Fast setup:** say who, what they want and why it is strange in one or two sentences, inside the action. Every piece of context changes the danger, a decision or how the viewer reads the situation. See "Clarity first" and "Thread check" in [references/STAGING.md](references/STAGING.md).
   - **Action:** escalation over three to six beats, each a little bigger. Other people doubt, mock or misread the plan, so the film has expectations to defeat. Keep one open question through the whole film.
   - **Snap:** the decisive event and its immediate consequence.
   - **Deadpan double line (optional):** "Luckily ... / Unluckily ...", when the facts support it. It is one device among others: write a joke specific to this story when the previous short already used it.
   - **Pivot and explanation:** the mystery beat ("How is that possible?"), then the turn into the real cause, usually with an everyday analogy the viewer has lived (18 of the 26 reference films use the words "you see"; vary the wording from film to film). One causal idea.
   - **Consequence:** what changed; include a resulting rule only when supported by the facts.
   - **Ending:** the payoff answers the opening question, or re-reads something planted earlier. Prepare it from the start. A quiet ending is fine when it does one of these. Prefer a narrative loop when the story allows it. The video ends on the last word or just after.
   - Use narration for context, causality and irony; concise verbal cues may identify or time a visible event. Cut repeated exposition.
   - Before recording, run the humour check in [references/STAGING.md](references/STAGING.md) on every comic moment.
3. **Voice.** Record or generate `voice.wav`, then make its word timings `words.json` (any speech-to-text with word times).
   - Generator: `templates/scripts/make_fish_lines.py`, see "Directing the voice". Piper (`make_voice.sh`) stays only as a free offline scratch voice for an animatic.
   - Put them in the project folder, e.g. `~/bridge-short/voice/`.
   - Hand-fix the word timings. Everything is timed to words.json.
4. **Shot plan.** For each beat, identify the new information, physical cause/result, character reaction and framing needed to read them at phone size. Follow [references/DENSITY.md](references/DENSITY.md): about 11 to 25 shots for 65 s, each giving several different images through its move and action, and a visible change for every sentence. Preview a rough animatic with narration before committing to detailed rendering. In `story.ts`: copy `templates/bridge/` (the final bridge look) or `templates/whale/` (the same look plus the whale acting, gag and impact tools), not the old sandboxes, then edit:
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: the normal way to change place: 6 to 10 frames with the camera moving on both sides, or a raccord on an object or a shape. A hard cut is rare, kept for a shock or a gag.
   - `FLASH_AT`: an optional white flash, when the beat earns it.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`. Each move has a destination and a window of about 18 to 40 frames, then a very slow push-in. Never one glide spread across the whole shot.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Time preparation, contact, result and reaction in causal order. Align their important accents with narration/SFX; anticipation may lead a cue, while a reaction follows the perceived event. A universal 0-3-frame lead is not a rule.
5. **World.** Build full sets per [references/DENSITY.md](references/DENSITY.md): depth layers, varied facades, extras, props, shadow patterns, local light sources, 4 to 8 places with their own light and palette, and hero props in real volume.
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.** Every actor on screen has a job, a prop or a reaction. Use front, profile, three-quarter and back views. Whole-body poses and costumes that tell the role come first, see "Characters" in [references/DENSITY.md](references/DENSITY.md).
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. Stage gaze, posture and gestures so characters act through the beat; expressions support the performance. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → a sound for every visible event, plus a music track ducked under the voice.
   - Music: use a real or generated track, not a hand-coded one. Our synthesized tuba and banjo score measured almost nothing above 1.5 kHz (0.7 % of its energy) on a rigid grid. `music()` in the audio scripts is only a scratch track. Try ElevenLabs Music first, then YouTube Audio Library or Suno Pro; check the current licence and plan before publishing. Ask Gavri for a track or an access: no music tool is connected. Ask for a sparse instrumental that leaves room for the voice, then cut it to the film, keeping the planned silences for gags.
   - Listen for the balance. A busy mix can bury the voice even with SFX on target: compare the total of music and SFX against the voice, and check a mono downmix.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Copy the current `templates/scripts/bridge-stills.mjs`: it reuses one Chrome instance across stills, closes it on failure, and defaults to `angle-egl` on Linux. Use `COMP` for another composition, `INPUT` for JSON input props, `BROWSER` for another executable, and `GL` to override the renderer.
   - On Linux, check GPU device access first; follow `DEPENDENCIES.md` if Chrome reports `llvmpipe` instead of the hardware GPU.
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Use stills for the look verdict. For animation, review moving shots with narration and consecutive frames around key events; include acting, causality, camera placement and graphic legibility in the Codex review. Report missing playback, audio or independent-review evidence.
10. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1` (Linux Intel GPU: add `--gl=angle-egl`).
    - The CLI already reuses Chrome within one render; H.264 encoding remains a separate FFmpeg workload. With GPU access set up (DEPENDENCIES.md) the whale ranges rendered at ~1-3 s/frame.
    - Fix one shot: `npx remotion render ... out/<name>/part.mp4 --frames=<a>-<b-1> ...`, then splice: `trim=end_frame=a` / `trim=start_frame=b` + `concat` in one ffmpeg filter graph (re-encode libx264 crf 16), re-mux the audio. Check the frame count is unchanged. Many ranges: `render-ranges.mjs` + `assemble.py` (see Pauses).
    - Subtitles last: `make_subs.py words.json subs.ass 16`, then `ffmpeg -i video.mp4 -i mix.wav -vf ass=subs.ass -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -c:a aac -b:a 256k final.mp4`.
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Density: `python templates/scripts/density_check.py final.mp4`. Inspect every FAIL: fix it or state the reason.
    - Fix anything they find, then have Codex run a deep review of the video (5 images per second overall, 30 on key events).
11. **Deliver.** SendUserFile the final mp4 (limit 30 MB: send a `-crf 24 -preset slow` copy, keep the master), update memory, write notes.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/marathon_style/` (2026-11-07, pilot validated by Codex: `rv()` reveal camera, `XFADE_IN` crossfades, local lights `localsAt()` / `LOC`, the `lamp` regime, deep skies, hero props with painted matcaps, costumes, `back`, `grip` and `offer` poses, the graphic X-ray insert `fxXray`), or from `templates/bridge/` (or `templates/whale/`: the whale V4, same look + pauses, acting poses, gags, impacts, animated arrows, beach/sea world, blast, bulldozer, ad stage, park unveiling) (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles.
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): the bridge's muted brick, cream, ochre and dark iron suit that setting (houses with plinth, cornice, sills, hoods, door step, chimney, heights 7 / 8.4 / 9.8 m). Choose distinct facade, shutter, roof, foliage and costume colours for each new story. Never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): moves of 18-40 f in smootherstep to a real destination, then a slow push-in, with brief impact kicks. Change place through a moving crossfade or an object raccord. Reframe to reveal information; allow held framing for readable action or a comic pause. Rules are in references/DENSITY.md.
  Reframe to reveal information; allow held framing for readable action or a comic pause. Density targets are in references/DENSITY.md.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57 for a plain day scene only. Set each scene its own value: night, lamp-lit rooms and storms go much darker, and the 26 narrated films have a median of .45 overall. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - For close reference matching, use [the motion report](references/reports/motion.md) to calibrate moves; its speeds and durations describe that sample.
  - Choose a move, a hold or a transition for the information being revealed, within `references/DENSITY.md`. The default is a reveal of about 23 frames with soft ease in and out, then a very slow push-in. A lateral glide across the whole shot is not a default.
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
4. **Verify the look** with a Codex review; use `references/STAGING.md` for the separate temporal checks. For the look, use side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Added shots on a separate clock (id 20+ at frame 3000+) fall after the last `DOF` key and lose their blur: give them their own DOF by shot id.
- `actorShadow` is false by default for day and winter in `lights.ts`, so actors only get a contact blob: turn it on per shot when testing.
- Moving items drawn through a quantized cached texture (`q(...)`) advance in visible steps: move the mesh instead.
- With time warps in `EDL`, one story-frame gesture can be squeezed or stretched. Check gestures in output frames.
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1 (4/3 only if 2K is asked). R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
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
- A comment placed inside a one-line TypeScript expression swallows the rest of the line and breaks the bundle (esbuild "Transform failed"). Put comments at the end of the statement or on their own line, and run `npx tsc --noEmit` before every render.
- Check contacts at full resolution, not on contact sheets. `templates/scripts/st.sh tag f1,f2,…` renders stills at half resolution and tiles them. `crop.sh tag frames x0,y0,x1,y1` renders full-resolution crops side by side. `full.sh LAST` renders the film in 10 s chunks, skips the chunks already done and stops on a failing chunk (a single failing render used to lose everything and still write DONE).
- The marathon V7 went from 6.5 to 8.5 in Codex's grading over 8 review rounds in the same Codex conversation. Contacts and acting gave the last points: camera moves, composition and decor did not suffice.
- `density_check.py` can pass on all six measures while composition and contacts fail. Codex's shot-by-shot review, with consecutive frames on the key gestures, is what finds those.
- Crossfades are keyed by the shot's first word (`XFADE_W` in `story.ts`), so merging or splitting shots does not shift them.
- Freeze alerts require visual review: preserve intentional comic holds; fix an unintended frozen render at its cause. Do not add camera drift just to clear the detector.
