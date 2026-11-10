First read the skill ~/.claude/skills/cartoon-3d-short/SKILL.md and references/DENSITY.md ("Review"), STAGING.md.

Film: <name>. File under review: <path>, fingerprint <film_manifest.py hash final> (check it with `film_manifest.py <dir> check`).
Do not modify any file outside <review folder>. Frames: extract them yourself (5 per second overall, 30 per second on the key frames listed by `key_frames.py <dir>`).
Do not trust any explanation of a defect given before your review: look at the frames first.

Give three separate verdicts, never one overall score:
1. Technical: pops, contacts (hand-object, feet), sync of effects and sounds with words, subtitles (lost words, covering the action), file (size, fps, duration, audio).
2. Readability: at phone size and without the voice, can a first-time viewer say at each beat what happens, to whom, and why? List every hold over 0.5 s and what the viewer watches during it.
3. Closeness to the reference (~/ref-compare/v2/RAPPORT.md): image never frozen, strong word → effect, acting, light, camera.

Then write `mistakes_round_<N>.md` from templates/mistakes_round_template.md: one line per defect, timecode, shot, what the viewer sees, severity, the smallest fix.
Say what you could not check (sound, playback speed).
