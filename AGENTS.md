# The United Indo — Studio Agent Guidelines (`AGENTS.md`)

This repository is the reusable **The United Indo** multi-episode Remotion + GSAP production studio (`https://github.com/dodepersie/the-united-indo.git`).

Always read `.agents/skills/the-united-indo/SKILL.md` and `BRAND_STYLE_GUIDE.md` before producing or modifying content.

## Studio Architecture

```text
the-united-indo/
  .agents/skills/the-united-indo/SKILL.md   # Master production skill (tracked)
  .agents/skills/antislop-copywriting/SKILL.md # Copywriting hygiene skill only (tracked)
  .github/workflows/render-video.yml        # GitHub Actions cloud rendering workflow (workflow_dispatch)
  AGENTS.md                                  # Studio operating instructions
  BRAND_STYLE_GUIDE.md                       # Locked visual & editorial design tokens
  remotion.config.ts                         # PNG intermediate frames, Rspack config
  src/
    Root.tsx                                 # FootballShort, Thumbnail, Thumbnail9x16, InstagramPoster, InstagramPoster9x16 (+ legacy & Presets)
    MasterComposition.tsx                    # 9:16 120 FPS video composition (+ official 9:16 brand overlay)
    ThumbnailComposition.tsx                 # 4:5 thumbnail still composition (+ official 4:5 brand overlay)
    compositions/PosterComposition.tsx       # 4:5 static Instagram news poster composition (+ official 4:5 brand overlay)
    compositions/Thumbnail9x16Composition.tsx # 9:16 blurred-cover thumbnail/poster extending the centered 4:5 still
    components/                              # Approved visual & GSAP components (preserve)
    scenes/SceneRenderer.tsx                 # 10 editorial scene renderers
    lib/                                     # schema.ts, theme.ts, fonts.ts, assets.ts, countUp.ts
  scripts/
    lib/episode-utils.mjs                    # Episode ID validation, path safety, FFprobe, versioning (v002/v003)
    lib/incremental-utils.mjs                # Scene-aware segment planner, SHA-256 cache, audio/poster cache, FFmpeg concat
    lib/cloud-utils.mjs                      # GitHub CLI, Git safety, bundle packaging, persistent cache helpers
    episode-create.mjs                       # Create isolated episode scaffold
    episode-list.mjs                         # List episodes and output status
    episode-validate.mjs                     # Validate metadata, schema, and local assets
    episode-render.mjs                       # Incremental/segmented renderer (AUTO|FULL|PARTIAL|PREVIEW|POSTER_ONLY, LOCAL|GITHUB)
    episode-thumbnail.mjs                    # Render 1080x1350 4:5 PNG thumbnail
    episode-poster.mjs                       # Render 1080x1350 4:5 PNG static news poster
    cache-inspect.mjs                        # Inspect incremental segment plan, frame savings, and cache storage
    cache-migrate.mjs                        # Inspect/migrate existing video.mp4 keyframes into .render-cache/
    cloud-submit.mjs                         # Package episode assets, upload private Release, dispatch GitHub Actions
    cloud-status.mjs                         # Monitor GitHub Actions run status, duration, and runner usage
    cloud-download.mjs                       # Download GitHub Actions artifact into out/<episode_id>/
    cloud-cleanup.mjs                        # Delete temporary job Release/artifact (preserves persistent render-cache-<id>)
    cloud-cache-sync.mjs                     # Pull/push persistent segment cache Release across runs & PCs
    cloud-verify-bundle.mjs                  # Verify SHA-256 manifest of extracted cloud asset bundle
    cloud-report.mjs                         # Probe rendered outputs and write render-report.json + Step Summary
  templates/                                 # Episode metadata JSON templates
  episodes/<episode_id>/                     # Tracked episode metadata (episode.json, production-prompt.json, sources.json, asset-manifest.json)
  public/shared/                             # Reusable logos, brand overlays (video-overlay-9x16.png, thumbnail-overlay-4x5.png), backdrops, SFX, BGM, fonts
  public/episodes/<episode_id>/              # Ignored per-episode voiceover, images, logos, audio, captions, alignment
  out/<episode_id>/                          # Ignored renders (video.mp4, poster.png, poster-9x16.png, thumbnail.png, thumbnail-9x16.png, captions.srt, credits.txt)
```

## Operating Modes

- **AUTO PRODUCTION & JSON PRODUCTION**: Create a new isolated episode (`npm run episode:create -- --id YYYY-MM-DD-topic-slug`), automatically generate or populate verified metadata and local assets from uploaded narration/images or JSON, validate, and render. Whenever a 9:16 video is requested, automatically generate `video.mp4` (`1080×1920`, native 120 FPS, with `shared/overlays/video-overlay-9x16.png`), the paired 4:5 poster (`poster.png`, `1080×1350`, with `shared/overlays/thumbnail-overlay-4x5.png`), and the 9:16 blurred-cover thumbnail (`poster-9x16.png`, `1080×1920`, centered 4:5 poster with top/bottom blurred from the 4:5 thumbnail photo) inside the same episode output directory by default, unless the user explicitly requests video only (`--video-only`). Supports **LOCAL** (default) and **GITHUB** cloud rendering modes; never silently fall back to local rendering if cloud rendering fails. Do not re-run repository refactoring.
- **REVISION**: Edit only the target episode using **incremental rendering (`AUTO` / `PARTIAL`) by default** — only invalidated segments and crossing 0.25s transitions are re-rendered, while unchanged segments, continuous master WAV audio, and unchanged 4:5 poster are reused from `.render-cache/<episode_id>/`. Existing renders in `out/<episode_id>/` are never overwritten by default — revisions auto-version into `out/<episode_id>/revisions/v002/`, `v003/`, ... and update `latest-revision.json`. Never silently fall back to a full render if required cache is missing.
- **POSTER**: Render a static 4:5 editorial image via `npm run episode:poster -- --id <episode_id>` with no narration required.
- **REFACTOR**: Only when explicitly requested.

## Tested Studio Commands

```powershell
# Typecheck
npm run typecheck

# Episode lifecycle
npm run episode:create -- --id 2026-12-10-topic-slug
npm run episode:list
npm run episode:validate -- --id 2026-12-10-topic-slug

# Incremental rendering & cache inspection (LOCAL default; AUTO render mode default)
npm run cache:plan -- --id 2026-12-10-topic-slug
npm run cache:migrate -- --id 2026-12-10-topic-slug
npm run episode:render -- --id 2026-12-10-topic-slug                          # AUTO (incremental)
npm run episode:render -- --id 2026-12-10-topic-slug --render-mode=FULL       # Baseline segmented render
npm run episode:render -- --id 2026-12-10-topic-slug --render-mode=PARTIAL    # Strict cache-only partial revision
npm run episode:render -- --id 2026-12-10-topic-slug --render-mode=PREVIEW    # 30 FPS 0.5x revised scene preview
npm run episode:render -- --id 2026-12-10-topic-slug --render-mode=POSTER_ONLY
npm run episode:render -- --id 2026-12-10-topic-slug --video-only
npm run episode:thumbnail -- --id 2026-12-10-topic-slug
npm run episode:poster -- --id 2026-12-10-topic-slug

# GitHub Actions Cloud Rendering + Persistent Cache (requires `gh auth login`)
npm run cloud:submit -- --id 2026-12-10-topic-slug --smoke
npm run cloud:submit -- --id 2026-12-10-topic-slug --render-mode=AUTO
npm run cloud:status -- --run <run_id>
npm run cloud:download -- --run <run_id>
npm run cloud:cleanup -- --run <run_id>
npm run cloud:cache-pull -- --id 2026-12-10-topic-slug

# Optional short validation render or explicit revision (LOCAL)
npm run episode:render -- --id 2026-12-10-topic-slug --frames=0-23
npm run episode:render -- --id 2026-12-10-topic-slug --revision v2
```

## Non-Negotiable Production Rules

1. **Preserve Approved Visual Design**: Do not redesign `src/components/`, typography (`Anton`, `Barlow Condensed`, `Montserrat`, `Inter`), colors (`#DA291C`, `#08090C`, `#FFD43B`), GSAP camera/parallax motion, or safe areas.
2. **Native 120 FPS, Frame-0 9:16 Thumbnail Cover, Official Brand Overlays, Auto 4:5 + 9:16 Blurred Cover & PNG Intermediates**: Default composition `FootballShort` renders at `1080×1920`, native `120 FPS`, `H.264` (`yuv420p`), `AAC`, `CRF 17`, with `Config.setVideoImageFormat("png")`, explicit `--image-format=png`, the 9:16 blurred-cover thumbnail (`Thumbnail9x16Composition`) embedded on **frame 0** (`showThumbnailFrame0 ?? true`) as the native video cover frame, and the official 9:16 brand overlay (`public/shared/overlays/video-overlay-9x16.png`) on video playback frames (frame 1..end). In both **AUTO PRODUCTION** and **JSON PRODUCTION**, `episode:render` automatically renders the paired `1080×1350` 4:5 PNG poster (`InstagramPoster` -> `poster.png`, with `public/shared/overlays/thumbnail-overlay-4x5.png`) AND the `1080×1920` 9:16 blurred-cover thumbnail (`InstagramPoster9x16` -> `poster-9x16.png`, centered 4:5 poster with top/bottom dynamically blurred from that match/news episode's 4:5 thumbnail hero photo) into the same episode output directory by default unless `--video-only` is explicitly requested.
3. **15% Top & Bottom Safe Areas + Official Brand Overlays**: Video content `y=288..1632` (top reserved zone holds only `video-overlay-9x16.png`); 4:5 Thumbnail/Poster content `y=203..1147` (top reserved zone holds only `thumbnail-overlay-4x5.png`). Keep all other text/cards/badges out of the top/bottom 15% zones.
4. **Episode Isolation & Dynamic Data Loading**: Episode IDs must match `YYYY-MM-DD-topic-slug` (lowercase ASCII + hyphens). Every episode stores its own configuration in `episodes/<id>/episode.json` (plus `production-prompt.json`, `sources.json`, `asset-manifest.json`), its local media in `public/episodes/<id>/`, and its renders in `out/<id>/`. Root `video-data.json` is retired — never hardcode a specific episode into `src/`. Compositions default to neutral `templates/episode.template.json` in Studio and load target episode data dynamically via validated `--id` and Remotion `--props`.
5. **Re-rendering Existing Episodes**: Any previous episode can be re-rendered independently with `npm run episode:render -- --id <episode_id>` (or `episode:thumbnail` / `episode:poster`). Existing deliverables in `out/<episode_id>/` are never overwritten by default; re-renders auto-version into `out/<episode_id>/revisions/rev-XXX/` unless `--revision <label>` or `--overwrite` is explicitly passed.
6. **Git Sync Boundary & Cloud Safety**: Git synchronizes code, workflows, scripts, skills, templates, shared assets, and episode configuration (`episodes/<id>/*.json`). Episode media (`public/episodes/`), rendered outputs (`out/`), incremental segment cache (`.render-cache/`), cloud temp bundles/state (`.cloud/`), and Whisper models (`whisper.cpp/*.bin`) are gitignored. Never force-add ignored files, never commit secrets or `.env`, check for oversized Git objects before committing, and never commit/push/force-push automatically.
7. **Cloud Rendering Guardrails (`GITHUB` Mode)**: Standard `ubuntu-latest` hosted runner only, `workflow_dispatch` only (never auto-render on push), max 1 simultaneous render job, 120-minute max timeout, 1-day artifact retention, temporary private GitHub Release asset transport, and zero silent fallback to local rendering on failure. Always run a 5-second smoke test (`--smoke`) before rendering a full episode in the cloud and report actual render duration and runner usage.
8. **Authentic Match Photos, Clear Subject Framing, Official Kit Portraits & Mandatory Count-Up Animation**:
   - **Match photos**: Whenever covering a match, ALWAYS use authentic, verified real photos from THAT exact match (verify date, opponent, kits, caption). NEVER use unclear, random, or unrelated photos.
   - **Clear subject visibility**: Every photo (match photos and portraits) MUST clearly display the main subject — sharp, high-resolution, unobstructed, not overly distant or blurry, and properly framed (`objectPosition`) so the subject's face/head is never cut off.
   - **Player portraits**: For all player cards, ratings, squad grids, and portraits, ALWAYS use official player kit/squad portrait photos from the club's official website (e.g. `manutd.com` or the player's current official club website) — NEVER use in-match action photos.
   - **Dynamic, non-repetitive photos & backgrounds**: NEVER reuse the same Mauricio Pochettino photo (or the same repeated portrait) across episodes, and NEVER default every episode to the same static `shared/backdrops/old-trafford.jpg`. Always source fresh, varied, context-appropriate photos AND dynamic match/news backgrounds (`defaultBackdrop`, `intro.backdropImage`, `poster.backdropImage`, scene `backdrop`) matching the specific match stadium or news story.
   - **Intro & Thumbnail/Poster layout**: NEVER render a top-left red badge (`alertCounter`), red `kicker` badge strip, or mini portrait strip (`supportStrip`) beneath the hero photo. Align the top-left and top-right hero header grids flush (`50px` pill height) with Match Date (`FotMobCalendarIcon`) stacked ABOVE Stadium (`FotMobStadiumIcon`) on the left and competition badge on the right. Render `matchupPill` inside a progressive fluid liquid-glass scoreboard pill badge with the score/`VS` inside a flat upright inner pill badge (NO italic, NO shadow). Always left-align `sourceCredit` below and outside the Card Box with comfortable top spacing (`22px`).
   - **League table (`LeagueTableCard`)**: NEVER render a description/`statusTag` beneath team names.
   - **Fixture card (`MatchFixtureCard`)**: Render date, kick-off time, and stadium as a clean minimalist list with FotMob icons (`FotMobCalendarIcon`, `FotMobClockIcon`, `FotMobStadiumIcon`), never a cramped 3-column grid.
   - **Count-up animation**: Every numeric value or statistic rendered in video scenes (`big-stat`, `player-stats`, `match-stats-comparison`, `player-rating` ratings & `miniStats`, `league-table` M/GD/PTS, and `scoreboard-story` scores in video mode) MUST animate with a deterministic, frame-accurate count-up (`src/lib/countUp.ts`, cubic ease-out, `tabular-nums`). Static 4:5 thumbnails/posters render the final settled value.
   - **FotMob Goal & Assist stacked icons**: Whenever a player scores a goal or provides an assist, ALWAYS show the FotMob-style Goal (football) and/or Assist (boot/cleat) icon badge (`src/components/FotMobContributionBadges.tsx`). When the same player has >1 goal or >1 assist, stack/overlap the icons horizontally.
9. **Copywriting Hygiene (`antislop-copywriting` Only) & Club Naming**: Always apply `.agents/skills/antislop-copywriting/SKILL.md` (**ONLY `antislop-copywriting`** from `miqdadbadjuber/anti-slop` — do not apply `antislop-ui`, `antislop-code`, or `antislop-layoutmobile` to this studio) for all on-screen copy (headlines, badges, kickers, stat labels, summaries, CTAs) so videos never pile up with vague, filler, cliché, or redundant text. **Club Naming (WAJIB):** NEVER write `"MU"`, `"United"`, or `"Man Utd"` — ALWAYS write `"Man United"` (except inside the channel name `"The United Indo"`).
