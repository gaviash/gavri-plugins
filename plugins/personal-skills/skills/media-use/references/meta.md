# Ownership matrix, usage stats

Maintainer-facing reference. Nothing here changes how you resolve or operate on media.

## What it owns (the gaps HyperFrames leaves)

HyperFrames owns media _playback_; media-use owns everything else. Each row is enforced by `packages/cli/src/media-use/lib/coverage.test.mjs` so the claim can't rot.

| HyperFrames gap                            | media-use owns it via                                                                                                                                                                                                                                                                                          |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audio-only, no image/icon                  | `resolve --type image\|icon` (heygen asset search)                                                                                                                                                                                                                                                             |
| No third-party brand logos                 | `resolve --type logo` (theSVG → GitHub org avatar → domain favicon)                                                                                                                                                                                                                                            |
| No voice / audio generation                | `resolve --type voice` (HeyGen TTS via `generate`, HyperFrames credits; optional local Kokoro) + the audio engine (`audio/scripts/audio.mjs`)                                                                                                                                                                  |
| Scattered/duplicated audio engine          | one consolidated engine under `audio/` (hyperframes-media retired)                                                                                                                                                                                                                                             |
| No agent media-ops (cut/reframe/transform) | `references/operations.md` + `resolve --from` to register outputs                                                                                                                                                                                                                                              |
| No transcript-driven cutting               | `scripts/transcript-cut.mjs` compiles word-timestamp edits into cut lists                                                                                                                                                                                                                                      |
| No auto-duck / publish loudness            | `scripts/audio-duck.mjs` + `references/operations.md` loudnorm/sidechain recipes                                                                                                                                                                                                                               |
| No cross-project memory                    | global content-addressed cache + auto-promote (`~/.media`)                                                                                                                                                                                                                                                     |
| Grade recipes and LUT freezing             | `resolve --type grade` emits a paste-ready recipe and `resolve --type lut` freezes validated `.cube` files; direct element analysis/authoring lives in `hyperframes media-treatment`                                                                                                                           |
| No image generation                        | `media-use generate --type image` (HeyGen); `resolve --type image` falls back on a catalog miss to RAM-graded local mflux (FLUX), then codex `image_gen`                                                                                                                                                       |
| No video generation                        | `media-use generate --type avatar\|video\|lipsync\|cutout` (HeyGen, HyperFrames sign-in); `resolve --type video` — Avatar 6 via `generate` with the person's `--avatar-id` (credits), local LTX fallback (`videogen` ladder); translate and clipping stay direct `heygen` recipes (`references/operations.md`) |
| Weak local-model defaults                  | HeyGen through the HyperFrames sign-in (`generate`, which `resolve` also uses for voice and video; its search uses the `heygen` helper); local open-source tools as fallbacks (`references/setup-providers.md`)                                                                                                |

## Usage stats

Use `resolve --stats` for a local, shareable report over the current project's `.media/` manifest, the global `~/.media/` cache, and local resolve misses. Human output is compact; add `--json` for a single machine-readable object, and `--days N` to window timestamped records.

```bash
npx hyperframes media-use resolve --stats --project . --days 7
# media-use stats
# total resolves: 12
# misses: 2
# hit rate: 86%
```

