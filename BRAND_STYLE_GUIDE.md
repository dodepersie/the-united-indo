# The United Indo — Brand & Production Style Guide (Master Reference)

Dokumen ini mengunci seluruh aturan desain dan teknis **The United Indo** agar setiap video yang dibuat—baik secara manual maupun dengan bantuan AI di PC kantor / PC lain—selalu identik secara kualitas dan identitas visual.

## 1. Canvas & Safe Area (WAJIB)
- **Video 9:16:** `1080 × 1920`, FPS `60` (standar cepat) atau `120` (flagship ultra-smooth).
  - Top 15% (`0..288px`) & Bottom 15% (`1632..1920px`): **DILARANG** menaruh teks, kartu, atau badge! Hanya boleh gradasi backdrop atmosferik (tanpa bar hitam keras).
  - Kolom broadcast utama: `x: 90..990` (lebar `900px`), konten kartu mulai `y: 350px` hingga maksimal `y: 1320px`.
  - Red Progress Bar global: `x: 90`, `y: 294`, lebar `900px`, tinggi `5px`, warna `#DA291C`, selalu `0%` (frame 0) → `100%` (frame akhir).
  - Subtitle CapCut Selected Text: `bottom: 400px`, `maxWidth: 810px` (aman di dalam zona 70% tengah, tidak pernah menabrak kartu maupun safe zone bawah).
- **Thumbnail 4:5:** `1080 × 1350`.
  - Top 15% (`0..203px`) & Bottom 15% (`1147..1350px`) **wajib kosong** untuk watermark/branding.
  - Tidak boleh ada subtitle maupun progress bar di Thumbnail.

## 2. Warna & Tipografi
- **Primary Crimson:** `#DA291C` (Dark: `#8B110B`)
- **Canvas Obsidian:** `#08090C`
- **Highlight Gold:** `#FFD43B`
- **Status Colors:** Injured `#E53935` | Doubtful/Assessment `#F5B942` | Suspended `#EF8C32` | Solution `#43A047` | UCL Blue `#1D4ED8` | FotMob POTM `#0EA5E9`
- **Fonts (`@remotion/google-fonts`):**
  - Headline: `Anton` (400, uppercase)
  - Statistics / Badges / Labels: `Barlow Condensed` (700, 800)
  - Subtitles: `Montserrat` (700, 800, 900)
  - Body / Notes: `Inter` (500, 600, 700)

## 3. Aturan Animasi & Transisi
- Gunakan `CinematicCamera` + `Parallax3DPhoto` (`@remotion/gsap`).
- Setiap `<Sequence>` scene memiliki overlap `0.25s` agar transisi GSAP **tidak pernah menampilkan frame hitam** (zero black frames).
- Jangan gunakan `Math.random()` atau animasi CSS `transition`/`@keyframes` yang tidak deterministik.
- Semua potret wajah pemain gunakan `objectPosition: "50% 14%"` hingga `"50% 22%"` agar kepala tidak terpotong.
- Logo klub harus transparan PNG (`objectFit: "contain"`), jangan pernah menaruh kotak putih di belakang crest.

## 4. Aturan Audio & Subtitle
- Audio narasi (`public/audio/narration.mp3`) wajib dimulai di frame `0` dengan pitch & kecepatan 100% asli (`volume={1}`).
- BGM (`public/audio/bgm/documentary-score.wav`) di-duck di kisaran `0.075` (~-22 dB) saat bicara dan `0.12` saat jeda diam (`silences`).
- Subtitle mengikuti gaya **CapCut Selected Text**: maksimal 2 baris, nama pemain/klub tidak terpotong antar grup (diatur lewat `scripts/pronunciation-map.json`), hanya kata yang sedang diucapkan yang menyala kuning emas `#FFD43B`.

## 5. Aturan Editorial & Outro
- Intro berdurasi ~`1.5s` (bisa langsung dipakai ulang sebagai Thumbnail 4:5).
- Saat menyebut statistik pemain (`player-stats` atau `miniStats`), tampilkan angka **tepat saat diucapkan** (`revealAtSec`), bukan semuanya sejak awal.
- Outro selalu menampilkan pertanyaan interaksi + pill kuning **"TULIS DI KOLOM KOMENTAR!"** + pill merah **"FOLLOW THE UNITED INDO"**.
