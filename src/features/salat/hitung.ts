import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Rounding } from 'adhan'

export type Jadwal = Record<'imsak' | 'subuh' | 'terbit' | 'zuhur' | 'asar' | 'magrib' | 'isya', Date>

const MENIT = 60_000
const IMSAK_SEBELUM_SUBUH_MENIT = 10
/**
 * Ihtiyat (safety margin), added to every prayer and subtracted from sunrise. 3 minutes is the value
 * fitted to the official Kemenag schedule in jadwal-kemenag.fixture.json (4 cities, 4 dates, within 1 minute).
 */
const IHTIYAT_MENIT = 3

const DAFTAR_SALAT = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'] as const

function parameter() {
  const p = CalculationMethod.Other()
  p.fajrAngle = 20
  p.ishaAngle = 18
  p.madhab = Madhab.Shafi
  p.rounding = Rounding.Nearest
  p.adjustments.fajr = IHTIYAT_MENIT
  p.adjustments.sunrise = -IHTIYAT_MENIT
  p.adjustments.dhuhr = IHTIYAT_MENIT
  p.adjustments.asr = IHTIYAT_MENIT
  p.adjustments.maghrib = IHTIYAT_MENIT
  p.adjustments.isha = IHTIYAT_MENIT
  return p
}

/** `tanggal` is read as the calendar date (year, month, day) of the Date in the caller's local zone. */
export function hitungJadwal(lat: number, lon: number, tanggal: Date): Jadwal {
  const t = new PrayerTimes(new Coordinates(lat, lon), tanggal, parameter())
  return {
    imsak: new Date(t.fajr.getTime() - IMSAK_SEBELUM_SUBUH_MENIT * MENIT),
    subuh: t.fajr,
    terbit: t.sunrise,
    zuhur: t.dhuhr,
    asar: t.asr,
    magrib: t.maghrib,
    isya: t.isha,
  }
}

/** Near the poles the sun may not rise or set on a given day, and those times come back as Invalid Date. */
export function jadwalLengkap(j: Jadwal): boolean {
  return Object.values(j).every((waktu) => Number.isFinite(waktu.getTime()))
}

/** The next of the five prayers after `kini`, or null once Isya has passed (use tomorrow's schedule). */
export function waktuBerikutnya(j: Jadwal, kini: Date): { nama: keyof Jadwal; waktu: Date } | null {
  for (const nama of DAFTAR_SALAT) {
    if (j[nama].getTime() > kini.getTime()) return { nama, waktu: j[nama] }
  }
  return null
}

export function formatJam(d: Date, zona: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: zona,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(d)
    .replace('.', ':')
}
