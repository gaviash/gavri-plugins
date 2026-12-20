---
name: show-me-your-work
description: "Manual command with two moments. Typed before a big plan or long run: start a decision log. Typed after: build a short, visual, editable slide deck of everything that was done, so the user checks decisions and spots mistakes without reading code. Use for /show-me-your-work."
disable-model-invocation: true
---

# Show me your work

In Claude Code, read [the Claude Code adapter](references/claude-code-adapter.md) once per session before you follow this skill. It maps the Cursor names in pstack skills to Claude Code.

One command, two moments. Pick by what exists:

- **No work done yet** for the task the user names (typed before a plan or a long run): **Start the log**, say so in one line, then do the work.
- **Work done**, in this session or an earlier one ("what did you do last night"): **Build the report**. Use the log when there is one; without it, the report rebuilds from the session, the plan and git, and says the log was missing.

## Start the log

Keep one canonical log, and keep `report/` beside it for evidence.

### The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.

Copy `references/decision-log-template.tsv` (the header row) to start a clean log. Columns:

- **ts.** ISO8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle drove it, say it plainly, not as a jargon tag.
- **evidence.** A link or path that proves it: commit SHA, PR number, `file:line`, or an artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: `tests green`, `reverted`, `pixel-diff 0`, `INCONCLUSIVE`, `open`.

An example, plain-spoken so a reviewer reads it at a glance.

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass
2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
```

### Logging a row

Write each entry the way you'd tell a teammate what you did. Plain words, concrete actions, no AI speak or abstract jargon.

Use the helper `scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It stamps `ts`, writes the header on first use, strips stray tabs/newlines, and prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote. A bare `printf` appending a row works too, but mind those same bytes if cells come from generated or user-supplied text.

Log decision points and checkpoints, not every action: a fork chosen, a unit completed with its verification result, a pivot or revert with its trigger, a blocker surfaced, a gate fixed. For loop runs, one row per iteration. Skip the trivial and self-evident.

Save each visual proof in `report/` when you make it, and log its path as evidence: screenshots, videos (MP4 or WebM), before and after captures, `chart.mmd` from **statechart**, test, benchmark and Codex review outputs.

A run is one agent conversation, including its later turns and any summary of it. A pickup, a replacement agent, or a new chat starts a new run. When a run adds to a log that already has rows, its first row has phase `start`, and so does its first row after another run's `start` row. So a run that comes back to a log in a later turn first reads the log's last rows to see whether another run wrote since. A `start` row names the `ts` range of the rows before it that this run did not write, and its evidence names this run, such as its agent id. Use phase `start` for nothing else.

### Where it lives

The log is a working artifact, not committed: `decisions.tsv` in the work dir, or `.audit/<task-slug>.tsv` when several efforts run at once, with `report/` beside it, both out of git. Commit the log only when a reviewer needs the trail in the PR.

### Rules

- Append-only. A wrong call gets a new row that supersedes it. Never edit or delete history.
- Prefer evidence produced by committed scripts over hand-made one-offs.

## Build the report

### 1. Audit the log against the transcript

Skip when there is no log. Check the log told the truth. Read the transcript of the session that did the work, in the folder the adapter gives. Find it by content, not by date, since other sessions may run at the same time: the file holding a distinctive line of the user's first message for that work. Use that same file for the storyboard. When none or several match, ask the user. Don't read other projects' chats. Walk this run's rows against what actually happened. Each stretch of them begins at one of this run's `start` rows, or at the first row if this run created the log, and ends at the next `start` row of another run:

- Check that every row maps to a real decision or action.
- Check that each row's evidence resolves and shows what the row claims.
- A fork, pivot, or abandoned approach that shaped the work but isn't logged is a gap. Add it.

Correct the log, not the story. The audit never edits or removes a row, even an invented one. When a row records neither a real decision nor a real action, or its claim or evidence is wrong, add a row that supersedes it with what actually happened and a pointer that resolves.

### 2. Cross-model review

Reuse the Codex reviews the run already made; the report never needs a review of its own. Ask for a new one only when a large piece of the work (a plan part, a refactor, new logic) had none; small edits you can check yourself need none. Then ask Codex into `report/review.md`: `codex exec -m gpt-6.2-sol -c model_reasoning_effort=high -c service_tier=fast -s read-only --skip-git-repo-check -o <report/review.md> "<prompt>" </dev/null`, with the log, the plan and the git range as file paths in the prompt. It flags, it does not redo:

- Decisions with weak or absent evidence.
- Verification steps skipped or claimed without proof.
- Choices that look risky in hindsight (premature, scope-creeping, papering over a symptom).
- Gaps the user would miss on a casual skim.

### 3. Write the storyboard

You did the work, so you decide what the deck says: write `report/storyboard.md`, slide by slide, in the shape given in [`references/report-brief.md`](references/report-brief.md). You choose each slide's message, its diagram and its few words; you check every claim yourself, so a claim you cannot back goes on the limits slide. When the work happened in an earlier session, or your context was summarized since, rebuild what happened from the log, the plan, `git log --stat` and that session's transcript before you write.

### 4. Delegate the drawing

Spawn one subagent with `subagent_type: "general-purpose"` and `model: "sonnet"`, with the brief from [`references/report-brief.md`](references/report-brief.md) filled with paths only. It draws your storyboard as a slide deck from the account's Slides type, which the user can edit and export, and adds nothing to it. Finish your reply while it works.

### 5. Hand off

Give the user the deck's URL in one line, then the "Attention" list: `reviewed by <model>` on its own line (`no cross-model review` when none ran), then each flag and each limit from the storyboard. "No flags" is a valid value. Log a `report` row with the URL as evidence. Each report is a new deck; change an earlier one only when the user asks.
