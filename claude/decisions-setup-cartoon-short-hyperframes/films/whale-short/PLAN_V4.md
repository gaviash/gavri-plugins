# Plan V4 — « The Whale That Went Up » (after V3)

Source: review of V2 (374 captures). Already handled in V3, so left out here: pauses between sentences and after
"whale of a deal", the bulldozer and the mound, the flickering sign, subtitles, voice/music balance, arrow animation.

## Key decision: the script first, everything else in one pass
Two notes change the text: (1) the explosion lands at ~30 s, too late; (2) the Walter → car link.
Changing the text means a new voice, so every timing moves (shots, audio, subtitles), and almost every shot gets
re-rendered anyway. Doing the visual fixes on V3 and then changing the script would mean doing the work twice. So:
**phase 1 = script + voice + new timeline**, then all the visual work, then **one** full render.
Estimated full render cost: ~2300 frames, ~1-3 s/frame with the GPU access in place, so 40-110 min, run detached.

## Phase 1 — Script and rhythm (boom at ~23-25 s)
Proposal (to validate before recording; facts unchanged, sources in SCRIPT.md):

| Beat | Text | Change |
|---|---|---|
| Hook | Oregon once tried to make a dead whale disappear with half a ton of dynamite. | = |
| Setting | 1970. A forty-five foot, eight-ton sperm whale is rotting on a small-town beach. | 3 sentences → 1 |
| Action 1 | The job lands on a highway engineer, because his boss went hunting. | shorter |
| Action 2 | His plan: blow it into pieces so small the seagulls eat the rest. | shorter |
| Action 3 | Walter, an army explosives veteran, says twenty sticks will do. They bring twenty cases. | = intent, shorter |
| Action 4 | Crowds gather. A news camera rolls. | shorter |
| Snap | Then the beach goes boom, and the whale goes up. | = |
| Consequences | Chunks of blubber rain on the crowd and the parking lot. The man who warned them? A piece of whale landed on his brand-new Oldsmobile. He'd bought it during a sale called "Get a whale of a deal." | Walter link made explicit |
| Deadpan | Luckily, nobody got hurt. Unluckily, most of the whale was still on the beach. And the seagulls? The blast scared every one of them away. | = |
| Explanation | A blast takes the easiest way out. Stomp on a ketchup packet: it doesn't go into the floor, it goes up your leg. Under the whale, the sand pushed back, the air didn't, so the power went up and took the whale with it. | 3 steps instead of 4 (first diagram removed) |
| Consequence + callback | = (bury them where they land / Exploding Whale Memorial Park) | = |

- Before the boom: ~85 words instead of ~140, so with the pauses the boom lands at ~24 s.
- Steps: rewrite `script.txt` + `SCRIPT.md` → `make_voice.sh` (LENGTH_SCALE 0.95) → fix `words.json` by hand → new
  `PAUSES` (same rule: 6-8 f plain sentence, 12 before the snap, 15 after a punchline) → new `SHOTS`/`CAMS` frames.
- Check: words/s 3.5-4.1, boom between 22 and 25 s, total ≤ 75 s.

## Phase 2 — Gags played in the picture (story.ts / cast.ts / toon.ts)
1. **Hook 0-4 s**: whale silhouette readable whole (3/4 view, whale over ~60 % of the frame, less sky), then reveal
   the pile of cases (dolly + case-by-case pop, sound already there).
2. **Smell 4-12 s**: shorter shot; a passer-by pinches their nose, steps back, stink waves (`fxStink`) drifting toward them.
3. **Boss gone hunting**: a calm, precise gesture: he hums, tips his hat, whistles to his dog while a phone/memo
   "hands over the problem" to the engineer (a sheet flying toward him). One counter-shot on the engineer who catches it.
4. **Engineer's plan**: he shows his clipboard; a thought bubble (fx card) where tiny chunks get swallowed by gulls.
   Reprised later when the gulls flee (callback).
5. **Twenty sticks / twenty cases**: Walter holds a small bundle of sticks (prop "sticks" exists), insert on his hand;
   counter-shot: cases piling up in rhythm (`popIn` per case, camera pulling back as they rise), back to Walter's
   deadpan face. Quantity motion design: a small counter "20" made of icons vs a growing column of cases (no text, just
   pictograms).
6. **Gulls**: interested before the blast (heads turning toward the whale, one gull licking its beak), then leaving
   all together in V formation after the boom (reuse `gulls("leave")`, cleaner group trajectory).
7. **"Get a whale of a deal"**: 1.5 s insert of a stylised ad in 1970 colours (shiny new car + glint +
   comic whale, no readable text), flash-cut back to the crushed car. 12-frame breath after the line (already the rule).

## Phase 3 — Character animation (toon.ts / cast.ts)
- New body poses on the cards: `lean` (torso back/forward), `shrug` (shoulders up), `armsUp` (protecting the head),
  `point`, `handOnHip`; driven by a per-character envelope (anticipation 4-6 f → action → hold → recovery).
- Looks: Walter's eyes follow the chunk (`look` already exists: animate it frame by frame toward the chunk's projection),
  the crowd follows the trajectory in the sky (eyes + head toward the same 3D point).
- Reactions: Walter looks at his car, then turns to the camera (deadpan); a spectator leans over the chunk at their
  feet; crowd ducking (anticipation + arms over the head) 6 f before impacts.
- Attitudes: engineer confident (torso forward, chin up), Walter sceptical (arms crossed, eyebrow), crowd curious then
  overwhelmed.

## Phase 4 — Explosion, consequences, ketchup, explanation
- **"goes up" sync**: the whale's lift peaks on "up" (word at story frame 950): move the curve (`lift`) so the peak
  lands at the word, not 0.8 s after the boom; lift ~1.2 s, camera following.
- **Chunks**: soft blobby shapes (`IcosahedronGeometry` detail 3 + noise, smooth shading), squash on impact
  (squash/stretch 4 f), splat that spreads out.
- **Link the places**: one shot that follows a chunk from the beach to the parking lot (camera tracking its ballistic
  trajectory, already computed by `chunkAt`), lands on Walter's car.
- **Car**: long American 1970 sedan (Kenney `sedan` stretched 1.35x + chrome bumper + hood ornament), crush deformation
  in 3 stages (roof, windows, bounce).
- **Distinct impacts**: blast = round shockwave + dust; metal crash = jagged star + bolts/sparks; splat = organic
  drops. Three `fx` functions in toon.ts.
- **Ketchup (priority)**: low side shot on the foot; 5 readable steps: lift (8 f) → press (4 f) → packet flattens
  (`fxPacket` squash) → jet (squirt up the leg) → kid looks at his leg then the camera. Body anticipation (knee raised).
- **Explanation, one single diagram**: cross-section cutaway: sand visibly packed (darker texture, small "pushing"
  marks), the charge glowing under the whale; first the side and downward arrows try and **break** (grey, they
  shatter), then ONE upward arrow wins. No more arrows coming from the sky (they confused people at 55-56 s): the air
  is shown by an empty space that lets the arrow through. Then the slow-motion replay.

## Phase 5 — Framing, 1970, ending
- **Vertical framing**: one rule per shot: the important subject takes ≥ 35 % of the height; at most 25 % sky
  unless the action is in the sky. Check on every shot with stills at 0.5.
- **1970**: replace top hats / dated outfits (new `FOLK` outfits: flared jeans, polo shirts, caps, wide-collar shirt,
  headscarf), 1960s-70s cars in the lot, simpler houses (wooden siding, flat roofs) instead of the storybook town.
- **Park ending**: shorter arrival; a small reveal of the sign (a cloth that falls, or the crowd stepping aside), a
  steady push-in on the pictogram on "Exploding Whale Memorial Park".

## Phase 6 — Production and checks
1. Stills at 0.5 for every new beat (≤ 25 per batch), side-by-side review, fixes.
2. Sound: `whale_audio.py` rerun (all cues follow `fr()`); new cues: ad glint, ketchup steps, metal crash, cases piling.
3. One detached 1080p full render, mux, subtitles, `short_qa.py` (on the no-subs version for POPs).
4. Drive (`rclone copyto`, never `link`) + compressed copy here.
5. Skill: add the lessons (body poses, impact library, ketchup step-by-step, single diagram) and push to `claude`.

## Order and cost
| Step | Content | Render |
|---|---|---|
| 1 | script + voice + timeline | none (stills) |
| 2-5 | gags, poses, explosion, ketchup, diagram, 1970, ending | stills only |
| 6 | sound + full render + QA + delivery | ~1-2 h detached |
