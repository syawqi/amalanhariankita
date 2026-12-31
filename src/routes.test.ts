import type { Bacaan } from './features/doa/bacaan'
import { indukRute } from './routes'

const SHOLAWAT = { id: 'uji-sholawat', kelompok: 'sholawat' } as Bacaan

describe('indukRute', () => {
  it.each(['/', '/quran', '/salat', '/tasbih', '/doa'])('has no parent for the root %s', (jalur) => {
    expect(indukRute(jalur)).toBeNull()
  })

  it.each([
    ['/quran/36', '/quran'],
    ['/arsip', '/'],
    ['/arsip/2026-12-20', '/arsip'],
    ['/arsip/2026-12-20/2', '/arsip'],
    ['/kiblat', '/salat'],
    ['/tentang', '/'],
    ['/privasi', '/tentang'],
  ])('sends %s up to %s', (jalur, induk) => {
    expect(indukRute(jalur)).toBe(induk)
  })

  it('sends a reading back to its own tab of the Doa page', () => {
    expect(indukRute('/doa/uji-sholawat', [SHOLAWAT])).toBe('/doa?kelompok=sholawat')
  })

  it.each(['/quran/36', '/doa/uji-sholawat'])('sends %s back to Beranda when it was opened from the daily list', (jalur) => {
    expect(indukRute(jalur, [SHOLAWAT], { amalan: { waktu: 'pagi', kunci: 'surah:36' } })).toBe('/')
  })

  it('leaves the other pages alone for that origin', () => {
    expect(indukRute('/kiblat', [SHOLAWAT], { amalan: { waktu: 'pagi', kunci: 'surah:36' } })).toBe('/salat')
  })

  it('sends a reading nobody knows back to the Doa page without a tab', () => {
    expect(indukRute('/doa/tidak-ada', [SHOLAWAT])).toBe('/doa')
  })

  it.each(['/tidak-ada', '/quran/36/x', '/doa/a/b', '/kiblat/x'])('sends the unknown address %s to Beranda', (jalur) => {
    expect(indukRute(jalur)).toBe('/')
  })

  it('ignores a trailing slash', () => {
    expect(indukRute('/quran/')).toBeNull()
    expect(indukRute('/arsip/')).toBe('/')
  })
})
