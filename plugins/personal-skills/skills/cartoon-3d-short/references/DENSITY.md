# Picture: density, camera, effects and review

Read before the shot plan and before the final review. Dense means many different images, constant action, varied colour and full sets. Take the reference's techniques, never its shots or characters.

Clarity first: the subject and the decisive action stay the most readable thing in the frame. Density around them stays lower in contrast or blurred.

## Targets

Check with `templates/scripts/density_check.py` on the captioned final. The limits are the quartiles of the 26 reference films, measured with this script. A FAIL calls for inspection and usually a fix.

| Measure | Target | Reference median (range) |
|---|---:|---:|
| Mean time between hard image changes | 4 s or more | 10 s (3.7-59.5) |
| Still frames | 1 % or less | 0.3 % (0-3) |
| Weak-motion frames | 5 % or less | 3 % (0-9) |
| Median frame change (x1000) | 28 or more | 39.7 (20.4-62.6) |
| Distinct colour looks | 17 or more | 22 (6-35) |
| Biggest look's share of the film | 24 % or less | 16.5 % (8-74) |

The picture is never frozen: `templates/scripts/alive.py` (share of pixels that change, captions masked) must PASS on the animatic and the final: dead frames ≤ 2 %, almost still ≤ 12 %, no dead run over 1 s. The 7 latest reference films measure 0.1-1.2 % dead and never stop more than 0.73 s; Fram v1 had 13.2 % and stops of 2.3 s. Every listed run over 0.5 s gets an answer: what does the viewer watch? Snow or drift added only to pass is not an answer.

A 65 s film has about 11 to 25 shots (counted by eye on 3 reference films: 11, 15, 20; a shot lasts 3 to 5 s). Each shot gives several different images through its camera move and its action. A shot that keeps the same composition from start to end counts as one image, however long or short it is. Plan the images in the animatic. Hold longer when a gag, suspense or a diagram needs it, with something small still moving: sweat, snow, a prop. A blink alone does not justify an empty hold.

## Shot plan

For every sentence, write down what changes on screen: a new image from the move, a gesture or an object event. A long sentence gets at least two images. The image adds something the voice does not say whenever it can.

Write these into `PLAN.md` before building:
- **Strong word → effect.** Mark 1 to 3 strong words per sentence (a number, a verdict, an impact verb, a word of size). Each gets an effect timed from `words.json`, landing 0 to 3 frames before the word: a verdict tint, a glow, particles, a punch zoom, a gag, a prop held to the lens. A strong word with no effect is a failure.
- **Three channels per shot**, with their start and end frames: the main action; the acting (gaze, head, body, reaction); a motivated secondary motion (water, smoke, a light, a prop). They never all start or stop together. Every hold keeps something to watch.
- **Prepare big events.** Before a lift, a break or a crash, show a readable sign: tension, a grip on the rail, a look toward the contact, the material starting to give. Never wait for the event on a still image.
- **The hardest shot first.** Build and render 3 to 5 s of the most difficult shot (usually the hook or the main event) before the sets: its action must read in motion.

- Aim for 4 to 8 places, each with its own light and palette, unless the story stays in one place: then renew it through framing, light and objects. Never return to the same backdrop for a whole sequence. A plain coloured stage is a brief insert.
- Shoot each place from different heights and axes: high, low, along the line of movement. A new angle costs far less than a new set.
- Change scale inside a shot: from a detail to the group, from the group to a hand. Show each important reaction at a readable scale.
- Mix close-ups with big wides: an army seen from above, a whole town, a machine in full. A wide must show something a close-up cannot.
- Link two places through an object that makes the trip: a bullet, a poured liquid, a thrown hat, a lens. Plan it at the script stage.
- Add graphic inserts that change the language of the image when the explanation calls for it: X-ray, cross-section, blueprint, map, thermal camera, phone screen. Each has its own look and short, ideally funny, labels.

## Composition

- Frame for the information needed at that instant: the place and its scale, a gesture and its contact, or a face. The subject takes at least 35 % of the frame height, and sky at most 25 % unless the action is in the sky.
- Compose in depth. Lines lead the eye into the picture: a road running away, rows of seats, a track. Never stack actor, fence, hill and sky parallel to the screen.
- At least 3 layers: a recognisable object in the foreground, the subject, the background. People at different distances, groups as triangles. Use the height of the frame: masts, towers, stairs.
- Prefer oblique views with diagonals. For a long prop, try a three-quarter or lengthwise view before a distant broadside.
- Keep the acting hands, the contact point and the target readable. Leave space along a gaze or an incoming trajectory. Foreground props and blur never hide the action.

## Action

- Give every actor on screen a job, with a prop really handled: a roller painting, knitting that grows, a cup used, a note waved. A main character changes pose about every 2 s, unless a hold serves the beat. Everyone in the frame reacts, the second character too; crowds react with their own offsets.
- Build gestures in output frames. Starting values: 4 to 6 preparing, 6 to 10 acting, a hold, 8 to 12 recovering. Change gaze, then head, then pose. Hide some expression swaps behind a blink. The face changes on each strong word. Vary mouth shapes with emotion; a character speaking a quoted line on screen opens and closes the mouth with the syllables (the off-screen narrator needs no lip-sync).
- Show preparation, contact and consequence. A prop already at the mouth in the first frame loses the gesture.
- Offset what follows an action: body, hat, then dust arrive at different moments.
- Prefer one reaction that lands and holds over an expression looping on a timer. The reference has no idle loops. Keep loops for walks and steady effects like dust.
- Use comic signs: sweat, dizzy stars, spiral eyes, popping thought bubbles.
- **Speed lines** (validated by Gavri on the lemon hook, 2026-11-10) on fast gestures: thin white lines tapered at both ends, of different lengths, with a hair of ink so they read on light walls. They run parallel to the path, behind the moving thing with a small gap, never on it or past it. An arm swinging about the shoulder leaves arcs centred on the shoulder, inside the arm's length, using the same angle function as the drawn arm (`handAt`), so they cannot disagree. They exist only while the gesture is fast and never fold back after a change of direction. The gesture itself is clean (strokes of about 6 frames with a short hold), never a buzz. Code: `armLines` and `speedLines` (with `ribbon`) in `~/remotion-shorts/src/videos/lemon/cast.ts`.
- Let objects travel: coins burst out, a paper flies, a block lands and settles. Give the first items an arrival and a bounce rather than growing a pile.
- Make change irregular. Several pieces melt or break at different speeds, and a stain spreads along an uneven edge. Change the silhouette instead of only scaling, and keep ground contact and attachment points.
- Legs follow the distance really covered: `phase = distance / stride`, using the same speed as the position. A different speed for legs and position makes feet skate.

## Characters

- Bean heads stay, pale and clean: near-white or light skin that takes the scene's tint, with thinner lines than our first films (ring about 3.8 units per head-width percent).
- Use four views: front, profile, three-quarter (`facing` slides the face and shifts the torso) and back (`back: true`). Choose by the angle of the character to the lens, and use over-the-shoulder shots.
- A character who acts fills 40 to 60 % of the frame height in a medium shot, 70 % or more in a close shot. Test: on a 270x480 thumbnail without sound, you can name the action, the object and the reaction.
- The body acts: bent over a drawing, sprawled on a chair, hiding behind a sofa. Avoid frontal characters lined up facing the lens: `stand()` is only a starting point.
- Costumes tell the role: lapels, ties, piping, a watch chain, a hat full of fishing lures, gold braid. Each main character has their own silhouette and details, drawn in `bodyFront` through `Outfit` fields.
- Measured proportions and three-quarter spec: [reports/characters.md](reports/characters.md).

## Sets

- Build each place at three scales: architecture, furniture or equipment, small objects of use. Add what identifies this place, and keep the gesture area clear.
- Populate public places with 3 to 8 extras at different depths, some partly hidden or blurred. Vary height, build, clothes, hats and skin tone. Check that feet stay still, that nobody hides the gesture, and the render cost.
- Vary colour through the objects: facades, shutters, roofs, foliage, costumes. Raising global saturation does not do this.
- Fill interiors with props suited to the place: barrels, crates, shelves, beams, bottles.

## Materials and hero props

- Repeated objects need variation suited to their material: shape, wear, colour, about 3 textures, a seeded UV offset per copy.
- Use fine scale: thin planks, tiles, bricks, seams and folds in fabric. Add thin ink details inside large surfaces.
- Hero props are real 3D: a lathe for a cup or a bottle, thickness, assembled parts, reflections. Never grow a flat drawing into a close-up. Metal and glass use a painted matcap (`matcapTex` in `templates/marathon_style/world.ts`): cheap and very convincing. Labels are painted textures. Kenney kits remain fine for background props.
- Finish the prop before putting it in close-up: a blurred background makes a schematic drawing more obvious, not less.

## Light and shadow

- Give each sequence its own light regime: noon, sunset, night, lamp, neon, storm. Build the preset in `lights.ts` with its grade in `grade.ts` and its sky stops in `LOOK`. Day and golden alone are not enough.
- Skies carry the mood: deep saturated blue by day; yellow, orange, then violet at sunset; a dark blue room at night.
- Light sources light their surroundings. A lamp is not just an emissive sphere: declare it in `localsAt()` in `story.ts`, which feeds the shader uniforms (`LOC`) for the world and the cards. Up to 3 per shot.
- A dark regime uses a weak sun with deep shade, and `charAmb` under 1, so characters take the local light on the side facing it.
- In most shots, let a shadow pattern cross visible surfaces: foliage, rigging, window bars. Give shadow casters fine geometry, using the existing shadow map.
- Give actors a real cast shadow by day where it reads well. Test shot by shot: a card edge-on to the sun gives a thin line.
- Place the key light to the side. Use windows so interiors have a lit zone, a dark zone and a falloff.
- Set the brightness per scene. A plain day scene can sit near .57 median luma, but the reference median over whole films is .45, with saturation .46: night and dark rooms are part of the style. Pale washed frames look cheap, and so does everything at one bright level.

## Camera and editing

- A move starts on one meaningful image and lands on a different one (the inventor, then the dragon, then the emperor behind it). The same subject a bit bigger is not a reveal.
- Write `camera_plan.md` (`templates/camera_plan_template.md`): for each shot, the subjects in the order the voice names them and the word on which the camera reaches each one. Build multi-key moves with `warpU(T, t)` (story.ts): it passes each key exactly on its word, eases in and stops at rest.
- Default: a move of about 23 frames (18 to 40), soft ease in and out, then a very slow push-in while the viewer reads (`rv()` and `chain()` in `templates/marathon_style/story.ts`). Never one glide across the whole shot. The slow push-in is normal during a read; it never saves an empty shot. The camera is never still: `chain()` pushes slowly while it waits for its first move too (before 2026-11-09 it stood still, which froze Fram's Greely and lift shots), and a full-frame insert pushes at a steady speed, not on an ease that stops at both ends. On top of every 3D shot's own move, `orbit()` in `camAt` turns the camera about 7 degrees around its subject over the shot (Fram v2: 15 failing shots out of 24 fell to 2; the night close-up needed 14 degrees plus ice chips). List full-frame cards in `CARDS`; give them a lateral `dx` drift instead.
- Vary height and lens with the story: high, low, dutch for a fall. Distance and field of view move together.
- Parallax needs near objects crossing the frame (masts, banners, posts).
- Changing place: a 6 to 10 frame crossfade with both cameras moving, or a raccord on a shape or an object. A hard cut only for a shock or a gag. Keep screen direction across shots.
- Link two places through an object that makes the trip (a bullet, a poured liquid, a thrown hat). Plan it at the script stage.
- Motion blur on accents only (a whip pan, a bullet): recipe in [reports/motion.md](reports/motion.md) 5.4, or local streak cards.
- Impact kicks: 6 to 7 frames that flip sign each frame.
- Reference speeds and durations: [reports/motion.md](reports/motion.md).

## Effects and explanations

- Every graphic has a job: quantity, direction, distance, comparison or a change of state. Show the physical action first, then its abstraction.
- Arrows: few, big and contrasted, revealed in waves. Each has one job and a clear origin: blocked directions are grey, judder then shatter (`shatter()`); the result is one big yellow arrow. Never arrows coming from the sky. Code: `goArrow` + `pop` in `templates/whale/cast.ts`, `fxArrowGo` in `toon.ts`.
- Keep one colour code per film (whale: yellow #ffd23f = result, orange = force from the ground, light blue = weak air, grey = blocked).
- Match the effect to the material: soft vapour, dark coal smoke, shards by material. Dust in layers: a mass, grains, a thin veil. Large opaque ellipses read as blobs.
- Small glints on hero objects, light shafts and sparkles where they serve an event.
- Move icons continuously: move the mesh every frame, never a cached texture redrawn in steps.
- A second level of detail when a material explains the mechanism: a magnified insert, or a colour reveal on the object itself.
- Clear maps and counters for routes and numbers; real objects for scale and contact.
- Subtitles stay compact and clear of the decisive action and diagrams. Start near y 1470 of 1920, then check the exported frame.

## Visual hook (first 5 s)

In all 7 reference films the first 3 s show a character in close-up doing the strange action, with a confident face, then its consequence wide: the hammer smashes the piggy bank into flying shards, the saw bites the rail as the train's headlight flares, the winning scratch card glows gold, the oil splashes into the sea, the car smashes into the bumper. Fram v1 opened on a ship alone in a wide: no character, no action, no effect.
- **Frame 1:** the hero mid-action, in close-up or medium close-up, with a hero prop. Never a set, a landscape or a vehicle alone.
- **The strong word's effect**, the biggest of the first 5 s, landing 0-3 frames before the word:
  - burst: shards, debris, splinters flying with a tail (`fxChip` cards with their own spin, fallout that stays);
  - glow: halo and tint on the object (`fxHalo`, `Place.tint`), a flare or a 1-2 frame flash (`flashAt`-style veil);
  - matter that takes over: ice closing on a hull with frost running over the wood, paint spreading, water splashing;
  - impact: a 3-4 frame punch zoom and a camera kick (`kickAt`).
- **Astonishment** within 3-5 s: a witness's eyes pop, jaw drops, a "!" pops over them (`fxQuestion(p, a, "!")`), a punch zoom on the face, speed lines. The hero stays calm or proud; the others are shocked.
- **3-4 images in 3 s:** action close → absurd consequence wide → reaction (cuts, or `chain()` reveals).
- **Density:** 2-3 effects in the first 5 s, the densest stretch of the film.
- **Optional idea (fridge, 2026-11-11):** the hook can also show, without a word, the detail the ending will use (the fridge's hot back and the closed window next to it). Not required.
- **Worked example, Fram v2.1** (`~/remotion-shorts/src/videos/fram_fx`): `cams[1]` in story.ts cuts inside one shot (Nansen past his shoulder with the pack ahead → wide on "STUCK" → punch zoom on the sailor), `framX1` stops the ship dead with a recoil, cast.ts case 1 fires the ice burst and the "!", Bridge.tsx adds the impact flash (2 frames) and a frost vignette creeping in from the edges.
- **Every dynamism rule applies to the hook too:** characters at 40-60 % of the frame height, the camera keeps pushing after a punch zoom (with a small after-shake), a shocked witness trembles for a few frames, effects that cover the screen (frost, flash) fade out with the transition instead of vanishing on the cut. Effects go on the line's emphasised words only (Fram: "STUCK", not "built").
- **Sound for the hook:** a whoosh on each cut inside it, the impact on the strong word (crack + crunch + a groan after), a pop for the "!". Re-run the sound script after any change to the hook's cuts.
- **Still test:** frame 0.5 s, sound off: the picture alone makes a viewer ask "why is he doing that?". Build and render the hook first (it is usually the hardest shot).

Effects seen in the reference's latest films (2026-11-09, `~/ref-compare/v2/RAPPORT.md`), to use where the story calls for them:
- **Verdict tint:** gold for a win or value, sick green for failure or disgust, red for anger or danger, blue for fear. The object glows with a halo, and the character and its surroundings take the tint in 2-3 frames. Two states can coexist (the winner stays lit while the loser turns green). Code (`templates/marathon_style`): `tint: [r, g, b, amount]` on a character's `Place` (one card, not the whole cast), and a soft `fxHalo(p, rgb, alpha)` card (`soft: true`) on the object. Ramp the amount in 2-3 frames before the word, hold, ease out.
- **Living light:** lamps that flicker, lightning that whitens the whole sky for 1-2 frames about every second in a storm, sun shafts with dust, a soft sheen sweeping across a hero object. Code: `flashAt(f)` for lightning (Bridge.tsx lays a brief screen veil on storm shots; raising `hemi.intensity` does nothing under the toon shader); `localsAt(base, u)` multiplies a flame's colour by `flick(u, i, 0.04-0.08)`; a light on a moving object (a lantern on a rising ship) adds the object's offset to its position.
- **Highlight inside the matter:** a light runs along the part being explained (a rail, a hull, a mechanism), before the moving object reaches it. Try it before cutting to an insert.
- **Key lines stay alive:** a line drawn to explain (an outline, a slope, a route) glows while it is drawn and keeps shining while it is on screen: a pulsing glow and a glint running along it. Code: `fxShine(p, pts, t)` (toon.ts), with `t` in the card's cache key so it redraws every frame (Fram v2, the hull's yellow sides).
- **Close-ups on large flat areas:** keep something small moving in them (ice chips spitting from a contact, dust, sparks), or `alive.py` reads them as almost still even while the camera moves (Fram v2: the ice-hull close-up went from 29 to 14.5 % almost-still frames with chips at the contact).
- **Effects that grow on the word:** cracks spreading under a weight, an aura or veins around an angry character, a colour that heats up with the tension.
- **Particles with a tail:** debris, banknotes, papers, sparks, drops with staggered starts and their own spin; the fallout stays after the flash. An impact has preparation, contact, change and aftermath.
- **A living medium:** water rolls, rain slants, snow and smoke drift, reflections ripple on a wet road, where the scene justifies it. A fixed sea texture reads as dead: at least slide its map every frame (`seaM.map.offset.set(f * 0.0004, f * 0.00025)`).
- **Maps and inserts never freeze:** a hand or a tool enters, taps, draws; items appear in a cascade 2-3 frames apart; numbers light up one by one; the camera keeps pushing. Code: `fxPencil` on its own card moved every frame through key points timed on the words (Fram map: Siberia on "drifts", the Pole, Greenland on "world", then out); `cascade(u, u0, i)` for the cascade.
- **Literal gags:** take 2 ordinary words per film at face value ("got fired": he is thrown out of the door with his box).
- **A prop held to the lens** on a number (a stopwatch on "15"), and a 3-4 frame **punch zoom** to a close-up on a strong word.
- **Diegetic views:** a dashcam with REC and a running speed, binoculars with a round mask, a ride-along view, a camera shaken by braking.
- **Scale journeys:** dive into an object down to its detail, or fly up from a roof to a satellite view through the clouds.
- **A physical demonstration rather than a diagram:** a car takes the bend at 5, then at 60 and flips; a gap shrinks from May to July while the light changes.

## What does not help

The comparison gives no priority to grain, chromatic aberration, 60 fps, a new engine or a higher resolution. Added detail or effects without new framing make the image heavier without fixing it. Spend the time on framing, action, light and hero props, in that order.

## Review

Before the expensive render:
- Watch a rough full animatic with the narration. Check the time to the first payoff, the continuity of people and goals, repeated explanations and the ending.
- Stills judge colour, texture, silhouette and framing. Motion is judged on moving shots: playback speed for timing, consecutive frames around preparation, contact, result and reaction.

After the render:
- Run `density_check.py`, then a Codex review of the whole film at 5 images per second, and 30 per second on key events. A 1 image per second pass cannot judge animation.
- A beat passes when the viewer can find the cause, follow the change and read the reaction at phone size. Give timecodes and the smallest fix for each failure.
- QA alerts (black, white, freeze, pop) are candidates to inspect. A deliberate hold is not a bug. Check without subtitles first, then the captioned export. Never add camera drift just to clear a detector.
- For each weak second, ask what the viewer gets to look at: keep a purposeful hold, fix the rest with action or a new framing.
- `density_check.py` can pass while composition and contacts fail. On the marathon, contacts and acting gave the last points (6.5 to 8.5), not camera moves.
- When comparing with the reference, give Codex no findings first, so the reviews stay independent. Then check its code claims yourself.
- Judge the mix by ear when possible. Report the evidence used and the checks not done.
- Three separate verdicts: technical (pops, contacts, sync, files), readability (can a first-time viewer follow it at phone size?), closeness to the reference. One overall score is not enough. The reviewer keeps the same scope until the last review.
- Number every defect in `mistakes_round_N.md` (timecode, shot, problem, severity), fix by severity, with a before/after still for each.
- The last review is made on the delivered file: subtitles burned, no word lost, nothing covering the action. Re-burning subtitles means a new check.
