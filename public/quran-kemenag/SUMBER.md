# Sumber data Al-Qur'an

Teks dan terjemahan: Qur'an Kemenag (LPMQ).

- Sumber langsung: https://github.com/dyazincahya/quran-json-kemenag
- Commit yang dipakai: 0176651f1aa4d0ee26199cb301bc6c09a7ec5e4a
- Tanggal pengambilan: 20 Desember 2026
- Isi: 114 surah, 6.236 ayat. Teks Arab, latin, terjemahan, dan catatan kaki disalin apa adanya oleh skrip `scripts/build-quran.mjs`, tanpa pengetikan atau penyuntingan manual.

## Status lisensi

Repositori sumber tidak mencantumkan lisensi. Isinya menyalin data dari quran.kemenag.go.id. Izin tertulis dari LPMQ belum ada; pemilik proyek sedang mengurusnya.

## Cara mengganti sumber

1. Siapkan sumber baru yang menghasilkan berkas `N.json` dengan bentuk `SurahFile` yang sama: `{ "v", "a", "l", "t", "f", "j", "p" }`. Indeks `i` adalah ayat `i+1`.
2. Naikkan nilai `v` di skrip dan di berkas keluaran.
3. Sesuaikan `scripts/build-quran.mjs`, lalu jalankan `npm run data:quran`.
4. Jalankan `node --test scripts/build-quran.test.mjs` dan perbarui commit sumber di berkas ini.
