First read fully: ~/.claude/skills/cartoon-3d-short/SKILL.md, references/STAGING.md, references/ABSURD.md (skim), references/DENSITY.md section "Visual hook" only.

Context: our short "He Heated His Kitchen With an Open Fridge" (invented story with a bit of real science) performed very well: retention, hook and story are all excellent. Gavri wants to extract every reproducible lesson so the next films repeat this pattern.

Read ONLY the written material (do NOT watch any video or frames):
- ~/claude-server/fridge-short/SCRIPT.md (final script, comedy plan, hook candidates, humour check)
- ~/claude-server/fridge-short/SCRIPT_claude.txt and SCRIPT_codex_v1.md (the two independent first versions), SCRIPT_merge_v1.txt, SCRIPT_merge_v2.txt, codex_review_merge.md (how it was merged; note what Gavri reverted: he kept "his little kitchen feels like an oven", restored short fragments, cut the cat ending)
- ~/claude-server/fridge-short/PLAN.md (shot plan)
- ~/claude-server/fridge-short/keys.txt, lines.tsv
- ~/claude-server/ideas-2026-11-09/claude_modes.md and options.md (how the idea was found and pitched)

DO NOT modify any file except creating ~/claude-server/lessons-fridge/codex_lessons.md.

Write in French (script quotes in English), concrete and short. Sections:
1. Pourquoi ça marche : the 8-12 mechanisms that most likely explain retention/hook/story, each tied to a precise line or beat of the script (no generic advice).
2. Le schéma reproductible : the film as a beat template (beat, function, approximate second, example line from the fridge), usable for the next "invented story + a bit of science" film.
3. Trouver les idées : criteria/tests to find the next topics of this kind (what makes "fridge heats kitchen" a great premise), plus 8 concrete new premise candidates that pass those tests (one line each: hook + flaw-becomes-solution ending), avoiding ~/claude-server/topics_used.txt and ideas_backlog.md.
4. Process : what in the way we worked (two independent versions then merge, hook candidates table, comedy plan, Gavri's reverts) should become a rule; what Codex itself did wrong (e.g. merging fragments, cutting vivid images) that the skill should guard against.
5. Propositions de modifications du skill : precise, ready-to-paste additions or edits (file, section, exact English text), split into (a) invented-story-with-science mode only, (b) all modes. Max ~12 proposals, ranked by expected impact. Also say what in the current skill is redundant or should be removed.
6. Ce que Claude pourrait sous-estimer : 3 points.
