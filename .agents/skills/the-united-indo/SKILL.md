---
name: the-united-indo
description: Refactor and operate The United Indo Remotion and GSAP studio. Use for multi-episode migration, football videos, authentic asset research, Indonesian voice-over editing, 120 FPS renders, 4:5 thumbnails, and static news posters. Preserve approved designs and isolate every episode.
---

# The United Indo — Master Production Skill

## 1. Scope and activation

This workspace is the reusable The United Indo football editorial studio. The repository is `https://github.com/dodepersie/the-united-indo.git`. It must work on Windows and across PCs without absolute paths or dependence on one machine's Antigravity scratch folder.

ChatGPT handles research for editorial scripts and Indonesian ElevenLabs narration. Antigravity handles technical editing, asset research, synchronization and rendering. Do not rewrite or synthesize narration unless explicitly requested. Treat the current production prompt as episode-specific direction; preserve the permanent rules below and flag material conflicts instead of silently changing them.

Choose the mode from the user's request:

- **REFACTOR**: only when explicitly asked to migrate, refactor or initialize the multi-episode architecture. Never repeat migration on each production request.
- **AUTO PRODUCTION**: create a new episode directly from the user's topic, editorial brief, uploaded narration, and/or uploaded images by automatically generating the verified episode configuration (`episodes/<id>/episode.json`, `sources.json`, `asset-manifest.json`) and retrieving any remaining authentic assets in the existing studio. Automatically generates the 9:16 video (`video.mp4`, 1080×1920, native 120 FPS, with `shared/overlays/video-overlay-9x16.png`), the paired 4:5 poster/thumbnail (`poster.png`, 1080×1350 PNG, with `shared/overlays/thumbnail-overlay-4x5.png`), and the 9:16 blurred-cover thumbnail (`poster-9x16.png`, 1080×1920 PNG, centered 4:5 thumbnail with top/bottom blurred from the 4:5 thumbnail photo) by default unless the user explicitly requests video only.
- **JSON PRODUCTION**: create a new episode from the user's supplied episode JSON and uploaded audio, using the existing studio. Automatically generates the 9:16 video (`video.mp4`, 1080×1920, native 120 FPS, with `shared/overlays/video-overlay-9x16.png`), the paired 4:5 poster/thumbnail (`poster.png`, 1080×1350 PNG, with `shared/overlays/thumbnail-overlay-4x5.png`), and the 9:16 blurred-cover thumbnail (`poster-9x16.png`, 1080×1920 PNG) by default unless the user explicitly requests video only. If architecture is missing, report it and perform migration only when authorized; do not silently replace the project.
- **REVISION**: edit the named episode only using **incremental rendering (`AUTO` / `PARTIAL`) by default** so only affected segments and crossing transitions are re-rendered while unchanged segments, master audio, and poster are reused from `.render-cache/<episode_id>/`. Support natural-language revision requests (e.g., "ganti foto di scene 3", "revisi headline intro", "perbaiki subtitle menit 0:45", "revisi poster saja") without requiring the user to specify frame numbers manually. Never repeat factual research, regenerate existing voice-over, or redo subtitle alignment unless the audio changed. Preserve prior deliverables via non-destructive versioning (`out/<id>/revisions/v002/`, `v003/`, ...).
- **POSTER**: render a static 4:5 editorial image (`poster.png`, 1080×1350 with `thumbnail-overlay-4x5.png`) plus its paired 9:16 blurred-cover thumbnail (`poster-9x16.png`, 1080×1920), with no narration required.

Rendering target modes (applies to AUTO PRODUCTION, JSON PRODUCTION, and REVISION):
- **LOCAL (default)**: renders on the current machine using `npm run episode:render -- --id <episode_id>` (`--mode=local`). Keep `LOCAL` as the default until GitHub Actions cloud rendering has been successfully tested end-to-end.
- **GITHUB (cloud)**: renders on GitHub Actions (`ubuntu-latest`, `.github/workflows/render-video.yml`) using `npm run cloud:submit -- --id <episode_id>` (or `npm run episode:render -- --id <episode_id> --mode=github`). Triggered when the user asks in natural language to render in the cloud / GitHub Actions (e.g. "render di cloud", "render via GitHub Actions", "smoke test cloud", "cek status cloud", "download hasil cloud", "cleanup cloud"). **Never silently fall back to local rendering** if GitHub cloud rendering fails or is blocked — report the exact blocker and stop. Neither mode requires `npm run dev`.

Always inspect relevant existing source, AGENTS.md, skills, package scripts and brand settings first. Reuse the approved studio. If another existing skill is present, preserve its non-conflicting project-specific requirements. Do not create a second Remotion project inside the existing one.

## 2. REFACTOR — one-time multi-episode migration

### Inspection and protection

1. Check Git status, branch, remote, package.json, package-lock.json, Remotion configuration, component tree, assets and existing render commands. Preserve uncommitted changes. Never reset, stash, clean, force-push or rewrite Git history without explicit permission.
2. Identify actual reusable components, legacy episodes and tracked versus local files. Do not assume that media ignored on another PC is available here.
3. Record an inventory and migration plan. Use non-destructive copies for initial migration; validate references and working renders before any cleanup. Do not delete original assets or renders as part of migration.
4. Preserve the approved visual identity, GSAP integration, typography, layouts, SFX, subtitle system, cinematic camera and all working compositions. Do not redesign or downgrade them.

### Target architecture

Adapt names to the existing project where necessary; avoid duplicating working modules.

```text
the-united-indo/
  .agents/skills/the-united-indo/SKILL.md
  AGENTS.md
  README.md
  package.json
  package-lock.json
  remotion.config.ts
  tsconfig.json
  .gitignore
  .env.example
  src/
    components/
    compositions/
    animations/
    config/
    utils/
  scripts/
  templates/
  episodes/<episode_id>/
    episode.json
    production-prompt.json
    sources.json
    asset-manifest.json
  public/
    shared/
      logos/
      overlays/
        video-overlay-9x16.png
        thumbnail-overlay-4x5.png
      fonts/
      sfx/
      music/
    episodes/<episode_id>/
      voiceover.mp3
      images/
      logos/
      audio/
      captions.json
      alignment.json
  out/<episode_id>/
    video.mp4
    poster.png
    poster-9x16.png
    thumbnail.png
    thumbnail-9x16.png
    captions.srt
    credits.txt
```

Episode IDs use `YYYY-MM-DD-topic-slug` (local publication date), lowercase ASCII and hyphens. Validate IDs and resolve paths under their intended root; reject traversal and collisions. If an ID exists, create a distinct ID for new content or explicitly select revision mode. Never overwrite existing episode assets or output by default. Use a revision suffix or revision subfolder for revised renders.

Keep metadata and source references separate from large media. Use relative project paths and Remotion `staticFile()` for public media. Reuse appropriately licensed shared assets. Avoid hardcoded per-episode data in shared source. Pass validated, typed episode props to reusable compositions; derive actual duration from narration metadata using `calculateMetadata` or an equivalent verified mechanism. New episodes should require configuration and assets, not edits to shared components, except for justified new reusable capabilities. Preserve existing composition IDs where practical; default IDs: `FootballShort`, `Thumbnail`, `InstagramPoster`.

Migrate only actual legacy content available in this clone. Copy legacy media, move references to the appropriate episode data, preserve output files and document missing media. Do not fabricate legacy episodes or claim a full migration if office PC lacks ignored media from home. Keep old configurations compatible where practical.

### Working cross-platform commands

Implement and test actual package scripts (not only README examples), adapting existing scripts where possible:

```sh
npm run episode:create -- --id <episode_id>
npm run episode:list
npm run episode:validate -- --id <episode_id>
npm run episode:render -- --id <episode_id>
npm run episode:thumbnail -- --id <episode_id>
npm run episode:poster -- --id <episode_id>
```

Use Node-based scripts, Windows-safe path handling and installed Remotion CLI/API. Support spaces in project paths, propagate failures, validate required assets, and avoid reliance on a dev server. `npm ci` is needed on a new clone or after dependency changes, not before every episode. Check dependency compatibility and retain the lockfile. Install missing dependencies only when needed. Do not require `npm run dev` for rendering.

### Git and documentation

Track reusable code, scripts, skills, safe configuration, lockfile and authorized shared assets. Track episode metadata only if it contains no secrets, sensitive information or restricted media. Use `.env.example` with placeholder names only. Keep credentials in local environment variables; never print or commit API keys.

Merge the following exclusions into `.gitignore`, retaining existing project-specific rules:

```gitignore
node_modules/
out/
dist/
.render-cache/
.cloud/
.cache/
.tmp/
.env
.env.*
!.env.example
*.log
public/episodes/
public/downloads/
public/generated/
whisper.cpp/ggml-*.bin
whisper.cpp/*.bin
whisper.cpp/models/*.bin
whisper.cpp/build/
Thumbs.db
.DS_Store
```

Ignore unauthorized or bulky shared media individually; retain source manifests or retrieval instructions. A private repository is not a license to redistribute copyrighted media. `.gitignore` does not untrack files already committed: inspect the index, report problematic tracked media or secrets and propose selective remediation. Do not rewrite history or silently remove tracked files. If a secret was committed, alert the user to rotate it. Do not commit or push automatically. Update README, AGENTS.md and this skill with the actual architecture and tested commands. Ensure Git tracks the workspace skill even if broader ignore rules exist.

Explain that Git synchronizes tracked source/metadata, not ignored audio, photos or renders. Those must be copied or retrieved separately, with permission. A previous episode is reproducible only if its assets are available; report missing files and use its manifest to retrieve legitimate replacements when appropriate.

### Migration verification

Run TypeScript checks and existing tests, load compositions, verify two isolated test episodes, validate create/list/render commands, perform a short test render, verify old outputs unchanged, inspect Git diff. Clean only temporary fixtures created by this task. Report created/modified files, migrated episodes, missing assets, verified commands, test results and remaining issues. Do not generate a news video during migration unless separately requested. Leave commit/push to the user.

## 3. PRODUCTION — every new video (AUTO PRODUCTION & JSON PRODUCTION)

Both **AUTO PRODUCTION** and **JSON PRODUCTION** follow this workflow and **automatically generate the 9:16 video (`video.mp4`, `1080×1920`, native 120 FPS, with official 9:16 brand overlay), the paired 4:5 poster/thumbnail (`poster.png`, `1080×1350` PNG, with official 4:5 brand overlay), and the 9:16 blurred-cover thumbnail (`poster-9x16.png`, `1080×1920` PNG) inside the same episode output directory (`out/<episode_id>/`) by default**, unless the user explicitly requests video only (pass `--video-only` to `episode:render`).

1. Read the episode brief/JSON, detect the uploaded ElevenLabs audio (MP3/WAV/M4A/AAC) and check current project configuration. If multiple audio files are ambiguous, do not guess. If no narration is present, do not synthesize one; report the missing input.
2. Create an isolated episode with unique ID. Save the actual prompt, sources, manifests and typed episode props. Keep previous episodes and outputs untouched.
3. Verify material match facts, names, dates, transfers and source attribution. Use authoritative, current sources; clearly distinguish confirmed facts, rumors, opinions, predictions and archives. Do not silently invent data or URLs. Flag conflicts with recorded narration; do not silently change the audio.
4. Independently retrieve authorized photographs, crests, competition logos, music and SFX. No routine manual image uploads required. Use user-provided assets if explicitly requested.
5. Measure narration using FFprobe or equivalent; build actual word-level alignment and scene timing from the audio. No guessed timing. Build the visual sequence from spoken cues.
6. Implement the episode using the approved reusable design, then **STOP at the Mandatory Visual Preview Gate (WAJIB)**: render the 4:5 thumbnail, 9:16 blurred cover, and keyframe preview stills for every scene, inspect them visually, fix any layout/framing/stat issues, and present the visual preview artifact to the user for review and revisions **before** starting any full 120 FPS MP4 render so render time is never wasted.
7. **Mandatory Pre-Render Segment Report (WAJIB):** Once the user approves the preview (or requests a revision render), check the incremental render plan (`npm run cache:plan -- --id <episode_id>`) and explicitly report to the user **how many total segments** the video has and **how many segments will be rendered vs. reused** (plus total frame count) right before launching the render. Then render the 9:16 video (`video.mp4`, with `shared/overlays/video-overlay-9x16.png`) and automatically render both the paired 4:5 poster/thumbnail (`poster.png`, with `shared/overlays/thumbnail-overlay-4x5.png`) and the 9:16 blurred-cover thumbnail (`poster-9x16.png`, centered 4:5 + blurred top/bottom from the 4:5 thumbnail photo) into the same episode directory (unless the user explicitly requested video only). Verify all outputs. Do not stop after generating code or a website.
8. Return output paths (`video.mp4`, `poster.png`, and `poster-9x16.png` unless video-only), resolution/FPS/duration, credits, verified QA and any blockers. Do not claim a render or retrieval succeeded without checking the actual files.

Supported topics: match preview, post-match review, player ratings, tactical analysis, transfer rumors and confirmations, injury updates, manager interviews, breaking news, historical football facts, and static Instagram news posters. Do not hardcode one match as the default content of the studio.

## 4. Asset research and provenance

- **Match photos (strictly real photos from that exact match)**: Whenever an episode covers a match, ALWAYS retrieve and use authentic, real photographs from THAT exact match/event. Verify player identity, opponent, kits, stadium, original caption, and date. **NEVER use unclear, random, unrelated, generic stock, or unverified photos** to represent a match. For injuries, use the actual incident only when safely and legitimately available; otherwise use official club imagery. Label archive images when context might be misleading.
- **Subject clarity & framing (WAJIB subjek terlihat jelas & proper HD)**: Every photograph (both match photos, club figures/owners/managers, and player portraits) MUST be sharp, proper football-context HD imagery, unobstructed, well-lit, visually inspected before rendering, and free of baked-in news banners/text overlays or washed-out amateur crops. Tune `objectPosition` so faces/heads are never clipped.
- **Dynamic, non-repetitive photos & backgrounds (WAJIB foto & background dinamis sesuai match/berita — jangan repetitif)**: Never reuse the same Mauricio Pochettino photo (or the same stock manager/player portrait) over and over across episodes, intros, or thumbnails, and **NEVER default every episode to the same static `shared/backdrops/old-trafford.jpg` backdrop**. Always source fresh, varied, context-specific photographs AND a **dynamic background (`defaultBackdrop`, `intro.backdropImage`, `poster.backdropImage`, per-scene `backdrop`) matching that exact match or news story** (e.g., the actual away/home match stadium and matchday atmosphere for match episodes, or relevant club/press conference/training/event atmosphere for transfer, injury, and breaking news stories). The 9:16 thumbnail's blurred top/bottom backdrop must also stay dynamic per episode by deriving directly from that episode's 4:5 thumbnail hero photo (`heroPhoto`, or explicit `poster.blurBackdropImage`).
- **Player photos (strictly current-season official club website studio portraits — NEVER in-match action or zoomed-in tiny headshots)**: Every named player/coach must be shown at the spoken name cue. For all player cards, portraits, ratings, squad grids, availability updates, and intro/outro portraits, **ALWAYS use the current-season official player kit/squad studio portrait photo from the club's official website** (e.g., `manutd.com` full uncropped `scoreplay.io` portrait `?fmt=jpg&w=900` — NEVER `w=1200&h=630` `og:image` crops — and for opponent players/transfer targets, scrape/use their current official club website first-team squad page such as `nottinghamforest.co.uk/teams/mens-first-team` rather than tiny zoomed-in FotMob headshots or wrong-season jerseys). Normalize multi-player grid portraits (especially opponent cards) to a uniform vertical portrait canvas (`900×1226`), matching head scale, aligned eye-line, and centered horizontal face framing so all cards in a 3-column grid look balanced and symmetrical. **DO NOT use in-match action photos** for player portraits/cards unless the user explicitly asks for an in-match shot for a specific moment. For defensive/conceded-goals `big-stat` visuals, prefer authentic current-season HD on-pitch goalkeeper/defender matchday photography (e.g., Senne Lammens in current-season kit from `manutd.com`) rather than generic tunnel shots. For transfer targets, use their actual current club official kit portrait rather than a fabricated United jersey. Do not generate fake faces, fabricated match action, fake goal celebrations, fake shot maps or synthetic commentary.
- Retrieve official full-color current club crests as transparent PNG (including opponent teams). Prefer official competition logo suitable for dark backgrounds instead of generic text badges. Preserve authentic logo details; convert authorized SVGs to transparent PNG when appropriate. Verify real alpha, not checkerboard/white rectangles.
- Retrieve authorized fonts, SFX and music; never strip watermarks or bypass access restrictions. Official publication does not itself grant reuse rights. If no suitably authorized image is obtainable, report the limitation, use a truthful licensed alternative or a neutral graphic rather than a misleading photo. Ask for a specific authorized asset only when necessary.
- Save assets locally, do not rely on hotlinks. Record original source page URL, asset path, source/creator credit, date, verification and usage permission in `asset-manifest.json`. No invented attribution. Put source credit in graphics/credits where appropriate; never add spoken source names to the original audio.

## 5. Brand and editorial design

Preserve the approved The United Indo master layout and components. Prefer existing approved tokens over unnecessary redesign. Default palette: primary red `#DA291C`, background `#08090C`, white `#FFFFFF`, highlight yellow `#FFD43B`, muted `#A1A1AA`. Default fonts: Anton (headline), Barlow Condensed ExtraBold (statistics), Montserrat ExtraBold (subtitles), Inter (supporting text). Use locally available licensed fonts and stable fallbacks; verify actual loading.

Use cinematic sports editorial visuals, dark photographic atmosphere, white/yellow condensed headlines, restrained red rounded borders, clean contrast, purposeful typography and readable mobile layouts. No AI-slop aesthetics, generic slideshows, unnecessary badges, excessive glow, irrelevant photo grids, or random layout changes.

- **Official Brand Overlays & Frame-0 Video Cover (WAJIB)**:
  - **Frame 0 Video Thumbnail Cover (`MasterComposition.tsx`)**: Frame 0 (`from={0}, durationInFrames={1}`, enabled by default via `config.showThumbnailFrame0 ?? true`) ALWAYS renders the **9:16 blurred-cover thumbnail (`Thumbnail9x16Composition`)** — complete with Overlay 2 (`thumbnail-overlay-4x5.png`) and dynamic blurred match/news photo top & bottom — without progress bar, subtitles, or duplicate Overlay 1, so `video.mp4` natively displays the 9:16 thumbnail as its video cover across platforms. Normal video playback (`CinematicIntro` + Overlay 1 + progress bar + captions) starts cleanly at frame 1 while audio stays locked from frame 0.
  - **Video 9:16 (`FootballShort` / `MasterComposition.tsx`, frame 1..end)**: ALWAYS apply the transparent PNG brand overlay `public/shared/overlays/video-overlay-9x16.png` (`1080×1920`, logo positioned cleanly in the top safe zone `y=130..228`) on top of video playback frames (`BRAND_OVERLAYS.video9x16`, enabled by default via `config.showBrandOverlay ?? true`).
  - **Thumbnail & Poster 4:5 (`Thumbnail` / `InstagramPoster`)**: ALWAYS apply the transparent PNG brand overlay `public/shared/overlays/thumbnail-overlay-4x5.png` (`1080×1350`, logo positioned cleanly in the top safe zone `y=58..156`) on top of every 4:5 thumbnail/poster (`BRAND_OVERLAYS.thumbnail4x5`, enabled by default via `config.showBrandOverlay ?? true`).
  - **Do NOT place any other text, badges, or cards** inside the top/bottom 15% safe zones so the official overlays remain completely clean and unobstructed.

- **Copywriting hygiene (`antislop-copywriting` ONLY) & club naming**: Always read and apply `.agents/skills/antislop-copywriting/SKILL.md` (from `miqdadbadjuber/anti-slop`) — **ONLY `antislop-copywriting`**, not the other antislop UI/layout/code modules — for every on-screen text slot (headlines, kickers, subheadlines, badges, stat labels, alert banners, summaries, captions, CTAs). Keep copy concise, concrete, factual, and scannable so video frames never pile up with unclear filler, AI buzzwords, significance inflation, em-dash padding, or redundant text. **Club name rule (WAJIB):** NEVER refer to Manchester United as `"MU"`, `"United"`, or `"Man Utd"` in any on-screen text, headline, stat label, scoreboard, or summary — **ALWAYS use `"Man United"`** (except in the channel brand name `"The United Indo"`).
- Intro & Thumbnail/Poster: 1–2 seconds, narration starts immediately, strong topic-specific headline, balanced authentic dynamic hero photo (never reuse the same Mauricio Pochettino photo repeatedly), competition logo, and relevant matchup scoreboard where appropriate. **Breaking news / non-match rule (WAJIB):** For breaking news, rumors, or non-match editorial topics (not a match preview/review), **omit match-specific pills (`heroDate`, `heroStadium`, and `competitionBadge` / `MW <N>`)** from Intro and 4:5/9:16 Thumbnail/Poster so the news card stays clean and clearly distinct from match episodes. **NEVER place a top-left red badge (`alertCounter`, e.g. `"1v19"`, `"18v19"`)**, **NEVER render a red `kicker` badge strip**, and **NEVER render mini portrait strip cards (`supportStrip`)** beneath the hero photo on Intro or Thumbnail/Poster. For match episodes, align the top-left and top-right photo header grids flush on the same top edge & pill height (`50px`): on the left stack **Match Date (`FotMobCalendarIcon`) ABOVE Stadium (`FotMobStadiumIcon`)** as two generously sized separate pills (`heroDate` + `heroStadium`), aligned flush with the top-right competition badge. Render the **matchup (`matchupPill`) inside a progressive fluid liquid-glass scoreboard pill badge**, with the **score (or `VS`) inside its own flat inner pill badge WITHOUT italic and WITHOUT shadow** (`fontStyle: "normal"`, `boxShadow: "none"`, `textShadow: "none"`, `tabular-nums`).
- **Source Attribution Placement (Thumbnail vs Video — WAJIB)**:
  - **NEVER display `"Source: ..."` on 4:5 thumbnails/posters (`poster.png`, `thumbnail.png`) or 9:16 Frame-0 covers (`poster-9x16.png`, `thumbnail-9x16.png`)** — keep all thumbnails and covers completely clean without source footer text.
  - **Once video playback starts (Frame 1..end — Intro in video mode & ALL editorial scenes)**, `sourceCredit` ALWAYS renders pinned at the **bottom-left of the video screen** (`VideoScreenSourceCredit` in `src/lib/liquidGlass.tsx`, `left: 56px, bottom: 72px`, outside 3D camera transforms) — never below individual cards inside the video, and never as an extra media badge inside card headers.
- **Unified Progressive Fluid Liquid-Glass System (`src/lib/liquidGlass.tsx`) & Pill Badge Hygiene**:
  - All scoreboards (`TeamCrestRow`, `AnimatedScoreboard`), league tables (`LeagueTableCard`), match stats comparisons (`MatchStatsComparisonCard`), player stats (`PlayerStatsCard`), big-stat panels (`BigStatView`), top editorial pill badges (`EditorialBadge`, `SquadAvailabilityGrid`, `InjuryStatusCard`), and Outro matchup pill & Question Card use the unified **progressive fluid liquid-glass blur** (`blur(26px) saturate(190%)`, translucent gradient, edge-to-edge top specular sheen) matched to `CinematicIntro`.
  - **Scoreboard & Venue Rules**: Inner score pills are ALWAYS flat upright red pills with pure score numbers only (e.g. `"2 - 1"`, NEVER embed `"HT"` inside the score pill — display period context like `"BABAK PERTAMA"` clearly in the header/subtitle). `AnimatedScoreboard` ALWAYS renders `FotMobStadiumIcon` to the left of the stadium name. In `ScoreboardStoryView`, render the bottom headline panel as a sleek **dark obsidian glass card** with a thin top crimson accent bar (`COLORS.primary`) and clean 2-line Anton typography (white line 1 + highlight yellow line 2, no yellow-bordered capsule pill).
  - **Pill Badge Hygiene (WAJIB)**: **NEVER render red or colored circular indicator dots** inside any pill badge or footer bar. **NEVER append stadium names** into generic top pill badges (use concise labels like `"STATISTIK LAGA"`, `"REKOR PREMIER LEAGUE"`). Always apply generous **`margin-bottom`** (`10–14px`) beneath every top pill badge above headlines or cards.
- **Unified Intro-Style Merged Cards (`HeroStoryView`, `NewsQuoteView`, `PlayerReveal` + `InjuryStatusCard`)**:
  - Whenever a photo accompanies news, quotes, pundit analysis, alerts, or player spotlights, **ALWAYS merge the photo box and editorial/info box into ONE unified Intro-style rounded card** (`borderRadius: 28`, photo fading seamlessly into `#0A0B10`) — NEVER stack separate split boxes with a gap or thick `borderLeft`.
  - Keep cards ultra-clean: omit dates, redundant media badges (e.g., `"Laporan Daily Mail"`, `"Sky Sports"`, `"Studio Sky Sports"`, `"Manchester Evening News"`), jersey numbers (`#3 • RB`, `(#17)`), redundant kickers when a scoreboard already sits above the card, and sub-label filler under big stats (`BigStatView`). Credit outlets via `sourceCredit` (bottom-left of video screen).
  - On `PlayerReveal` / `InjuryStatusCard`, place the **club crest cleanly to the left of the player name** (never floating in the top-left corner of the photo), and style the rating/status badge as a progressive liquid-glass pill without a dot.
- **Player Grids (`SquadAvailabilityGrid`)**:
  - Render the top `headerBadge` as a high-contrast progressive liquid-glass pill (no dot, generous `margin-bottom`).
  - Keep every player card photo unobstructed: **NEVER render top status pills (`32' GOL`, `53' ASSIST`, etc.) or position tags (`DEF`, `RB`, `CAM`, `LW`) over player portraits**, and **NEVER render detail subtext beneath player names**.
  - **Auto-scaling long player names (WAJIB):** Never allow long names (e.g. `"LISANDRO MARTINEZ"`, `"MORGAN GIBBS-WHITE"`) to clip/overflow in 3-column grids. Auto-scale the headline font size by character count (`>= 17` chars `28px`, `>= 15` chars `31px`, `>= 13` chars `34px`, default `38px`) with `overflow: "hidden"` and `textOverflow: "ellipsis"`.
  - Render FotMob Goal/Assist icons **directly beside (to the right of) the player name** on one clean horizontal row.
- Statistics & numbers: center header, large number and supporting label symmetrically; clear spacing and accurate units. **Every number or statistic displayed in video scenes MUST animate with a smooth, deterministic frame-accurate count-up animation** (`src/lib/countUp.ts`, cubic ease-out, `tabular-nums`, settling on the exact target value — applies to `big-stat`, `player-stats`, `match-stats-comparison`, `player-rating` ratings & `miniStats`, `league-table` M/GD/PTS, and `scoreboard-story` scores in video mode; 4:5 static thumbnails/posters render the final static value). Match Stats Comparison (`MatchStatsComparisonCard`) uses progressive liquid-glass blur, omits internal top-right source badges and bottom footer notes, and credits sources at the bottom-left of the video screen. Do not invent data or graphics.
- League table (`LeagueTableCard`): Uses progressive liquid-glass blur, **NEVER renders a description/`statusTag` beneath team names**, and keeps headers ultra-clean with ONLY a prominent **`MATCHWEEK <N>`** liquid-glass pill (no dates, no seasonal tags like `"Natal 2026"`, no bottom footer text).
- Goals & assists (FotMob icon badges): Whenever a player records a goal or assist, ALWAYS display the **FotMob Goal icon (football badge)** and/or **FotMob Assist icon (football boot/cleat badge)** via `src/components/FotMobContributionBadges.tsx` (`goals` / `assists` fields on `PlayerRatingData` and `PlayerCardData`, or automatically inferred in `PlayerRatingCard` / `PlayerStatsCard`). When a single player records **more than one goal or more than one assist**, **stack/overlap** the icons horizontally (`FotMobIconStack`) just like FotMob. In `SquadAvailabilityGrid`, place these badges directly beside the player name.
- Tactical pitch: actual names including GK; complete relevant lineup, verified or explicitly predicted formation, no generic player placeholders. Keep headline on one line where feasible; avoid redundant analysis badges and orphan words.
- Fixtures (`MatchFixtureCard`): unified **progressive fluid liquid-glass single-fixture card** (`LIQUID_GLASS_CARD_STYLE` + `LiquidGlassSheen`), crimson-to-obsidian editorial header, minimalist dark-glass crest medallions (`border: 1.5px solid rgba(255,255,255,0.18)`, no neon glow), **ZERO `drop-shadow` / halo on club crests (`filter: "none"` in BOTH single-fixture and dual-fixture modes)**, upright flat red **`VS`** pill badge (no italic, no shadow) with subtle vertical hairline dividers, and a **minimalist match-info list (date, kick-off time, stadium) with FotMob icons** (`FotMobCalendarIcon`, `FotMobClockIcon`, `FotMobStadiumIcon`) — never a cramped multi-column text grid. When covering **two upcoming fixtures** (e.g., consecutive home matches), use `MatchFixtureCard`'s **compact dual-fixture progressive liquid-glass mode (`secondaryFixture`)** showing both matches identically with equal crest-vs-crest visual weight, shared venue once in the header, single-line inline date + WIB kick-off strips, and no bulky bottom question box. Scoreboard preserves home/away order; no irrelevant three-photo grid beneath.
- Outro (`EngagementOutro`): Progressive liquid-glass matchup pill + clean portrait row (if a trio is used, coach in center, balanced players on sides; **NEVER render tag text above player or coach names**, keep all names cleanly aligned on one line) + progressive liquid-glass Question Card + **compact, side-by-side animated Comment & Follow CTA pills** (`KOMENTAR!` with bouncing 3-dot chat bubble animation + `FOLLOW` with `+ -> ✓` icon transition and diagonal light shimmer sweep). No Glory Glory chant or added spoken outro.

## 6. Rendering and motion

Primary video: 1080×1920, 9:16, native 120 FPS, H.264 MP4, yuv420p, AAC 48 kHz, high quality (CRF 16–18 where supported). Calculate duration as `Math.ceil(audioDurationSeconds * fps)`, using actual audio metadata. Use no frame interpolation or artificial frame duplication. Do not truncate narration. Platforms may transcode to lower FPS; retain the 120 FPS master.

Apply installed GSAP and Remotion skills where available:
- https://github.com/greensock/gsap-skills
- https://github.com/remotion-dev/remotion/tree/main/.agents/skills

Preserve existing integration. Use paused scoped GSAP timelines explicitly seeked to Remotion time (`frame / fps`, or local frame time for intentional scene animations). Global progress and audio timing must use the global composition frame. Ensure deterministic results for out-of-order frame rendering; no real-time clocks or autonomous animation timers. Use cinematic 3D photography, perspective, separated depth layers, smooth camera arcs, dollies, tracking, parallax, masked reveals and kinetic typography. Keep photo geometry natural, avoid repetitive zoom and excessive shake. Use motion blur selectively. Clean up timelines and await resource readiness before capturing frames.

### Mandatory anti-glitch rules

- Set PNG intermediate frames: `Config.setVideoImageFormat("png")` in Remotion configuration, and explicit PNG render setting when the actual rendering API/CLI requires it. Never use JPEG intermediate frames.
- Solid 2–3px borders (3px preferred) on flat cards, `backfaceVisibility: "hidden"`. Never combine thick `borderLeft` and `borderRadius` on the same element: use a separate inner accent div.
- After UI entrance, no continuous rotationX/rotationY or micro-scale on flat boxes/cards. Allow smooth x/y translation; keep text, crests and borders stable. 3D depth and entrance effects remain allowed on photographic layers.
- Inspect consecutive frames for flicker, border shimmer, aliasing or color artifacts. Do not downgrade FPS as an undisclosed workaround.

## 7. Safe area and global progress bar

Reserve 15% top AND bottom, with only full-bleed background and the official transparent brand overlay (`shared/overlays/video-overlay-9x16.png` for video; `shared/overlays/thumbnail-overlay-4x5.png` for 4:5 thumbnail/poster) occupying the reserved top area. Video: content inside y=288 through 1632; 4:5 thumbnail/poster: content inside y=203 through 1147 (rounded conservatively). Default horizontal margin 48px. Important faces, text, crests, subtitles, borders and cards stay inside; no black letterbox bars. Validate final transformed bounds, not just initial layout.

Video progress bar: red `#DA291C`, x=48, y=304, width=984, height=5px by default. First headline/card starts at least 50px below bottom of bar (y>=359 for these defaults). Global frame only; never reset per scene. Linear:

```ts
const progress = Math.min(1, Math.max(0, globalFrame / Math.max(1, durationInFrames - 1)));
```

For an ordinary multi-frame video progress starts 0% and reaches exactly 100% on final frame. Use no progress bar in thumbnail/poster. Keep all other content out of both 15% reserved branding zones.

## 8. Original audio and captions

Use original uploaded narration as the master timeline. Detect actual duration, begin on frame zero and preserve speech rate, pitch, pauses and emotion. Do not recreate VO or add spoken source attribution. Do not invent timestamps. Prefer actual ElevenLabs forced alignment if available and authorized; otherwise use compatible word-level alignment (e.g. WhisperX with a suitable Indonesian model). If accurate alignment cannot be obtained, report the blocker; do not present estimated timings as exact.

CapCut Selected Text (single-speaker default): white words, only currently spoken word yellow `#FFD43B`, stable positions with no text reflow, no active highlight during silence, no emotion tags. Group words naturally (about 3–5 words, up to two lines), respect safe areas and avoid photo/scoreboard overlap. Default Montserrat ExtraBold, black stroke and mobile-readable size. Trigger portraits at first spoken word of player/coach name. Save caption/alignment data in episode asset folder and export SRT in deliverables.

2-Speaker Conversational Dialogue Subtitles (`captionDialogue.enabled: true` + `speaker: "A" | "B"` on `CaptionGroup` in `SelectedTextCaptions.tsx`):
- **Alternating Dual-Speaker Liquid-Glass Bubbles**: Speaker A aligns left in a dark slate progressive liquid-glass bubble (`#38BDF8` border/voice-wave, `#7DD3FC` active word); Speaker B aligns right in a crimson-obsidian progressive liquid-glass bubble (`#DA291C` border/voice-wave, `#FFD43B` active word). Stays strictly inside the central 70% safe zone (`left/right: 90px`, `bottom: 332px`).
- **Fluid 120 FPS Line Transitions (WAJIB)**: Bridge-hold across short natural breath pauses (never blink/flicker out between consecutive lines); keep the outer liquid-glass bubble anchored while smoothly gliding text upward (`easeOutCubic`) for same-speaker continuations; smoothly promote the outgoing speaker's bubble upward into a soft blurred residual slot on the opposite side (`easeOutQuint`) during speaker switches while the incoming speaker's bubble glides in; use smooth per-word attack & release envelopes so word scale/glow breathes fluidly at 120 FPS.
- Preserve exact spoken wording when the user specifies a preferred term instead of silently overriding it.

Select authorized cinematic BGM and scene-specific SFX (impact, whoosh, scoreboard click, crowd ambience, count-up, tension and CTA). Duck under narration; avoid excessive volume, clipping, and repeated generic whooshes. Aim for roughly -14 LUFS integrated and no more than -1 dBTP as suitable for the final mix; prioritize clear narration. Do not pass stock crowd sound off as authentic event audio.

## 9. Automatic 4:5 thumbnails/posters and 9:16 blurred-cover thumbnails

Whenever a 9:16 video is requested — in both **AUTO PRODUCTION** and **JSON PRODUCTION** modes — **automatically generate BOTH the 4:5 poster/thumbnail (`poster.png`, `1080×1350` PNG) AND the paired 9:16 blurred-cover thumbnail (`poster-9x16.png`, `1080×1920` PNG) alongside `video.mp4` inside the same episode output directory (`out/<episode_id>/`, or `out/<episode_id>/revisions/<label>/` for revisions)** by default, unless the user explicitly requests video only (`--video-only`).

### A. Dedicated 4:5 Thumbnail / Poster (`InstagramPoster` & `Thumbnail`, `1080×1350`)
- Resolution and format: `1080×1350` (4:5), high-resolution PNG (`--image-format=png`).
- Layout adaptation: adapted specifically for 4:5 (`CinematicIntro` in `thumbnail` mode), never a crop of the 9:16 video frame.
- Visual continuity: uses the same headline, visual identity, dark full-bleed backdrop, stable rounded red editorial card, and main photographs as the video intro (with optional `config.poster` overrides when needed).
- Brand Overlay 2 (WAJIB): automatically applies `public/shared/overlays/thumbnail-overlay-4x5.png` (`1080×1350`) over the 4:5 canvas so the official The United Indo logo sits cleanly inside the top 15% safe zone (`y=58..156`).
- Safe areas: strictly reserves 15% top (`203px`, containing only Overlay 2 + backdrop) and 15% bottom (`203px`, content inside `y=203..1147`), with at least `48px` side margins.
- Clean overlay rules: hides subtitles and the video progress bar.
- Authentic logos: uses authentic transparent full-color club crests and competition logos (`objectFit: "contain"`).

### B. Dedicated 9:16 Blurred-Cover Thumbnail (`Thumbnail9x16` & `InstagramPoster9x16`, `1080×1920`) & Video Frame 0
- Resolution and format: `1080×1920` (9:16), high-resolution PNG (`--image-format=png`), implemented in `src/compositions/Thumbnail9x16Composition.tsx`.
- Center 4:5 preservation: places the exact `1080×1350` 4:5 thumbnail/poster (including Overlay 2 `thumbnail-overlay-4x5.png`) dead-center vertically at `y=285..1635` so Instagram/TikTok 4:5 grid crops match pixel-for-pixel.
- Dynamic blurred top & bottom extension (WAJIB): fills the top `285px` (`y=0..285`) and bottom `285px` (`y=1635..1920`) zones with a full-bleed blurred background (`blur(24px)` + seamless feathered edge & atmospheric vignette) sourced dynamically from that match/news episode's 4:5 thumbnail hero photo (`heroPhoto`, or explicit `poster.blurBackdropImage`, falling back to `backdropImage` / `defaultBackdrop`).
- Applied at Video Frame 0 (WAJIB): `MasterComposition.tsx` renders this exact 9:16 thumbnail at `frame === 0` (`durationInFrames={1}`) so `video.mp4` automatically carries it as its native thumbnail cover frame without progress bar, subtitles, or duplicate logo overlay.

Standalone `POSTER` mode (`npm run episode:poster -- --id <episode_id>`) requires no narration audio and exports both `poster.png` (4:5) and `poster-9x16.png` (9:16 blurred cover) without rendering a video (pass `--4x5-only` only if explicitly asked for 4:5 alone). Likewise, `npm run episode:thumbnail -- --id <episode_id>` exports both `thumbnail.png` (4:5 with Overlay 2) and `thumbnail-9x16.png` (9:16 with top/bottom blurred from the 4:5 thumbnail photo).

## 10. QA and output contract

Before finalizing: verify source facts, photo identities/dates/permissions, logos/alpha, typography, 15% safe areas, 50px progress spacing, stable borders, correct score/lineup/stat values, actual audio and caption sync, deterministic GSAP, 120 FPS video with official 9:16 brand overlay (`video-overlay-9x16.png`), dedicated 4:5 poster/thumbnail (`1080×1350` PNG with `thumbnail-overlay-4x5.png`) and paired 9:16 blurred-cover thumbnail (`1080×1920` PNG with top/bottom blurred from the 4:5 thumbnail photo, unless video-only was explicitly requested), no clipping/black frames or missing assets. Use preview and consecutive-frame inspection; run typecheck and FFprobe or equivalent on actual outputs. Never overwrite prior renders by default. If required assets, alignment, environment, renderer or authorization is missing, state the exact blocker and what succeeded; no false completion claims.

Video outputs (default, AUTO PRODUCTION & JSON PRODUCTION): internal render scripts output `out/<episode_id>/video.mp4`, `out/<episode_id>/poster.png` (4:5 with Overlay 2) + `out/<episode_id>/poster-9x16.png` (9:16 blurred cover, automatically generated unless `--video-only`), optional `thumbnail.png` + `thumbnail-9x16.png`, `captions.srt`, `credits.txt`; standalone static poster mode exports `out/<episode_id>/poster.png` + `out/<episode_id>/poster-9x16.png` + `credits.txt`. **Descriptive deliverable naming when handing off to the user (WAJIB):** NEVER hand over generic filenames like `video.mp4`, `poster.png`, or `poster-9x16.png` when presenting deliverables in chat. Always copy/export the verified outputs under descriptive topic-specific filenames inside the same output folder (e.g., `<topic-slug>.mp4` or `<topic-slug>-v002.mp4`, `<topic-slug>-poster-4x5.png`, `<topic-slug>-cover-9x16.png`, `<topic-slug>-captions.srt`, `<topic-slug>-credits.txt`) and link those descriptive filenames directly to the user. Retain editable episode props, source metadata, manifest and alignment for reproducibility. Report actual paths and test results, unresolved issues, any intentional deviations, and whether the media are local-only. Do not automatically commit or push. Do not change permanent studio design during ordinary episode production without explicit instruction.

Social media post captions (when requested): write a **short, punchy** Indonesian caption following `antislop-copywriting` (concrete facts, `"Man United"` naming, zero em dashes, clear `Source:` line, direct question CTA) with **exactly 5 lowercase hashtags** (e.g. `#manunited #pochettino #eddiehowe #premierleague #theunitedindo`).

## 11. Incremental Rendering & Partial Re-Rendering (Default for Revisions)

Incremental rendering is the **default strategy for episode revisions** across both `LOCAL` and `GITHUB` backends (no `npm run dev` required, no manual frame numbers needed):

- **Render Modes**: `AUTO` (default — automatic SHA-256 change detection & reuse), `FULL` (baseline segmented render of all segments), `PARTIAL` (strictly requires valid cache; zero silent fallback to full render), `PREVIEW` (30 FPS, 0.5× scale on revised/selected scene only; never pollutes 120 FPS cache), `POSTER_ONLY` (4:5 PNG only with change detection).
- **Scene-Aware Segment Strategy**: Splits the full timeline into contiguous, non-overlapping frame ranges preferring scene boundaries (~10s target) rendered on the full `FootballShort` composition (`--frames=start-end`, `--muted`, PNG intermediates, H.264 `yuv420p`, native 120 FPS). Preserves global frame numbers, continuous red progress bar (`0% -> 100%`), word-level subtitle timestamps, and 0.25s GSAP transition continuity.
- **SHA-256 Render Cache (`.render-cache/<episode_id>/`)**: Tracks `render-manifest.json` keyed on scene config, photos, logos, captions, shared component hashes, fonts, global timeline settings, resolution, FPS, encoder settings, and Remotion version (never invalidated solely by Git commit changes). Automatically invalidates crossing 0.25s transitions and neighboring segments. Validates segment integrity (SHA-256, codec, frame count, leading IDR keyframe) before reuse.
- **Separated Continuous Audio & Lossless Assembly**: Renders one continuous 48 kHz master WAV (`--codec=wav`, reused when audio is unchanged) and assembles compatible video segments via FFmpeg concat demuxer with `-c:v copy` (zero re-encoding of unchanged segments) + AAC 48 kHz mux.
- **Output Versioning & Existing Video Migration**: Never overwrites earlier successful videos (`out/<id>/video.mp4` -> `out/<id>/revisions/v002/video.mp4` -> `v003/`), logs history in `out/<id>/latest-revision.json`. Inspect/migrate existing completed renders with `npm run cache:migrate -- --id <id>` (never cuts on non-keyframe boundaries; reports if one baseline `FULL` render is needed).
- **No Silent Full-Render Fallback**: If cache/manifest is missing or corrupted when revising an existing episode or running `PARTIAL`, stop and report that `cache:migrate` or explicit `--render-mode=FULL` is required.

## 12. GitHub Actions Cloud Rendering (`GITHUB` Mode)

Repository: `dodepersie/the-united-indo` | Workflow: `.github/workflows/render-video.yml`

- **Transport & Persistent Cache**: Uses GitHub CLI (`gh`) authentication — no external cloud storage and no committed credentials. Episode assets are uploaded via temporary private Release (`cloud-render-<job_id>`). Completed segment caches persist across separate workflow runs and PCs in a dedicated private Release (`render-cache-<episode_id>`) with SHA-256 verification (`npm run cloud:cache-pull -- --id <id>` / `npm run cloud:cache-push -- --id <id>`), separate from 1-day output artifacts and preserved by `cloud:cleanup`.
- **Source Pinning**: Checks out the exact remotely available commit SHA (`source_sha`). Never auto-commit, auto-push, or force-push; if local tracked changes are unpushed, ask the user to push first or specify `--ref <remote-branch-or-sha>`.
- **Cost Controls**: Manual `workflow_dispatch` only (never on push), standard `ubuntu-latest` hosted runner only (no paid runner fallback), max 1 simultaneous render job (`concurrency.group: the-united-indo-cloud-render`), 120-minute max job timeout.
- **Smoke Test First**: Run a 5-second smoke test (`npm run cloud:submit -- --id <episode_id> --smoke`, frames `0-599` at 120 FPS + paired 4:5 `poster.png`) before rendering a full episode in the cloud.
- **Cloud CLI Commands**:
  - `npm run cloud:submit -- --id <episode_id> [--render-mode AUTO|FULL|PARTIAL|PREVIEW|POSTER_ONLY] [--smoke] [--video-only] [--ref <branch|sha>] [--watch] [--dry-run]`
  - `npm run cloud:status -- --run <run_id> [--watch]`
  - `npm run cloud:download -- --run <run_id> [--revision <label>] [--overwrite]`
  - `npm run cloud:cleanup -- --run <run_id>` (deletes temporary job Release + Actions artifact + local `.cloud/` temp files; preserves persistent `render-cache-<episode_id>`)
  - `npm run cloud:cache-pull -- --id <episode_id>` / `npm run cloud:cache-push -- --id <episode_id>`
- **Strict Non-Fallback & Reporting**: Never silently fall back to local rendering or full rendering when cloud/cache fails. Always report reused vs newly rendered segments, frame savings, actual render duration, runner usage, and cache storage usage.

## 13. Implemented Studio Mapping

- **Canonical compositions (`src/Root.tsx`):** `FootballShort` (`src/MasterComposition.tsx`, 1080×1920, default native 120 FPS with `shared/overlays/video-overlay-9x16.png`, `calculateMetadata` driven by `audioDurationSeconds` or `config.durationMs`), `InstagramPoster` (`src/compositions/PosterComposition.tsx`, 1080×1350 4:5 PNG Still with `shared/overlays/thumbnail-overlay-4x5.png`), `InstagramPoster9x16` (`src/compositions/Thumbnail9x16Composition.tsx`, 1080×1920 9:16 PNG Still centering the 4:5 poster with blurred top/bottom photo), `Thumbnail` (`src/ThumbnailComposition.tsx`, 1080×1350 4:5 PNG Still with `shared/overlays/thumbnail-overlay-4x5.png`), `Thumbnail9x16` (`src/compositions/Thumbnail9x16Composition.tsx`, 1080×1920 9:16 PNG Still centering the 4:5 thumbnail with blurred top/bottom photo). Legacy `TheUnitedIndoMaster`, `TheUnitedIndoThumbnail`, and `Presets/*` remain registered for backward compatibility.
- **Reusable modules:** `src/components/`, `src/scenes/SceneRenderer.tsx`, `src/lib/{schema,theme,fonts,assets,countUp,liquidGlass}`.
- **Episode metadata & templates:** `episodes/<episode_id>/{episode.json,production-prompt.json,sources.json,asset-manifest.json}` scaffolded from `templates/*.template.json`.
- **Shared vs isolated media:** Reusable assets live in `public/shared/{logos,overlays,backdrops,sfx,music,fonts}` (including official brand overlays `public/shared/overlays/video-overlay-9x16.png` and `public/shared/overlays/thumbnail-overlay-4x5.png`); per-episode media live in gitignored `public/episodes/<episode_id>/`; renders export to gitignored `out/<episode_id>/` with automatic non-destructive versioning into `out/<episode_id>/revisions/` when an output already exists; cloud temporary bundles/state live in gitignored `.cloud/`.
- **Verified cross-platform scripts (`scripts/`):** `npm run typecheck`, `npm run episode:create -- --id <id>`, `npm run episode:list`, `npm run episode:validate -- --id <id>`, `npm run episode:render -- --id <id>` (default `LOCAL` mode; supports `--mode=local|github`, `--video-only`, `--frames`, `--revision`, `--crf`, `--fps`, `--overwrite`, `--poster-composition`, `--poster-filename`), `npm run episode:thumbnail -- --id <id>`, `npm run episode:poster -- --id <id>`, `npm run cloud:submit -- --id <id>`, `npm run cloud:status -- --run <run_id>`, `npm run cloud:download -- --run <run_id>`, `npm run cloud:cleanup -- --run <run_id>`.
- **Legacy migration & single source of truth:** Root `video-data.json` was retired after migrating its content to `episodes/2026-12-05-injury-update-rb-leipzig/episode.json`. `src/Root.tsx` loads neutral `templates/episode.template.json` by default and dynamically injects each episode's `episodes/<id>/episode.json` via Remotion `--props`. Original `public/audio/` and `public/images/` were preserved non-destructively.
