# the reference channel style bible (study of latest 20 shorts, 2026-10-30)
Private study only. Videos: vids/ (720p, original EN audio), transcripts: tx/, per-video measurements: measure/summary.json,
30 fps contact sheets: measure/<video>_sheets/ (each sheet = 2 s, 60 frames).

These are measurements of a private reference sample, used to calibrate. Gavri's rules and the rules of the skill win over them (SKILL.md, "Which rule wins"). The [motion report](reports/motion.md) corrects the early camera measurements below.

## Update: 26 narrated films (2026-11-07)
Measured against our marathon film; Codex and Claude looked at the sheets separately.
- Length 31 to 78 s, median 59 s. 218 words, 3.7 words/s, 13 words per sentence (112-295 words, 3.35-4.12 words/s). "You see" in 18 of 26 films; "you/your" 4 times in the median film. Speech rate alone does not predict views (Spearman about -0.35): the structure counts.
- Shots counted by eye on 3 films: 11, 15 and 20, or 3.2 to 5.1 s each, against 39 and 1.7 s on ours. Nearly all changes of place are crossfades with the camera moving on both sides, some matched on a shape or object. One film has 18 crossfades and one hard cut. Each shot gives several images through its move.
- Characters behave like layered 2D puppets in a 3D world (deduced, medium confidence): the face swaps across a turn with 2 blank frames, the body foreshortens under a high camera, the hat changes perspective in a nod, there is a drawn back view, and the hat shadow falls on the head.
- Each sequence has its own regime of light and colour: noon, sunset, night, neon, storm, lamp. Light sources light their surroundings. Median luma .45 and saturation .46 over whole films: the colour comes from objects, with darks allowed.
- Sets show the place in depth with lines leading the eye, and read at three scales: architecture, furniture, small objects of use. Hero props have volume, material and reflections.
- Graphic inserts change the language of the image: X-ray, cross-section, blueprint, map, thermal camera, phone screen, game screen. They often carry short funny labels.

## Format
- Vertical 1080x1920, 30 fps, 31-78 s (median ~60 s), voice starts at frame 1-4 (no intro, no logo, no outro, no CTA).
- Voice: one male narrator, fast: 3.5-4.1 words/s (median 3.7), almost no pauses (word gaps >0.25 s total <1 s per video).
- Loudness -14 LUFS integrated, LRA ~2.4 LU (heavily compressed). Music/SFX bed under voice only ~5-10 dB below speech (our rule is quieter: music at least 24 LU under the voice).
- Captions: one word (sometimes 2-3) at a time, white bold sans, thin black outline, lower-middle, hard swaps on each word.
  Production captions follow the current user brief; the reference format does not override it.

## Script formula (20/20 follow it)
1. **Hook = paradox stated as fact, sentence 1, no setup.** Our rule (Gavri, 2026-11-08) is stricter: one punch under 3 s, one clause, never in two parts (see SKILL.md step 2). A person did something that sounds dumb/impossible with stakes,
   or "If you X, you'd Y", or "X is illegal, yet ...". ~10-16 words.
2. **Setting in 1-2 lines**, present tense, concrete details (time of day, numbers). The 7 latest films (2026-11-09) almost never name the hero: "he", "his rival".
3. **Escalation, 3-6 beats**: others laugh / doubt / mock (short in-character dialogue lines), stakes climb.
   1-2 exaggeration jokes per video (claim vs reality, "so slow X, and X was ...").
4. **Mystery beat**: a question or "Wait, ...?" (~1 per video).
5. **Pivot word "You see,"** (14 of 20 videos) → the real mechanism. Often an everyday analogy
   ("Ever ...?", "think about the last time ...", "picture your body as ...").
6. **Ironic payoff** in the last 1-2 sentences, short, lands the twist. Video ends on the last word.
- Two modes: story mode (third person "he", named everyman, present tense) and "Imagine you're..." second person.
- Sentences ~13.5 words median, plain spoken English, contractions, no jargon unless explained in the next clause.

## Picture
- 2D flat cartoon characters (simple outlined faces, thin black outline, flat colors) standing in **3D toon environments**.
- 3D environments: hand-painted textures, saturated colors, **thin black ink outlines on 3D geometry** (edges + creases),
  soft depth of field on backgrounds, warm key light + blue/purple shadows, light pools (window light) that also tint the characters.
- Characters receive scene light/shadow (they are lit, not pure emission), cast ground shadows.
- Color stats (per video median): lum mean 0.43-0.54, lum std 0.21-0.29, p2 0.03-0.11 (deep darks), p98 0.9-1.0,
  saturation 0.38-0.65 (very saturated). Lighting changes with story beats (noon -> sunset -> night-blue for the explanation).
- Every sentence gets an image, and the best ones add what the voice does not say; props carry the joke (beers, frogs, milk cart).

## Camera / editing (measured)
- **Hard cuts almost never**: 0-1 per video in 12/20 videos; most "cuts" detected are 4-frame flash effects.
- **Corrected by reports/motion.md:** the early integer correlation missed small movements; its "80% holds / ease-out bursts" conclusion was invalid. The later sub-pixel study reports movement in about 65% of frames and broadly symmetric ease-in/out moves of about 23 frames. These describe the sample and do not require constant camera motion in a new film.
- Transitions = continuous camera moves: follow an object (bullet, oil stream, ball) from one subject to the next,
  whip pans with motion blur, fly-through (window/porthole), or a 6-8 frame crossfade dissolve when changing place.
- Slow push-ins during holds; low camera heights; frequent dutch tilts for drama/falls.

## Effects
- Muzzle fire, glow/aura bursts, sparkles on impact, splash sprites, speed lines, dust puffs, music notes, stars,
  light shafts; all flat 2D cartoon sprites composited into the 3D scene.
