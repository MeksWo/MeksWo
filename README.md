<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/header-light.svg" />
  <img src="assets/header-dark.svg" alt="Apmaus — MeksWo" width="100%" />
</picture>

Kumpulan proyek personal di **Windows**, **Android**, dan **Google Workspace** — mulai dari aplikasi streaming cross-platform, tools operasional harian, sampai patch performa game buat laptop iGPU.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/repos-overview-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/repos-overview-light.svg" />
  <img src="assets/repos-overview-dark.svg" alt="Repository Breakdown and Language Footprint" width="100%" />
</picture>

### Media & System

- **[enigma-stream](https://github.com/MeksWo/enigma-stream)** — Aplikasi streaming untuk Windows (Electron, Node.js, WebGL2 Anime4K) dan Android (Kotlin, Jetpack Compose, Media3) dengan HLS failover, WebTorrent, dan sinkronisasi subtitle berbasis audio. · [enigmastream.my.id](https://enigmastream.my.id)
- **[heavy-rain-igpu-fix](https://github.com/MeksWo/heavy-rain-igpu-fix)** — Patch DXVK v1.10.3 dan installer PowerShell buat mengatasi freeze, white screen, dan bug resolusi *Heavy Rain* di laptop iGPU Intel/AMD tanpa ubah power plan. · [Preset Calculator](https://mekswo.github.io/heavy-rain-igpu-fix/)

### Operational Tools & Automation

Sebagian besar berjalan di Google Apps Script atau langsung di browser, dengan skema data yang saling nyambung di beberapa repo:

- **[wa-ops-bot-suite](https://github.com/MeksWo/wa-ops-bot-suite)** — Bot WhatsApp berbasis webhook Fonnte (router 3-in-1 + 3 versi standalone) untuk cek antrean order, rekap insiden lewat chat pribadi, dan cek jadwal shift.
- **[opsguard-monitor](https://github.com/MeksWo/opsguard-monitor)** — Dashboard log insiden dan downtime dengan Chart.js, peta Leaflet, dan import chat WA; berbagi skema `DATA_INSIDEN_<YEAR>` yang sama dengan `wa-ops-bot-suite`.
- **[attendgeo](https://github.com/MeksWo/attendgeo)** — Web app presensi berbasis geofencing GPS (Haversine) dan kamera live, lengkap dengan persetujuan lembur dan panel supervisor.
- **[inspectdoc-ba](https://github.com/MeksWo/inspectdoc-ba)** — Form inspeksi fasilitas lapangan (*Berita Acara*) dengan 3 tanda tangan canvas, arsip foto Drive, dan generator PDF A4 2 halaman.
- **[sheetpulse-analytics](https://github.com/MeksWo/sheetpulse-analytics)** — Rekap file Excel/CSV order dan hitung kebutuhan material (BOM) langsung di browser lewat SheetJS dan Chart.js tanpa upload ke server.
