# Sumber daftar kota (`kota.json`)

- Nama: Wikidata, entitas bertipe kabupaten di Indonesia (Q3191695) dan kota di Indonesia (Q3199141), dengan properti koordinat (P625) dan induk wilayah (P131).
- URL: https://www.wikidata.org/ (kueri lewat https://query.wikidata.org/sparql; kueri tertulis di `scripts/build-kota.mjs`)
- Lisensi: CC0 1.0 (domain publik), https://www.wikidata.org/wiki/Wikidata:Licensing. Boleh disalin dan dibagikan ulang tanpa syarat.
- Diambil: 20 Desember 2026.
- Jumlah: 514 entri (416 kabupaten, 98 kota), 38 provinsi.

## Koreksi yang dibuat skrip

- Lima kota administrasi Jakarta dan Kabupaten Kepulauan Seribu diambil lewat id entitas karena tidak ikut hasil kueri.
- Kabupaten Ciamis (Q10365) tidak punya label bahasa Indonesia; namanya diisi tangan.
- Kabupaten Ngawi terdaftar di bawah induk "Indonesia"; provinsinya dibetulkan ke Jawa Timur.
- "Yapen Waropen" (Q6169793) adalah nama lama Kabupaten Kepulauan Yapen, tanpa koordinat; dibuang.
- Kota Pontianak punya dua koordinat di Wikidata; dipakai yang berada di pusat kota (-0,0206; 109,3414).
- "Yogyakarta" sebagai provinsi ditulis "DI Yogyakarta".
- Awalan "Kota" atau "Kabupaten" ditambahkan supaya kota dan kabupaten bernama sama (mis. Bandung) bisa dibedakan.

## Catatan mutu

Koordinat adalah yang tercatat di Wikidata: umumnya ibu kota kabupaten atau kota, pada beberapa kabupaten berupa titik tengah wilayah yang dibulatkan kasar (mis. Kabupaten Jayapura). Selisih setengah derajat bujur setara sekitar dua menit waktu salat. Tidak ada koordinat yang dikarang. Zona waktu ditetapkan per provinsi di `scripts/build-kota.mjs`.
