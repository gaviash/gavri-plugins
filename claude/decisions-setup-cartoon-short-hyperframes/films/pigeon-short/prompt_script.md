First read these files fully, they define the job and the house rules:
- ~/.claude/skills/cartoon-3d-short/SKILL.md (Pipeline step 2, "Gavri's rules", hook + visual hook rules, "Directing the voice (Fish Audio)")
- ~/.claude/skills/cartoon-3d-short/references/STAGING.md (comedy plan block, thread check, script recipes, truth rules, humour check)
- ~/.claude/skills/cartoon-3d-short/references/DENSITY.md (only the "Visual hook" part, for the hook)
- ~/claude-server/ideas-2026-11-09/options.md (Option 1 = the chosen topic, with its limits)
- Examples of finished project scripts: ~/claude-server/fram-short/SCRIPT.md and ~/claude-server/fram-short/lines.tsv (if present) — format only, do not copy content.
- Memory notes for taste: ~/.claude/projects/-home-gavriel-claude-server/memory/simple-story-thread.md, video-length-65s.md, fish-audio-voice.md

DO NOT modify any file anywhere except creating files inside ~/claude-server/pigeon-short/. Do not touch the skill, other projects, topics_used.txt or memory.

Topic: "The pigeon camera" — a true story. Verified facts (Wikipedia "Pigeon photography" and "Julius Neubronner", plus options.md sources; re-check online if you can):
- A pharmacist in Kronberg, Germany (Julius Neubronner) already used homing pigeons to fetch urgent medicines up to 75 g from his wholesaler in Frankfurt, and to deliver to a sanatorium.
- He built a light miniature camera fitted to the pigeon's breast with a harness and an aluminium cuirass. A pneumatic system controlled the time delay before a photograph was taken. Last model slightly over 40 g, 12 exposures. He trained pigeons with wooden dummy cameras of 30-75 g.
- He carried a pigeon up to about 100 km from home; the bird, keen to get rid of its burden, flew home on a direct route, at 50-100 m height.
- 1907: patent application. The German patent office rejected it as "impossible" (based on a misconception about how much a pigeon can carry). After he presented authenticated photographs, the patent was granted in December 1908.
- 1909 International Photographic Exhibition in Dresden: spectators watched the pigeons arrive; the photos were turned into postcards on the spot. Gold medals at the Paris Air Shows 1910 and 1911.
- A photo of the Schlosshotel Kronberg became famous for accidentally including the photographer's wing tips (the pigeon's wing tips in the frame).
- The army tested it; after the war the ministry said it had no military value. Wikipedia: apart from mentions in encyclopedias, "it only caused him expenses."
Not documented, never claim: a laughing crowd, an examiner's exact words, a failed first flight, steering the pigeon, first aerial photo ever, invention of the drone. An anonymous onlooker line is allowed only under STAGING's anonymous-line rule (e.g. at Dresden), never put words in the patent office's mouth as a quote.

Task: write the complete step-2 script, all in ~/claude-server/pigeon-short/:
1. SCRIPT.md (explanations in French, script and lines in English), with in this order:
   - status line, facts with sources (URLs) and "not documented" list
   - the full comedy plan block of STAGING, every field answered
   - 8 to 10 hook candidates (at least 3 "He + strange past-tense action + object", 6-11 words, one clause, no name/date first), the chosen one and why
   - the visual hook (frame 1 close-up action, effect on the strong word, witness astonishment within 3-5 s, 3-4 images in 3 s)
   - the script: about 65 s, 220-250 words, sentences ~13 words linking cause to effect, one thread (pharmacist -> camera -> rejected as impossible -> proof photos -> how the timer works -> payoff), simple words, anonymous hero (name only if it carries the payoff), goal and plan said by ~10 s, one doubter, a "they seem right" beat that is TRUE (the rejection and the problem of proving it; no invented failed flight), the "You see..." explanation with an everyday analogy (phone camera timer or similar), and a payoff in the last section that re-reads something planted early. Strong candidate for the ending: the famous photo with the pigeon's own wing tips in the corner — plant the wings/the "who is the photographer" question early so the end re-reads it, and make the last line one people argue about in comments (who is the real photographer?). No invented fact.
   - the thread check (each sentence linked by so/but/then) and the humour check table (expectation / what defeats it / text vs image / works without effects?)
   - word count, estimated duration at 3.7 words/s, median sentence length
   - the strong word -> effect list (5-8 keywords) and a keys.txt proposal (word colour: gold/red/green/cyan/pink, never two in one phrase)
2. lines.tsv for templates/scripts/make_fish_lines.py: one line per sentence, `speed<TAB>silence after<TAB>text with cues`, following "Directing the voice" exactly: a delivery tag at the start of every line, a new tag where the sentence turns, [emphasis] + CAPITALS on the key word of every line, very dynamic storyteller (not theatre), almost continuous speech (hook silence 0.4-0.5 s, real silences only on reversal/punchline/last line, total programmed silence <= 6 s), contrast between neighbouring lines, no pauses inside the hook or the first 2-3 sentences.
3. keys.txt.
Then, as a separate pass, read your script as a first-time viewer (STAGING thread check) and fix every sentence that slows the thread. Report at the end of SCRIPT.md what you changed in that pass.
