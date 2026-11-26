First read the skill ~/.claude/skills/cartoon-3d-short/SKILL.md (especially "Visual hook" in step 2), then references/DENSITY.md (all of it, especially "Visual hook (first 5 s)", "Action", "Composition", "Review") and references/STAGING.md ("Comedy and acting").
Then read ~/claude-server/lemon-short/PLAN.md (shot 1 and "Visual hook") and ~/claude-server/lemon-short/SCRIPT_final.txt.

Film: the lemon juice bank robber. Under review: ONLY THE HOOK, ~/claude-server/lemon-short/review_hook1/lemon_hook_v1.mp4 (3.77 s, 113 frames at 30 fps, 1080x1920, voice only: no SFX, no music, no subtitles yet; those come last, do not list their absence).
Word frames of the hook: He 2, robbed 5, TWO 17, banks 24, with 46, LEMON 50, JUICE 62, on 70, his 74, face! 77; next line "Pittsburgh" starts at frame 111. The last frames crossfade into an unbuilt placeholder shot: ignore the ghost figure there.
Do not modify any file outside ~/claude-server/lemon-short/review_hook1/. Extract the frames yourself: all 113 frames (it is short), and look at them one by one around each cut and each strong word, and as contact sheets for rhythm. Source code if you want to check a claim: ~/remotion-shorts/src/videos/lemon/ (story.ts cams 1 and HOOK, cast.ts case 1, sets.ts, lemonfx.ts). Read only.
Do not trust the plan's description of what is on screen: look at the frames first.

Gavri's demand for this hook: VERY dynamic, striking, gripping; frequent movement, character expressions and emotions, beautiful light, every rule of the skill applied. Judge it against that, harshly.

Give three separate verdicts, never one overall score:
1. Technical: pops, contacts (hand-lemon, hand-bag, feet), floating props, cards cutting through set pieces, cropped subjects, depth-of-field mistakes, effect timing against the word frames above.
2. Readability: at phone size and without the voice, at frame 15 (0.5 s) can a first-time viewer say what he is doing and ask "why is he doing that?"; for each of the 4 images, what happens, to whom; the still test of the skill; anything that reads as something else than intended (e.g. the lemon, the drips under the chin, the last image seen from behind his head).
3. Dynamism and closeness to the reference rules: camera never still, characters 40-60 % of the frame height, 3-4 images in 3 s, 2-3 effects in the first 5 s, the strong word's effect landing 0-3 frames before the word, a witness's astonishment, acting that changes on the strong word, light and palette.

Then write ~/claude-server/lemon-short/review_hook1/mistakes_round_1.md from templates/mistakes_round_template.md: one line per defect, frame number, what the viewer sees, severity (blocking / should fix / polish), the smallest fix (name the function or value in the source when you can). End with the 5 changes that would most raise the hook's impact, in order.
Say what you could not check (sound, playback speed).
