import { NAMA_APLIKASI } from './nama.ts'

export const ALAMAT_SITUS = 'https://amalanhariankita.web.app/'
export const JUDUL_BERANDA = `${NAMA_APLIKASI}: Al-Qur'an, jadwal salat, doa, dan zikir`
export const DESKRIPSI_SITUS =
  "Baca Al-Qur'an dengan terjemahan Kemenag, jadwal salat, arah kiblat, tasbih, doa, zikir, dan sholawat. Gratis dan bisa dipakai tanpa internet."
export const BERKAS_GAMBAR_BAGIKAN = 'og.png'
export const ALAMAT_GAMBAR_BAGIKAN = `${ALAMAT_SITUS}${BERKAS_GAMBAR_BAGIKAN}`
export const TEKS_ALT_GAMBAR_BAGIKAN = `${NAMA_APLIKASI}: Al-Qur'an, jadwal salat, kiblat, tasbih, dan doa`
/** Files for crawlers and link previews: the service worker must not answer them with index.html. */
export const POLA_BERKAS_LUAR_APLIKASI = /\/(robots\.txt|sitemap\.xml|og\.png)$/
