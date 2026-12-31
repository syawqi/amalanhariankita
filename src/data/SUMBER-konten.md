# Sumber konten harian (`konten.json`)

Dibuat oleh `scripts/build-konten.mjs` dari proyek konten akun @ayatayat_motivasi. Proyek konten hanya dibaca; skrip tidak menulis apa pun ke sana. Jangan sunting `konten.json` dengan tangan.

## Asal tiap butir

- **Kartu:** `kartu/kartu.json`, `kartu/kartu-desember.json`, `kartu/kartu-desember2.json`. Tanggal diambil dari awal nama berkas (`YYYY-MM-DD-…`). Teks Arab, latin, terjemahan, sumber, dan alamat disalin apa adanya, tanpa dipangkas atau dinormalkan. Teks kartu sendiri disalin dari quran.nu.or.id, hadits.nu.or.id, dan quran.nu.or.id/doa (alamatnya ada di setiap butir).
- **Reel:** `reel/data/YYYY-MM-DD-*.json` (berkas `contoh-*` dilewati). Dari reel hanya diambil tanggal, `sumber`, dan rujukan surah/ayat dari nama berkas audio (`audio/SSSAAA.mp3`), sesuai urutan. Teks Arab, latin, dan terjemahan diambil dari data Kemenag di aplikasi ini (`public/quran-kemenag/<surah>.json`, lihat `public/quran-kemenag/SUMBER.md`): tiap ayat dipangkas spasi di awal dan akhirnya, lalu digabung dengan satu spasi. Catatan kaki Kemenag (`f`) dari ayat-ayat itu ikut disimpan di `catatan` (urut, dipangkas spasi di awal dan akhirnya, selain itu tidak diubah); penanda seperti `421)` di terjemahan dibiarkan seperti di data. Butir reel tidak punya alamat sumber.
- **Kartu ayat Januari 2027:** `kartu/kartu-januari.json` (lima kartu Jumat). Dari kartu ini hanya diambil tanggal dan `sumber` (nama surah dan nomor ayat); teks Arab, latin, terjemahan, dan catatan kaki diambil dari data Kemenag di aplikasi, dengan cara yang sama seperti reel, dan butirnya tidak punya alamat sumber. Alasannya: quran.nu.or.id melarang agen AI mengambil halamannya, dan teks pada berkas kartu ini tidak diperiksa terhadap halaman yang disimpan pemilik. Nama surah dicocokkan dengan `src/data/surah.json`; nama yang tidak dikenal menghentikan skrip.
- **Reel potongan:** bila reel hanya melantunkan sebagian ayat (berkas audio `SSSAAA-potongan.mp3`), aplikasi menampilkan ayat itu utuh dan kata "(potongan)" dibuang dari `sumber`.

## Aturan

- Urut naik menurut tanggal. Semua kartu disimpan, termasuk dua kartu bertanggal sama (`…-a-…` lalu `…-b-…`, keduanya diterbitkan akun); pada 20 Desember 2026 ini berlaku untuk 19, 25, dan 30 November 2026. Reel hanya dipakai untuk tanggal tanpa kartu, jadi paling banyak satu butir reel per tanggal.
- Jenis kartu diambil dari kolom `label` kartu: `HADIS` menjadi `hadis`, `DOA` menjadi `doa`, `-` menjadi `ayat`. Label lain menghentikan skrip supaya jenis baru disadari. Butir reel selalu `ayat`.
- Di aplikasi, butir pertama sebuah tanggal dibuka di `#/arsip/<tanggal>`, butir berikutnya di `#/arsip/<tanggal>/<urut>` (mulai 2).
- Skrip berhenti dengan galat bila teks kartu di hasil (Arab, latin, terjemahan, sumber) tidak sama persis dengan sumbernya, bila nama berkas tidak bertanggal, atau bila reel menunjuk ayat yang tidak ada.
- Butir bertanggal depan ikut dibundel, tetapi aplikasi baru menampilkannya pada tanggalnya (jam perangkat).

## Membuat ulang

```
KONTEN=<folder proyek konten> npm run data:konten
```

Folder proyek konten wajib disebut: lewat `KONTEN=<folder>` seperti di atas, atau `npm run data:konten -- <folder>`. Tidak ada folder bawaan. Bila folder tidak ada, skrip berhenti dengan pesan yang menyebut jalurnya. Setelah itu jalankan `npm run test:scripts` dan rilis ulang aplikasi.

Dibuat terakhir: 1 Januari 2027, 65 butir (40 kartu bersumber situs NU, 25 ayat dari data Kemenag: 5 kartu dan 20 reel), 13 November 2026 sampai 31 Januari 2027.
