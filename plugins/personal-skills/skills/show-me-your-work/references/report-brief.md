# Report brief

The main agent decides what the deck says; whoever draws it adds nothing. The deck exists so the user can check the work without reading code: how things work now, why each important choice was made, and what is not known. It is not a log of the work.

## Storyboard: `report/storyboard.md`

The main agent writes it from what it knows. Write for the user, in plain words: what changed for them, never file names, commands or process steps on a slide (those go in the notes).

Pick only the slides the work needs, usually 3 to 6, never more than 8:

- **What works now.** The main picture: how the thing behaves now, as a diagram (a flow, a state machine, before and after side by side). One per change worth seeing; most work has one.
- **A decision to check.** One slide per important choice: the fork drawn as two paths, the path taken, why, and what goes wrong if it was the wrong call. Only choices the user would want to overrule; at most 4.
- **Limits.** What was not verified or could go wrong, each with how the user would notice. Always present, even if short.
- **Your move.** Only when something waits on the user: at most 3 actions with their time.
- **Proof.** Only when there is a screenshot, a video or a chart worth seeing.

Each slide in this shape:

```
## <slide id>: <title, the message itself in one short sentence>
Visual: <exactly what to draw: boxes and their labels, arrows and what each one carries, which element is highlighted; or the image path in report/>
On the slide: <the only words besides the title and the diagram labels, 25 words at most, or "none">
Notes: <the details a careful reader wants: reasons, numbers, file paths, what was checked>
```

## Deck brief

Follow it yourself, or copy everything below the line into a subagent's prompt and fill each `<...>`.

---

You draw one slide deck, as a single self-contained HTML file, from a storyboard another agent wrote. The storyboard is final: draw every slide it lists, in its order, with its words. Do not add slides, text, badges, legends, tables or appendices, and do not reword the titles. You decide only the look and the exact layout.

- Storyboard: <absolute path to report/storyboard.md>
- Images: <absolute path to report/, or none>
- Language: <the user's language>

Steps:

1. When the **impeccable** skill is installed, use it to choose the visual direction yourself, then its craft floor before you write. Nobody can answer its questions and you write no file outside the deck: skip any interview or PRODUCT.md step. The HTML rules below win on format. Without Impeccable, choose the direction yourself under the rules for the look.
2. Write `report/deck.html`: 16:9 slides drawn at 1920×1080 and scaled to the window, one per screen, moved with the arrow keys or a click, with the slide number in a corner. Each slide's "Notes" go in a hidden `<aside class="notes">`, shown with the N key. Images from the report folder by relative path; diagrams as inline SVG or HTML boxes with real text labels. No network request except Google Fonts.
3. Look at every slide at 1920×1080 (the playwright skill can screenshot each one) and fix faint or cut text, overlaps and uneven spacing before you hand over.
4. Return only the deck's path and the design direction in one line.

Rules for the look: the diagram fills most of each slide and is readable from across a room; one accent color, used only for limits and risks; status shown by shape and word as well as color; strong text contrast; no logos, no stock pictures. Make it calm, precise and beautiful, and different from the last report.
