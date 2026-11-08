# Visual density and polish

Read before the shot plan and again before the final review. Goal (Gavri, 2026-11-07): come as close as possible to the reference style, with our own stories and characters. Dense means many different images, constant action, varied colour and full sets. These lessons come from comparing our marathon film with the 26 narrated reference films, and earlier our flat Tudor film with a polished short. Take the techniques, never another film's shots or characters.

Clarity still comes first: the subject and the decisive action stay the most readable thing in the frame. Density around them stays lower in contrast or blurred.

## Targets

Check with `templates/scripts/density_check.py` on the captioned final. The limits are the quartiles of the 26 reference films, measured with this script. A FAIL calls for inspection and usually a fix.

| Measure | Target | Reference median (range) | Marathon V6 |
|---|---:|---:|---:|
| Mean time between hard image changes | 4 s or more | 10 s (3.7-59.5) | 1.7 s |
| Still frames | 1 % or less | 0.3 % (0-3) | 0 % |
| Weak-motion frames | 5 % or less | 3 % (0-9) | 0.8 % |
| Median frame change (x1000) | 28 or more | 39.7 (20.4-62.6) | 31.2 |
| Distinct colour looks | 17 or more | 22 (6-35) | 16 |
| Biggest look's share of the film | 24 % or less | 16.5 % (8-74) | 32 % |

A 65 s film has about 11 to 25 shots (counted by eye on 3 reference films: 11, 15, 20; a shot lasts 3 to 5 s). Each shot gives several different images through its camera move and its action. A shot that keeps the same composition from start to end counts as one image, however long or short it is. Plan the images in the animatic. Hold longer when a gag, suspense or a diagram needs it, with something small still moving: sweat, snow, a prop. A blink alone does not justify an empty hold.

## Shot plan

For every sentence, write down what changes on screen: a new image from the move, a gesture or an object event. A long sentence gets at least two images. Key nouns get their image on the word, and the image adds something the voice does not say whenever it can.

- Aim for 4 to 8 places, each with its own light and palette, unless the story stays in one place: then renew it through framing, light and objects. Never return to the same backdrop for a whole sequence. A plain coloured stage is a brief insert.
- Shoot each place from different heights and axes: high, low, along the line of movement. A new angle costs far less than a new set.
- Change scale inside a shot: from a detail to the group, from the group to a hand. Show each important reaction at a readable scale.
- Mix close-ups with big wides: an army seen from above, a whole town, a machine in full. A wide must show something a close-up cannot.
- Link two places through an object that makes the trip: a bullet, a poured liquid, a thrown hat, a lens. Plan it at the script stage.
- Add graphic inserts that change the language of the image when the explanation calls for it: X-ray, cross-section, blueprint, map, thermal camera, phone screen. Each has its own look and short, ideally funny, labels.

## Composition

- Compose in depth first. Lines lead the eye into the picture: a road running away, rows of seats, ceiling lights, a track. Do not stack actor, fence, hill and sky parallel to the screen.
- Put a recognisable object in the foreground of many shots, and people at different distances. Compose groups as triangles rather than rows. Check nobody hides the subject from the lens.
- Compose at least 3 depth layers: foreground, subject, background. Use the height of the vertical frame: masts, towers, stairs, a falling object.
- Prefer oblique views with diagonals over a front-on backdrop. Show the top, side and ground contact of stacks and rooms.

## Action

- Give every actor on screen a job: holding a prop, pointing, reacting, working. A main character changes pose about every 2 s, unless a hold serves the beat.
- Build gestures in output frames. Starting values: 4 to 6 preparing, 6 to 10 acting, a hold, 8 to 12 recovering. Change gaze, then head, then pose. Hide some expression swaps behind a blink, and vary mouth shapes with emotion (no lip-sync needed for an off-screen narrator).
- Show preparation, contact and consequence. A prop already at the mouth in the first frame loses the gesture.
- Offset what follows an action: body, hat, then dust arrive at different moments.
- Prefer one reaction that lands and holds over an expression looping on a timer. The reference has no idle loops. Keep loops for walks and steady effects like dust.
- Use comic signs: sweat, dizzy stars, spiral eyes, popping thought bubbles.
- Let objects travel: coins burst out, a paper flies, a block lands and settles. Give the first items an arrival and a bounce rather than growing a pile.
- Make change irregular. Several pieces melt or break at different speeds, and a stain spreads along an uneven edge. Change the silhouette instead of only scaling, and keep ground contact and attachment points.
- Legs follow the distance really covered: `phase = distance / stride`, using the same speed as the position. A different speed for legs and position makes feet skate.

## Characters

- Bean heads stay, pale and clean: near-white or light skin that takes the scene's tint, with thinner lines than our first films (ring about 3.8 units per head-width percent).
- Use four views: front, profile, three-quarter (`facing` slides the face and shifts the torso) and back (`back: true`). Choose by the angle of the character to the lens, and use over-the-shoulder shots.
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

- A move starts on one meaningful image and lands on a different one. Examples: the inventor to the dragon to the emperor behind it; the oil to the water to the ship chasing. Same subject, same layout, a bit bigger is not a reveal.
- Default grammar: a move of about 23 frames (18 to 40) with soft ease in and out, then a very slow push-in while the viewer reads. Use `rv()` in `templates/marathon_style/story.ts`. Never spread one glide across the whole shot: `mv()` remains only for a slow move that serves a beat.
- Vary height and lens with the story: high, low, dutch for a fall, wide and close for a heroic low angle. Distance and field of view move together, not just zoom.
- Parallax needs near objects passing across the frame: masts, banners, posts. A sideways slide past a far backdrop gives little.
- Changing place: a crossfade of 6 to 10 frames with both cameras moving, or a raccord on a shape or an object that fills the frame. Set `XFADE_IN`. Check for double silhouettes: the reference has some, they should stay brief.
- A hard cut is rare, kept for a shock or a gag. A sudden jump inside an insert on the same subject should become a move.
- Motion blur on accents only: following a bullet, a whip pan. Recipe in [reports/motion.md](reports/motion.md), section 5.4; local streak cards also work. Fix trajectories and poses first: blur hides nothing.
- Impact kicks: 6 to 7 frames that flip sign each frame.

## Effects and graphics

- Match the effect to the material: soft blurred vapour, dark smoke for coal, shards by material. Dust has layers: a main mass, small grains, a thin veil. Large opaque ellipses read as blobs.
- Add small glints on hero objects, light shafts and sparkles where they serve an event.
- Move icons continuously: move the mesh every frame. Do not redraw a cached texture in steps.
- Prefer few big contrasted arrows, revealed in waves, over a ring of small ones.
- Add a second level of detail when a material explains the mechanism: a magnified insert, or a colour reveal on the object.
- Use clear maps and counters for routes and numbers, and real objects for scale and contact.
- Subtitles stay compact, so the main object can breathe. Test a smaller size and outline than our first films (reference: thin outline, short groups).

## What does not help

The comparison gives no priority to grain, chromatic aberration, 60 fps, a new engine or a higher resolution. Added detail or effects without new framing make the image heavier without fixing it. Spend the time on framing, action, light and hero props, in that order.

## Final review

Run `density_check.py`, then have Codex review the whole film at 5 images per second plus 30 images per second on key events. A pass at 1 image per second cannot judge animation. Compare key shots side by side with reference frames (`sbs_sheet.py`) before the full render. For each second listed as weak, ask what the viewer gets to look at: keep a purposeful hold, and fix the rest with action or a new framing. Added camera drift alone is not a fix.

When comparing with a reference, give Codex no findings first, so the two reviews stay independent. Then check its code claims yourself. Scene-level translation measures at low resolution cannot see slow moves: use `reports/motion.md` for camera numbers.
