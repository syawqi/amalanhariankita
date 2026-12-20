import { describe, expect, it } from 'vitest'
import fixture from './jadwal-kemenag.fixture.json'
import { formatJam, hitungJadwal, waktuBerikutnya, type Jadwal } from './hitung'

const NAMA_WAKTU = ['imsak', 'subuh', 'terbit', 'zuhur', 'asar', 'magrib', 'isya'] as const

/** Instant at which the wall clock in `zona` shows `tanggal` (YYYY-MM-DD) at `jam` (HH:mm). */
function instanWaktuSetempat(tanggal: string, jam: string, zona: string): number {
  const [y, mo, d] = tanggal.split('-').map(Number)
  const [h, mi] = jam.split(':').map(Number)
  const dinding = Date.UTC(y, mo - 1, d, h, mi)
  const bagian = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date(dinding))
  const n = (t: string) => Number(bagian.find((p) => p.type === t)!.value)
  const terbaca = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'))
  return dinding - (terbaca - dinding)
}

describe('hitungJadwal', () => {
  it.each(fixture.kota)('matches the Kemenag schedule for $nama on $tanggal within 2 minutes', (k) => {
    const [y, mo, d] = k.tanggal.split('-').map(Number)
    const j = hitungJadwal(k.lintang, k.bujur, new Date(y, mo - 1, d))
    for (const nama of NAMA_WAKTU) {
      const resmi = instanWaktuSetempat(k.tanggal, k.waktu[nama], k.zona)
      const selisihMenit = (j[nama].getTime() - resmi) / 60_000
      expect(Math.abs(selisihMenit), `${nama}: ${selisihMenit} min`).toBeLessThanOrEqual(2)
    }
  })

  it('puts imsak exactly 10 minutes before subuh', () => {
    const j = hitungJadwal(-6.2, 106.8, new Date(2026, 11, 20))
    expect(j.subuh.getTime() - j.imsak.getTime()).toBe(600_000)
  })
})

describe('waktuBerikutnya', () => {
  const j = hitungJadwal(-6.2, 106.8, new Date(2026, 11, 20))
  const menit = (d: Date, m: number) => new Date(d.getTime() + m * 60_000)

  it('returns the first prayer still ahead', () => {
    expect(waktuBerikutnya(j, menit(j.zuhur, -1))).toEqual({ nama: 'zuhur', waktu: j.zuhur })
    expect(waktuBerikutnya(j, menit(j.zuhur, 1))).toEqual({ nama: 'asar', waktu: j.asar })
  })

  it('returns null after isya', () => {
    expect(waktuBerikutnya(j, menit(j.isya, 1))).toBeNull()
  })

  it('never offers terbit or imsak as the next prayer', () => {
    const sebelumImsak = menit(j.imsak, -30)
    expect(waktuBerikutnya(j, sebelumImsak)?.nama).toBe('subuh')
    const sesudahSubuh = menit(j.subuh, 1)
    expect(waktuBerikutnya(j, sesudahSubuh)?.nama).toBe('zuhur')
  })

  it('does not treat a prayer starting this exact minute as still ahead', () => {
    expect(waktuBerikutnya(j, j.asar)?.nama).toBe('magrib')
  })
})

describe('formatJam', () => {
  it('formats 24-hour time in the given zone', () => {
    const t = new Date(Date.UTC(2026, 11, 19, 21, 17))
    expect(formatJam(t, 'Asia/Jakarta')).toBe('04:17')
    expect(formatJam(t, 'Asia/Jayapura')).toBe('06:17')
  })

  it('writes midnight as 00:xx', () => {
    expect(formatJam(new Date(Date.UTC(2026, 11, 19, 17, 5)), 'Asia/Jakarta')).toBe('00:05')
  })
})

describe('Jadwal type', () => {
  it('has the seven named times', () => {
    const j: Jadwal = hitungJadwal(-6.2, 106.8, new Date(2026, 11, 20))
    expect(Object.keys(j).sort()).toEqual([...NAMA_WAKTU].sort())
  })
})
