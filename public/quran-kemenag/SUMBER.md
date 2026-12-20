# Sumber data Al-Qur'an

Teks dan terjemahan: Qur'an Kemenag (LPMQ).

- Sumber langsung: https://github.com/dyazincahya/quran-json-kemenag
- Commit yang dipakai: 0176651f1aa4d0ee26199cb301bc6c09a7ec5e4a
- Tanggal pengambilan: 20 Desember 2026
- Isi: 114 surah, 6.236 ayat. Teks Arab, latin, terjemahan, dan catatan kaki disalin apa adanya oleh skrip `scripts/build-quran.mjs`, tanpa pengetikan atau penyuntingan manual.

## Status lisensi

Repositori sumber tidak mencantumkan lisensi. Isinya menyalin data dari quran.kemenag.go.id. Izin tertulis dari LPMQ belum ada; permohonannya sedang disiapkan.

## Cara mengganti sumber

1. Siapkan sumber baru yang menghasilkan berkas `N.json` dengan bentuk `SurahFile` yang sama: `{ "v", "a", "l", "t", "f", "j", "p" }`. Indeks `i` adalah ayat `i+1`; setiap daftar berisi satu butir per ayat.
2. Naikkan `VERSI_DATA` di `src/features/quran/versi-data.ts` dan nilai `v` yang ditulis `scripts/build-quran.mjs` ke angka yang sama. Nama cache (`quran-kemenag-v<versi>`) ikut berubah, jadi service worker dan aplikasi tidak lagi membaca berkas lama, dan cache versi lama dihapus saat aplikasi dibuka.
3. Sesuaikan `scripts/build-quran.mjs`, lalu jalankan `npm run data:quran`.
4. Jalankan `npm run test:scripts` dan `npm test` (salah satu uji memeriksa bahwa `v` di berkas sama dengan `VERSI_DATA`), lalu perbarui commit sumber di berkas ini.

Aplikasi memeriksa setiap berkas surah sebelum menyimpannya di perangkat: `v` harus sama dengan `VERSI_DATA` dan panjang setiap daftar sama dengan jumlah ayat di `src/data/surah.json`. Berkas yang tidak lolos tidak disimpan; berkas rusak yang sudah tersimpan dihapus lalu diunduh ulang.
