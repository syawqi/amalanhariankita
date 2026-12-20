# Sumber konten harian (`konten.json`)

Dibuat oleh `scripts/build-konten.mjs` dari proyek konten akun @ayatayat_motivasi. Proyek konten hanya dibaca; skrip tidak menulis apa pun ke sana. Jangan sunting `konten.json` dengan tangan.

## Asal tiap butir

- **Kartu:** `kartu/kartu.json`, `kartu/kartu-desember.json`, `kartu/kartu-desember2.json`. Tanggal diambil dari awal nama berkas (`YYYY-MM-DD-…`). Teks Arab, latin, terjemahan, sumber, dan alamat disalin apa adanya, tanpa dipangkas atau dinormalkan. Teks kartu sendiri disalin dari quran.nu.or.id, hadits.nu.or.id, dan quran.nu.or.id/doa (alamatnya ada di setiap butir).
- **Reel:** `reel/data/YYYY-MM-DD-*.json` (berkas `contoh-*` dilewati). Dari reel hanya diambil tanggal, `sumber`, dan rujukan surah/ayat dari nama berkas audio (`audio/SSSAAA.mp3`), sesuai urutan. Teks Arab, latin, dan terjemahan diambil dari data Kemenag di aplikasi ini (`public/quran-kemenag/<surah>.json`, lihat `public/quran-kemenag/SUMBER.md`): tiap ayat dipangkas spasi di awal dan akhirnya, lalu digabung dengan satu spasi. Catatan kaki Kemenag (`f`) dari ayat-ayat itu ikut disimpan di `catatan` (urut, dipangkas spasi di awal dan akhirnya, selain itu tidak diubah); penanda seperti `421)` di terjemahan dibiarkan seperti di data. Butir reel tidak punya alamat sumber.

## Aturan

- Urut naik menurut tanggal. Semua kartu disimpan, termasuk dua kartu bertanggal sama (`…-a-…` lalu `…-b-…`, keduanya diterbitkan akun); pada 20 Desember 2026 ini berlaku untuk 19, 25, dan 30 November 2026. Reel hanya dipakai untuk tanggal tanpa kartu, jadi paling banyak satu butir reel per tanggal.
- Jenis kartu diambil dari kolom `label` kartu: `HADIS` menjadi `hadis`, `DOA` menjadi `doa`, `-` menjadi `ayat`. Label lain menghentikan skrip supaya jenis baru disadari. Butir reel selalu `ayat`.
- Di aplikasi, butir pertama sebuah tanggal dibuka di `#/arsip/<tanggal>`, butir berikutnya di `#/arsip/<tanggal>/<urut>` (mulai 2).
- Skrip berhenti dengan galat bila teks kartu di hasil (Arab, latin, terjemahan, sumber) tidak sama persis dengan sumbernya, bila nama berkas tidak bertanggal, atau bila reel menunjuk ayat yang tidak ada.
- Butir bertanggal depan ikut dibundel, tetapi aplikasi baru menampilkannya pada tanggalnya (jam perangkat).

## Membuat ulang

```
npm run data:konten
```

Folder bawaan: `/Users/asw-g-08-barbatos/Library/CloudStorage/OneDrive-Personal/Pictures/Persona-Content/AyatMotivasi`. Folder lain: `npm run data:konten -- <folder>` atau `KONTEN=<folder> npm run data:konten`. Bila folder tidak ada, skrip berhenti dengan pesan yang menyebut jalurnya. Setelah itu jalankan `npm run test:scripts` dan rilis ulang aplikasi.

Dibuat terakhir: 20 Desember 2026, 47 butir (40 kartu, 7 reel), 13 November sampai 31 Desember 2026.
