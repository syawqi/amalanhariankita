# Amalan Harian Kita

Aplikasi web (PWA) untuk pengikut @ayatayat_motivasi: konten harian dari akun, Al-Qur'an Kemenag dengan audio, jadwal salat, arah kiblat, tasbih, serta doa, zikir, dan sholawat. Bisa dipasang di layar utama dan dipakai tanpa internet. Tanpa server sendiri dan tanpa login: semua data ikut di dalam aplikasi, pengaturan pengguna disimpan di `localStorage` perangkatnya. Aplikasi mengirim data pemakaian ke Google Analytics, yang bisa dimatikan pengguna (lihat Analitik).

Tema terang atau gelap mengikuti perangkat sampai pengguna menekan tombol Tema di kanan atas; pilihannya disimpan di perangkat (`aam:tema`, `src/lib/tema.ts`).

Amalan saya: di Beranda, pengguna punya daftar Pagi dan Petang sendiri. Bacaan di menu Doa dan surah disimpan lewat "Simpan ke amalan", dibuka dengan satu ketukan, dan bisa dicentang sebagai sudah dibaca; centangnya berlaku untuk hari itu saja. Daftar ada di `aam:amalan`, centang di `aam:amalan:centang` (`src/features/amalan/`).

Rancangan lengkap: `docs/superpowers/specs/2026-12-20-ayatmotivasi-pwa-design.md`.

## Analitik

Firebase Analytics, lewat satu modul: `src/lib/analitik.ts`. Berkas lain tidak mengimpor `firebase`; SDK dimuat dengan `import()` setelah halaman senggang.

Konfigurasi ada di `src/lib/firebase-konfig.ts`, disalin dari Firebase console (Project settings, Your apps, konfigurasi web app). Nilainya bukan rahasia. Selama `appId` atau `measurementId` kosong, analitik mati.

| Kejadian | Kapan | Param |
| --- | --- | --- |
| `page_view` | halaman pertama dan setiap ganti halaman | `page_path`, `page_title`, `page_location` (tanpa query; alamat yang tidak ada menjadi `/tidak-ditemukan`) |
| `simpan_amalan` | bacaan atau surah ditambahkan ke daftar | `waktu` (`pagi`/`petang`), `jenis` (`bacaan`/`surah`) |
| `centang_amalan` | centang dipasang | `waktu` |
| `putar_ayat` | pengguna menekan putar (bukan ayat lanjutan otomatis) | tidak ada |
| `pasang_aplikasi` | peristiwa `appinstalled` | tidak ada |

Kejadian selain `page_view` membawa alamat dan judul beranda, bukan halaman yang sedang dibuka, supaya tidak menyebut bacaan atau surahnya.

Analitik mati bila: konfigurasi kosong, pengguna mematikannya di halaman Kebijakan privasi (`aam:analitik` bernilai `mati`), peramban mengirim Do Not Track atau Global Privacy Control, peramban tidak didukung SDK, atau build bukan produksi (`npm run dev` dan uji tidak pernah mengirim).

Di perangkat: pilihan pengguna di `aam:analitik`, ditambah cookie `_ga` dan `_ga_<kode>` serta basis data IndexedDB `firebase-installations-database` dan `firebase-heartbeat-database`. Host yang dihubungi: `www.googletagmanager.com`, `firebaseinstallations.googleapis.com`, `firebase.googleapis.com`, dan `www.google-analytics.com` (diamati pada build produksi dengan konfigurasi tiruan, 1 Januari 2027; Google bisa memakai host pengumpulan per wilayah). Selain itu aplikasi hanya menghubungi hosting-nya sendiri dan `verses.quran.com` (suara ayat).

Di Firebase console, matikan "Enhanced measurement" pada web data stream. Bila hidup, Google Analytics mencatat sendiri gulir, klik ke situs lain, dan perpindahan halaman, di luar lima kejadian di atas dan di luar yang ditulis di Kebijakan privasi.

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

- `src/features/*`: satu folder per layar atau fitur (beranda, amalan, quran, salat, kiblat, tasbih, doa, tentang, pwa), berisi komponen, logika, CSS, dan ujinya.
- `src/lib`: logika dan teks yang dipakai lintas fitur (penyimpanan `localStorage`, tanggal, lokasi, baris kredit).
- `src/styles`: `tokens.css` (warna, huruf, jarak) dan `base.css` (gaya bersama).
- `src/ui`: komponen yang dipakai lintas fitur (ikon, tautan ke situs lain, pemilih lokasi, halaman tidak ditemukan dan halaman galat).
- `src/data`: data JSON yang dibuat skrip, dengan `SUMBER-*.md` yang menjelaskan asalnya. Jangan disunting tangan.
- `public/icons`, `public/favicon.svg`: logo aplikasi, basmalah dalam huruf Kufi, dipilih pemilik pada 20 Desember 2026. Untuk menggantinya, ganti tiga PNG di `public/icons/` dan `public/favicon.svg`.
- `public/quran-kemenag`: 114 berkas surah (dimuat saat dibuka, tidak di-precache), `SUMBER.md`.
- `scripts`: skrip pembuat data dan ujinya; `cek-huruf.mjs` (cek huruf Arab di font).
- `docs`: rancangan, rencana, dan hasil uji luring (`docs/uji-luring.md`).

## Menambah konten harian

Konten Beranda dan Arsip diambil dari folder konten akun (kartu dan reel). Folder itu ada di komputer pemilik, tidak di repositori ini, jadi jalurnya selalu diberikan. Setelah kartu atau reel baru ada di folder itu:

```
npm run data:konten -- <folder konten>        # atau: KONTEN=<folder konten> npm run data:konten
KONTEN=<folder konten> npm run test:scripts   # tanpa KONTEN, uji yang membaca folder itu dilewati
npm run build
```

Lalu unggah ulang. Butir bertanggal depan ikut dibundel tetapi baru tampil pada tanggalnya. Aturan lengkap: `src/data/SUMBER-konten.md`.

## Data Al-Qur'an

`public/quran-kemenag/` dibuat dari repositori https://github.com/dyazincahya/quran-json-kemenag pada commit `0176651f1aa4d0ee26199cb301bc6c09a7ec5e4a` (tercatat di `public/quran-kemenag/SUMBER.md`). Folder sumbernya, `data-src/`, tidak masuk git. Untuk membuat ulang data, seseorang mengambil repositori itu sendiri:

```
git clone https://github.com/dyazincahya/quran-json-kemenag data-src/quran-json-kemenag
git -C data-src/quran-json-kemenag checkout 0176651f1aa4d0ee26199cb301bc6c09a7ec5e4a
npm run data:quran
```

Tanpa folder itu, uji skrip yang membandingkan dengan sumber dilewati dengan pesan.

## Menambah doa, zikir, atau sholawat

Teks doa, zikir, dan sholawat hanya dari quran.nu.or.id, hadits.nu.or.id, atau jabar.nu.or.id. Ayat pilihan diambil dari data Qur'an Kemenag di `public/quran-kemenag/`, tidak dari situs NU. Teks Arab tidak pernah diketik.

`robots.txt` situs NU melarang agen AI (termasuk Claude) mengambil halamannya. Karena itu skrip tidak mengambil halaman NU sendiri: halaman disimpan oleh orang dari peramban.

1. Buka halaman di peramban, lalu simpan HTML-nya ke `data-src/nu/` dengan nama alamatnya tanpa `https://`, setiap `/` diganti `_`, ditambah `.html`. Contoh: `quran.nu.or.id_wirid_shalawat_shalawat-badar.html`.
2. `npm run data:doa -- --usul <alamat>` mencetak draf entri dengan penanda awal dan akhir yang disalin dari halaman. (`--tinjau <alamat>` menampilkan blok bernomor halaman itu.)
3. Periksa draf, isi `id`, `kelompok` (`doa`, `zikir`, atau `sholawat`), `tasbih`, dan `target`, lalu tambahkan ke `scripts/doa-sumber.json`. Ayat pilihan (`kelompok` `ayat`) ditulis dengan `quran` (nomor surah dan ayat), bukan `url`. `tasbih: true` memberi bacaan itu tombol "Hitung dengan tasbih"; daftar pilihan di menu Tasbih hanya memuat kelompok `zikir`.
4. `npm run data:doa`, lalu `npm run test:scripts` dan `npm run build`.

Halaman yang memuat beberapa wirid sekaligus (misalnya halaman Wirid Harian, disimpan pemilik sebagai `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) dibaca per bagian, menurut judul wiridnya:

- `npm run data:doa -- --tinjau <berkas.html> "<judul bagian>"` menampilkan blok bernomor bagian itu dan bacaan yang ditemukan di dalamnya, masing-masing dengan jumlah ulangan yang ditulis halaman.
- `npm run data:doa -- --usul <berkas.html> "<judul bagian>"` mencetak satu draf per bacaan, dengan `simpanan` (berkas dan bagian) dan `target` dari jumlah ulangan halaman. Pilih draf yang dipakai, lalu isi `id`, `kelompok`, `judul`, `url` (alamat wirid itu sendiri, sebagai tautan untuk pembaca), `simpanan.namaSumber` (nama di baris sumber), dan `simpanan.tanggal` (tanggal halaman disimpan).

Halaman kategori doa (misalnya https://quran.nu.or.id/doa/doa-keseharian, disimpan pemilik sebagai `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) dibaca satu doa per judul, tanpa judul bagian di perintah:

- `npm run data:doa -- --tinjau <berkas.html>` menampilkan blok bernomor halaman itu, lalu untuk setiap doa jumlah bagiannya dan tautannya, atau alasan doa itu dilewati.
- `npm run data:doa -- --usul <berkas.html>` mencetak satu draf per doa, dengan judul halaman, `id` dari alamat doa itu, `url` dari tautan halaman ke doa itu, dan `simpanan.namaSumber` dari judul halaman. Pilih draf yang dipakai, lalu isi `kategori` (judul kelompok di daftar Doa) dan `simpanan.tanggal`.

Halaman yang bacaannya tidak punya judul sendiri (misalnya halaman NU Online Jabar, disimpan pemilik sebagai `data-src/nu/disimpan-pemilik_jabar_doa-mohon-keselamatan.html`) dipotong dari nomor blok: `npm run data:doa -- --usul <berkas.html> blok=<arab>,<latin>,<terjemah>` mencetak satu draf, dengan nomor blok menurut `--tinjau <berkas.html>`. Isi `id`, `kelompok`, `kategori`, `judul`, dan `simpanan.tanggal`.

Skrip membaca halaman dari `data-src/nu/` dan berhenti dengan pesan "halaman belum tersimpan di data-src/nu/<nama>" bila halaman belum disimpan. Pilihan `--ambil` (misalnya `npm run data:doa -- --ambil --usul <alamat>`) membuat skrip mengambil sendiri halaman yang belum tersimpan; pilihan itu hanya untuk dijalankan oleh orang, tidak oleh asisten AI. Skrip juga gagal bila teks hasil tidak sama persis dengan halaman. Rincian: `src/data/SUMBER-doa.md`.

## Unggah ke Firebase Hosting

`firebase.json` dan `.firebaserc` (proyek `amalanhariankita`) sudah ada. Hosting statis saja, tanpa rewrite (aplikasi memakai alamat `#/`).

```
npm run build
firebase hosting:channel:deploy coba    # pratinjau di alamat sementara, langkah pertama yang aman
firebase deploy --only hosting          # setelah pratinjau benar
```

Header cache di `firebase.json`: `index.html`, `sw.js`, `workbox-*.js`, dan `manifest.webmanifest` selalu dicek ulang (`no-cache`) supaya versi baru cepat sampai; berkas di `assets/` bernama hash, jadi disimpan setahun; huruf dan ikon 7 hari; berkas surah 1 hari (di perangkat, service worker menyimpannya sendiri).

## Merilis versi baru

Naikkan versi dengan `npm version <patch|minor> --no-git-tag-version`, commit `package.json` dan `package-lock.json`, lalu build dan unggah seperti di atas. Nomornya tampil di bagian bawah halaman Sumber ("Versi x.y.z"), jadi perubahan terlihat di aplikasi. Versi tetap 0.x sampai pemilik menyatakan aplikasi lengkap dan stabil.

## SEO

- `index.html` memuat deskripsi, alamat kanonik, Open Graph, Twitter Card, data terstruktur JSON-LD (`WebApplication`), dan blok `<noscript>`. Nilainya ada di `src/lib/situs.ts` dan dikunci oleh `src/lib/situs.test.ts`; ubah keduanya bersamaan.
- `public/og.png` (1200x630) adalah gambar pratinjau tautan; `public/robots.txt` dan `public/sitemap.xml` hanya menyebut halaman utama. Ketiganya tidak masuk precache service worker. Perbarui `lastmod` di sitemap saat isi halaman utama berubah.
- Halaman dalam (`#/quran`, `#/doa`, dan seterusnya) tidak bisa diindeks selama aplikasi memakai alamat berpagar `#`: mesin pencari menganggapnya halaman utama yang sama.
- Verifikasi Google Search Console adalah langkah pemilik: daftarkan `https://amalanhariankita.web.app/` lalu kirim sitemap.

## Aturan desain dan kode

- Arah tampilan: `DESIGN.md`.
- Penyaring UI, teks, dan komentar kode: skill antislop di `.claude/skills/`.
- Standar kode: bagian "Standar kode" di `CLAUDE.md`.

## Yang masih di tangan pemilik

- Izin tertulis LPMQ untuk teks dan terjemahan Qur'an Kemenag.
- Penggunaan teks NU Online dan NU Online Jabar (40 doa, 10 sholawat, dan 6 zikir; lihat `src/data/SUMBER-doa.md`).
- Uji di ponsel sungguhan: pasang di iPhone dan Android, kompas, izin lokasi. Daftarnya di `docs/uji-luring.md`.
