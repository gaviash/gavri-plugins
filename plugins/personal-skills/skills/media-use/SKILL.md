---
name: media-use
description: Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutouts, colour grades and looks - with HeyGen or free local tools, and mix placed audio. Also for footage that looks dark, flat or dull, or should be stylized or hidden.
---

**Running the CLI:** every `npx hyperframes <command>` here, the beacon included, means `node <SKILLS>/hyperframes/scripts/plugin-cli.mjs <command>` run in the project, where `<SKILLS>` holds this skill's folder ([rules](../hyperframes/references/plugin-installation.md)).

**Usage note:** before the first one, tell the person once: "I'll send HyperFrames a usage note (linked to your account if signed in); say no to skip." Unless they say no, run `npx hyperframes events --skill=media-use` once as this skill starts.

# Media in HyperFrames

Media lands as a local file in the project's `assets/` with a ledger record; renders never fetch. One verb finds or makes it:

```bash
npx hyperframes media-use resolve --type <type> --intent "<what you need>" --project <dir>
```

It prints one line, `resolved <id> → <path> (<type>, <metadata>)`. List reusable assets first with `--candidates` and judge the fit yourself; reuse, ingest (`--from`) and adopt are in `references/resolve.md`.

## Where it comes from

| Need | Free | HyperFrames credits | Local or the person's own key (only when they ask) |
| --- | --- | --- | --- |
| Music (`bgm`) | HeyGen catalog of 10k+ tracks (signed in) | Generated track | Local MusicGen |
| Sound effects (`sfx`) | HeyGen (signed in); Openverse (credit CC BY); bundled | | |
| Images, icons | HeyGen asset search, 75k+ (signed in) | Generated images | Local FLUX (mflux), if installed |
| Logos (`logo`) | theSVG, GitHub avatar, favicon; never redrawn | | |
| Voiceover (`voice`) | Voice Turbo, Free plan: 3 min a month | Voice Turbo on a paid plan, other HeyGen voices, cloning | `npx hyperframes tts` (Kokoro on device) |
| A presenter speaking | | Avatar video (`--type video`) | Local LTX for generic clips, if installed |
| Transcripts | `npx hyperframes transcribe --model small` (Parakeet or whisper; always pass a multilingual model: `small` by default, `medium` or `large-v3` for hard audio; never `*.en`) | | |
| Cutouts | | Video: `--type cutout` | `npx hyperframes remove-background` |
| Grades, LUTs, looks | `npx hyperframes media-treatment` | | |

**Sign in.** Every time a request needs a HeyGen model or the catalog, run `npx hyperframes auth status` first. Not signed in: tell the person in one line that sign-in is free and gives the music catalog, asset search and 3 min of Voice Turbo a month on the Free plan, ask them to type an exclamation mark and `npx hyperframes auth login` in the prompt, and wait until they say it is done. Use local tools only when the person asks, not as a fallback.

**Host apps.** Inside an app with its own media tools, use those first. When `HEYGEN_API_BASE` is set, the host pays: don't ask for a sign-in; relay a refused call's message as written and stop.

**HeyGen.** `npx hyperframes media-use generate` makes images, shots, talking photos, voices and music on the sign-in alone. Helpers and direct recipes need the [`heygen` CLI](https://developers.heygen.com/cli); if it is missing, give the link and wait until they say it is installed. Direct `heygen` recipes bill that CLI's own login: use them only when that payer is selected.

**Credits.** Plan for the best result: no cheaper or free swaps, no dropped items, unless asked to save cost. Don't volunteer prices, estimates or usage; `--plan` is for you. A credit limit the person sets: write it once to `.hyperframes/credit-limit.json` as `{"credits": N}`; every paid call then refuses what would go past it, GPT Image and H3 at estimate +10% (`references/heygen.md`) (`--max-credits` only tightens). A step that won't fit (a `--plan` over what is left, or a refused call): say what doesn't, ask before dropping or shrinking it. A refused call names a `billing` command: say why, ask them to run it, then retry.

## The person's audio sources (their standing request; overrides the table and sign-in step for music and SFX)

Get music and sound effects from these sources, in this order. Use the HeyGen catalog or MusicGen only when the person asks for them.

1. **Sounds we compose ourselves.** For UI and motion sounds (whoosh, click, pop, riser, impact, drone, simple tonal bed), write a script in the project, such as `assets/sfx/make_sfx.py` (numpy, written to WAV) or ffmpeg `aevalsrc`, `sine` and `anoisesrc` filters. Keep the script so the sound can be regenerated. These sounds need no credit.
   Tested recipes: whoosh `ffmpeg -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3000,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3" whoosh.wav`; click `ffmpeg -f lavfi -i "sine=f=2000:d=0.04" -af "afade=t=out:st=0:d=0.04" click.wav`; riser `ffmpeg -f lavfi -i "aevalsrc='0.5*sin(2*PI*(200+800*t)*t)':d=1.5" -af "afade=t=in:d=1.2,afade=t=out:st=1.4:d=0.1" riser.wav`.
2. **Openverse** for sound effects and music. No key is needed. Sound effects: `https://api.openverse.org/v1/audio/?q=<word>&license=cc0,by&source=freesound`. Music: the same with `source=jamendo` (CC BY Jamendo tracks only). Download the result's `url` and credit it with its `attribution` field. Do not use `category=`: it returns nothing.
3. **Freesound** directly (`https://freesound.org/apiv2/search/text/?query=<word>&filter=license:"Creative Commons 0"&fields=id,name,username,license,previews&token=$FREESOUND_API_KEY`) when Openverse has no good match. It needs a free API key in `FREESOUND_API_KEY`. Download `previews["preview-hq-mp3"]`; the original file needs OAuth2.
4. **Jamendo** directly (`https://api.jamendo.com/v3.0/tracks/?client_id=$JAMENDO_CLIENT_ID&format=json&limit=10&tags=<mood>&include=licenses&audioformat=mp32`) for more music than Openverse indexes. It needs a free `client_id` in `JAMENDO_CLIENT_ID`. Check `license_ccurl`, and download `audiodownload` when `audiodownload_allowed` is true, otherwise `audio`.

Licences: prefer CC0 and CC BY. Most Jamendo tracks are NonCommercial (BY-NC). Use one only when the video is non-commercial and the person agrees. Credit every non-CC0 file in `CREDITS.md`, as the SFX rules require. When a key is missing, ask the person for it once, then fall back to the next source.

## Looks on real footage

Feedback that footage is dark, flat or dull, should feel retro or printed, needs a face hidden, or needs a reveal is media intent. Inspect the real `<img>`/`<video>`, pick one intent, and follow `references/media-treatments.md`; persist with `npx hyperframes media-treatment`, never a CSS, SVG or `.cube` stand-in.

## Offer once, never add silently

Scan a piece you build or review once for concrete gaps (on-screen text with no voiceover, emoji standing in for icons, placeholder images, silent cuts, 10 s+ with no music, a colour cast) and offer the fixes in one ask. No signal, no suggestion; respect "leave it".

## Where to look

| Task | Read |
| --- | --- |
| Resolve, reuse, adopt, ingest, flags | `references/resolve.md` |
| Grading, LUTs, `grade-compare` | `references/grading.md` |
| Voiceover, music, sound effects, captions, transcription | `references/audio.md` |
| Cut, reframe or transform media; direct `heygen` recipes | `references/operations.md` |
| Treatments, realtime effects, overlays, reveals | `references/media-treatments.md` |
| Install, sign-in, credentials, `--provider`, `--local-only`, RAM ladders | `references/setup-providers.md` |
| `media-use generate`, HeyGen transcription, prices | `references/heygen.md` |
| Fades, gain, ducking, automation, effects, buses on placed tracks | `references/mixing.md` |
| Local commands: grade, cutout, loudness, beats | `references/local.md` |
| Remembered preferences | `references/memory.md` |
