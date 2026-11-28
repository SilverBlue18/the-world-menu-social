---
name: twm-video-router
description: Use at the start of EVERY The World Menu video (new episode, remake, style test, "make a video about <dish>") and whenever choosing a look, a scene treatment, an effect, 3D, maps, sound or music. Routes each video type and each story moment to the right tool among the channel pipeline and the 11 video-in-code repos on ~/Desktop (lemo-opuscar, video-shotcraft, pixelfx, ClaudeAnimationBase, three.js + rapier + postprocessing, Blender MCP, librosa, the shorts-autopilot method, and two prompt collections), and lists the always-on channel rules.
---

# The World Menu: which tool for which video

Study notes from 2026-11-28 (every repo read: READMEs, guides, style index, shot-card index, prompt collections, our own
pipeline). Read this first, then open only the files it points to.

## 0. Always on (every video, no exceptions)
- **Channel**: English narration (Hank, ElevenLabs `6F5Zhi321D3Oq7v1oNT4`), captions = 3–6 word groups at the TOP
  (spoken word in tomato) with the French line under, brand v2 "Fresh editorial" (tomato `#D7263D`, olive `#3E5F3A`,
  cream `#F6F1E7`, charcoal `#2B2B2B`; Playfair 900 + Inter), flat cloche logo, safe zone y 260–1440 and right 150 px
  clear. See `BRAND.md` (CURRENT section) and `CLAUDE.md`.
- **Story** (shorts-autopilot + mentor @TheDeskAtlas): ONE idea per video; paradox hook in the first 2 s (score it with
  `.claude/skills/ig-reel/hookscore.py`, aim ≥ 50, the user decides); present tense, short active sentences; a human
  scene with a real line if the story has one; the hidden "why"; a payoff that says how we know; last line echoes the
  hook. Every fact sourced in `projects/<slug>/RESEARCH.md`. Script + beat table approved before any voice credits.
- **Voice**: one continuous take, 3 seeds (`tools/twm_voice_single.py`), foreign words re-spelled via `say`;
  `tools/voice_qa.py <slug>` MUST show 0 flags before building pictures; `tools/retime_beats.py` after any re-record.
- **One event list** drives picture and sound (`src/<slug>/beats*.json`). The approved animation layer (hook card,
  century timeline, big years, word-synced labels, strike-through, counter, name card, then-vs-now split, end card)
  is in `src/ketchup2d/Ketchup2D.tsx`: reuse it.
- **Show visually** before building (style frames, boards), one question at a time; check frames yourself first.
- **Post** only to YouTube, TikTok, Instagram via Metricool, with the user's explicit OK. Never Facebook.

## 1. Pick the picture treatment (the user chooses; offer 2–3 as frames)
| The video is… | Activate | Notes |
|---|---|---|
| A food story told with objects (default today) | our food-poster 2D: `src/ketchup2d/Art2.tsx` | one big food hero per beat, 3 tones + grain, entrances, life inside. No people, no clip-art scenes. |
| Wants a richer, hand-painted feel | **ClaudeAnimationBase** technique (p5.brush watercolour, paper, boil) — read `ANIMATION_GUIDE.md` §1–6 | NEVER use Clawd (Anthropic's). Render with `CHROME_PATH=…/chromium_headless_shell-1243/…`. GPU-light, avoid heavy watercolour fills in long shots. |
| A process / "how it's made" (fermentation, milling, roasting) | lemo-opuscar `iso-infographic` (demo *From Bean to Cup*), `ipad-sketch` (*From Cherry to Cup*), `instruction-manual`, `assembly-line-diagram`, `sketchnote`, `colored-pencil` | also the recipe motion-graphics prompts in `~/Desktop/awesome-opus5-5-videos` (slugs `ror-fly-880547`, `sarut0bisasuke-069973`). |
| History / old documents / "back then" | lemo `engraving`, `vintage-collage`, `woodcut`, `newsreel`, `silent-film`, `archive-lighttable` | mentor's way = public-domain engravings recoloured in our palette (needs a download OK). Parchment/stamp look was rejected before: recolour, don't age. |
| A dish tied to a culture with a strong craft | China: `ink-wash`, `papercut-red`, `shadow-puppet`; Japan: `ukiyoe`; medieval Europe/spices: `gilded-illumination`, `stained-glass`; Islamic/Persian, Mexico: adapt `papercut-red` (papel picado) | use as an accent scene or the whole film; keep our captions and colours on top. |
| Numbers (tonnes, rankings, prices, "5 million bottles") | lemo `dataviz`, `data-physical`; shotcraft cards `data/chart-live-moves`, `gauge-readout-moves`, `timeline-travel`, component `assets/lib/DigitRoll.tsx` | our counter already exists; DigitRoll is the nicer odometer. |
| Light, playful, kid-friendly dish | lemo `crayon-book`, `midcentury-toon`, `rubber-hose`, `paper-popup`, `memphis-diorama` | ✦ styles (`comic-history`, `manga-panels`, `text-flash-cuts`) need an image generator: not available here. |
| A premium hero object (bottle, jar, spice tin) | 3D: `@remotion/three` + three.js (`~/Desktop/three.js` for reference), `@react-three/postprocessing` (bloom, depth of field, grain), or **Blender MCP** for a high-end render | Blender: open `/Applications/Blender.app` first; MCP is in `.mcp.json` of this repo. |
| Things falling, rolling, stacking, splashing | `@react-three/rapier` physics | Remotion renders out of order: simulate once, record per-frame transforms, play back. |

## 2. Moments inside any video
| Moment | Activate |
|---|---|
| Travel, trade route, "from X to Y" | our `src/ketchup2d/MapArt.tsx` (real coastlines, route + ship, pins). Bigger set pieces: lemo `map-explainer` (3D map), `transit-map`, `satellite-briefing`, `flow-field` (winds/currents). |
| Hook / title / opening 2 s | shotcraft `references/shots/opening/` (`text-as-mask`, `letterspace-materialize`, `stroke-segment-build`, `spotlight-hero-card`) + `typography/` (`lead-word-zoom-assemble`, `marker-underline-title`, `outline-word-fill`). |
| Cuts and transitions | shotcraft `transition/` (`page-turn-transitions`, `circle-match-iris`, `print-texture-transitions`, `transition-hidden-cut`, `line-carry-transition`); lemo DIRECTOR §8: transitions made from the medium (ink spreading, paper fold). |
| Energy / rhythm changes | shotcraft `rhythm/` (`speed-ramp-freeze`, `beat-cut-moves`, `rhythm-interrupt-moves`), `sequences/promo-energy-arc.md`; `camera/` (`crash-zoom-punch`, `depth-layer-moves`). |
| Small effects (steam, fire, sparkle, splash, smoke, confetti, coin) | **pixelfx** (`~/Desktop/pixelfx`, `skills/pixelfx/SKILL.md`): `fire/`, `water/`, `weather/`, `ui/`, `pickups/`, `transitions/`; recolour to the brand; pixel look only as a deliberate accent. |
| Ending / CTA | our EndCard2 (cloche, "Follow for the next dish"); shotcraft `outro/` (`logo-shrink-wordmark-lockup`, `grain-dissolve`). |

## 3. Sound and music
- SFX + ambience: `tools/sfx_samples.py` (Mixkit APPROVED library) placed from the event list (`tools/sound_ketchup.py` is the model). Every visible action has a sound (lemo DIRECTOR §6); two real silences before the turn; at least two J/L-cuts.
- Timing to the voice: **librosa** (installed in `.venv`): onsets for pops and label entrances on stressed syllables; pitch spread can replace the loudness-based "expressive take" score.
- **Music: allowed since 2026-11-28, LIGHT only** (user: "just something light"). A soft bed, no heavy beats, no vocals: `public/<slug>/music.wav`, mixed by `tools/twm_mix.py <slug> --music -20` (≈20 LU under the voice, ducked 6 dB under speech). Sources, in order: an original light score from lemo-opuscar's sampler/pluck (`core/audio/sampler.py`, `pluck.py`; instruments need `sh tools/fetch.sh instruments vsco2ce` ≈70–400 MB and the `deps music` tier: ask before downloading) in an instrument that fits the dish's region (pizzicato, marimba, guitar; guzheng/pipa via pluck for China); or a Mixkit free-license light acoustic track (check licence). NOT shotcraft's bundled BGM (house/hip-hop: too heavy).

## 4. Method references (read when directing)
- `~/Desktop/lemo-opuscar/DIRECTOR.md`: benchmark first, treatment, 4+ camera moves, one signature shot, readability holds (text ≥ letters/15 + 1.5 s), review loop, "failures we saw most" (subject too small, red on red, subtitles over subject).
- `~/Desktop/lemo-opuscar/TECHNIQUE.md`: every frame a pure function of t, one timeline, review loop.
- `~/Desktop/video-shotcraft/references/aesthetic-rules.md`, `final-review.md`, `music-beat-sync.md` (beat grid with librosa, cuts within 3 frames).
- `~/Desktop/opus-video-prompts/README.md` §写法经验: storyboard before code, give structure like a director, a ban-list against template look (particle bursts, RGB split, lens flares, neon glow, bounce easing), deterministic rendering. (No licence: learn, don't copy text.)
- shorts-autopilot skill (`.claude/skills/shorts-autopilot/`, private, gitignored): story beats, chunk/voice lessons, QA.

## 5. Never
- Real stock footage (mentor: looks AI/generic) unless the user asks; code-drawn people/clip-art scenes; Clawd; AI video
  generators; gradient/brass/seal logos; Facebook; posting without OK; text from `opus-video-prompts` copied verbatim;
  anything inside `~/Desktop/studio-secrets` except reading the ElevenLabs key at runtime.
