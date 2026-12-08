# The United Indo — Master Video Composition Studio

Template **Remotion + GSAP** portabel dan siap pakai untuk memproduksi video vertikal **The United Indo** (Reels / TikTok / Shorts `1080×1920`) beserta Thumbnail `4:5` (`1080×1350`) dengan gaya visual, safe area, subtitle CapCut *Selected Text*, dan sistem audio yang terkunci konsisten — siap dipakai di **PC kantor, laptop, maupun PC lain**.

---

## Standar Visual Terkunci
- **Resolusi Video:** `1080 × 1920` (9:16), default `60 FPS` (bisa dinaikkan ke `120 FPS` di `video-data.json`)
- **Resolusi Thumbnail:** `1080 × 1350` (4:5) otomatis sinkron dari data `intro`
- **Safe Area Wajib (15% Atas & Bawah):**
  - Video 9:16: `288px` atas & `288px` bawah kosong untuk watermark/logo (hanya gradasi atmosfer, tanpa bar hitam)
  - Thumbnail 4:5: `203px` atas & `203px` bawah kosong untuk watermark/logo
  - Konten inti selalu berada di kolom tengah `900px` (`x: 90..990`, `y: 350..1320`)
- **Progress Bar Global:** Garis merah `#DA291C` di `y: 294px` (`0%` di frame 0 → `100%` di frame terakhir, tidak pernah reset antar scene)
- **Subtitle CapCut "Selected Text":** `Montserrat ExtraBold` uppercase, stroke hitam `5px`, kata aktif menyala emas `#FFD43B` (`1.06x`), posisi `bottom: 400px`
- **Tipografi & Warna:** `Anton` (headline), `Barlow Condensed` (statistik & badge), `Montserrat` (subtitle), `Inter` (teks pendukung) • `#DA291C`, `#08090C`, `#FFD43B`
- **Audio Multi-Track:** Narasi asli unaltered + BGM otomatis *ducking* (`-22 dB` saat narasi bicara, naik halus saat jeda) + **30 file SFX bawaan** di `public/audio/sfx/`

---

## Cara Pakai di PC Kantor / PC Lain

Project ini **100% portabel** (tidak ada path hardcoded ke PC tertentu).

### Opsi A — Via GitHub (Paling Praktis untuk Sync Antar PC)
1. Push folder ini ke repository GitHub pribadi (file berat seperti `node_modules/`, `whisper.cpp/`, dan `out/` sudah otomatis diabaikan lewat `.gitignore`).
2. Di PC kantor / PC lain (pastikan **Node.js v20 atau v22+** sudah terpasang):
   ```powershell
   git clone <URL-REPO-ANDA>
   cd The_United_Indo_Master_Video_Studio
   npm install
   ```
3. (Opsional, sekali saja per PC jika ingin auto-transkrip subtitle dari voiceover):
   ```powershell
   npm run setup:whisper
   ```

### Opsi B — Via ZIP / Flashdisk / Google Drive
1. Copy seluruh folder `The_United_Indo_Master_Video_Studio`, **KECUALI** folder `node_modules/`, `whisper.cpp/`, dan `out/` (ukuran jadi sangat ringan).
2. Extract di PC kantor, buka terminal di dalam folder tersebut, lalu jalankan:
   ```powershell
   npm install
   ```
3. Jalankan `npm run dev` untuk membuka **Remotion Studio** di browser!

---

## Alur Cepat Membuat Video Baru

### 1. Pilih Preset Dasar (Opsional)
Tersedia 3 preset siap pakai yang langsung bisa dilihat juga di folder `Presets` pada Remotion Studio:
```powershell
npm run preset -- injury-update    # Krisis cedera / squad update / preview laga
npm run preset -- news-story       # Breaking news / analisis / respon kritik
npm run preset -- player-ratings   # Rating pemain gaya FotMob
```

### 2. Siapkan Aset Episode Baru
- Taruh foto-foto pemain / pertandingan di `public/images/` (atau pakai langsung URL `https://...` di JSON).
- Taruh file voiceover narasi (misal dari ElevenLabs) di `public/audio/narration.mp3`.
- *(Opsional)* Simpan naskah teks narasi di `public/audio/script.txt` agar ejaan nama pemain di Whisper makin akurat.

### 3. Sinkronkan Audio, Subtitle & BGM
```powershell
npm run audio:align
npm run audio:bgm
```
> Tips: Tambahkan `-- --sync-scenes` (`npm run audio:align -- --sync-scenes`) untuk otomatis menggeser `startMs`/`endMs` setiap scene mengikuti kata kunci `cuePhrase` di `video-data.json`.

### 4. Edit Isi Scene di `video-data.json` & Preview
Buka Remotion Studio untuk cek animasi, timing, dan toggle `showSafeGuides: true` untuk cek safe area:
```powershell
npm run dev
```

### 5. Render Video & Thumbnail
```powershell
npm run render        # Output: out/video.mp4 (1080x1920)
npm run render:thumb  # Output: out/thumbnail-4x5.png (1080x1350)
npm run render:all    # Render keduanya sekaligus
```

---

## 10 Tipe Scene Tersedia di `video-data.json`

| `type` | Fungsi / Gaya Visual |
| --- | --- |
| `hero-story` | Foto utama + opsional scoreboard crest atas + efek *wipe* ke foto kedua + banner alert |
| `big-stat` | Angka raksasa dramatis (contoh: `10 PEMAIN TERANCAM`) + foto pendukung |
| `player-spotlight` | Kartu potret 3D pemain tunggal + badge status (`injured`, `doubtful`, `suspended`, `solution`, `highlight`) |
| `player-grid` | Grid 3D multi-pemain (`two-col`, `three-col`, `two-by-two`) dengan kemunculan berurutan (`revealAtSec`) |
| `player-rating` | Kartu rating pemain gaya FotMob (count-up rating, warna tier otomatis, POTM glow, sub-on, kartu kuning, mini-stats) |
| `news-quote` | Kartu berita media (publisher pill, tanggal, kicker, headline mask-reveal, ringkasan faktual) |
| `player-stats` | Baris statistik pemain berurutan (muncul tepat di detik `revealAtSec` tanpa menggeser layout) |
| `tactical-pitch` | Lapangan taktis 3D miring dengan radar scanline & 11 marker posisi (`available` / `concern` / `out`) |
| `match-fixture` | Kartu jadwal pertandingan (logo kompetisi, crest transparan Home vs Away, emblem VS 3D, tanggal/jam WIB/stadion) |
| `scoreboard-story` | Papan skor animasi dengan efek pulse + headline kinetik |

---

## Pustaka SFX Bawaan (`public/audio/sfx/`)
Semua file `.wav` sudah dibundel siap pakai di setiap PC:
- **Impact & Drama:** `impact-deep.wav`, `boom-low.wav`, `sub-hit.wav`, `cinematic-impact.wav`, `break-impact.wav`, `goal-impact.wav`, `victory-impact.wav`, `warning-impact.wav`, `warning-tone.wav`
- **Transisi & Whoosh:** `whoosh-metallic.wav`, `whoosh-news.wav`, `remotion-whoosh.wav`, `remotion-whip.wav`, `riser-cinematic.wav`, `tension-riser.wav`
- **UI & Statistik:** `stat-tick.wav`, `clock-tick.wav`, `scoreboard-flip.wav`, `ui-click.wav`, `remotion-click.wav`, `remotion-switch.wav`, `remotion-shutter.wav`, `sub-marker.wav`, `comment-notification.wav`
- **Atmosfer Sepak Bola:** `crowd-swell.wav`, `stadium-swell.wav`, `referee-whistle.wav`, `whistle-referee.wav`, `football-kick.wav`, `heartbeat.wav`

---

## Tips Pakai Bersama AI Assistant di PC Kantor
Cukup buka folder `The_United_Indo_Master_Video_Studio` sebagai workspace di Antigravity / IDE Anda, lalu katakan misalnya:
> *"Buatkan episode baru di `video-data.json` menggunakan style The United Indo sesuai `BRAND_STYLE_GUIDE.md` untuk topik [X] dengan narasi di `public/audio/narration.mp3`."*
