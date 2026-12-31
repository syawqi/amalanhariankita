# Rancangan: PWA Ayat Ayat Motivasi (versi pertama)

Tanggal: 20 Desember 2026 · Status: menunggu persetujuan pemilik

Tanda **[keputusan pemilik]** berarti diputuskan pemilik dalam percakapan. Tanda **[usulan]** berarti pilihan perancang yang belum dikonfirmasi satu per satu dan boleh dikoreksi.

## 1. Maksud

Akun Instagram @ayatayat_motivasi (syiar Islam dan motivasi harian) butuh "rumah" yang dibuka pengikutnya setiap hari: satu aplikasi web yang bisa dipasang di HP, berisi konten harian akun itu dan beberapa alat ibadah harian. Acuannya muslimtools.org, tetapi dibangun sendiri dengan isi sendiri; tidak ada materi situs itu yang disalin. **[keputusan pemilik: PWA, isi sejenis muslimtools.org]** Bahwa sasarannya pengikut Instagram adalah **[usulan]**.

## 2. Tujuan, bukan tujuan, dan yang harus dihindari

**Tujuan versi pertama**, enam bagian:

1. Beranda "Hari ini"
2. Baca Al-Qur'an **[keputusan pemilik: ditambahkan, memakai data Kemenag]**
3. Jadwal salat
4. Tasbih digital
5. Doa dan zikir harian
6. Arah kiblat

Bagian 1 dan 3–6 adalah **[usulan]** yang tidak ditolak pemilik.

**Bukan tujuan versi pertama:** hadis lengkap, tafsir, pembuat gambar ayat, zakat, kalender Hijriah, Asmaul Husna, pencari masjid, notifikasi azan, akun/login, bahasa selain Indonesia, aplikasi toko (Play Store/App Store).

**Harus dihindari** (gagal walau teknisnya jalan):

- Iklan, penjualan, atau pelacak pengguna. Izin terjemahan belum tertulis; aplikasi harus tetap gratis dan non-komersial. *(Diubah 1 Januari 2027: pemilik menambahkan Firebase Analytics dengan lima kejadian, bisa dimatikan pengguna. Lihat README, bagian Analitik.)*
- Materi perdebatan: khilafiyah, politik, perbandingan golongan, kalkulator waris, artikel opini.
- Janji hasil ("baca ini 20 kali supaya kaya").
- Teks Arab yang diketik ulang atau diubah. Teks selalu disalin dari sumbernya oleh skrip.
- Bagian tanpa keterangan sumber.

## 3. Batasan

- **Data Al-Qur'an Kemenag belum berizin tertulis.** Sumbernya repositori `dyazincahya/quran-json-kemenag` (salinan data situs quran.kemenag.go.id; repositori tanpa lisensi). Pemilik memilih memakainya dengan sadar. Dua hal tetap terbuka dan menjadi urusan pemilik: surat izin ke LPMQ Kemenag, dan apakah aplikasi perlu tashih (PMA 44/2016, belum diverifikasi). Lapisan data harus bisa ditukar ke sumber lain (mis. Tanzil) tanpa mengubah tampilan.
- **Audio bacaan** hanya diputar langsung dari server Quran Foundation (qari Mishary Alafasy), tidak disimpan di perangkat dan tidak dihos ulang; kredit "Quran Foundation" dan nama qari tampil di pemutar.
- **Doa, zikir, dan hadis** hanya dari quran.nu.or.id, hadits.nu.or.id, dan quran.nu.or.id/doa, dengan tautan ke halaman sumbernya.
- Aplikasi tidak mengambil data dari server Kemenag saat dipakai.
- Bahasa antarmuka: Indonesia.
- **Aturan antislop berlaku untuk proyek ini saja. [keputusan pemilik]** Semua pekerjaan UI, teks yang dibaca pengguna, dan komentar kode mengikuti skill antislop di `.claude/skills/` proyek ini (dirujuk dari `CLAUDE.md`), termasuk laporan PASS/FAIL sebelum hasil diserahkan. Antislop adalah penyaring, bukan penentu gaya: arah tampilan harus ditulis di `DESIGN.md` sebelum UI dibangun, bersumber dari pemilik (titik awalnya 5.1). Tanpa `DESIGN.md`, UI hanya berstatus draf.

## 4. Pendekatan yang dipertimbangkan

| | Pendekatan | Untung | Rugi |
|---|---|---|---|
| A | **Aplikasi statis**: Vite + React + TypeScript, `vite-plugin-pwa`, semua data berupa berkas JSON di dalam aplikasi, tanpa server | Murah (hosting statis gratis), cepat, luring penuh, tidak ada data pengguna di server | Fitur yang butuh server (notifikasi azan, akun) tidak bisa |
| B | Next.js + Firebase, seperti proyek `quranorg` | Siap untuk akun, sinkron antarperangkat, konten bisa diubah tanpa rilis | Ada biaya dan pemeliharaan server; berlebihan untuk enam bagian tanpa login |
| C | HTML/JS polos tanpa proses build | Paling sederhana | Enam bagian dengan penyimpanan luring cepat berantakan; sulit diuji |

**Dipilih: A [usulan].** Pemilik menyerahkan cara membangun; versi pertama tidak butuh server sama sekali, dan A bisa dinaikkan ke B nanti kalau butuh akun atau notifikasi.

## 5. Rancangan

### 5.1 Kerangka

- Bilah bawah lima tombol: **Beranda · Qur'an · Salat · Tasbih · Doa**. Kiblat dibuka dari halaman Salat. Halaman "Tentang & Sumber" dibuka dari Beranda.
- Tampilan mengikuti kartu Instagram: latar terang hangat, aksen toska `#1f9aa6`, zaitun `#8a8f3c`, emas `#e0a82e`; huruf Latin Karla. Ada mode gelap mengikuti perangkat.
- Bisa dipasang ke layar utama (manifest, ikon, tombol "Pasang"; petunjuk khusus iOS). Ada pemberitahuan "versi baru tersedia".
- Tidak ada login, iklan, analitik, atau cookie pelacak. Semua setelan dan catatan pengguna tersimpan di perangkat. *(Diubah 1 Januari 2027: pemilik menambahkan Firebase Analytics dengan lima kejadian, bisa dimatikan pengguna. Lihat README, bagian Analitik.)*

### 5.2 Beranda "Hari ini"

- Menampilkan konten tanggal hari ini: label (ayat/hadis/doa), teks Arab, latin, terjemahan, sumber. Kalau hari ini belum ada, tampilkan yang terbaru.
- Tombol **Bagikan** (berbagi bawaan HP; cadangan: salin teks) dan tautan ke akun Instagram.
- **Arsip**: daftar konten hari-hari sebelumnya.
- Di bawahnya: waktu salat berikutnya dengan hitung mundur, dan "lanjutkan membaca" (ayat terakhir dibaca).
- Data: satu berkas `konten.json` di aplikasi, dihasilkan skrip dari proyek konten (`…/Persona-Content/AyatMotivasi/`). Menambah konten berarti menjalankan skrip lalu merilis ulang.
- **[usulan]** Isi arsip: mulai 13 November 2026, yaitu semua kartu yang teksnya tersimpan (`kartu/kartu.json`, `kartu-desember.json`, `kartu-desember2.json`). Kartu dan reel sama-sama menjadi butir harian. Untuk reel, skrip hanya mengambil tanggal dan rujukan surah/ayat dari `reel/data/*.json`, lalu teks Arab, latin, dan terjemahannya diambil dari data Kemenag aplikasi ini, supaya tidak perlu merakit ulang potongan kata.
- **[usulan]** Tanggal tanpa konten: tampilkan butir terbaru sebelum hari itu. Konten bertanggal depan ikut dibundel tetapi disembunyikan sampai tanggalnya (isinya bukan rahasia, jadi penyaringan di perangkat cukup).
- **[usulan]** "Hari ini" dan pengulangan harian tasbih mengikuti jam perangkat pengguna.

### 5.3 Baca Al-Qur'an

- Daftar 114 surah (nama, arti, jumlah ayat, Makkiyah/Madaniyah) dengan pencarian nama surah.
- Halaman surah: per ayat teks Arab, latin, terjemahan Kemenag, catatan kaki; latin dan terjemahan bisa disembunyikan; ukuran huruf Arab bisa diatur.
- Penanda **terakhir dibaca** otomatis, dan **bookmark** ayat.
- **Putar ayat**: audio Alafasy per ayat, dialirkan langsung; butuh internet; tidak disimpan. **[usulan]** Alamatnya berkas publik per ayat `https://verses.quran.com/Alafasy/mp3/SSSAAA.mp3` (yang sudah dipakai untuk reel), tanpa kunci atau token. API resmi yang butuh token tidak dipakai karena aplikasi ini tanpa server. Kalau berkas gagal dimuat, tombol putar disembunyikan dengan keterangan singkat.
- **[usulan]** Berkas surah tidak ikut paket awal aplikasi; disimpan saat dibuka atau lewat tombol unduh. Tombol unduh menampilkan perkiraan ukuran sebelum mulai. Berkas data diberi nomor versi supaya penukaran sumber memicu unduh ulang.
- Data: skrip sekali jalan mengubah 114 berkas repositori sumber menjadi berkas ringkas per surah di `public/quran-kemenag/` beserta `SUMBER.md` (asal, tanggal ambil, komit sumber, status izin). Teks tidak diubah. Surah yang pernah dibuka tersimpan otomatis; tombol **"Unduh untuk luring"** menyimpan semuanya.
- Halaman surah menampilkan kredit "Teks dan terjemahan: Qur'an Kemenag (LPMQ)".
- Huruf Arab **[usulan, perlu dicek pembangun]**: teks Mushaf Standar Indonesia paling tepat dengan huruf LPMQ Isep Misbah; pakai itu bila izin pakainya jelas, kalau tidak pakai Scheherazade New dan periksa tanda bacanya tampil benar.

### 5.4 Jadwal salat

- Dihitung di perangkat (pustaka `adhan`), tanpa internet, dengan kriteria Kemenag RI: Subuh 20°, Isya 18°, ihtiyat +2 menit, Asar mazhab Syafi'i. Menampilkan Imsak, Subuh, Terbit, Zuhur, Asar, Magrib, Isya untuk hari ini, serta hitung mundur ke waktu berikutnya.
- **[usulan]** Imsak = Subuh − 10 menit. Ihtiyat dan pembulatan disetel sampai hasilnya cocok dengan jadwal Kemenag untuk beberapa kota uji (Jakarta, Makassar, Banda Aceh, Jayapura); itu yang menjadi ukuran benar.
- Lokasi: GPS perangkat, atau pilih dari daftar seluruh kabupaten/kota Indonesia (sekitar 514, dengan koordinat dan zona waktu) yang ikut dibundel; sumber daftarnya pilihan pembangun asal lisensinya terbuka. Lokasi hanya disimpan di perangkat. Jam mengikuti zona waktu lokasi yang dipilih.
- Catatan di halaman: jadwal adalah hasil hitung dan bisa selisih 1–2 menit dari jadwal resmi setempat.
- Tidak ada notifikasi azan di versi ini.

### 5.5 Arah kiblat

- Sudut kiblat dihitung dari lokasi. Kompas memakai sensor HP (di iOS meminta izin lebih dulu). Kalau sensor tidak ada atau ditolak, tampilkan derajat dari utara dan petunjuk singkat.

### 5.6 Tasbih digital

- Area ketuk besar, penghitung, target, getar halus saat target tercapai, tombol ulang.
- Pilihan zikir bawaan, masing-masing dengan Arab, latin, arti, dan sumber: tasbih/tahmid/takbir 33 kali, "subhânallâhi wa bihamdih" 100 kali (Bukhari 5926), dua kalimat ringan (Bukhari 6188), istighfar, hauqalah, selawat. Target hanya diisi dari dalil; kalau tidak ada dalil jumlah, target kosong dan pengguna yang menentukan.
- Hitungan tersimpan di perangkat dan kembali ke nol tiap hari; tanpa papan peringkat atau "streak" yang memamerkan ibadah.

### 5.7 Doa dan zikir harian

- Kelompok: pagi, petang, setelah salat, doa pilihan (termasuk doa dari Al-Qur'an). Versi pertama sekitar 20–30 butir **[usulan]**.
- Tiap butir: Arab, latin, terjemahan, sumber dengan tautan ke halaman NU-nya. Tombol "hitung dengan tasbih" untuk zikir berbilang.
- Data: `doa.json`, dihasilkan skrip yang menyalin teks dari halaman NU (cara yang sama dengan pembuatan kartu; contoh skripnya `kartu/buat_desember2.py` di proyek konten). Pengambilan dari situs NU adalah ketentuan tetap pemilik untuk akun ini.
- Menyusun daftar butir (alamat halaman NU tiap doa/zikir) adalah bagian dari pekerjaan membangun: pembangun mengusulkan daftarnya, pemilik memeriksa sebelum rilis. Nomor hadis mengikuti penomoran hadits.nu.or.id (`shahih-bukhari/5926` dan `shahih-bukhari/6188` sudah dicek ada). Zikir yang teksnya tidak ditemukan di situs NU tidak dimasukkan.

### 5.8 Tentang & Sumber

- Daftar sumber dan kredit tiap bagian, pernyataan non-komersial, status izin data Kemenag apa adanya, kontak akun Instagram.

### 5.9 Luring

- Kerangka aplikasi, Beranda, Tasbih, Doa, Jadwal salat, dan Kiblat jalan tanpa internet setelah kunjungan pertama.
- Al-Qur'an luring untuk surah yang pernah dibuka atau setelah "Unduh untuk luring". Audio selalu butuh internet.

## 6. Diserahkan ke pembangun

- Susunan folder, pustaka pendukung (router, penyimpanan lokal), dan rincian tampilan selama mengikuti 5.1.
- Bentuk persis berkas JSON ringkas.
- Pengujian: uji unit untuk hitung salat (bandingkan dengan jadwal Kemenag beberapa kota), sudut kiblat, pengubah data (jumlah ayat per surah cocok, teks identik dengan sumber), dan penghitung tasbih; uji pasang dan luring di peramban.
- Hosting: **Firebase Hosting [keputusan pemilik, 20 Des 2026]**, hanya sebagai hosting statis (tanpa Firestore, Auth, Analytics, atau SDK Firebase di aplikasi). Pembangun menyiapkan `firebase.json`; proyek Firebase, login, dan perintah unggah dilakukan pemilik. *(Diubah 1 Januari 2027: pemilik menambahkan Firebase Analytics dengan lima kejadian, bisa dimatikan pengguna. Lihat README, bagian Analitik.)*

## 7. Terbuka (urusan pemilik, tidak menghalangi pembangunan)

1. Surat ke LPMQ Kemenag: izin data dan kebutuhan tashih. Draf bisa disiapkan; pengiriman oleh pemilik.
2. Proyek Firebase (nama proyek, login) dan domain. Tempat hosting sudah diputuskan: Firebase Hosting.
3. Pemeriksaan daftar doa dan zikir sebelum rilis.
