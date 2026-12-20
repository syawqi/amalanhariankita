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
diisi tangan hanya `id`, `kelompok`, `tasbih`, `target`, dan pilihan nomor kata untuk `asal`.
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
Claude-User, anthropic-ai, GPTBot, dan ChatGPT-User. Sepuluh halaman di daftar bawah diambil sekali
pada 20 Desember 2026 oleh skrip yang dijalankan Claude (asisten AI) atas permintaan pemilik, sebelum
aturan ini dipatuhi. Sejak itu pembuatan ulang hanya memakai simpanan itu, dan halaman baru disimpan
oleh orang dari perambannya.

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
