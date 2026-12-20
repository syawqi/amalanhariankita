# Ayat Ayat Motivasi

Aplikasi web (PWA) untuk pengikut @ayatayat_motivasi: konten harian dari akun, Al-Qur'an Kemenag dengan audio, jadwal salat, arah kiblat, tasbih, serta doa, zikir, dan sholawat. Bisa dipasang di layar utama dan dipakai tanpa internet. Tanpa server, tanpa login, tanpa analitik: semua data ikut di dalam aplikasi, pengaturan pengguna disimpan di `localStorage` perangkatnya.

Rancangan lengkap: `docs/superpowers/specs/2026-12-20-ayatmotivasi-pwa-design.md`.

## Kebutuhan

- Node.js 22 (versi 22.12 atau lebih baru; dibangun dengan 22.20). Dengan nvm: `nvm use` membaca `.nvmrc`.
- Untuk unggah: Firebase CLI (`npm install -g firebase-tools`) dan akses ke proyek `amalanhariankita`.

Pasang dependensi sekali: `npm install`.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | server pengembangan (tanpa service worker) |
| `npm test` | uji aplikasi (Vitest) |
| `npm run test:scripts` | uji skrip data di `scripts/` |
| `npm run lint` | pemeriksa kode (oxlint, gagal bila ada peringatan) |
| `npm run build` | build produksi ke `dist/` |
| `npm run preview` | sajikan `dist/` secara lokal, dengan service worker |
| `npm run data:quran` | buat ulang `public/quran-kemenag/*.json` dan `src/data/surah.json` |
| `npm run data:konten` | buat ulang `src/data/konten.json` dari folder konten akun |
| `npm run data:doa` | buat ulang `src/data/doa.json` dan `src/data/zikir.json` dari `scripts/doa-sumber.json` |
| `npm run data:kota` | buat ulang `src/data/kota.json` dari Wikidata |

Sebelum commit: `npm test`, `npm run test:scripts`, `npm run lint`, dan `npm run build` harus lolos.

## Peta folder

- `src/features/*`: satu folder per layar (beranda, quran, salat, kiblat, tasbih, doa, tentang, pwa), berisi komponen, logika, CSS, dan ujinya.
- `src/lib`: yang dipakai lintas fitur (penyimpanan `localStorage`, tanggal).
- `src/styles`: `tokens.css` (warna, huruf, jarak) dan `base.css` (gaya bersama).
- `src/ui`: ikon.
- `src/data`: data JSON yang dibuat skrip, dengan `SUMBER-*.md` yang menjelaskan asalnya. Jangan disunting tangan.
- `public/quran-kemenag`: 114 berkas surah (dimuat saat dibuka, tidak di-precache), `SUMBER.md`.
- `scripts`: skrip pembuat data dan ujinya; `buat-ikon.py` (ikon sementara), `cek-huruf.mjs` (cek huruf Arab di font).
- `docs`: rancangan, rencana, dan hasil uji luring (`docs/uji-luring.md`).

## Menambah konten harian

Konten Beranda dan Arsip diambil dari folder konten akun (kartu dan reel). Setelah kartu atau reel baru ada di folder itu:

```
npm run data:konten
npm run test:scripts
npm run build
```

Lalu unggah ulang. Butir bertanggal depan ikut dibundel tetapi baru tampil pada tanggalnya. Aturan lengkap: `src/data/SUMBER-konten.md`.

## Menambah doa, zikir, atau sholawat

Teks doa, zikir, dan sholawat hanya dari quran.nu.or.id, hadits.nu.or.id, atau quran.nu.or.id/doa. Ayat pilihan diambil dari data Qur'an Kemenag di `public/quran-kemenag/`, tidak dari situs NU. Teks Arab tidak pernah diketik.

`robots.txt` situs NU melarang agen AI (termasuk Claude) mengambil halamannya. Karena itu skrip tidak mengambil halaman NU sendiri: halaman disimpan oleh orang dari peramban.

1. Buka halaman di peramban, lalu simpan HTML-nya ke `data-src/nu/` dengan nama alamatnya tanpa `https://`, setiap `/` diganti `_`, ditambah `.html`. Contoh: `quran.nu.or.id_wirid_shalawat_shalawat-badar.html`.
2. `npm run data:doa -- --usul <alamat>` mencetak draf entri dengan penanda awal dan akhir yang disalin dari halaman. (`--tinjau <alamat>` menampilkan blok bernomor halaman itu.)
3. Periksa draf, isi `id`, `kelompok` (`doa`, `zikir`, atau `sholawat`), `tasbih`, dan `target`, lalu tambahkan ke `scripts/doa-sumber.json`. Ayat pilihan (`kelompok` `ayat`) ditulis dengan `quran` (nomor surah dan ayat), bukan `url`.
4. `npm run data:doa`, lalu `npm run test:scripts` dan `npm run build`.

Skrip membaca halaman dari `data-src/nu/` dan berhenti dengan pesan "halaman belum tersimpan di data-src/nu/<nama>" bila halaman belum disimpan. Pilihan `--ambil` (misalnya `npm run data:doa -- --ambil --usul <alamat>`) membuat skrip mengambil sendiri halaman yang belum tersimpan; pilihan itu hanya untuk dijalankan oleh orang, tidak oleh asisten AI. Skrip juga gagal bila teks hasil tidak sama persis dengan halaman. Rincian: `src/data/SUMBER-doa.md`.

## Unggah ke Firebase Hosting

`firebase.json` dan `.firebaserc` (proyek `amalanhariankita`) sudah ada. Hosting statis saja, tanpa rewrite (aplikasi memakai alamat `#/`).

```
npm run build
firebase hosting:channel:deploy coba    # pratinjau di alamat sementara, langkah pertama yang aman
firebase deploy --only hosting          # setelah pratinjau benar
```

Header cache di `firebase.json`: `index.html`, `sw.js`, `workbox-*.js`, dan `manifest.webmanifest` selalu dicek ulang (`no-cache`) supaya versi baru cepat sampai; berkas di `assets/` bernama hash, jadi disimpan setahun; huruf dan ikon 7 hari; berkas surah 1 hari (di perangkat, service worker menyimpannya sendiri).

## Aturan desain dan kode

- Arah tampilan: `DESIGN.md`.
- Penyaring UI, teks, dan komentar kode: skill antislop di `.claude/skills/`.
- Standar kode: bagian "Standar kode" di `CLAUDE.md`.

## Yang masih di tangan pemilik

- Izin tertulis LPMQ untuk teks dan terjemahan Qur'an Kemenag.
- Penggunaan teks NU Online (10 sholawat sudah diambil; lihat `src/data/SUMBER-doa.md`), dan daftar doa serta zikir yang menunggu persetujuan. Tab Doa dan Zikir masih kosong.
- Ikon dan logo aplikasi. Ikon sekarang hanya pengganti sementara ("AAM").
- Uji di ponsel sungguhan: pasang di iPhone dan Android, kompas, izin lokasi. Daftarnya di `docs/uji-luring.md`.
