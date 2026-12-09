# The United Indo — Multi-Episode Production Studio

Reusable **Remotion + GSAP** multi-episode football editorial studio for **The United Indo** — producing native **120 FPS** 9:16 vertical videos (`1080×1920`), dedicated **4:5** thumbnails (`1080×1350`), and static **4:5** Instagram news posters (`1080×1350`) across Windows PCs without hardcoded machine paths.

---

## Locked Visual & Technical Standards

- **Primary Video (`FootballShort`):** `1080 × 1920` (9:16), native `120 FPS`, H.264 MP4 (`yuv420p`), AAC audio, `CRF 17`, PNG intermediate frames (`Config.setVideoImageFormat("png")` + `--image-format=png`).
- **Thumbnail (`Thumbnail`) & Static Poster (`InstagramPoster`):** Dedicated `1080 × 1350` (4:5) PNG stills (not cropped from 9:16), no progress bar, no subtitles, no automatic channel logo/watermark.
- **15% Top & Bottom Safe Areas:**
  - Video 9:16: `288px` top & `288px` bottom reserved for user branding (only full-bleed atmospheric backdrop extends into reserved zones).
  - Thumbnail / Poster 4:5: `203px` top & `203px` bottom reserved for user branding.
- **Global Red Progress Bar:** `#DA291C`, linear `0%` (frame 0) → `100%` (final frame), never resets across scenes.
- **CapCut "Selected Text" Subtitles:** `Montserrat ExtraBold`, active spoken word highlighted in `#FFD43B`, stable layout with zero reflow.
- **Typography & Palette:** `Anton` (headline), `Barlow Condensed` (stats/badges), `Montserrat` (subtitles), `Inter` (supporting text) • `#DA291C`, `#08090C`, `#FFD43B`.
- **Deterministic GSAP Motion:** Scoped `@remotion/gsap` timelines seeked to Remotion frame time, 0.25s scene overlap (zero black frames).

---

## Repository Structure

```text
the-united-indo/
  .agents/skills/the-united-indo/SKILL.md   # Master Antigravity production skill
  AGENTS.md                                  # Studio operating guide
  BRAND_STYLE_GUIDE.md                       # Visual & editorial reference
  remotion.config.ts                         # PNG intermediate frames & bundler config
  src/
    Root.tsx                                 # FootballShort, Thumbnail, InstagramPoster (+ legacy IDs & Presets)
    MasterComposition.tsx                    # 9:16 video composition
    ThumbnailComposition.tsx                 # 4:5 thumbnail still
    compositions/PosterComposition.tsx       # 4:5 static Instagram news poster
    components/                              # Reusable visual & GSAP components
    scenes/SceneRenderer.tsx                 # 10 editorial scene types
    lib/                                     # Typed schema, theme tokens, fonts, asset resolver
  scripts/
    lib/episode-utils.mjs                    # Episode validation, path safety, FFprobe, output versioning
    episode-create.mjs
    episode-list.mjs
    episode-validate.mjs
    episode-render.mjs
    episode-thumbnail.mjs
    episode-poster.mjs
  templates/                                 # JSON templates for new episodes
  episodes/<episode_id>/                     # Tracked episode metadata (episode.json, production-prompt.json, sources.json, asset-manifest.json)
  public/
    shared/                                  # Shared logos, backdrops, SFX, music, fonts
    episodes/<episode_id>/                   # Local per-episode voiceover, images, logos, audio, captions, alignment (gitignored)
  out/<episode_id>/                          # Local renders: video.mp4, thumbnail.png, poster.png, captions.srt, credits.txt (gitignored)
```

---

## Setup on a New Windows PC

Requires **Node.js v20.19+ / v22.13+ / v24+**.

```powershell
git clone https://github.com/dodepersie/the-united-indo.git
cd the-united-indo
npm ci
```

> **Note on Git Sync Across PCs:**
> Git synchronizes tracked source code, scripts, skills, templates, shared assets, and episode metadata (`episodes/<id>/*.json`).
> Git does **not** synchronize ignored episode media (`public/episodes/`) or rendered deliverables (`out/`). To reproduce a prior episode on another PC, copy its media folder or retrieve authorized replacements using its `episodes/<id>/asset-manifest.json`.

*(Optional, once per PC if using local Whisper alignment):*
```powershell
npm run setup:whisper
```

---

## Multi-Episode CLI Workflow

Episode IDs use `YYYY-MM-DD-topic-slug` (lowercase ASCII and hyphens).

### 1. Create a New Isolated Episode
```powershell
npm run episode:create -- --id 2026-12-10-match-preview-example
# Optional flags: --topic match-preview --preset injury-update --title "Custom Title" --fps 120
```

### 2. List Episodes
```powershell
npm run episode:list
npm run episode:list -- --json
```

### 3. Validate Episode Metadata & Assets
```powershell
npm run episode:validate -- --id 2026-12-10-match-preview-example
# For static posters without narration:
npm run episode:validate -- --id 2026-12-10-match-preview-example --mode poster
```

### 4. Render Video, Thumbnail, or Static Poster
No dev server (`npm run dev`) is required for rendering. Existing outputs are **never overwritten by default** — re-running a render automatically saves into `out/<episode_id>/revisions/rev-001/` unless `--revision <label>` or `--overwrite` is passed.

```powershell
# Render 1080x1920 120 FPS MP4 + captions.srt + credits.txt
npm run episode:render -- --id 2026-12-10-match-preview-example

# Short validation render (e.g. first 24 frames)
npm run episode:render -- --id 2026-12-10-match-preview-example --frames=0-23

# Render named revision
npm run episode:render -- --id 2026-12-10-match-preview-example --revision v2

# Render dedicated 4:5 thumbnail (1080x1350 PNG)
npm run episode:thumbnail -- --id 2026-12-10-match-preview-example

# Render dedicated 4:5 static Instagram news poster (1080x1350 PNG, no narration required)
npm run episode:poster -- --id 2026-12-10-match-preview-example
```

### 5. Interactive Studio Preview (Optional)
```powershell
npm run dev
```

---

## Compositions

| Composition ID | Dimensions | Format | Purpose |
| --- | --- | --- | --- |
| `FootballShort` | `1080×1920` | 120 FPS MP4 | Canonical multi-episode 9:16 vertical video |
| `Thumbnail` | `1080×1350` | PNG Still | Dedicated 4:5 video thumbnail |
| `InstagramPoster` | `1080×1350` | PNG Still | Static 4:5 editorial news poster (no audio required) |
| `TheUnitedIndoMaster` | `1080×1920` | MP4 | Legacy root `video-data.json` compatibility |
| `TheUnitedIndoThumbnail` | `1080×1350` | PNG Still | Legacy root `video-data.json` thumbnail |
| `Presets/*` | `1080×1920` | Preview | Built-in style presets (`InjuryUpdate`, `NewsStory`, `PlayerRatings`) |

---

## Supported Scene Types (`episode.json`)

| `type` | Visual Purpose |
| --- | --- |
| `hero-story` | Hero photo + optional top crest scoreboard + secondary wipe + alert banner |
| `big-stat` | Large dramatic stat callout + supporting photo |
| `player-spotlight` | Single 3D player portrait card + status badge |
| `player-grid` | Multi-player 3D grid (`two-col`, `three-col`, `two-by-two`) with staggered `revealAtSec` |
| `player-rating` | FotMob-style player rating card with count-up, tier color, POTM glow, mini-stats |
| `news-quote` | Editorial media card (publisher pill, date, kicker, headline, summary) |
| `player-stats` | Sequential stat rows revealed at `revealAtSec` without layout shift |
| `tactical-pitch` | 3D tilted tactical pitch with 11 position markers (`available` / `concern` / `out`) |
| `match-fixture` | Fixture card with competition logo, transparent crests, 3D VS emblem, WIB kickoff & venue |
| `scoreboard-story` | Animated scoreboard with pulse + kinetic headline |
