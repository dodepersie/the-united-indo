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
- **Intro & Thumbnail/Poster 4:5:** Berdurasi ~`1.5s` (bisa langsung dipakai ulang sebagai Thumbnail/Poster 4:5). **DILARANG** memasang badge merah di kiri atas (`alertCounter` seperti `"1v19"`, `"18v19"`). **DILARANG** menampilkan badge merah `kicker` (seperti `"PREMIER LEAGUE • MATCH PREVIEW"`). Tampilkan **nama pertandingan (`matchupPill`) berukuran besar tanpa border/kotak pill**. Jika mencantumkan sumber, gunakan `sourceCredit` agar tampil kecil sebagai `"Source: ..."` di bawah dan di luar Card Box.
- **Tabel Klasemen (`LeagueTableCard`):** **DILARANG** menaruh deskripsi/`statusTag` di bawah nama tim — tampilkan hanya posisi, logo klub, nama tim, M, GD, dan PTS secara bersih.
- **Kartu Jadwal (`MatchFixtureCard`):** Tanggal, jam kick-off, dan nama stadion ditampilkan sebagai **list minimalis dengan icon FotMob** (`FotMobCalendarIcon`, `FotMobClockIcon`, `FotMobStadiumIcon`), bukan grid 3 kolom yang kepanjangan/menumpuk.
- Kartu `PlayerRatingCard` menampilkan logo klub di samping nama pemain (tanpa badge nomor punggung), dengan glow/shadow skor yang halus dan bersih.
- Saat menyebut statistik pemain (`player-stats` atau `miniStats`), tampilkan angka **tepat saat diucapkan** (`revealAtSec`) dengan animasi count-up, bukan statis sejak awal.
- **Logo Gol & Assist ala FotMob (WAJIB):** Jika pemain mencetak gol atau assist, tampilkan badge logo **Gol (bola)** dan/atau **Assist (sepatu bola `ic_assist`)** resmi FotMob (`src/components/FotMobContributionBadges.tsx`). Jika satu pemain mencetak lebih dari 1 gol atau lebih dari 1 assist, **tumpuk (overlap) logo gol/assist-nya** secara horizontal. Pada baris statistik kontribusi (`PlayerStatsCard`), tampilkan avatar bulat **foto headshot pemain dari FotMob** (`images.fotmob.com/image_resources/playerimages/<id>.png`) dengan tumpukan logo Gol/Assist di sudut kanan bawah avatar.
- **Penyebutan Nama Klub (WAJIB):** Jangan pernah menyebut `"MU"`, `"United"`, atau `"Man Utd"` pada teks layar, headline, skor, statistik, maupun ringkasan — **selalu gunakan `"Man United"`** (kecuali pada nama channel `"The United Indo"`).
- **Copywriting Bersih (`antislop-copywriting` saja):** Terapkan **hanya** `.agents/skills/antislop-copywriting/SKILL.md` (dari `miqdadbadjuber/anti-slop`) untuk seluruh teks di layar (headline, kicker, badge, label statistik, ringkasan, CTA). Tulis singkat, konkret, berbasis fakta, bebas klise/buzzword AI dan filler agar layar video tidak pernah menumpuk dengan teks yang tidak jelas.
- Outro selalu menampilkan pertanyaan interaksi + pill kuning **"TULIS DI KOLOM KOMENTAR!"** + pill merah **"FOLLOW THE UNITED INDO"**.
