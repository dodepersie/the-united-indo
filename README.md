# The United Indo: Multi-Episode Production Studio

Studio produksi video vertikal **Remotion + GSAP** untuk **The United Indo**. Studio ini menghasilkan video 9:16 (`1080x1920`, native `120 FPS`), thumbnail 4:5 (`1080x1350` PNG), dan poster berita Instagram statis 4:5 (`1080x1350` PNG) secara terisolasi per episode, tanpa path hardcoded ke satu PC tertentu.

## Standar Visual dan Teknis

- **Video Utama (`FootballShort`)**: `1080x1920` (9:16), native `120 FPS`, H.264 MP4 (`yuv420p`), audio AAC, `CRF 17`, intermediate frame PNG (`Config.setVideoImageFormat("png")` dan `--image-format=png`), dengan **Thumbnail 9:16 Blur terpasang di frame 0** sebagai cover native video, overlay brand resmi `public/shared/overlays/video-overlay-9x16.png` mulai frame 1, dan background dinamis sesuai match/berita.
- **Thumbnail (`Thumbnail`) & Poster Statis (`InstagramPoster`)**: `1080x1350` (4:5) PNG still terpisah (bukan hasil crop dari 9:16), tanpa progress bar dan tanpa subtitle, dengan overlay brand resmi `public/shared/overlays/thumbnail-overlay-4x5.png`.
- **Thumbnail / Cover 9:16 (`Thumbnail9x16` & `InstagramPoster9x16`)**: `1080x1920` (9:16) PNG still yang menempatkan thumbnail 4:5 (beserta overlay brand 4:5) tepat di tengah (`y=285..1635`) dengan bagian atas (`285px`) dan bawah (`285px`) di-blur menggunakan foto utama dari thumbnail 4:5.
- **Safe Area 15% Atas dan Bawah**:
  - Video 9:16: `288px` atas (khusus overlay brand `video-overlay-9x16.png` + backdrop) dan `288px` bawah kosong dari teks/kartu.
  - Thumbnail & Poster 4:5: `203px` atas (khusus overlay brand `thumbnail-overlay-4x5.png` + backdrop) dan `203px` bawah kosong dari teks/kartu.
- **Progress Bar Global**: Garis merah `#DA291C`, berjalan linear dari `0%` (frame pertama) hingga `100%` (frame terakhir), tidak pernah reset antar scene.
- **Subtitle CapCut "Selected Text"**: `Montserrat ExtraBold`, kata yang sedang diucapkan menyala kuning `#FFD43B`, posisi stabil tanpa reflow teks.
- **Tipografi dan Warna**: `Anton` (headline), `Barlow Condensed` (statistik dan badge), `Montserrat` (subtitle), `Inter` (teks pendukung); palet utama `#DA291C`, `#08090C`, `#FFD43B`.
- **Animasi GSAP Deterministik**: Timeline `@remotion/gsap` di-seek berdasarkan frame Remotion, dengan overlap scene `0.25s` agar tidak muncul frame hitam.

## Setup di PC Windows Baru

Kebutuhan: **Node.js v20.19+, v22.13+, atau v24+**.

```powershell
git clone https://github.com/dodepersie/the-united-indo.git
cd the-united-indo
npm ci
```

Jika ingin menggunakan auto-transkrip dan sinkronisasi kata lokal dengan `whisper.cpp`, jalankan sekali per PC:

```powershell
npm run setup:whisper
```

### Batas Sinkronisasi Git Antar PC

- **Ikut Git (version-controlled)**: kode sumber (`src/`), script (`scripts/`), skill (`.agents/skills/the-united-indo/SKILL.md`), template (`templates/`), aset bersama (`public/shared/`), dan konfigurasi/metadata episode (`episodes/<episode_id>/*.json`).
- **Diabaikan Git (`.gitignore`)**: media khusus per episode (`public/episodes/`), hasil render (`out/`), cache segmen incremental (`.render-cache/`), bundle & state cloud sementara (`.cloud/`), model Whisper (`whisper.cpp/*.bin`), file sementara (`.tmp/`, `.cache/`), dan kredensial lokal (`.env`). Jangan pernah `git add -f` file yang diabaikan atau commit file berukuran besar.
- Untuk merender ulang episode lama di PC lain, salin folder `public/episodes/<episode_id>/` dari PC asal atau ambil ulang aset resminya mengikuti catatan di `episodes/<episode_id>/asset-manifest.json`.

## Struktur Direktori dan Data Episode

```text
the-united-indo/
  .agents/skills/the-united-indo/SKILL.md   # Panduan produksi master
  AGENTS.md                                  # Aturan operasional agent studio
  BRAND_STYLE_GUIDE.md                       # Referensi visual dan tipografi
  remotion.config.ts                         # Konfigurasi Rspack & PNG intermediates
  src/
    Root.tsx                                 # Registrasi komposisi (FootballShort, Thumbnail, InstagramPoster, Presets)
    MasterComposition.tsx                    # Komposisi video 9:16
    ThumbnailComposition.tsx                 # Komposisi thumbnail 4:5
    compositions/PosterComposition.tsx       # Komposisi poster Instagram 4:5
    components/                              # Komponen visual & GSAP bersama
    scenes/SceneRenderer.tsx                 # 10 renderer tipe scene
    lib/                                     # Schema TypeScript, theme, font, asset resolver
  scripts/
    lib/episode-utils.mjs                    # Validasi ID, path safety, FFprobe, auto-revisi
    episode-create.mjs                       # Buat scaffold episode baru
    episode-list.mjs                         # Daftar semua episode dan status output
    episode-validate.mjs                     # Validasi metadata, schema, dan aset lokal
    episode-render.mjs                       # Render video MP4 + poster 4:5 PNG otomatis + captions.srt + credits.txt
    episode-thumbnail.mjs                    # Render thumbnail 4:5 PNG
    episode-poster.mjs                       # Render poster statis 4:5 PNG
    align-audio.mjs                          # Transkrip Whisper + alignment kata + update episode.json
    generate-bgm.mjs                         # Generate BGM dokumenter sesuai durasi episode
    use-preset.mjs                           # Buat episode baru dari preset bawaan
    setup-whisper.mjs                        # Instalasi lokal whisper.cpp
  templates/                                 # Template JSON netral untuk episode baru
  episodes/<episode_id>/                     # Metadata episode (ikut Git)
    episode.json                             # Sumber data utama scene, intro, outro, audio, caption
    production-prompt.json                   # Brief editorial dan catatan narasi
    sources.json                             # Fakta terverifikasi dan tautan sumber
    asset-manifest.json                      # Inventaris aset, kredit, dan izin pakai
  public/
    shared/                                  # Logo, backdrop, SFX, BGM, dan font bersama
    episodes/<episode_id>/                   # Voiceover, foto, logo, audio, alignment (di-ignore Git)
  out/<episode_id>/                          # Hasil render: video.mp4, thumbnail.png, poster.png, captions.srt, credits.txt (di-ignore Git)
```

File `video-data.json` di root sudah tidak dipakai agar episode baru tidak menimpa episode lama. Setiap komposisi di `src/Root.tsx` memakai `templates/episode.template.json` sebagai tampilan netral di Remotion Studio, lalu memuat `episodes/<episode_id>/episode.json` secara dinamis lewat `--props` saat dijalankan melalui script CLI.

## Alur Penggunaan Script (End-to-End)

Format ID episode wajib `YYYY-MM-DD-topic-slug` (huruf kecil ASCII, angka, dan tanda hubung).

### 1. Buat Episode Baru Terisolasi

Dari template netral (default `120 FPS`):

```powershell
npm run episode:create -- --id 2026-12-10-preview-mu-vs-arsenal --topic match-preview --title "Preview MU vs Arsenal"
```

Atau langsung dari preset bawaan (`injury-update`, `news-story`, `player-ratings`):

```powershell
npm run episode:create -- --id 2026-12-10-preview-mu-vs-arsenal --preset injury-update
# Alternatif setara lewat script preset:
npm run preset -- injury-update --id 2026-12-10-preview-mu-vs-arsenal
```

Perintah ini membuat folder `episodes/<id>/` (berisi 4 file JSON) dan folder media `public/episodes/<id>/{images,logos,audio}/`. Jika ID sudah ada, script menolak membuat ulang agar data lama tidak tertimpa.

### 2. Siapkan Aset Media dan Narasi Episode

- Simpan file narasi (misalnya dari ElevenLabs) di `public/episodes/<id>/voiceover.mp3` (format lain yang dikenali otomatis: `.wav`, `.m4a`, `.aac`).
- Simpan foto pemain, foto pertandingan, atau logo khusus episode di `public/episodes/<id>/images/` dan `public/episodes/<id>/logos/`.
- Aset bersama seperti SFX, BGM, logo kompetisi, dan backdrop Old Trafford cukup direferensikan dari `public/shared/` (misal `"shared/sfx/impact-deep.wav"`).
- Catat sumber berita di `episodes/<id>/sources.json` dan asal/izin aset di `episodes/<id>/asset-manifest.json`.

### 3. Sinkronkan Audio, Subtitle, dan BGM (Jika Pakai Narasi)

Jalankan alignment kata dari voiceover episode:

```powershell
npm run audio:align -- --id 2026-12-10-preview-mu-vs-arsenal
```

Tambahkan `--sync-scenes` untuk menggeser `startMs`/`endMs` tiap scene mengikuti `cuePhrase`, atau `--skip-whisper` jika file hasil Whisper sudah ada:

```powershell
npm run audio:align -- --id 2026-12-10-preview-mu-vs-arsenal --sync-scenes
```

Script ini menghasilkan `public/episodes/<id>/alignment.json`, `public/episodes/<id>/captions.json`, `out/<id>/captions.srt`, dan memperbarui `durationMs`, `audio.narrationSrc`, `captions`, serta `silences` di `episodes/<id>/episode.json`.

Untuk membuat BGM dokumenter khusus sesuai durasi episode tersebut:

```powershell
npm run audio:bgm -- --id 2026-12-10-preview-mu-vs-arsenal
```

### 4. Validasi Episode Sebelum Render

Pastikan seluruh schema JSON, durasi audio, dan path aset lokal valid:

```powershell
npm run episode:validate -- --id 2026-12-10-preview-mu-vs-arsenal
```

Jika hanya membuat poster statis (tanpa narasi dan tanpa scene video):

```powershell
npm run episode:validate -- --id 2026-12-10-preview-mu-vs-arsenal --mode poster
```

Untuk memastikan tidak ada error TypeScript setelah mengubah kode:

```powershell
npm run typecheck
```

### 5. Preview Interaktif di Remotion Studio (Opsional)

Rendering via CLI tidak membutuhkan dev server. Jalankan Studio hanya jika ingin inspeksi visual secara interaktif:

```powershell
npm run dev
```

### 6. Render Video, Thumbnail, atau Poster Statis

```powershell
# Render video utama 1080x1920 120 FPS + poster 4:5 otomatis (poster.png) + captions.srt + credits.txt
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal

# Render video saja tanpa poster otomatis (khusus jika diminta video only)
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal --video-only

# Render potongan pendek untuk cek cepat (contoh: 24 frame pertama)
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal --frames=0-23

# Render thumbnail 4:5 (1080x1350 PNG)
npm run episode:thumbnail -- --id 2026-12-10-preview-mu-vs-arsenal

# Render poster berita Instagram statis 4:5 (1080x1350 PNG, tanpa narasi)
npm run episode:poster -- --id 2026-12-10-preview-mu-vs-arsenal
```

Opsi tambahan yang didukung pada `episode:render`:
- `--video-only` (atau `--no-poster`): lewati render poster 4:5 otomatis jika hanya butuh video.
- `--poster-composition=<id>`: override komposisi poster (default `InstagramPoster`).
- `--poster-filename=<nama.png>`: override nama file poster (default `poster.png`).
- `--frames=<start-end>`: render rentang frame tertentu.
- `--crf=<16|17|18>`: kualitas H.264 (default `17`).
- `--fps=<angka>`: override FPS saat render jika diperlukan.
- `--revision <label>`: simpan hasil ke `out/<id>/revisions/<label>/`.
- `--overwrite`: timpa file utama di `out/<id>/` secara eksplisit.
- `--show-safe-guides`: tampilkan garis bantu safe area 15% untuk QA.
- `--require-narration`: gagalkan render jika `audio.narrationSrc` belum terpasang.

### 7. Cek Daftar Episode dan Render Ulang Episode Lama

Melihat semua episode beserta status FPS, durasi, narasi, dan file output yang sudah ada:

```powershell
npm run episode:list
npm run episode:list -- --json
```

Untuk merender ulang episode lama, cukup jalankan kembali `episode:render`, `episode:thumbnail`, atau `episode:poster` dengan `--id` episode tersebut. File lama di `out/<id>/` **tidak pernah ditimpa secara default**: hasil render baru otomatis masuk ke `out/<id>/revisions/rev-001/`, `rev-002/`, dan seterusnya, kecuali jika kamu menambahkan `--revision <nama>` atau `--overwrite`.

### 8. Render di Cloud via GitHub Actions (`GITHUB` Mode)

Mode default tetap **`LOCAL`** hingga cloud rendering selesai diuji. Untuk merender di runner Linux GitHub Actions (`ubuntu-latest`) tanpa memakai penyimpanan cloud eksternal:

**Prasyarat sekali per PC:**
1. Instal GitHub CLI (`gh`) dan login: `gh auth login` (akses ke repo privat `dodepersie/the-united-indo`).
2. Pastikan commit kode/workflow terbaru sudah di-push ke remote (script tidak pernah auto-commit atau auto-push).

**Alur Cloud Rendering (disarankan mulai dari smoke test 5 detik):**

```powershell
# 1. Smoke test 5 detik (600 frame @ 120 FPS + poster 4:5 otomatis)
npm run cloud:submit -- --id 2026-12-10-preview-mu-vs-arsenal --smoke

# 2. Render penuh 120 FPS + poster 4:5 otomatis
npm run cloud:submit -- --id 2026-12-10-preview-mu-vs-arsenal

# (Alternatif lewat episode:render dengan mode eksplisit, tanpa fallback lokal)
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal --mode=github

# 3. Cek status, durasi render, dan penggunaan runner
npm run cloud:status -- --run <run_id>
npm run cloud:status -- --run <run_id> --watch

# 4. Download hasil artifact ke out/<episode_id>/ (non-destruktif)
npm run cloud:download -- --run <run_id>

# 5. Bersihkan Release privat sementara, tag, artifact, dan file sementara .cloud/
npm run cloud:cleanup -- --run <run_id>
```

**Kontrol Biaya & Keamanan Cloud:**
- Hanya berjalan via `workflow_dispatch` manual (tidak pernah otomatis pada `git push`).
- Runner standar `ubuntu-latest` saja (tanpa paid runner fallback), maksimal **1 job simultan** (`concurrency`), timeout maksimal **120 menit**, dan retensi artifact **1 hari**.
- Media episode dikirim lewat temporary private GitHub Release (`episode-bundle.zip` + verifikasi SHA-256), lalu dihapus via `cloud:cleanup`.
- Jika cloud render gagal, script **tidak pernah diam-diam fallback ke render lokal**.

### 9. Incremental Rendering & Revisi Parsial (Default untuk Revisi)

Studio ini mendukung **Incremental Rendering berbasis segmen** agar revisi episode hanya merender ulang segmen dan transisi yang terdampak tanpa merender ulang seluruh video:

- **Mode Render (`--render-mode`)**:
  - `AUTO` (default): mendeteksi perubahan via SHA-256 terhadap `.render-cache/<episode_id>/render-manifest.json`, memakai ulang segmen, master WAV audio, dan poster yang tidak berubah.
  - `FULL`: merender semua segmen dari awal (`120 FPS`, PNG intermediates, H.264 `yuv420p`) dan membangun baseline cache.
  - `PARTIAL`: ketat hanya memakai cache (gagal dengan pesan jelas jika cache tidak ada; tidak pernah diam-diam fallback ke full render).
  - `PREVIEW`: render cepat scene yang direvisi saja (`30 FPS`, skala `0.5×`) ke `out/<id>/previews/` tanpa mencemari cache 120 FPS.
  - `POSTER_ONLY`: render/pakai ulang poster 4:5 (`1080×1350` PNG) saja.
- **Perintah Cepat**:

```powershell
# Cek rencana segmen, estimasi penghematan frame, dan ukuran cache
npm run cache:plan -- --id 2026-12-10-preview-mu-vs-arsenal

# Inspeksi atau migrasi video lama yang sudah jadi ke .render-cache/ (lossless jika keyframe cocok)
npm run cache:migrate -- --id 2026-12-10-preview-mu-vs-arsenal

# Revisi parsial (hanya render segmen yang berubah, hasil otomatis ke out/<id>/revisions/v002/)
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal --render-mode=PARTIAL

# Preview cepat 30 FPS 0.5x hanya scene yang direvisi
npm run episode:render -- --id 2026-12-10-preview-mu-vs-arsenal --render-mode=PREVIEW

# Tarik cache segmen persisten dari GitHub Release privat ke PC lain
npm run cloud:cache-pull -- --id 2026-12-10-preview-mu-vs-arsenal
```

## Ringkasan Semua Script (`package.json`)

| Perintah | Fungsi | Flag Utama |
| --- | --- | --- |
| `npm run episode:create` | Membuat scaffold episode terisolasi baru | `--id`, `--topic`, `--preset`, `--title`, `--fps` |
| `npm run episode:list` | Menampilkan daftar episode dan status output | `--json` |
| `npm run episode:validate` | Memvalidasi metadata JSON, durasi audio, dan aset lokal | `--id`, `--mode <video\|thumbnail\|poster>`, `--require-narration` |
| `npm run episode:render` | Merender video `1080x1920` H.264 MP4 + poster `1080x1350` PNG otomatis + `captions.srt` + `credits.txt` (Incremental `AUTO` default) | `--id`, `--render-mode <AUTO\|FULL\|PARTIAL\|PREVIEW\|POSTER_ONLY>`, `--mode <local\|github>`, `--video-only`, `--frames`, `--revision`, `--crf`, `--fps`, `--overwrite` |
| `npm run cache:plan` | Menampilkan rencana segmen, cache hit/miss, estimasi hemat frame, dan ukuran `.render-cache/` | `--id`, `--json` |
| `npm run cache:migrate` | Memeriksa keyframe `video.mp4` lama dan mengimpor segmen lossless ke `.render-cache/` jika aman | `--id` |
| `npm run cloud:cache-pull` | Mengunduh & memverifikasi cache segmen persisten dari private Release `render-cache-<id>` | `--id`, `--tag`, `--repo` |
| `npm run cloud:cache-push` | Mengunggah cache segmen lokal ke private Release `render-cache-<id>` | `--id`, `--tag`, `--repo` |
| `npm run episode:thumbnail` | Merender thumbnail `1080x1350` PNG | `--id`, `--revision`, `--overwrite`, `--filename`, `--show-safe-guides` |
| `npm run episode:poster` | Merender poster statis `1080x1350` PNG + `credits.txt` | `--id`, `--revision`, `--overwrite`, `--filename`, `--show-safe-guides` |
| `npm run cloud:submit` | Paketkan aset episode ke private Release sementara dan jalankan GitHub Actions | `--id`, `--smoke`, `--video-only`, `--fps`, `--crf`, `--frames`, `--ref`, `--watch`, `--dry-run` |
| `npm run cloud:status` | Pantau status run GitHub Actions, durasi render, dan runner | `--run`, `--watch`, `--repo` |
| `npm run cloud:download` | Unduh artifact hasil render cloud ke `out/<episode_id>/` | `--run`, `--id`, `--revision`, `--overwrite`, `--repo` |
| `npm run cloud:cleanup` | Hapus private Release sementara, tag, artifact Actions, dan file sementara `.cloud/` | `--run`, `--tag`, `--repo` |
| `npm run preset` | Membuat episode baru dari preset (`injury-update`, `news-story`, `player-ratings`) | `<preset>`, `--id`, `--title`, `--fps` |
| `npm run audio:align` | Transkrip Whisper + alignment kata + update `episode.json` | `--id`, `--audio`, `--sync-scenes`, `--skip-whisper` |
| `npm run audio:bgm` | Generate BGM dokumenter WAV sesuai durasi | `--id`, `--duration` |
| `npm run setup:whisper` | Mengunduh dan menyiapkan `whisper.cpp` lokal (sekali per PC) | (tanpa flag) |
| `npm run render` | Alias ke `episode:render` | sama dengan `episode:render` |
| `npm run render:thumb` | Alias ke `episode:thumbnail` | sama dengan `episode:thumbnail` |
| `npm run render:poster` | Alias ke `episode:poster` | sama dengan `episode:poster` |
| `npm run dev` | Membuka Remotion Studio untuk preview interaktif | (tanpa flag) |
| `npm run build` | Membuat bundle produksi Remotion | (tanpa flag) |
| `npm run typecheck` | Menjalankan pengecekan TypeScript (`tsc --noEmit`) | (tanpa flag) |
| `npm run upgrade` | Memperbarui paket Remotion | (tanpa flag) |

## Komposisi Terdaftar (`src/Root.tsx`)

| Composition ID | Dimensi | Format | Kegunaan |
| --- | --- | --- | --- |
| `FootballShort` | `1080x1920` | 120 FPS MP4 | Komposisi utama video 9:16 multi-episode (+ overlay brand 9:16) |
| `Thumbnail` | `1080x1350` | PNG Still | Thumbnail 4:5 khusus (+ overlay brand 4:5) |
| `Thumbnail9x16` | `1080x1920` | PNG Still | Thumbnail 9:16 (4:5 di tengah + atas & bawah blur dari foto thumbnail 4:5) |
| `InstagramPoster` | `1080x1350` | PNG Still | Poster berita Instagram 4:5 tanpa audio (+ overlay brand 4:5) |
| `InstagramPoster9x16` | `1080x1920` | PNG Still | Cover 9:16 poster (4:5 di tengah + atas & bawah blur dari foto poster 4:5) |
| `TheUnitedIndoMaster` | `1080x1920` | 120 FPS MP4 | ID kompatibilitas lama (menerima props episode dinamis) |
| `TheUnitedIndoThumbnail` | `1080x1350` | PNG Still | ID thumbnail kompatibilitas lama |
| `Presets/*` | `1080x1920` | Preview | Preset contoh di Studio (`InjuryUpdate`, `NewsStory`, `PlayerRatings`) |

## 10 Tipe Scene di `episode.json`

| `type` | Fungsi Visual |
| --- | --- |
| `hero-story` | Foto utama + opsional scoreboard crest + efek wipe ke foto kedua + banner alert |
| `big-stat` | Angka statistik besar + foto pendukung |
| `player-spotlight` | Kartu potret 3D satu pemain + badge status |
| `player-grid` | Grid 3D multi-pemain (`two-col`, `three-col`, `two-by-two`) dengan kemunculan bertahap (`revealAtSec`) |
| `player-rating` | Kartu rating pemain gaya FotMob (count-up, warna tier, POTM glow, mini-stats) |
| `news-quote` | Kartu kutipan berita media (sumber, tanggal, kicker, headline, ringkasan) |
| `player-stats` | Baris statistik pemain berurutan di detik `revealAtSec` tanpa menggeser layout |
| `tactical-pitch` | Lapangan taktis 3D dengan 11 marker posisi (`available`, `concern`, `out`) |
| `match-fixture` | Kartu jadwal pertandingan (logo kompetisi, crest Home vs Away, emblem VS, jadwal WIB, stadion) |
| `scoreboard-story` | Papan skor animasi dengan efek pulse dan headline kinetik |
