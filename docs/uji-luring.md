# Uji luring dan uji rilis

Tanggal uji: 20 Desember 2026. Build: `npm run build` dari cabang `pwa-v1`, disajikan dengan `npm run preview` di `http://localhost:4317/`.

## Cara menguji

Peramban: Microsoft Edge (Chromium) yang sudah terpasang di Mac, dijalankan tanpa layar (headless) dan dikendalikan lewat Chrome DevTools Protocol oleh skrip kecil di luar proyek. Tidak ada dependensi baru di proyek. Layar 360 × 800 (ponsel) dan 1280 × 800.

Kondisi luring dibuat dengan tiga cara sekaligus, supaya tidak ada jalur yang lolos:

1. server `npm run preview` dihentikan setelah kunjungan pertama;
2. peramban dijalankan ulang dengan profil yang sama dan aturan DNS yang menolak semua nama host;
3. jaringan halaman disetel luring lewat DevTools (`navigator.onLine` bernilai `false`).

Lighthouse tidak terpasang dan tidak diunduh. Pemeriksaan aksesibilitas dikerjakan dengan skrip pemeriksa di halaman (kontras teks, nama tombol, ukuran target sentuh, jumlah `h1`, `lang`, `title`, landmark, luber horizontal, cincin fokus saat Tab) di 13 rute, terang dan gelap, 360 dan 1280 piksel, ditambah pemeriksaan mata pada tangkapan layar.

## Hasil

| No | Yang diperiksa | Cara | Hasil |
| --- | --- | --- | --- |
| 1 | `npm test`, `npm run test:scripts`, `npm run lint`, `npm run build` | dijalankan di terminal | Lolos. 323 uji aplikasi, 30 uji skrip, lint tanpa peringatan. |
| 2 | Service worker terdaftar dan aktif | `navigator.serviceWorker.ready`, lalu muat ulang | `sw.js` berstatus `activated`, cakupan `/`, halaman dikendalikan setelah muat ulang. |
| 3 | Daftar precache | isi Cache Storage setelah kunjungan pertama | 14 berkas: `index.html`, JS dan CSS di `assets/`, potongan `kota`, dua huruf dan lisensinya, ikon, favicon, manifest. Tidak ada `quran-kemenag/*.json`, tidak ada `verses.quran.com`. |
| 4 | Manifest dan syarat pasang | `Page.getAppManifest`, `Page.getInstallabilityErrors` | Manifest tanpa galat, daftar galat pasang kosong. Peristiwa `beforeinstallprompt` muncul: Beranda menampilkan tombol "Pasang aplikasi". |
| 5 | Beranda luring | buka `#/` lalu muat ulang | Tampil "Hari ini", Minggu 20 Desember 2026, teks Arab dan terjemah. Muat ulang luring juga tampil. |
| 6 | Arsip luring | buka `#/arsip` dan `#/arsip/2026-12-19` | Daftar per bulan tampil; isi 19 Desember tampil lengkap dengan teks Arab. |
| 7 | Tasbih luring | buka `#/tasbih`, ketuk penghitung | Hitungan dari kunjungan daring masih ada, dan naik satu setiap ketukan. Pilihan bacaan berisi 10 sholawat. |
| 8 | Doa luring | buka `#/doa` dan satu bacaan | Empat kategori; Doa dan Zikir kosong dengan pesan "Belum ada bacaan doa." (sengaja, menunggu teks dari pemilik); Sholawat 10 bacaan; Ayat pilihan 3. Bacaan Shalawat Ibrahimiyah terbuka. |
| 9 | Salat luring dengan lokasi tersimpan | pilih Kota Yogyakarta saat daring, lalu buka `#/salat` luring | Jadwal hari ini tampil (Subuh 03:55 sampai Isya 19:13) dengan hitung mundur salat berikutnya. |
| 10 | Kiblat luring | buka `#/kiblat` | "295° dari utara, ke arah barat laut" untuk Kota Yogyakarta. |
| 11 | Surah yang pernah dibuka | buka Al-Fatihah dan Yasin daring, lalu luring | Keduanya terbuka dari cache `quran-kemenag-v1`. |
| 12 | Surah yang belum pernah dibuka | buka Al-Baqarah luring | Pesan "Surah ini belum tersimpan di perangkat. Sambungkan ke internet, lalu coba lagi." dengan tombol "Coba lagi". |
| 13 | "Unduh untuk luring" | tekan tombol saat daring, tunggu selesai, lalu luring buka surah 1 sampai 114 satu per satu | Tertulis "Semua 114 surah sudah tersimpan di perangkat ini."; cache berisi 114 berkas; luring, 114 dari 114 surah terbuka. |
| 14 | Tombol audio luring | luring, tekan Putar pada ayat yang belum pernah diputar | Audio gagal dimuat, semua tombol Putar hilang, tampil catatan "Audio butuh internet. Tombol putar disembunyikan sampai perangkat tersambung lagi." |
| 15 | Permintaan ke pihak ketiga | semua permintaan halaman dan service worker dicatat saat daring | Satu-satunya host selain aplikasi: `verses.quran.com`, hanya saat Putar ditekan. Tidak ada permintaan ke host Kemenag, Google Fonts, atau analitik (hasil sebelum Firebase Analytics ditambahkan pada 1 Januari 2027). Audio tidak masuk Cache Storage. |
| 16 | Pemberitahuan versi baru | profil dengan build lama membuka build baru | "Versi baru tersedia." muncul; "Muat versi baru" memuat ulang ke versi baru; 114 surah yang sudah diunduh tetap tersimpan. |
| 17 | Aksesibilitas dan tata letak | skrip pemeriksa, 13 rute × terang/gelap × 360/1280 | Tidak ada kontras di bawah AA, tidak ada luber horizontal, setiap kontrol bernama, satu `h1` per halaman, `lang="id"`, fokus terlihat saat Tab, konsol tanpa galat. Tautan sumber di dalam kalimat (Tentang, sumber zikir di Tasbih) setinggi baris teks; itu tautan di dalam teks, dikecualikan WCAG 2.5.8. |
| 18 | Header Firebase Hosting | `firebase emulators:start --only hosting` lokal, header dibaca dengan `curl` | `/`, `index.html`, `sw.js`, `workbox-*.js`, `manifest.webmanifest`: `no-cache`. `assets/**`: satu tahun, `immutable`. Huruf, ikon, favicon: 7 hari. `quran-kemenag/*.json`: 1 hari. Tidak ada deploy. |

## Perbaikan dari uji ini

- Precache memuat ikon dan manifest dua kali (18 entri). Sekarang 14 entri tanpa ganda (`vite.config.ts`).
- Tautan "Lewati ke isi" setinggi 43 px. Sekarang paling sedikit 44 px (`src/styles/base.css`).
- `firebase.json`: `/` dan `workbox-*.js` sekarang `no-cache`; huruf, ikon, dan data surah diberi masa simpan.
- `npm run lint` sekarang gagal bila ada peringatan (`oxlint --deny-warnings`).

## Belum diverifikasi (perlu dicek pemilik di ponsel sungguhan)

- Pasang ke layar utama di iPhone (Safari: Bagikan, lalu Tambahkan ke Layar Utama) dan langkah yang ditampilkan aplikasi untuk iPhone.
- Pasang di Android Chrome dari tombol "Pasang aplikasi" sampai ikon muncul di layar utama.
- Kompas di ponsel sungguhan: izin sensor di iPhone, arah jarum, dan pesan saat sensor tidak ada.
- Izin lokasi (GPS) di ponsel: diizinkan dan ditolak.
- Getar di Tasbih (Android; iPhone tidak punya getar dari web).
- Audio benar-benar terdengar saat daring (di uji ini audio dimuat, tetapi tidak didengar).
- Belum diuji: apakah audio yang pernah diputar bisa diputar lagi saat luring. Aplikasi tidak menyimpan audio dan tidak menjanjikannya.
- Uji luring di hosting Firebase sungguhan setelah deploy (uji ini memakai server lokal dan emulator).
- Skor Lighthouse (tidak dijalankan karena Lighthouse tidak terpasang).
- Halaman di tengah pergantian hari saat aplikasi dibiarkan terbuka (sudah diuji otomatis, belum dilihat di ponsel).

## Unggah ke Firebase Hosting

Proyek Firebase: `amalanhariankita` (sudah tertulis di `.firebaserc`, jadi `firebase use --add` tidak perlu lagi).

```
npm run build
firebase hosting:channel:deploy coba    # pratinjau dulu, alamat sementara
firebase deploy --only hosting          # setelah pratinjau benar
```
