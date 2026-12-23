# The United Indo — Brand & Production Style Guide (Master Reference)

Dokumen ini mengunci seluruh aturan desain dan teknis **The United Indo** agar setiap video yang dibuat—baik secara manual maupun dengan bantuan AI di PC kantor / PC lain—selalu identik secara kualitas dan identitas visual.

## 1. Canvas, Brand Overlay & Safe Area (WAJIB)
- **Video 9:16:** `1080 × 1920`, FPS `60` (standar cepat) atau `120` (flagship ultra-smooth).
  - **Cover Thumbnail di Frame 0 (WAJIB):** Frame `0` video (`from={0}, durationInFrames={1}`, `showThumbnailFrame0 ?? true`) menampilkan langsung komposisi **Thumbnail 9:16 Blur (`Thumbnail9x16Composition`)** tanpa progress bar, tanpa subtitle, dan tanpa duplikasi overlay logo, sehingga frame pertama `video.mp4` otomatis menjadi thumbnail video di Reels/TikTok/Shorts. Mulai frame `1` hingga selesai berjalan normal dengan `CinematicIntro`, progress bar, subtitle, dan Overlay 1 (audio tetap dimulai tepat di frame `0`).
  - **Overlay Brand Video (WAJIB):** Pasang overlay PNG transparan `public/shared/overlays/video-overlay-9x16.png` (`1080 × 1920`, logo The United Indo di zona aman atas `y=130..228`) di atas frame pemutaran video (`MasterComposition.tsx`).
  - **Background Dinamis Sesuai Match/Berita (WAJIB):** Jangan menggunakan `shared/backdrops/old-trafford.jpg` secara statis di setiap video. Selalu gunakan background stadion/suasana laga atau konteks berita yang dinamis dan relevan dengan episode (`defaultBackdrop`, `intro.backdropImage`, `poster.backdropImage`, dan `backdrop` per scene).
  - Top 15% (`0..288px`) & Bottom 15% (`1632..1920px`): **DILARANG** menaruh teks, kartu, atau badge tambahan! Hanya boleh gradasi backdrop atmosferik dan overlay brand resmi (tanpa bar hitam keras).
  - Kolom broadcast utama: `x: 90..990` (lebar `900px`), konten kartu mulai `y: 350px` hingga maksimal `y: 1320px`.
  - Red Progress Bar global: `x: 90`, `y: 294`, lebar `900px`, tinggi `5px`, warna `#DA291C`, selalu `0%` (frame 0) → `100%` (frame akhir).
  - Subtitle CapCut Selected Text: `bottom: 400px`, `maxWidth: 810px` (aman di dalam zona 70% tengah, tidak pernah menabrak kartu maupun safe zone bawah).
- **Thumbnail / Poster 4:5:** `1080 × 1350`.
  - **Overlay Brand Thumbnail (WAJIB):** Pasang overlay PNG transparan `public/shared/overlays/thumbnail-overlay-4x5.png` (`1080 × 1350`, logo The United Indo di zona aman atas `y=58..156`) di atas komposisi `Thumbnail` dan `InstagramPoster`.
  - Top 15% (`0..203px`, hanya untuk overlay brand + backdrop) & Bottom 15% (`1147..1350px`) **wajib kosong** dari konten kartu/teks lain.
  - Tidak boleh ada subtitle maupun progress bar di Thumbnail.
- **Thumbnail / Cover 9:16 (`Thumbnail9x16` / `InstagramPoster9x16`):** `1080 × 1920` (WAJIB dihasilkan berdampingan dengan versi 4:5 sekaligus dipasang pada **frame 0 video**).
  - Menempatkan hasil thumbnail 4:5 (`1080 × 1350`, lengkap dengan overlay brand 4:5) tepat di tengah secara vertikal (`y=285..1635`).
  - Bagian atas (`285px`, `y=0..285`) dan bawah (`285px`, `y=1635..1920`) diisi background blur dinamis sesuai match/berita yang diambil dari foto utama thumbnail 4:5 (`heroPhoto` atau `poster.blurBackdropImage`, `blur(24px)` + transisi tepi halus) agar selaras antara cover Reels/TikTok 9:16 dan grid profil 4:5.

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
- **Animasi Count-Up Wajib untuk Angka & Statistik:** Setiap angka atau statistik di dalam video (`big-stat`, `player-stats`, `match-stats-comparison`, `player-rating` rating & `miniStats`, `league-table` M/GD/PTS, dan `scoreboard-story` pada mode video) **wajib** menggunakan animasi count-up deterministik berbasis frame (`src/lib/countUp.ts`, cubic ease-out, `fontVariantNumeric: "tabular-nums"`). Pada mode Thumbnail/Poster 4:5, tampilkan langsung nilai akhirnya secara statis.
- Logo klub harus transparan PNG (`objectFit: "contain"`), jangan pernah menaruh kotak putih di belakang crest.

## 4. Aturan Audio & Subtitle
- Audio narasi (`public/audio/narration.mp3`) wajib dimulai di frame `0` dengan pitch & kecepatan 100% asli (`volume={1}`).
- BGM (`public/audio/bgm/documentary-score.wav`) di-duck di kisaran `0.075` (~-22 dB) saat bicara dan `0.12` saat jeda diam (`silences`).
- Subtitle mengikuti gaya **CapCut Selected Text**: maksimal 2 baris, nama pemain/klub tidak terpotong antar grup (diatur lewat `scripts/pronunciation-map.json`), hanya kata yang sedang diucapkan yang menyala kuning emas `#FFD43B`.

## 5. Aturan Editorial, Aset Foto & Outro
- **Foto Match Asli (WAJIB):** Setiap membahas pertandingan tertentu, wajib gunakan foto asli/nyata dari pertandingan tersebut (verifikasi lawan, tanggal, jersey, dan konteksnya). Dilarang mengambil foto acak, stok generik, atau foto tidak jelas.
- **Subjek Foto Terlihat Jelas (WAJIB):** Setiap foto (baik foto match maupun potret pemain) wajib menampilkan subjek utama dengan jelas — tajam, resolusi tinggi, tidak buram/terlalu jauh, tidak terhalang objek/pemain lain, dan framing (`objectPosition`) tepat sehingga wajah/kepala subjek tidak terpotong.
- **Foto Pemain Kit Resmi (WAJIB):** Untuk kartu/potret pemain (spotlight, rating, grid skuad, cedera, intro/outro), wajib gunakan **foto pemain dengan kit resmi dari website resmi klub** (mis. `manutd.com` atau website resmi klub pemain saat ini), **JANGAN gunakan foto aksi di saat pertandingan**.
- **Foto Dinamis & Tidak Repetitif (WAJIB):** Jangan menggunakan foto Mauricio Pochettino (atau tokoh/manajer/pemain lain) yang itu-itu saja berulang kali di setiap episode atau intro/thumbnail. Selalu gunakan foto yang dinamis, bervariasi, dan sesuai konteks laga/topik terbaru.
- **Intro & Thumbnail/Poster 4:5 / 9:16:** Berdurasi ~`1.5s` (komponen bersama `CinematicIntro.tsx` dipakai untuk Intro video maupun Thumbnail/Poster). **DILARANG** memasang badge merah di kiri atas (`alertCounter`), badge merah `kicker`, kartu strip mini potret (`supportStrip`), maupun teks `"Source: ..."` pada Thumbnail/Poster 4:5 dan Cover 9:16 (kredit `Source:` hanya tampil di pojok kiri bawah layar saat video diputar mulai frame 1). Untuk topik berita non-pertandingan, hapus juga pill tanggal, stadion, dan matchweek. Untuk episode pertandingan, sejajarkan grid kiri dan kanan di bagian atas foto pada ketinggian pill yang sama (`50px`): di kiri, susun **tanggal pertandingan (`FotMobCalendarIcon`) di ATAS nama stadion (`FotMobStadiumIcon`)** dalam pill yang cukup besar, sejajar dengan badge kompetisi di kanan. Tampilkan **matchup (`matchupPill`) di dalam pill badge bergaya scoreboard dengan efek progressive fluid liquid glass**, dengan **skor/`VS` di dalam pill badge tersendiri TANPA italic dan TANPA shadow** (`fontStyle: "normal"`, `boxShadow: "none"`, `textShadow: "none"`).
- **Tabel Klasemen (`LeagueTableCard`):** **DILARANG** menaruh deskripsi/`statusTag` di bawah nama tim — tampilkan hanya posisi, logo klub, nama tim, M, GD, dan PTS secara bersih.
- **Kartu Jadwal (`MatchFixtureCard`):** Tanggal, jam kick-off, dan nama stadion ditampilkan sebagai **list minimalis dengan icon FotMob** (`FotMobCalendarIcon`, `FotMobClockIcon`, `FotMobStadiumIcon`), bukan grid 3 kolom yang kepanjangan/menumpuk.
- Kartu `PlayerRatingCard` menampilkan logo klub di samping nama pemain (tanpa badge nomor punggung), dengan glow/shadow skor yang halus dan bersih.
- Saat menyebut statistik pemain (`player-stats` atau `miniStats`), tampilkan angka **tepat saat diucapkan** (`revealAtSec`) dengan animasi count-up, bukan statis sejak awal.
- **Logo Gol & Assist ala FotMob (WAJIB):** Jika pemain mencetak gol atau assist, tampilkan badge logo **Gol (bola)** dan/atau **Assist (sepatu bola `ic_assist`)** resmi FotMob (`src/components/FotMobContributionBadges.tsx`). Jika satu pemain mencetak lebih dari 1 gol atau lebih dari 1 assist, **tumpuk (overlap) logo gol/assist-nya** secara horizontal. Pada baris statistik kontribusi (`PlayerStatsCard`), tampilkan avatar bulat **foto headshot pemain dari FotMob** (`images.fotmob.com/image_resources/playerimages/<id>.png`) dengan tumpukan logo Gol/Assist di sudut kanan bawah avatar.
- **Penyebutan Nama Klub (WAJIB):** Jangan pernah menyebut `"MU"`, `"United"`, atau `"Man Utd"` pada teks layar, headline, skor, statistik, maupun ringkasan — **selalu gunakan `"Man United"`** (kecuali pada nama channel `"The United Indo"`).
- **Copywriting Bersih (`antislop-copywriting` saja):** Terapkan **hanya** `.agents/skills/antislop-copywriting/SKILL.md` (dari `miqdadbadjuber/anti-slop`) untuk seluruh teks di layar (headline, kicker, badge, label statistik, ringkasan, CTA). Tulis singkat, konkret, berbasis fakta, bebas klise/buzzword AI dan filler agar layar video tidak pernah menumpuk dengan teks yang tidak jelas.
- Outro selalu menampilkan pertanyaan interaksi + pill kuning **"TULIS DI KOLOM KOMENTAR!"** + pill merah **"FOLLOW THE UNITED INDO"**.
