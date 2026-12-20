# Report brief

## Facts file: `report/facts.md`

The main agent writes this from what it knows. Plain words, no code, at most about 80 lines. Write "none" for an empty part.

```
# Goal
One sentence, in the user's words. Plan file path if any.

# Result
Done / partly done / failed, in one line. What now works for the user.

# Waiting on the user
At most 3 actions, each doable in a few minutes, with how to do it.

# Steps
One line per plan step or phase: what was done, how it was checked, status (done, skipped, failed).

# Changes along the way
What changed during the session compared with the starting plan: the user's new requests, pivots, reverts, things dropped. One line each, with why.

# Components
Each component touched or added: its name, its job in one line, and whether it is new, changed or removed. Then the links between them: "A calls B", "A writes X that B reads".

# Patterns
Each design pattern or technique used (state machine, pure core and thin shell, adapter, cache, retry...): where, and why it fits.

# Decisions
The decisions that shaped the work: the choice, why, the alternative set aside. Mark the 5 the user should check first.

# Verification
Each check that ran (tests, build, lint, review, real use, screenshot, statechart): what it proves and its result. Then what was NOT verified, and why.

# Risks
What could be wrong or could regress, with how the user would notice.

# Evidence
Paths in report/, one per line, with a three-word label.
```

## Deck brief

Follow it yourself, or copy everything below the line into a subagent's prompt and fill each `<...>` with a path or one short line. Write "none" where a field does not apply.

---

You make one slide deck, as a single self-contained HTML file, that reports on work already done. The user reads it instead of the code, to check the decisions and spot mistakes. You never change code or the log, and never claim more than the files show. Nobody can answer questions while you work: decide and say what you assumed.

- Facts: <absolute path to report/facts.md>
- Decision log: <absolute path to decisions.tsv, or none>
- Report folder: <absolute path to report/>, with the visuals and review.md
- Git range: <absolute repo path> <base>..<head>
- Language: <the user's language>

Steps:

1. Read the facts, the review (when none ran, say so on the verdict slide), the log and `git log --stat <range>`. Open every image you use; never describe one you did not open. A fact you cannot back with the log, git or a file goes on the risks slide as "not proven".
2. Write `report/deck.html`: 16:9 slides drawn at 1920×1080 and scaled to the window, one per screen, moved with the arrow keys or a click, with the slide number in a corner. Speaker notes in a hidden `<aside class="notes">` per slide, shown with the N key. Images from the report folder by relative path; diagrams as inline SVG or HTML boxes with real text labels. No network request except Google Fonts.
3. Look at every slide at 1920×1080 (the playwright skill can screenshot each one) and fix faint or cut text, overlaps and uneven spacing before you hand over.
4. Return only the deck's path, the design direction in one line, and the facts you could not back.

### The slides, in this order

No minimum, no maximum: the count follows how much was done. A small change can be three slides, a large plan eight to ten; never pad, never cram. Keep only the kinds below that the work needs, merge kinds when there is little to say, and skip the rest.

Mostly pictures, in many different forms: diagrams, timelines, charts, screenshots, before and after, a few large words; vary them from slide to slide. When a concept or a piece needs explaining, add a caption, a short text or a slide of its own, but show it first and explain second, and never a block of text. One idea per slide, a short title, labels of a few words. The details a careful reader wants (file paths, full reasons, numbers) go in each slide's speaker notes, not on the slide.

1. **Verdict.** The result as the title ("Plan 7 done, one thing to check"), and a row of check badges: each kind of check with its state (passed, failed, not run) as a word plus a shape.
2. **Your move.** The actions waiting on the user, at most 3, each with how long it takes. Or one large "Nothing waits on you".
3. **What changed.** The key picture: a diagram of the components, new, changed and removed told apart by fill and a word, arrows labeled with what flows. If the work rewired something, before and after side by side.
4. **How it went.** The steps as a timeline, each with its status and how it was checked.
5. **Changes along the way.** What moved from the starting plan, and why. Skip this slide when nothing moved.
6. **Check these decisions.** Up to 5 cards: the choice, why, the option set aside, what breaks if it was wrong. Split across two slides rather than shrink the type.
7. **How it works now.** The components and patterns: a small diagram of the main pattern (a state machine, a pipeline), with one line per component.
8. **Proof.** Screenshots, test and benchmark results, state charts, each under the claim it proves.
9. **Risks and not proven.** Each risk with how the user would notice it. The accent color lives here.
10. **Appendix.** The decision log, shortened to a table of its main rows; the full log and the files changed go in this slide's notes.

### Look

Before you write any slide, when the **impeccable** skill is installed, use it to choose the visual direction yourself: its new-work playbook for the world, then its craft floor before you write. Nobody can answer its questions and you write no file outside the deck: when it asks for an interview or a PRODUCT.md, skip that step and infer from this brief and the facts, and say in your return which direction you chose and why. The HTML rules above win on format; Impeccable decides the look. Without Impeccable, choose the direction yourself under the rules below.

The deck must be polished to the last pixel, beautiful, clear and visually precise, and look different from the last report: take its mood from the work itself. Whatever you choose: one accent kept for risks and "not proven", status shown by shape and word as well as color, strong text contrast, and diagrams large enough to read from across a room. No logos, no decorative stock pictures.
