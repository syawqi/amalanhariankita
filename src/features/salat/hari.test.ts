import { hitungJadwal } from './hitung'
import { jadwalHari, kalenderDiZona, namaHari, singkatanZona } from './hari'

const JAKARTA = { nama: 'Kota Jakarta Pusat', lat: -6.17, lon: 106.82, zona: 'Asia/Jakarta' }
const JAYAPURA = { nama: 'Kota Jayapura', lat: -2.5425, lon: 140.7045, zona: 'Asia/Jayapura' }

it('reads the calendar date of the chosen zone, not of the device', () => {
  const kini = new Date('2026-12-20T16:30:00Z')
  const jakarta = kalenderDiZona(kini, 'Asia/Jakarta')
  const jayapura = kalenderDiZona(kini, 'Asia/Jayapura')
  expect([jakarta.getFullYear(), jakarta.getMonth(), jakarta.getDate()]).toEqual([2026, 11, 20])
  expect([jayapura.getFullYear(), jayapura.getMonth(), jayapura.getDate()]).toEqual([2026, 11, 21])
})

it('names the day in the chosen zone', () => {
  const kini = new Date('2026-12-20T16:30:00Z')
  expect(namaHari(kini, 'Asia/Jakarta')).toBe('Minggu, 20 Desember 2026')
  expect(namaHari(kini, 'Asia/Jayapura')).toBe('Senin, 21 Desember 2026')
})

it('computes the schedule for the zone’s day when device and zone are on different days', () => {
  const kini = new Date('2026-12-20T16:30:00Z')
  const { jadwal } = jadwalHari(JAYAPURA, kini)!
  const hariKe21 = hitungJadwal(JAYAPURA.lat, JAYAPURA.lon, new Date(2026, 11, 21, 12))
  expect(jadwal.subuh.getTime()).toBe(hariKe21.subuh.getTime())
  const hariKe20 = hitungJadwal(JAYAPURA.lat, JAYAPURA.lon, new Date(2026, 11, 20, 12))
  expect(jadwal.subuh.getTime()).not.toBe(hariKe20.subuh.getTime())
})

it('picks the next prayer of today', () => {
  const kini = new Date('2026-12-20T05:00:00Z')
  const { berikut } = jadwalHari(JAKARTA, kini)!
  expect(berikut).toMatchObject({ nama: 'asar', besok: false })
  expect(berikut.waktu.getTime()).toBeGreaterThan(kini.getTime())
})

it('uses tomorrow’s Subuh once Isya has passed', () => {
  const kini = new Date('2026-12-20T14:00:00Z')
  const { jadwal, berikut } = jadwalHari(JAKARTA, kini)!
  expect(jadwal.isya.getTime()).toBeLessThan(kini.getTime())
  const besok = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 21, 12))
  expect(berikut.nama).toBe('subuh')
  expect(berikut.besok).toBe(true)
  expect(berikut.waktu.getTime()).toBe(besok.subuh.getTime())
})

it('labels the three Indonesian zones and nothing else', () => {
  expect(singkatanZona('Asia/Jakarta')).toBe('WIB')
  expect(singkatanZona('Asia/Pontianak')).toBe('WIB')
  expect(singkatanZona('Asia/Makassar')).toBe('WITA')
  expect(singkatanZona('Asia/Jayapura')).toBe('WIT')
  expect(singkatanZona('Asia/Singapore')).toBeNull()
})

it('has no schedule on a day the sun does not set, near the pole', () => {
  const longyearbyen = { nama: 'Longyearbyen', lat: 78.22, lon: 15.65, zona: 'Arctic/Longyearbyen' }
  expect(jadwalHari(longyearbyen, new Date('2026-06-21T10:00:00Z'))).toBeNull()
})
