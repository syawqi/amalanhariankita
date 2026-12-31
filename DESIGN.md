# DESIGN.md: arah tampilan Amalan Harian Kita

Berkas ini menyalin jawaban pemilik (20 Desember 2026) dan rancangan §5.1 (`docs/superpowers/specs/2026-12-20-ayatmotivasi-pwa-design.md`). Pemilik adalah penulis arah ini. Hal yang tidak dijawab pemilik ditulis "belum ditentukan pemilik", atau dicatat di bagian "Pilihan pembangun, belum dikonfirmasi pemilik" di bawah supaya bisa dikoreksi.

Aturan antislop dipakai **selama membangun** (pilihan pemilik untuk sesi ini). Nilai pastinya ada di `src/styles/tokens.css`.

## Identitas

- Nama: **Amalan Harian Kita** (sebelumnya "Ayat Ayat Motivasi", diganti pemilik 21 Desember 2026). Rumah akun Instagram @ayatayat_motivasi (syiar Islam dan motivasi harian).
- Pengguna: pengikut akun itu.
- Isi selalu membawa rasa syukur, menghindari perdebatan, dan tidak menjanjikan hasil.

## Suasana dan kepribadian

**Tenang dan lapang.** Banyak ruang kosong, sedikit hiasan, dan teks Arab menjadi pusat perhatian, seperti membuka mushaf.

## Warna

Mengikuti kartu Instagram akun ini (jawaban pemilik): latar krem hangat, aksen toska `#1f9aa6`, zaitun `#8a8f3c`, emas `#e0a82e`, dan teks gelap `#222`. Peran setiap warna di tabel ini, termasuk transliterasi berwarna toska, adalah pilihan pembangun (butir 13 di bawah).

| Peran | Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|---|
| Latar | `--warna-latar` | `#f6f3ea` | `#1a1916` | Latar halaman |
| Permukaan | `--warna-permukaan` | `#fffdf8` | `#24231f` | Bilah bawah, bidang yang perlu sedikit terangkat |
| Teks | `--warna-teks` | `#222222` | `#ece8de` | Teks Arab, judul, isi |
| Teks redup | `--warna-teks-redup` | `#5c5a55` | `#b3ada0` | Terjemahan, keterangan sumber, menu yang tidak aktif, batas kontrol |
| Aksen | `--warna-aksen` | `#1f9aa6` | `#1f9aa6` | Bidang dan garis saja (bukan teks di mode terang) |
| Aksen untuk teks | `--warna-aksen-teks` | `#17727b` | `#5cc3cc` | Tautan, transliterasi, menu aktif, cincin fokus, isi tombol utama |
| Aksen lembut | `--warna-aksen-lembut` | `#dcefef` | `#1d3a3d` | Latar menu yang sedang dibuka |
| Teks di atas aksen | `--warna-teks-di-aksen` | `#fffdf8` | `#1a1916` | Tulisan di tombol berlatar `--warna-aksen-teks` |
| Zaitun | `--warna-zaitun` | `#8a8f3c` | `#8a8f3c` | Bukan warna teks di mode terang |
| Emas | `--warna-emas` | `#e0a82e` | `#e0a82e` | Hanya bidang dengan teks `#222222` di atasnya, atau hiasan yang tidak membawa informasi |
| Garis | `--warna-garis` | `#d9d4c7` | `#3a3832` | Pemisah saja |

Warna inti dari pemilik: toska `#1f9aa6`, zaitun `#8a8f3c`, emas `#e0a82e`, teks gelap `#222`. Mode gelap mengikuti setelan perangkat (`prefers-color-scheme`) sampai pengguna memilih sendiri dengan tombol Tema di kanan atas (permintaan pemilik, 20 Desember 2026; lihat butir 18 di bawah).

**Kenapa ada `--warna-aksen-teks`:** toska `#1f9aa6` hanya 3,04:1 di atas latar terang, di bawah batas 4,5:1 untuk teks biasa. Di kartu Instagram toska dipakai untuk huruf tebal yang besar, jadi lolos; di aplikasi ukuran teks lebih kecil. Maka teks berwarna toska memakai toska yang lebih tua (`#17727b`, 5,08:1), dan `#1f9aa6` tetap dipakai untuk bidang dan garis.

### Kontras (dihitung dengan `.claude/skills/antislop-human/contrast-check.py`)

| Pasangan | Terang | Gelap |
|---|---|---|
| Teks di atas latar | 14,34 | 14,37 |
| Teks di atas permukaan | 15,65 | 12,85 |
| Teks redup di atas latar | 6,21 | 7,87 |
| Teks redup di atas permukaan | 6,78 | 7,04 |
| Aksen-teks di atas latar | 5,08 | 8,48 |
| Aksen-teks di atas permukaan | 5,54 | 7,59 |
| Aksen-teks di atas aksen lembut (menu aktif) | 4,73 | 5,87 |
| Teks-di-aksen di atas aksen-teks (tombol utama) | 5,54 | 8,48 |
| `#222222` di atas emas | 7,43 | 7,43 |
| Aksen `#1f9aa6` di atas latar (bukan teks, batas 3:1) | 3,04 | 5,22 |
| Zaitun di atas latar (bukan teks, batas 3:1) | 3,12 | 5,09 |

Emas di atas latar terang hanya 1,93:1, jadi emas tidak boleh menjadi satu-satunya penanda sebuah keadaan.

## Huruf

- **Latin: Karla** (keputusan pemilik), sama dengan kartu dan reel. Berkas `public/fonts/Karla-wght.ttf` (variable, berat 200 sampai 800), dari repositori GitHub Google Fonts `google/fonts`, `ofl/karla/Karla[wght].ttf`, komit `ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9`. Lisensi SIL OFL 1.1, salinannya `public/fonts/OFL-Karla.txt`.
- **Arab: Scheherazade New** (pemilik menyerahkan pilihan ke pembangun dengan aturan di rencana Task 2 langkah 2). Berkas `public/fonts/ScheherazadeNew-Regular.ttf`, dari `google/fonts`, `ofl/scheherazadenew/`, komit yang sama. Lisensi SIL OFL 1.1, salinannya `public/fonts/OFL-ScheherazadeNew.txt`.
- Semua huruf dihos sendiri. Tidak ada permintaan ke Google Fonts saat aplikasi dipakai.
- Ukuran teks Arab memakai `--ukuran-arab` (awal `2rem`) supaya bisa diatur pengguna; tinggi baris `2.1` memberi ruang untuk harakat dan tanda waqaf.

### Kenapa bukan LPMQ Isep Misbah

Huruf yang paling cocok untuk teks Mushaf Standar Indonesia adalah LPMQ Isep Misbah. Rencana mengizinkannya hanya bila boleh dibagikan ulang di dalam aplikasi. Yang diperiksa pada 20 Desember 2026:

- `lajnah.kemenag.go.id`: halaman depan hanya berisi "Layanan Terintegrasi LPMQ" dan chatbot; tidak ada halaman unduhan huruf atau syarat pemakaian. Alamat unduhan lama (`/unduhan/...`) dan PDF "Galeri inovasi LPMQ" menjawab 404.
- `quran.kemenag.go.id`: tidak ada tautan unduh huruf atau pernyataan lisensi di halaman yang bisa dibaca.
- Pencarian web: huruf ini diterbitkan LPMQ pada Maret 2018 dan tersedia untuk dipasang, tetapi tidak ditemukan pernyataan resmi yang mengizinkan huruf itu disertakan di aplikasi lain.

Karena tidak ada pernyataan izin yang jelas, aplikasi memakai Scheherazade New (OFL, boleh disertakan). Bila pemilik kelak mendapat izin tertulis dari LPMQ, cukup ganti berkas dan nilai `--huruf-arab`.

### Cakupan huruf Arab

`node scripts/cek-huruf.mjs public/fonts/ScheherazadeNew-Regular.ttf` mengumpulkan setiap titik kode di teks Arab 114 surah (`public/quran-kemenag/*.json`) lalu mencocokkannya dengan tabel cmap huruf. Hasil: 73 titik kode, 0 yang tidak ada di Scheherazade New, termasuk tanda waqaf U+06D6 sampai U+06DC, U+06E2 sampai U+06EC, dan U+08D6.

## Jarak dan bentuk

- Skala jarak `--jarak-1` sampai `--jarak-6`: 0,25 / 0,5 / 1 / 1,5 / 2,5 / 4 rem. Jarak besar (`--jarak-5`, `--jarak-6`) memisahkan bagian; jarak kecil mengikat butir yang berkaitan.
- Lebar baca paling lebar `--lebar-baca` 40rem, di tengah layar.
- Sudut: `--sudut-kecil` 6px, `--sudut-sedang` 12px, `--sudut-pil` untuk bentuk kapsul.

## Kerangka (dari §5.1)

- Bilah bawah lima tujuan: Beranda, Qur'an, Salat, Tasbih, Doa. Kiblat dibuka dari Salat; Kredit dan sumber (`#/tentang`) dari ikon di kanan atas setiap halaman.
- Tujuan yang sedang dibuka ditandai dengan tiga hal sekaligus: latar kapsul `--warna-aksen-lembut`, huruf tebal, dan warna `--warna-aksen-teks`. Jadi tidak bergantung pada warna saja.
- Tautan "Lewati ke isi" muncul saat difokus dengan papan ketik dan memindahkan fokus ke isi halaman.
- Setiap kontrol punya cincin fokus 3px `--warna-aksen-teks`.

## Ikon

Pemilik meminta ikon pada 20 Desember 2026 ("perkaya dengan icon dong"). Gaya gambarnya pilihan pembangun (lihat butir 10 di bawah).

- **Gaya:** garis seperti seni garis di reel akun ini (`reel/seni.js`): ujung dan sambungan bulat, bentuk geometris sederhana. Satu kisi 24×24, satu tebal garis 1,75, warna `currentColor`, tanpa isian kecuali isian itu membawa arti. Tanpa cahaya, gradien, atau kotak berwarna di belakang ikon.
- **Isian yang dipakai:** manik tasbih dan bookmark yang sudah ditandai diisi penuh; Ka'bah diberi satu isian lembut (30%) supaya terbaca sebagai kain kiswah dengan sabuknya, bukan kardus.
- **Berkas:** `src/ui/ikon-data.ts` (data garis, satu daftar bertipe) dan `src/ui/Ikon.tsx` (`<Ikon nama="…" ukuran={20} />`). Tidak memakai pustaka ikon.
- **Tempat:** ikon hanya di kontrol, selalu sebelum labelnya, dan disembunyikan dari pembaca layar karena labelnya sudah dibaca. Ukuran 24 di bilah bawah, 20 di dalam tombol dan tautan teks (termasuk tautan Sumber). Tidak ada ikon di judul, di setiap baris daftar, atau sebagai hiasan.
- **Tombol Tema:** di kanan atas, tepat sebelum tautan Sumber, dengan ukuran dan gaya yang sama. Ikonnya matahari saat tampilan terang dan bulan sabit saat gelap.
- **Tautan Sumber:** di kanan atas setiap halaman, ikon rak buku dengan kata "Sumber" (keputusan pemilik). Pembaca layar membacanya "Kredit dan Sumber" (kata "Kredit dan" disembunyikan dari layar, bukan dari pembaca layar). Tinggi target 44px, dan ditandai seperti menu aktif saat halamannya dibuka.
- **Kontrol yang hanya berupa ikon:** dipakai hanya di tempat yang ruangnya sempit di 360px. Di mode Atur "Amalan saya", setiap baris punya tombol naik, turun, dan lepas (ikon panah dan silang, nama aksesibelnya menyebut judul). Selain itu ada dua tombol tutup, di ajakan memasang aplikasi dan di pemberitahuan versi baru (`aria-label` "Tutup ajakan memasang" dan "Tutup pemberitahuan"), dan tautan Kembali di kiri atas kepala halaman (permintaan pemilik, 20 Desember 2026), dengan teks tersembunyi "Kembali". Semuanya bertarget 44×44px.
- **Tautan Kembali:** di kiri atas kepala halaman, ikon panah kiri, tidak tampil di lima halaman bilah bawah (tinggi kepala tetap, tidak ada yang bergeser). Tujuannya halaman induk, bukan riwayat peramban, supaya pengunjung yang membuka tautan langsung tidak terlempar keluar: surah ke daftar surah, bacaan doa ke tab doanya, arsip ke Beranda, isi arsip ke arsip, Kiblat ke Salat, Kredit dan alamat tak dikenal ke Beranda. Bacaan atau surah yang dibuka dari "Amalan saya" kembali ke Beranda, ke daftar dan baris yang tadi dibuka; begitu juga tombol kembali peramban dan tautan di akhir bacaan. Daftar induk ada di `indukRute` (`src/routes.tsx`). Bilah baca surah tidak punya tautan "Daftar surah" di atas karena tujuannya sama; tautan itu ada di navigasi akhir surah. Tautan Kembali di dalam halaman (di akhir bacaan doa dan isi arsip, dan di halaman tidak ditemukan) tetap ada karena berada di ujung halaman panjang atau jadi satu-satunya tindakan.
- **Logo aplikasi:** basmalah dalam huruf Kufi, dipilih pemilik pada 20 Desember 2026. Untuk menggantinya, ganti tiga PNG di `public/icons/` dan `public/favicon.svg`.
- **Logo pihak lain tidak digambar.** Tautan Instagram ditulis sebagai teks dengan ikon `tautan-luar` di depannya, seperti setiap tautan ke situs lain. Akun ini tidak punya halaman Facebook, jadi tidak ada tautan Facebook.

## Dial

`Dial: ENERGY 1 / RHYTHM 1 / MOTION 1` (lihat pilihan pembangun di bawah).

Design Read: aplikasi ibadah harian untuk pengikut @ayatayat_motivasi, dengan bahasa visual kartu Instagram akun itu (latar hangat, teks Arab besar di tengah ruang kosong), dial ENERGY 1 / RHYTHM 1 / MOTION 1.

## Belum ditentukan pemilik

- Apakah tampilan memakai ilustrasi atau gambar dari reel.

## Pilihan pembangun, belum dikonfirmasi pemilik

1. **Dial ENERGY 1 / RHYTHM 1 / MOTION 1.** Nilai paling tenang, sesuai "tenang dan lapang". Gerak hanya untuk umpan balik (hover, fokus), dan dimatikan bila perangkat meminta gerak dikurangi.
2. **Nilai latar terang `#f6f3ea`.** Pemilik menyebut "krem hangat"; kartu sendiri hampir putih dan reel memakai `#e6e4df`. Dipilih krem muda di antara keduanya.
3. **Seluruh warna mode gelap** (latar `#1a1916`, permukaan `#24231f`, teks `#ece8de`, teks redup `#b3ada0`, aksen-teks `#5cc3cc`). Pemilik hanya memutuskan mode gelap ikut perangkat.
4. **Toska tua `#17727b` untuk teks berwarna aksen** di mode terang, karena alasan kontras di atas.
5. **Teks redup `#5c5a55`** untuk terjemahan dan sumber; kartu memakai abu-abu `#555`/`#9c9c9c`, yang terakhir tidak lolos kontras.
6. **Motif identitas:** bentuk kapsul bertepi dari tanda @ayatayat_motivasi di reel dipakai untuk penanda menu aktif. Bentuk kapsul tidak dipakai untuk kartu atau kolom isian.
7. **Hanya berat Regular untuk Scheherazade New** dan **tanpa Karla miring.** Transliterasi di kartu ditulis tegak dan tebal, jadi miring tidak dibutuhkan; menambah berkas berarti aplikasi lebih berat untuk diunduh.
8. **Ukuran awal teks Arab 2rem** dan tinggi baris 2.1.
9. **Emas sebagai bidang** (mis. tanda target tasbih tercapai) dengan teks `#222222` di atasnya, bukan sebagai warna teks.
10. **Gaya dan gambar ikon** (bagian "Ikon"): tebal garis 1,75; matahari terbit di atas garis tanah untuk Beranda (motif reel); mushaf terbuka di atas rehal untuk Qur'an; kubah masjid berbulan sabit untuk Salat (lebih terbaca di 24px daripada sajadah); rak buku (dua buku tegak dan satu bersandar) untuk Sumber; dua telapak tangan terbuka dengan jari besar untuk Doa.
11. **Label bilah bawah 0,875rem** dengan ikon di atasnya (sebelumnya 0,9375rem tanpa ikon). `--tinggi-bilah-bawah` naik dari 3,75rem ke 4rem supaya ikon, jarak `--jarak-1`, dan label muat.
12. **Baris kepala tipis di atas isi** yang hanya memuat tautan Kredit dan sumber; jarak atas isi menjadi `--jarak-3` karena baris itu sudah memberi ruang.
13. **Peran warna:** transliterasi, tautan, dan menu aktif memakai toska (`--warna-aksen-teks`); pemilik memberi warna intinya, bukan perannya.
14. **Nilai yang tidak berasal dari pemilik:** `--warna-aksen-lembut`, `--warna-garis`, `--warna-permukaan`, `--warna-teks-di-aksen`, skala jarak `--jarak-1` sampai `--jarak-6`, sudut `--sudut-kecil`/`--sudut-sedang`/`--sudut-pil`, `--lebar-baca` 40rem, dan cincin fokus 3px (`--cincin-fokus`).
15. **Token ukuran yang ditambah 20 Desember 2026:** `--target-sentuh` 44px (tinggi paling kecil setiap kontrol yang diketuk), `--geser-garis-bawah` 4px (jarak garis bawah saat hover), dan `--bayangan-panel` (satu-satunya bayangan, di panel Tampilan Qur'an yang menutupi teks).
16. **Daftar bacaan di Tasbih:** "Hitung bebas" (tanpa teks, target, atau sumber) di urutan pertama, lalu bacaan berkelompok zikir dari data: Istighfar, Tasbih, Tahmid, Takbir, dan Tahlil dari Wirid Bakda Shalat Fardhu, lalu Sayyidul Istighfar dari Wirdul Lathif pagi, masing-masing dengan teks Arab, Latin, terjemah, dan sumbernya. Target hanya bila halaman sumber menyebut jumlah ulangan (33 untuk Tasbih, Tahmid, Takbir; 3 untuk Tahlil); Istighfar dan Sayyidul Istighfar tanpa target. Hitungan bawaan yang hanya berupa nama (20 Desember 2026) diganti oleh bacaan ini. Keputusan pemilik (20 Desember 2026): Tasbih untuk zikir saja, jadi sholawat tidak ada di daftar; sholawat dengan tombol "Hitung dengan tasbih" di menu Doa tetap membuka penghitung dengan teks dan sumbernya.
17. **Judul kategori di tab Doa** (Keseharian, Rezeki, Kesehatan, Pernikahan & rumah tangga): sekitar 40 doa dibagi menurut halaman kategori asalnya, masing-masing di bawah `h2` dengan ukuran dan jarak yang sama seperti judul bulan di Arsip. Tab tanpa kategori (Zikir, Sholawat, Ayat pilihan) tetap satu daftar tanpa judul.
18. **Tombol Tema di kepala halaman** (pemilik meminta tombol ganti terang dan gelap di samping Sumber, 20 Desember 2026): kata "Tema" dengan ikon tema yang sedang tampil (matahari atau bulan sabit). Sekali tekan berganti ke tema lain, dan pilihan itu disimpan di perangkat serta mengalahkan setelan perangkat. Tidak ada pilihan ketiga "otomatis" di kepala halaman: sebelum tombol pertama kali ditekan, aplikasi mengikuti perangkat. Pembaca layar membacanya "Tema: terang. Ganti ke gelap." (atau sebaliknya). Pilihan dipasang sebagai `data-tema` di `<html>` oleh skrip kecil di `index.html` sebelum halaman tergambar, supaya tidak berkedip; nilai warna tidak berubah.

## Alasan singkat tiap keputusan (R-31)

- Warna: dari kartu Instagram akun, supaya aplikasi terasa satu rumah dengan akunnya.
- Huruf Latin Karla: sama dengan kartu dan reel.
- Huruf Arab Scheherazade New: lisensi jelas (OFL), mencakup semua tanda di teks Kemenag.
- Ruang kosong lebar dan satu kolom baca: suasana "lapang", teks Arab menjadi titik fokus.
- Satu aksen (toska) dipakai di saat penting saja: menu aktif, tautan, fokus.
