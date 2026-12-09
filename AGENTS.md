# The United Indo — Studio Agent Guidelines (`AGENTS.md`)

This repository is the reusable **The United Indo** multi-episode Remotion + GSAP production studio (`https://github.com/dodepersie/the-united-indo.git`).

Always read `.agents/skills/the-united-indo/SKILL.md` and `BRAND_STYLE_GUIDE.md` before producing or modifying content.

## Studio Architecture

```text
the-united-indo/
  .agents/skills/the-united-indo/SKILL.md   # Master production skill (tracked)
  .github/workflows/render-video.yml        # GitHub Actions cloud rendering workflow (workflow_dispatch)
  AGENTS.md                                  # Studio operating instructions
  BRAND_STYLE_GUIDE.md                       # Locked visual & editorial design tokens
  remotion.config.ts                         # PNG intermediate frames, Rspack config
  src/
    Root.tsx                                 # FootballShort, Thumbnail, InstagramPoster (+ legacy IDs & Presets)
    MasterComposition.tsx                    # 9:16 120 FPS video composition
    ThumbnailComposition.tsx                 # 4:5 thumbnail still composition
    compositions/PosterComposition.tsx       # 4:5 static Instagram news poster composition
    components/                              # Approved visual & GSAP components (preserve)
    scenes/SceneRenderer.tsx                 # 10 editorial scene renderers
    lib/                                     # schema.ts, theme.ts, fonts.ts, assets.ts
  scripts/
    lib/episode-utils.mjs                    # Episode ID validation, path safety, FFprobe, validation
    episode-create.mjs                       # Create isolated episode scaffold
    episode-list.mjs                         # List episodes and output status
    episode-validate.mjs                     # Validate metadata, schema, and local assets
    episode-render.mjs                       # Render 1080x1920 H.264 MP4 + paired 4:5 poster.png + SRT + credits (LOCAL default / GITHUB mode)
    episode-thumbnail.mjs                    # Render 1080x1350 4:5 PNG thumbnail
    episode-poster.mjs                       # Render 1080x1350 4:5 PNG static news poster
    cloud-submit.mjs                         # Package episode assets, upload private Release, dispatch GitHub Actions
    cloud-status.mjs                         # Monitor GitHub Actions run status, duration, and runner usage
    cloud-download.mjs                       # Download GitHub Actions artifact into out/<episode_id>/
    cloud-cleanup.mjs                        # Delete temporary private Release, tag, artifact, and .cloud/ temp files
    cloud-verify-bundle.mjs                  # Verify SHA-256 manifest of extracted cloud asset bundle
    cloud-report.mjs                         # Probe rendered outputs and write render-report.json + Step Summary
    lib/cloud-utils.mjs                      # GitHub CLI, Git safety, bundle packaging, and run state helpers
  templates/                                 # Episode metadata JSON templates
  episodes/<episode_id>/                     # Tracked episode metadata (episode.json, production-prompt.json, sources.json, asset-manifest.json)
  public/shared/                             # Reusable logos, backdrops, SFX, BGM, fonts
  public/episodes/<episode_id>/              # Ignored per-episode voiceover, images, logos, audio, captions, alignment
  out/<episode_id>/                          # Ignored renders (video.mp4, thumbnail.png, poster.png, captions.srt, credits.txt)
```

## Operating Modes

- **AUTO PRODUCTION & JSON PRODUCTION**: Create a new isolated episode (`npm run episode:create -- --id YYYY-MM-DD-topic-slug`), automatically generate or populate verified metadata and local assets from uploaded narration/images or JSON, validate, and render. Whenever a 9:16 video is requested, automatically generate both `video.mp4` (`1080×1920`, native 120 FPS) and the paired `poster.png` (`1080×1350`, 4:5 PNG via `InstagramPoster`) inside the same episode output directory by default, unless the user explicitly requests video only (`--video-only`). Supports **LOCAL** (default) and **GITHUB** cloud rendering modes; never silently fall back to local rendering if cloud rendering fails. Do not re-run repository refactoring.
- **REVISION**: Edit only the target episode. Existing renders in `out/<episode_id>/` are never overwritten by default — renders auto-version into `out/<episode_id>/revisions/` unless `--revision <label>` or `--overwrite` is explicitly passed.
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

# Rendering (no dev server required; PNG intermediate frames enforced)
# Automatically renders both 9:16 video.mp4 (120 FPS) and paired 4:5 poster.png by default
npm run episode:render -- --id 2026-12-10-topic-slug
npm run episode:render -- --id 2026-12-10-topic-slug --video-only
npm run episode:thumbnail -- --id 2026-12-10-topic-slug
npm run episode:poster -- --id 2026-12-10-topic-slug

# GitHub Actions Cloud Rendering (requires `gh auth login`; LOCAL remains default)
# 1. Recommended 5-second smoke test before full render
npm run cloud:submit -- --id 2026-12-10-topic-slug --smoke
# 2. Full 120 FPS cloud render + automatic 4:5 poster
npm run cloud:submit -- --id 2026-12-10-topic-slug
# 3. Monitor, download, and clean up temporary private Release + artifact
npm run cloud:status -- --run <run_id>
npm run cloud:download -- --run <run_id>
npm run cloud:cleanup -- --run <run_id>

# Optional short validation render or explicit revision (LOCAL)
npm run episode:render -- --id 2026-12-10-topic-slug --frames=0-23
npm run episode:render -- --id 2026-12-10-topic-slug --revision v2
```

## Non-Negotiable Production Rules

1. **Preserve Approved Visual Design**: Do not redesign `src/components/`, typography (`Anton`, `Barlow Condensed`, `Montserrat`, `Inter`), colors (`#DA291C`, `#08090C`, `#FFD43B`), GSAP camera/parallax motion, or safe areas.
2. **Native 120 FPS, Auto 4:5 Poster & PNG Intermediates**: Default composition `FootballShort` renders at `1080×1920`, native `120 FPS`, `H.264` (`yuv420p`), `AAC`, `CRF 17`, with `Config.setVideoImageFormat("png")` and explicit `--image-format=png`. In both **AUTO PRODUCTION** and **JSON PRODUCTION**, `episode:render` automatically renders a paired `1080×1350` 4:5 PNG poster (`InstagramPoster` -> `poster.png`) into the same episode output directory by default unless `--video-only` is explicitly requested.
3. **15% Top & Bottom Safe Areas**: Video `y=288..1632`; Thumbnail/Poster `y=203..1147`. No automatic channel logo or watermark.
4. **Episode Isolation & Dynamic Data Loading**: Episode IDs must match `YYYY-MM-DD-topic-slug` (lowercase ASCII + hyphens). Every episode stores its own configuration in `episodes/<id>/episode.json` (plus `production-prompt.json`, `sources.json`, `asset-manifest.json`), its local media in `public/episodes/<id>/`, and its renders in `out/<id>/`. Root `video-data.json` is retired — never hardcode a specific episode into `src/`. Compositions default to neutral `templates/episode.template.json` in Studio and load target episode data dynamically via validated `--id` and Remotion `--props`.
5. **Re-rendering Existing Episodes**: Any previous episode can be re-rendered independently with `npm run episode:render -- --id <episode_id>` (or `episode:thumbnail` / `episode:poster`). Existing deliverables in `out/<episode_id>/` are never overwritten by default; re-renders auto-version into `out/<episode_id>/revisions/rev-XXX/` unless `--revision <label>` or `--overwrite` is explicitly passed.
6. **Git Sync Boundary & Cloud Safety**: Git synchronizes code, workflows, scripts, skills, templates, shared assets, and episode configuration (`episodes/<id>/*.json`). Episode media (`public/episodes/`), rendered outputs (`out/`), cloud temp bundles/state (`.cloud/`), and Whisper models (`whisper.cpp/*.bin`) are gitignored. Never force-add ignored files, never commit secrets or `.env`, check for oversized Git objects before committing, and never commit/push/force-push automatically.
7. **Cloud Rendering Guardrails (`GITHUB` Mode)**: Standard `ubuntu-latest` hosted runner only, `workflow_dispatch` only (never auto-render on push), max 1 simultaneous render job, 120-minute max timeout, 1-day artifact retention, temporary private GitHub Release asset transport, and zero silent fallback to local rendering on failure. Always run a 5-second smoke test (`--smoke`) before rendering a full episode in the cloud and report actual render duration and runner usage.
