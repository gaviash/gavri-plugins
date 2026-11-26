# The Ship Built to Get Stuck — script v4 (Claude x Codex, 3 rounds, 2026-11-08)
Mode: true story. ~246 words, est. 64 s speech at 3.85 w/s + 3.6 s programmed silence ≈ 67 s (adjust with --tempo).
Process: v1 Claude -> Codex fact-check + own version -> v2 Claude merge -> Codex r2 -> v3 Claude -> Codex r3 (scores: hook 9, clarity 8, science 8.5, humour 8, payoff 8.5, rhythm 8; 4 edits applied). Files: codex_cowrite.md, codex_r2.md, codex_r3.md.

## Facts and sources
- USS Jeannette (US Navy) abandoned 12 June, sank 13 June 1881 off Siberia (New Siberian Islands) after ~21 months in the ice. Inquiry report p.25 (loc.gov); research.mysticseaport.org/am1634
- 1884: relics found on drifting ice near Julianehaab, SW Greenland, incl. oilskin trousers marked Louis Noros (crew), list signed by De Long. Nansen, Farthest North vol. I p.17-18 (gutenberg 30197); Nature Dec 1884.
- Plan (Feb 1890): freeze a ship in near the New Siberian Islands and drift across the polar basin, hoping to pass near the Pole. Nansen vol. I intro; frammuseum.no.
- Greely, The Forum Aug 1891: "Dr. Nansen's illogical scheme of self-destruction" (we quote the fragment). Sir Allen Young: if there is no swell, "the ice must go through her" (we say "without waves"). Nansen vol. I p.45, 49-51.
- Fram by Colin Archer: rounded, wide, almost no keel; sides 24-28 in (61-71 cm) of oak + greenheart, bow ~1.25 m; 39 x 11 m. Nansen vol. I p.62-67; frammuseum.no (museum uses a pinched-nut analogy).
- Left Christiania 24 June 1893; frozen in late Sept; first big pressure 9 Oct 1893: "we were slowly lifted up". Nansen vol. I p.271.
- Windmill dynamo electric light from 25 Oct 1893; card games under electric light 10 Dec 1893. Nansen vol. I p.293, 316-318.
- 13 men; ship reached 85°57'N, missed the Pole; Nansen + Johansen left on skis (not in the script); all 13 home alive 1896. frammuseum.no.
- Amundsen: Fram lent 1907-09 for an Arctic drift; sailed 1910; revealed the South Pole goal to the crew at Funchal, Madeira, 9 Sept 1910 (a few already knew); reached the Pole 14 Dec 1911, before Scott. Amundsen, The South Pole ch. II, IV (gutenberg 3414); frammuseum.no.
- Science: on sides that flare outward going up, ice pressure is oblique: inward AND upward -> vertical component lifts the hull; smooth surface limits grip; thick timber resists until she slips. Tuhkuri 2025, "Why did Endurance sink?" Polar Record doi 10.1017/S0032247425100090; Nansen vol. I p.66-67.
- Not used: Brainard quote (not authenticated); "crew camped 2 days on the ice" (contradicted).

## Comedy plan
Mode: true story.
Contradiction: he wants the ice that crushes ships to trap his ship.
Question held to the end: will the ice crush them, and does the plan get him to the Pole?
Seen early, understood later: the "half a walnut" belly -> the rise -> the soap.
Who doubts: Greely ("illogical scheme of self-destruction"), Allen Young ("must go through her") -> she rises instead.
Everyday analogy: squeezing a wet bar of soap.
"You" moments: "Ever squeezed...", "You squeeze in", "your hand".
Progression: ice crushed the Jeannette / Nansen builds a round, thick ship / the ice squeezes and shakes it / she rises.
Payoff: built for the North, misses it; the same ship carries Amundsen to win the South ("first").
Comic moments:
- Hook (one punch, <3 s): "This ship was built to get stuck in the ice." Called back by the last line.
- Trousers: wreck -> the ice "delivers" a pair of trousers (concrete word last).
- Experts' doom -> she rises (confidence contradicted).
- Soap = the Fram (exaggerated comparison).
- "Death trap" with card games and windmill electric light (understatement / contrast).
- Officially north -> the South Pole -> "first" (reversal, flipping word last).

## Script (v7, 201 words, validated by Gavri 2026-11-08; slower read, 70 s target)
This ship was built… to get STUCK… in the ice.
In eighteen ninety-three, Fridtjof Nansen wants the North Pole.
The Arctic ice… DRIFTS… across the top of the world.
So his plan? Get FROZEN in… and ride the ice there!
The problem? That ice… CRUSHES ships.
One explorer calls Nansen's plan "an ILLOGICAL scheme… of self-destruction."
So Nansen builds the Fram.
Her sides? Up to SEVENTY centimetres thick. Her belly? ROUND… like half a walnut.
In October, the ice SQUEEZES… and the ship… SHAKES.
Then… instead of cracking… she starts… to RISE.
How does ice that CRUSHES ships… LIFT this one?
You see… the Fram's sides WIDEN as they go up.
So the ice pushes her inward… and upward.
Ever squeezed a wet bar of soap? It SHOOTS out of your hand!
The Fram is the soap. Smooth enough to SLIP. Thick enough to take the squeeze.
Their death trap even has electric light. Powered by… a WINDMILL.
The drift misses the Pole… but all thirteen men come home ALIVE.
In nineteen-ten, explorer Roald Amundsen takes the Fram… officially, north.
At Madeira, he reveals the real plan… the SOUTH Pole.
The ship built to get stuck… helps him get there… FIRST.

## Voice
Take N: `voice_fish/N` (lines_v7.tsv = theatrical direction per line, speeds = slow take H x1.1, temp 0.85, top_p 0.8, gap 0.6, no tempo) -> voice/ (72.6 s, last word ends 72.1 s). "Frahm" spelled for the TTS, "Fram" in words.json. Older takes A-M kept in voice_fish/.

## Shot plan v2 (after Codex review codex_plan.md; frames = voice line starts)
| f | Voice | Shots |
|---:|---|---|
| 0 | This ship was built… to get STUCK… in the ice. | **1** (golden, open Arctic) low over the water: the round little Fram noses into a white field of floes, they crack aside; camera rises on "STUCK" to the ice reaching the horizon. |
| 98 | In 1893, Fridtjof Nansen wants the North Pole. | **2** (day, Christiania quay, summer) crowd waving hats, Nansen (young, light moustache, cap, no furs) at the rail, he points north; push-in. |
| 183 | The Arctic ice… DRIFTS… across the top of the world. | **3** (map insert) top-down Arctic: white ice sheet, big curved drift arrows flowing from Siberia past the Pole toward Greenland. |
| 275 | So his plan? Get FROZEN in… and ride the ice there! | same map: a tiny Fram sails in, the ice snaps shut around it on "FROZEN", then it rides an arrow toward the Pole flag. |
| 388 | The problem? That ice… CRUSHES ships. | **4** (storm dusk) a steam barque (the Jeannette, funnel, 3 masts) between two ice walls; on "CRUSHES" the hull caves in (3-beat crush), planks splinter, masts lean. |
| 489 | One explorer calls Nansen's plan "an ILLOGICAL scheme… of self-destruction." | **5** (lamp study) Greely (full beard) writing at his desk; the camera moves to the magazine page, the quote fragment underlined as it is said. |
| 625 | So Nansen builds the Fram. Her sides? Up to SEVENTY centimetres thick. Her belly? ROUND… like half a walnut. | **6** (warm day shipyard) the hull in frame on the slip, carpenters hammering; push to the cutaway side showing the thick layered planks ("70 cm" ruler); a half walnut on the plans table, match-cut to the hull seen bow-on. |
| 821 | In October, the ice SQUEEZES… and the ship… SHAKES. | **7** (polar night, lanterns) floes ride up against both sides, ridges grinding; KICK on "SHAKES", lanterns swing, crew grab the rail. |
| 930 | Then… instead of cracking… she starts… to RISE. How does ice that CRUSHES ships… LIFT this one? | **8** low wide: the whole ship lifts slowly, water draining off the hull, crew peering over the side; on the question the camera moves down to the ice/hull contact. |
| 1152 | You see… the Fram's sides WIDEN as they go up. So the ice pushes her inward… and upward. | **9** (blueprint cross-section insert) bowl-shaped hull in the ice, the widening slope drawn in yellow; contact arrows perpendicular to the hull (oblique: in + up), they split into an inward grey part and a big yellow UP part; the hull rises in the diagram. |
| 1311 | Ever squeezed a wet bar of soap? It SHOOTS out of your hand! | **10** (warm bathroom insert) two cartoon hands squeeze a round soap bar, it shoots up out of frame with bubbles. |
| 1405 | The Fram is the soap. Smooth enough to SLIP. Thick enough to take the squeeze. | **11** (polar night) raccord on the soap's rise: the Fram resting high on the floes; a glint runs along the smooth hull on "SLIP"; a floe pushes into the thick side without a dent on "squeeze". |
| 1539 | Their death trap even has electric light. Powered by… a WINDMILL. | **12** (cabin) men reading under a glowing bulb, books and mugs; the camera rises through the ceiling (crossfade) to the deck: a canvas-sail windmill turning in the polar night, portholes lit. |
| 1676 | The drift misses the Pole… but all thirteen men come home ALIVE. | **13** (map) the drift line passes below the Pole flag. **14** (day, home quay 1896) men coming down the gangway into a cheering crowd, hats in the air. |
| 1787 | In 1910, explorer Roald Amundsen takes the Fram… officially, north. | **15** (day, Norway 1910) the Fram leaving port, Amundsen (long face, clean-shaven, cap) at the rail; a small map card with an arrow north. |
| 1919 | At Madeira, he reveals the real plan… the SOUTH Pole. | **16** (sunset, anchored off Funchal, palms) Amundsen with the crew on deck unrolls the map; the arrow swings to the South Pole on "SOUTH"; jaws drop. |
| 2044 | The ship built to get stuck… helps him get there… FIRST. | **17** (bright Antarctic day, Bay of Whales) the Fram moored against the ice barrier, dogs and sledges going ashore, Amundsen points south; end on "FIRST". |

Flags: none on the 1893/1896 ship (union-mark flag too small to read); 1910-11 plain Norwegian flag. Hull: dark tarred wood, red deckhouse (Nansen). Windmill: canvas sails, port side, fore deck.

## Sound plan (to do after picture lock; see memory audio-style-fram)
No ambience bed. A light airy whoosh on every cut / crossfade / camera move, timed to the move. One discreet SFX per visible action (ice cracks, creaks, crush, hammer, page scratch, pen, glint, bubbles, soap squeak, windmill whirr, crowd cheer, map arrow swish, dogs). Music: very light vibes/plucked "explainer" bed like the Tudor section F, far under the voice (≤ -24 LU). SFX from free libraries (Openverse, Freesound CC0, see memory sound-sources), credits in audio/CREDITS.md.
