First read these files fully, they define the job and the house rules. Follow them exactly:
- ~/.claude/skills/cartoon-3d-short/SKILL.md (Pipeline step 2 "Script", "Gavri's rules", the hook and visual hook rules, "Directing the voice (Fish Audio)")
- ~/.claude/skills/cartoon-3d-short/references/STAGING.md (all of it: story and pacing, clarity, thread check, comedy plan block, comic progression, comic writing, script recipes, story modes and truth, humour check)
- ~/.claude/skills/cartoon-3d-short/references/DENSITY.md (the "Visual hook" part)
- ~/.claude/skills/cartoon-3d-short/templates/lines_tudor_example.tsv (format of lines.tsv; NOT the theatre example)
- Taste notes: ~/.claude/projects/-home-gavriel-claude-server/memory/simple-story-thread.md, video-length-65s.md, fish-audio-voice.md, style-match-goal.md
- A finished script for format only (do not copy content): ~/claude-server/fram-short/SCRIPT.md

DO NOT modify any file anywhere except creating files inside ~/claude-server/fridge-short/. Do not touch the skill, other projects, topics_used.txt or memory.

Chosen topic (Gavri, 2026-11-09): "He Opened the Fridge to Cool His Kitchen". Mode: INVENTED STORY (a tale: no real person, no real date or place, never "this really happened"); the mechanism it relies on is real and must be sourced.
Seed (yours to improve): heatwave, a man opens his fridge wide to cool his kitchen. At the door he feels cold air, so it seems to work (the "they seem right" beat, and it is true: a brief local cold burst). But the kitchen gets hotter. He escalates (fridge door wide open all night, a second fridge, the freezer too, he sits inside...). Each step makes it worse. Then "How is that possible?" -> "You see..." the real cause with an everyday analogy -> consequence -> payoff that re-reads something planted early.
Real mechanism (check and cite): a fridge does not make cold; it is a heat pump that moves heat from inside to the coils at the back (condenser), which release it into the room, plus the heat of the motor/compressor; with the door open it runs nonstop, so the room gains heat overall (all the electricity ends up as heat in the room). An air conditioner works the same way but puts its hot side outside. Sources to use/verify: https://van.physics.illinois.edu/ask/listing/1790 , https://www.askamathematician.com/2012/10/q-does-opening-a-refrigerator-cool-down-the-room/ , US DOE on how air conditioners / refrigerators work (energy.gov), Schroeder "An Introduction to Thermal Physics" problem 4.8. Find any better reliable source.
Possible plants for the ending (optional, improve or replace): the warm grille at the back of the fridge that he never looks at; a cat that always sleeps behind the fridge (it knows where the heat goes); the payoff can be that the AC is "just a fridge with its back out the window" (he pushes the fridge's back out the window? only if it reads as a gag, not a fake claim that it works well), or a last line people argue about in the comments. Never claim anything false about the physics.

Writing rules you must respect (from the skill, Gavri's rules):
- English, about 65 s: 220-250 words, 3.5-4 words/s, sentences of about 13 words linking a cause to its effect, ONE thread, ONE hero, simple words, almost continuous speech.
- Hook: one punch under 3 s (6-11 words), one clause, the shocking claim itself; no setup-then-reveal, no colon, no date or name first. Write 6 to 10 candidates, at least 3 of the form "He + strange past-tense action + object". Keep the hardest.
- Visual hook: frame 1 = the hero in close-up doing the hook action, confident; the strong word of the hook gets the biggest effect of the first 5 s; a witness (the cat?) shows astonishment within 3-5 s; 3-4 images in 3 s; still test at 0.5 s sound off.
- Anonymous hero ("he"). Goal and plan said by about 10 s. One doubter at most, short direct line if any (invented story: characters may speak freely, but keep it short and in the narrator's voice).
- Comic progression on ONE problem: first anomaly / attempted fix / more embarrassing consequence / reversal. At least one concrete exaggeration specific to this story. Put the word that flips the meaning last. The line after a punchline never explains it.
- Explanation lively: the physical cause and result are animated first, then graphics (an X-ray/cross-section insert of the fridge with arrows is fine, short funny labels allowed on inserts only, no labels in the 3D world).
- Payoff in the last section, one ending, re-reads something planted; last line people will argue about (no invented fact).
- Direct address to the viewer at least once ("you", "ever...").

Deliverables, all in ~/claude-server/fridge-short/:
1. SCRIPT.md (explanations in French, script and lines in English), in this order:
   - status line and mode; the real mechanism as a cause-effect chain with sources (URLs); what must NOT be claimed
   - the full comedy plan block of STAGING, every field answered
   - 8 to 10 hook candidates, the chosen one and why
   - the visual hook (frame 1, effect on the strong word, witness and when, the 3-4 images of the first 3 s)
   - the script, one sentence per line
   - the thread check (each sentence linked to the previous by so / but / then, labelled goal -> plan -> problem -> solution -> big moment -> why -> result -> payoff)
   - the humour check table for each comic moment (expectation / what defeats it / text vs image / works without effects?) and the 15-s clarity test
   - word count, estimated duration at 3.7 words/s plus programmed silence, median sentence length
   - strong word -> effect list (5-8 keywords)
2. lines.tsv for templates/scripts/make_fish_lines.py, one line per sentence: `speed<TAB>silence after<TAB>text with cues`, exactly per "Directing the voice": a delivery tag at the start of every line (very dynamic storyteller, not theatre), a new tag where a sentence turns, [emphasis] + CAPITALS on the key word of every line, few pauses (none inside the hook or the first 2-3 sentences, at most one per sentence, [long-break] at most twice), hook silence 0.4-0.5 s, total programmed silence <= 6 s, contrast between neighbouring lines, speeds from the table in the skill.
3. keys.txt: 5-8 lines `word colour` (gold, red, green, cyan, pink), never two in one phrase.
Then do a separate pass: read your script as a first-time viewer (STAGING thread check) and as a strict editor applying every rule above; fix every sentence that slows the thread or breaks a rule. Add at the end of SCRIPT.md a short "Passe de relecture" section listing what you changed and a final self-check list (each rule: OK / why not).
