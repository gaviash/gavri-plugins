"""Pause table for the animatic: words ending a sentence -> frames added. story.ts takes over the table in production."""
import json
w = json.load(open("voice/words.json"))
# (end word, occurrence, frames): longer after a joke and before the explanation
T = [("tropics.",1,8),("twenty-two.",1,6),('joke."',1,8),('speculation."',1,10),("slippery.",1,6),("island.",1,6),("floor.",1,15),("it.",1,10),
("Havana.",1,6),("shiploads.",1,6),("losses.",1,10),("come.",1,6),("remain.",1,6),("prison.",1,12),("heat?",1,8),("dust.",1,8),("yet.",1,10),("coat.",1,18),
("blocks.",1,6),("hold.",1,6),("house.",1,12),("hot.",1,8),("down.",1,6),("ice.",1,12),("twice.",1,6),("storage.",1,12),("slowly.",1,6),('it."',1,15),("rich.",1,10),("tropics.",2,14)]
P = []
for t, occ, n in T:
    idx = [i for i, x in enumerate(w) if x["w"] == t]
    assert len(idx) >= occ, t
    P.append([round(w[idx[occ - 1] + 1]["s"] * 30), n])
P.sort()
open("voice/story_stub.ts", "w").write(f"export const PAUSES: [number, number][] = {json.dumps(P)};\nexport const TOTAL = {round(w[-1]['e'] * 30) + 15};\nexport const XFADE = {{}}\n")
print(len(P), "pauses,", sum(n for _, n in P), "frames")
