# Camera plan — <film>

One block per shot. Times come from `words.json`: the camera reaches each subject on the word that names it.
Build the move with `warpU(T, t)` (story.ts): T = the beat times of the path keys, so the path eases in, passes each key on its word and stops at rest.

## Shot <id> — <place>, <light> (<start>-<end> s)
| Key | Subject in frame | Reached on the word (time) | Camera (pos → look, fov) |
|---|---|---|---|
| 0 | <first subject> | shot start | |
| 1 | <second subject> | "<word>" (<s>) | |
| 2 | <end framing, at rest> | "<word>" (<s>) | |
- Layers: foreground <object passing near the lens> / subject / background.
- Speed check: average travel about 10 % of the frame width per second; no key closer than 18 frames to the next.
- While the viewer reads: very slow push-in, or a held frame with something moving (what?).
