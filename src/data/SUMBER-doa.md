# Sumber data doa, zikir, sholawat, dan ayat pilihan

Berkas ini dibuat oleh `npm run data:doa` (`scripts/build-doa.mjs`); jangan disunting tangan.
`src/data/doa.json` dan `src/data/zikir.json` juga dibuat oleh skrip itu dari `scripts/doa-sumber.json`.

## Teks dari situs NU

Halaman NU disimpan oleh orang dari perambannya ke `data-src/nu/` (tidak masuk git). Skrip hanya
membaca simpanan itu dan berhenti bila sebuah halaman belum tersimpan; skrip tidak mengambil
halaman NU sendiri. Pilihan `--ambil` membolehkan skrip mengambil halaman yang belum tersimpan
dengan HTTP biasa (satu permintaan per detik). Pilihan itu hanya untuk dijalankan oleh orang, bukan
oleh asisten AI, karena robots.txt situs ini melarang agen AI (lihat di bawah).

Teks halaman diubah menjadi teks dengan langkah yang sama dan berurutan seperti skrip kartu di
folder konten (`kartu/buat_desember.py`):

1. buang `<script>` dan `<style>`;
2. ganti setiap tag HTML dengan satu spasi;
3. ringkas setiap deret spasi, tab, dan baris baru menjadi satu spasi;
4. ubah entitas HTML (`&amp;`, `&#...;`) menjadi hurufnya;
5. normalisasi Unicode NFC.

Pada halaman yang diambil 20 Desember 2026, NFC hanya mengubah urutan tanda baca Arab: syadah
(U+0651) yang ditulis sebelum fathah (U+064E) atau kasrah (U+0650) dipindah ke sesudahnya.
Huruf dan tanda yang tampil tetap sama.

Teks yang disimpan adalah potongan teks hasil langkah di atas, di antara penanda awal dan akhir
yang disalin dari halaman yang sama, tanpa perubahan lain. Kartu di `src/data/konten.json`
disimpan dengan cara yang sama. Untuk sholawat yang terdiri atas beberapa bait, setiap bait
disimpan sebagai satu `bagian`; di `zikir.json` bagian-bagian itu digabung dengan baris baru.

Penanda awal dan akhir di `scripts/doa-sumber.json` dibuat oleh `npm run data:doa -- --usul <url>`
dari teks halaman itu sendiri (kata pertama dan terakhir setiap paragraf), tidak diketik. Yang
diisi tangan hanya `id`, `kelompok`, `tasbih`, `target`, dan pilihan nomor kata untuk `asal`
(pengecualian lain ada di bagian halaman yang disimpan pemilik di bawah).
Setelah menulis `doa.json`, skrip membacanya kembali dan memeriksa bahwa setiap teks NU ada apa
adanya di halamannya; bila tidak, pembuatan data gagal.

Yang tidak disalin: judul berhuruf Arab di atas bacaan, keterangan tentang keutamaan, sejarah, atau
riwayat hidup, dan nama penyalin, penerjemah, dan pentransliterasi. Dari bagian "Sumber & keterangan"
hanya diambil potongan yang menyebut kitab atau penyusun, disimpan di `asal` dengan labelnya
(Kitab, Penyusun, atau Rujukan), tanpa koma atau titik di ujungnya.

## robots.txt

`https://quran.nu.or.id/robots.txt` (dibaca 20 Desember 2026): untuk semua agen (`User-agent: *`)
`Allow: /`, jadi `/wirid/` dan `/doa/` tidak dilarang, dengan
`Content-Signal: search=yes,ai-train=no,use=reference`. Berkas yang sama melarang seluruh situs
(`Disallow: /`) untuk sejumlah perayap dan agen AI yang disebut namanya, antara lain ClaudeBot,
Claude-User, anthropic-ai, GPTBot, dan ChatGPT-User. Sepuluh halaman sholawat di daftar bawah diambil sekali
pada 20 Desember 2026 oleh skrip yang dijalankan Claude (asisten AI) atas permintaan pemilik, sebelum
aturan ini dipatuhi. Sejak itu pembuatan ulang hanya memakai simpanan itu, dan halaman baru disimpan
oleh orang dari perambannya.

## Halaman wirid yang disimpan pemilik

`data-src/nu/disimpan-pemilik_wirid_wirid-harian.html` adalah halaman
https://quran.nu.or.id/wirid/wirid-harian seperti tampil di peramban pemilik, disimpan olehnya pada
20 Desember 2026. Halaman itu memuat enam wirid, masing-masing di bawah judulnya sendiri. Entri
dengan `simpanan` di `scripts/doa-sumber.json` dipotong hanya dari satu bagian: dari judul wirid
yang disebut di `bab` sampai judul wirid berikutnya, dengan langkah 1–5 di atas. Pemeriksaan
baca-ulang juga memakai teks bagian itu. Zikir di aplikasi diambil dari bagian "Wirid Bakda Shalat
Fardhu" (Istighfar, Tasbih, Tahmid, Takbir, Tahlil) dan "Wirdul Lathif (Dzikir Pagi)" (Sayyidul
Istighfar; bacaan yang sama di bagian petang tidak dipakai). Tautan sumber di aplikasi menunjuk
alamat wirid itu sendiri (misalnya .../wirid-harian/wirid-bakda-shalat-fardhu), hanya untuk
pembaca; skrip tidak mengambil alamat itu.

Halaman menulis jumlah ulangan di samping bacaan: tanda × dan angka di teks Arab (angka Arab-Indik,
U+0660 sampai U+0669), "33x" di Latin, dan "(33x)" di terjemah. Tanda itu tidak ikut disimpan:
potongan berhenti sebelum tanda, dan angka di samping teks Arab diubah menjadi bilangan untuk
`target`. Selain itu tidak ada perubahan pada teks. Bila jumlah di Latin atau terjemah tidak sama
dengan yang di Arab, `--usul` berhenti. Tasbih, Tahmid, dan Takbir ditulis halaman sebagai tiga
bacaan dalam satu paragraf Arab, diikuti satu paragraf Latin dan satu paragraf terjemah; ketiganya
dipecah menurut tanda jumlah dan dipasangkan menurut urutan. Bacaan yang tidak diberi jumlah oleh
halaman (Istighfar dan Sayyidul Istighfar) tidak punya target.

Halaman tidak memberi bacaan-bacaan ini judul sendiri. Judul di aplikasi (Istighfar, Tasbih, Tahmid,
Takbir, Tahlil, Sayyidul Istighfar) adalah label aplikasi, bukan teks halaman.

## Halaman doa yang disimpan pemilik

Empat halaman kategori doa disimpan pemilik dari perambannya pada 20 Desember 2026:
`data-src/nu/disimpan-pemilik_doa_doa-keseharian.html` (https://quran.nu.or.id/doa/doa-keseharian),
`disimpan-pemilik_doa_doa-rezeki.html` (.../doa/doa-rezeki), `disimpan-pemilik_doa_doa-kesehatan.html`
(.../doa/doa-kesehatan), dan `disimpan-pemilik_doa_doa-pernikahan.html` (.../doa/doa-pernikahan-rumah-tangga).
Alamat setiap halaman dibaca dari catatan "saved from url" yang ditulis peramban di awal berkas.

Setiap doa di halaman itu punya judul `h2` sendiri. Entri dipotong dari bagiannya saja (dari judul doa
sampai judul doa berikutnya), dengan langkah 1–5 di atas, dan judulnya adalah judul halaman tanpa
perubahan. Setiap paragraf Arab bersama paragraf Latin dan terjemah sesudahnya menjadi satu `bagian`,
disalin utuh: keterangan seperti "(dibaca 3 kali)", tanda × dengan angka di teks Arab, dan rujukan
"(QS …)" atau "(HR …)" tetap di tempat halaman menulisnya, dan tidak menjadi `target`. Doa yang
barisnya tidak berurutan Arab, Latin, terjemah, atau yang memuat teks lain di antara bacaannya, tidak
ditebak: `--tinjau` menyebutnya "dilewati" dan `--usul` tidak membuat drafnya. Tautan sumber di aplikasi
adalah tautan halaman itu ke halaman doa itu sendiri (`/doa/<kategori>/<slug>`, teks tautannya sama
dengan judul doa), hanya untuk pembaca; skrip tidak mengambil alamat itu. `kategori` (judul kelompok di
daftar Doa: Keseharian, Rezeki, Kesehatan, Pernikahan & rumah tangga) diisi tangan.

Semua doa dari halaman Keseharian (19), Rezeki (9), dan Kesehatan (5) dipakai. Dari halaman
Pernikahan & Rumah Tangga dipakai 6 dari 10; "Contoh Khutbah Lamaran", "Contoh Khutbah Nikah",
"Lafal Ijab Qabul Nikah", dan "Amalan Menempati Rumah Baru" tidak dipakai karena bukan bacaan doa.

## Halaman NU Online Jabar yang disimpan pemilik

`data-src/nu/disimpan-pemilik_jabar_doa-mohon-keselamatan.html` adalah halaman
https://jabar.nu.or.id/doa/kumpulan-doa-mohon-keselamatan-lengkap-arab-dan-artinya-FKTy6 ("Kumpulan Doa
Mohon Keselamatan Lengkap Arab dan Artinya"), disimpan pemilik dari perambannya pada 30 Desember 2026.
`https://jabar.nu.or.id/robots.txt` (dibaca 30 Desember 2026) melarang antara lain ClaudeBot,
anthropic-ai, dan Claude-Web, jadi halaman itu hanya dibaca dari simpanan ini.

Yang dipakai hanya bacaan keempat (entri `doa-selamat`), di bawah baris "Doa Memohon Keselamatn Agama,
Rezeki, dan Rahmat Serta Ampunan" (salah ketik itu ada di halaman). Halaman tidak memberi judul
berupa `h2` pada bacaannya, jadi penanda dipotong dari teks seluruh halaman, dibuat oleh
`npm run data:doa -- --usul <berkas.html> blok=30,31,32` (nomor blok Arab, Latin, terjemah menurut
`--tinjau`). Halaman menulis Latin dan terjemah di antara tanda kutip: hanya isinya yang disimpan,
tanpa "Artinya:" dan tanpa nama penulis. Halaman tidak menyebut kitab untuk bacaan ini.

Judul "Doa Selamat" diisi tangan (nama yang dipakai pemilik) dan tidak disalin dari halamannya; di
kelompok Doa hanya judul ini yang demikian. `kategori` "Keselamatan" juga diisi tangan.

Satu ralat pada tulisan Latin bacaan ini, atas keputusan pemilik pada 30 Desember 2026: teks Arab di
halaman memuat "Allahumma" dua kali (kata ke-1 dan ke-25), sedangkan tulisan Latin halaman itu hanya
sekali, sehingga kalimat keduanya dibuka "Hawwin alaina". Di aplikasi bagian itu ditulis "Allahumma
hawwin alaina" supaya Latinnya terbaca sama dengan Arabnya. Ralat dicatat di `ralatLatin` pada
entri `doa-selamat` di `scripts/doa-sumber.json`; teks Arab dan terjemah tetap seperti di
halaman, dan pemeriksaan tetap mencocokkan Latin aslinya dengan halaman. Selain ini tidak ada teks
sumber yang diubah.

## Ayat pilihan

Teks Arab, Latin, terjemah, dan catatan kaki disalin apa adanya dari
`public/quran-kemenag/<surah>.json` (Qur'an Kemenag, LPMQ), termasuk spasi di awal dan akhir;
layar memangkasnya saat menampilkan. Ayat ditampilkan utuh, tidak dipotong di tengah ayat.

## Daftar

| id | kelompok | judul | halaman atau data | diambil |
| --- | --- | --- | --- | --- |
| shalawat-ibrahimiyah | sholawat | Shalawat Ibrahimiyah | https://quran.nu.or.id/wirid/shalawat/shalawat-ibrahimiyah | 2026-12-20 |
| shalawat-badar | sholawat | Shalawat Badar | https://quran.nu.or.id/wirid/shalawat/shalawat-badar | 2026-12-20 |
| shalawat-nariyah | sholawat | Shalawat Nariyah | https://quran.nu.or.id/wirid/shalawat/shalawat-nariyah | 2026-12-20 |
| shalawat-munjiyat | sholawat | Shalawat Munjiyat | https://quran.nu.or.id/wirid/shalawat/shalawat-munjiyat | 2026-12-20 |
| shalawat-thibbil-qulub | sholawat | Shalawat Thibbil Qulub | https://quran.nu.or.id/wirid/shalawat/shalawat-thibbil-qulub | 2026-12-20 |
| shalawat-fatih | sholawat | Shalawat Fatih | https://quran.nu.or.id/wirid/shalawat/shalawat-fatih | 2026-12-20 |
| shalawat-nuril-anwar | sholawat | Shalawat Nuril Anwar | https://quran.nu.or.id/wirid/shalawat/shalawat-nuril-anwar | 2026-12-20 |
| shalawat-asyghil | sholawat | Shalawat Asyghil | https://quran.nu.or.id/wirid/shalawat/shalawat-asyghil | 2026-12-20 |
| shalawat-tarhim | sholawat | Shalawat Tarhim | https://quran.nu.or.id/wirid/shalawat/shalawat-tarhim | 2026-12-20 |
| shalawat-nahdliyah | sholawat | Shalawat Nahdliyah | https://quran.nu.or.id/wirid/shalawat/shalawat-nahdliyah | 2026-12-20 |
| ayat-kursi | ayat | Ayat Kursi | public/quran-kemenag/2.json, ayat 255 | - |
| akhir-al-baqarah | ayat | Dua ayat terakhir Al-Baqarah | public/quran-kemenag/2.json, ayat 285, 286 | - |
| at-talaq-2-3 | ayat | At-Talaq 2–3 (dikenal sebagai Ayat Seribu Dinar) | public/quran-kemenag/65.json, ayat 2, 3 | - |
| istighfar | zikir | Istighfar | https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu (bagian "Wirid Bakda Shalat Fardhu" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| tasbih | zikir | Tasbih | https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu (bagian "Wirid Bakda Shalat Fardhu" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| tahmid | zikir | Tahmid | https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu (bagian "Wirid Bakda Shalat Fardhu" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| takbir | zikir | Takbir | https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu (bagian "Wirid Bakda Shalat Fardhu" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| tahlil | zikir | Tahlil | https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu (bagian "Wirid Bakda Shalat Fardhu" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| sayyidul-istighfar | zikir | Sayyidul Istighfar | https://quran.nu.or.id/wirid/wirid-harian/wirdul-lathif-pagi (bagian "Wirdul Lathif (Dzikir Pagi)" di `data-src/nu/disimpan-pemilik_wirid_wirid-harian.html`) | 2026-12-20, disimpan pemilik |
| doa-masuk-rumah | doa | Doa Masuk Rumah | https://quran.nu.or.id/doa/doa-keseharian/doa-masuk-rumah (bagian "Doa Masuk Rumah" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-keluar-rumah | doa | Doa Keluar Rumah | https://quran.nu.or.id/doa/doa-keseharian/doa-keluar-rumah (bagian "Doa Keluar Rumah" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-hendak-tidur | doa | Doa Sebelum Tidur | https://quran.nu.or.id/doa/doa-keseharian/doa-hendak-tidur (bagian "Doa Sebelum Tidur" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-bangun-tidur | doa | Doa Bangun Tidur | https://quran.nu.or.id/doa/doa-keseharian/doa-bangun-tidur (bagian "Doa Bangun Tidur" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-masuk-kamar-mandi | doa | Doa Masuk Kamar Mandi | https://quran.nu.or.id/doa/doa-keseharian/doa-masuk-kamar-mandi (bagian "Doa Masuk Kamar Mandi" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-keluar-kamar-mandi | doa | Doa Keluar Kamar Mandi | https://quran.nu.or.id/doa/doa-keseharian/doa-keluar-kamar-mandi (bagian "Doa Keluar Kamar Mandi" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-sebelum-makan | doa | Doa Sebelum Makan | https://quran.nu.or.id/doa/doa-keseharian/doa-sebelum-makan (bagian "Doa Sebelum Makan" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-sesudah-makan | doa | Doa Sesudah Makan | https://quran.nu.or.id/doa/doa-keseharian/doa-sesudah-makan (bagian "Doa Sesudah Makan" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-masuk-masjid | doa | Doa Masuk Masjid | https://quran.nu.or.id/doa/doa-keseharian/doa-masuk-masjid (bagian "Doa Masuk Masjid" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-keluar-masjid | doa | Doa Keluar Masjid | https://quran.nu.or.id/doa/doa-keseharian/doa-keluar-masjid (bagian "Doa Keluar Masjid" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-sesudah-adzan | doa | Doa Sesudah Adzan | https://quran.nu.or.id/doa/doa-keseharian/doa-sesudah-adzan (bagian "Doa Sesudah Adzan" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-bercermin | doa | Doa Bercermin | https://quran.nu.or.id/doa/doa-keseharian/doa-bercermin (bagian "Doa Bercermin" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-mengenakan-pakaian-baru | doa | Doa Mengenakan Pakaian Baru | https://quran.nu.or.id/doa/doa-keseharian/doa-mengenakan-pakaian-baru (bagian "Doa Mengenakan Pakaian Baru" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-memakai-pakaian | doa | Doa Memakai Pakaian | https://quran.nu.or.id/doa/doa-keseharian/doa-memakai-pakaian (bagian "Doa Memakai Pakaian" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-melepas-pakaian | doa | Doa Melepas Pakaian | https://quran.nu.or.id/doa/doa-keseharian/doa-melepas-pakaian (bagian "Doa Melepas Pakaian" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-saat-turun-hujan | doa | Doa saat Turun Hujan | https://quran.nu.or.id/doa/doa-keseharian/doa-saat-turun-hujan (bagian "Doa saat Turun Hujan" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-setelah-hujan-reda | doa | Doa setelah Hujan Reda | https://quran.nu.or.id/doa/doa-keseharian/doa-setelah-hujan-reda (bagian "Doa setelah Hujan Reda" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-untuk-kedua-orang-tua | doa | Doa untuk Kedua Orang Tua | https://quran.nu.or.id/doa/doa-keseharian/doa-untuk-kedua-orang-tua (bagian "Doa untuk Kedua Orang Tua" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-masuk-pasar-atau-mal | doa | Doa Masuk Pasar atau Mal | https://quran.nu.or.id/doa/doa-keseharian/doa-masuk-pasar-atau-mal (bagian "Doa Masuk Pasar atau Mal" di `data-src/nu/disimpan-pemilik_doa_doa-keseharian.html`) | 2026-12-20, disimpan pemilik |
| doa-berangkat-kerja | doa | Doa Berangkat Kerja | https://quran.nu.or.id/doa/doa-rezeki/doa-berangkat-kerja (bagian "Doa Berangkat Kerja" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-mudah-raih-rezeki | doa | Doa Mudah Raih Rezeki | https://quran.nu.or.id/doa/doa-rezeki/doa-mudah-raih-rezeki (bagian "Doa Mudah Raih Rezeki" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-mudah-urusan | doa | Doa Mudah Urusan | https://quran.nu.or.id/doa/doa-rezeki/doa-mudah-urusan (bagian "Doa Mudah Urusan" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-agar-bisa-membayar-utang | doa | Doa agar Bisa Membayar Utang | https://quran.nu.or.id/doa/doa-rezeki/doa-agar-bisa-membayar-utang (bagian "Doa agar Bisa Membayar Utang" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-terhindar-dari-lilitan-utang | doa | Doa Terhindar dari Lilitan Utang | https://quran.nu.or.id/doa/doa-rezeki/doa-terhindar-dari-lilitan-utang (bagian "Doa Terhindar dari Lilitan Utang" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-terhindar-dari-harta-haram | doa | Doa Terhindar dari Harta Haram | https://quran.nu.or.id/doa/doa-rezeki/doa-terhindar-dari-harta-haram (bagian "Doa Terhindar dari Harta Haram" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-saat-mengalami-kerugian | doa | Doa saat Mengalami Kerugian | https://quran.nu.or.id/doa/doa-rezeki/doa-saat-mengalami-kerugian (bagian "Doa saat Mengalami Kerugian" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-berjumpa-pedagang | doa | Doa Berjumpa Pedagang | https://quran.nu.or.id/doa/doa-rezeki/doa-berjumpa-pedagang (bagian "Doa Berjumpa Pedagang" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-rezeki-jelang-pensiun | doa | Doa Rezeki Jelang Pensiun | https://quran.nu.or.id/doa/doa-rezeki/doa-rezeki-jelang-pensiun (bagian "Doa Rezeki Jelang Pensiun" di `data-src/nu/disimpan-pemilik_doa_doa-rezeki.html`) | 2026-12-20, disimpan pemilik |
| doa-kesembuhan-diri-sendiri | doa | Doa Kesembuhan Diri Sendiri | https://quran.nu.or.id/doa/doa-kesehatan/doa-kesembuhan-diri-sendiri (bagian "Doa Kesembuhan Diri Sendiri" di `data-src/nu/disimpan-pemilik_doa_doa-kesehatan.html`) | 2026-12-20, disimpan pemilik |
| doa-menjenguk-orang-sakit | doa | Doa Menjenguk Orang Sakit | https://quran.nu.or.id/doa/doa-kesehatan/doa-menjenguk-orang-sakit (bagian "Doa Menjenguk Orang Sakit" di `data-src/nu/disimpan-pemilik_doa_doa-kesehatan.html`) | 2026-12-20, disimpan pemilik |
| doa-kesehatan-senantiasa | doa | Doa Mohon Sehat Senantiasa | https://quran.nu.or.id/doa/doa-kesehatan/doa-kesehatan-senantiasa (bagian "Doa Mohon Sehat Senantiasa" di `data-src/nu/disimpan-pemilik_doa_doa-kesehatan.html`) | 2026-12-20, disimpan pemilik |
| doa-terhindar-dari-wabah | doa | Doa Terhindar dari Wabah | https://quran.nu.or.id/doa/doa-kesehatan/doa-terhindar-dari-wabah (bagian "Doa Terhindar dari Wabah" di `data-src/nu/disimpan-pemilik_doa_doa-kesehatan.html`) | 2026-12-20, disimpan pemilik |
| doa-terhindar-dari-penyakit-ain | doa | Doa Terhindar dari Penyakit Ain | https://quran.nu.or.id/doa/doa-kesehatan/doa-terhindar-dari-penyakit-ain (bagian "Doa Terhindar dari Penyakit Ain" di `data-src/nu/disimpan-pemilik_doa_doa-kesehatan.html`) | 2026-12-20, disimpan pemilik |
| doa-mendekatkan-jodoh | doa | Doa Mendekatkan Jodoh | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/doa-mendekatkan-jodoh (bagian "Doa Mendekatkan Jodoh" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| mendoakan-pengantin-baru | doa | Mendoakan Pengantin Baru | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/mendoakan-pengantin-baru (bagian "Mendoakan Pengantin Baru" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| mohon-rumah-tangga-berkah | doa | Mohon Rumah Tangga Berkah | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/mohon-rumah-tangga-berkah (bagian "Mohon Rumah Tangga Berkah" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| doa-terhindar-dari-rumah-tangga-toksik | doa | Doa Terhindar dari Rumah Tangga Toksik | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/doa-terhindar-dari-rumah-tangga-toksik (bagian "Doa Terhindar dari Rumah Tangga Toksik" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| saat-terjadi-konflik-rumah-tangga | doa | Saat Terjadi Konflik Rumah Tangga | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/saat-terjadi-konflik-rumah-tangga (bagian "Saat Terjadi Konflik Rumah Tangga" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| doa-dikaruniai-keturunan-salehsalehah | doa | Doa Dikaruniai Keturunan Saleh(ah) | https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga/doa-dikaruniai-keturunan-salehsalehah (bagian "Doa Dikaruniai Keturunan Saleh(ah)" di `data-src/nu/disimpan-pemilik_doa_doa-pernikahan.html`) | 2026-12-20, disimpan pemilik |
| doa-selamat | doa | Doa Selamat | https://jabar.nu.or.id/doa/kumpulan-doa-mohon-keselamatan-lengkap-arab-dan-artinya-FKTy6 (`data-src/nu/disimpan-pemilik_jabar_doa-mohon-keselamatan.html`) | 2026-12-30, disimpan pemilik |
