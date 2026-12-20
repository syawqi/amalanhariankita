import { hitungJadwal, jadwalLengkap, waktuBerikutnya, type Jadwal } from './hitung'
import type { Lokasi } from '../../lib/lokasi'

/** Display names in the order the day runs. */
export const NAMA_WAKTU: Record<keyof Jadwal, string> = {
  imsak: 'Imsak',
  subuh: 'Subuh',
  terbit: 'Terbit',
  zuhur: 'Zuhur',
  asar: 'Asar',
  magrib: 'Magrib',
  isya: 'Isya',
}

const SINGKATAN: Record<string, string> = {
  'Asia/Jakarta': 'WIB',
  'Asia/Pontianak': 'WIB',
  'Asia/Makassar': 'WITA',
  'Asia/Jayapura': 'WIT',
}

export function singkatanZona(zona: string): string | null {
  return SINGKATAN[zona] ?? null
}

/**
 * The calendar date `kini` has in `zona`, as a local Date at noon (hitungJadwal reads the local
 * year, month and day; noon keeps a daylight-saving shift on the device from moving the day).
 */
export function kalenderDiZona(kini: Date, zona: string): Date {
  const bagian = new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(kini)
  const ambil = (jenis: string) => Number(bagian.find((p) => p.type === jenis)?.value)
  return new Date(ambil('year'), ambil('month') - 1, ambil('day'), 12)
}

export function namaHari(kini: Date, zona: string): string {
  return new Intl.DateTimeFormat('id-ID', { timeZone: zona, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(kini)
}

export type Berikut = { nama: keyof Jadwal; waktu: Date; besok: boolean }

/** Null when a time of the day cannot be computed for this place (near the poles). */
export function jadwalHari(lokasi: Lokasi, kini: Date): { jadwal: Jadwal; berikut: Berikut } | null {
  const hari = kalenderDiZona(kini, lokasi.zona)
  const jadwal = hitungJadwal(lokasi.lat, lokasi.lon, hari)
  if (!jadwalLengkap(jadwal)) return null
  const hariIni = waktuBerikutnya(jadwal, kini)
  if (hariIni) return { jadwal, berikut: { ...hariIni, besok: false } }
  const besok = hitungJadwal(lokasi.lat, lokasi.lon, new Date(hari.getFullYear(), hari.getMonth(), hari.getDate() + 1, 12))
  if (!jadwalLengkap(besok)) return null
  return { jadwal, berikut: { nama: 'subuh', waktu: besok.subuh, besok: true } }
}
