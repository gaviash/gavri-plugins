---
name: fish-audio-voice
description: Fish Audio replaces Piper for the shorts; default = very dynamic storyteller with a lot of acting, tags everywhere because the voice is monotone by default
metadata:
  type: feedback
---

Voice of the shorts: Fish Audio, model s2.1-pro-free, voice Ethan (536d3a5e000945adb7038665781a4aca; Gavri asked to replace Jordan on 2026-11-06, a male voice, Ethan validated by Gavri the same day), default delivery in every story mode (Gavri, 2026-11-09) = very dynamic storyteller: strong emphasis, big pitch and tempo changes, [emphasis] and breaks in every line. Update 2026-11-26 (Gavri): in general the voice needs a lot of acting and must be very dynamic; do not hesitate to put tags everywhere to really push the acting, because the Fish voice is monotone by default (still no sobbing or screaming, keep tags short). Generate sentence by sentence and offer 3 takes.

**Why:** Gavri 2026-11-04: "c'est exactement ce que je voulais dire"; a flat read was the main weakness of Piper. A global "punchy vs deadpan" benchmark was not what he meant by intonation.
**How to apply:** the method is in the cartoon-3d-short skill, "Directing the voice". Key: ~/.config/fish-audio/api_key, never in chat.


Mesuré le 2026-11-09 (frigo, tests A/B à 2 essais) : les tags longs de type "punchy deadpan, absurdly confident" font ralentir toute la phrase (2,8 m/s) ; un tag court "[dry, amused]" à vitesse 1.25 donne 3,75 m/s avec le même ton. Les tags "pitch rising / climbing / building" font tenir un mot en haut avant "and" (suspension). Fish s'arrête sur chaque point : garder les points voulus par Gavri et raccourcir les pauses intérieures après coup (`fridge-short/tighten_pauses.py`, > 0,35 s -> 0,25 s). Les capitales peuvent déformer un mot ("UGLIEST" -> "eugiliest") : mettre le mot en minuscules après [emphasis].

Hook (Gavri, 2026-11-10, citron) : la voix du hook doit frapper autant que son écriture : entrain, intonation, changement de ton net à l'intérieur de la phrase. Un hook dit sur un seul ton (« hushed, building intrigue ») est jugé fade. Proposer plusieurs essais du hook seul (tags qui basculent au milieu : fort puis incrédule, chuchoté puis coup fort) avant de l'insérer dans la prise.
