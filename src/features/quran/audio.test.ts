import { expect, it } from 'vitest'
import { alamatAudio, ayatBerikut, perluGulir } from './audio'

it('builds the zero-padded audio address', () => {
  expect(alamatAudio(2, 186)).toBe('https://verses.quran.com/Sudais/mp3/002186.mp3')
  expect(alamatAudio(114, 6)).toBe('https://verses.quran.com/Sudais/mp3/114006.mp3')
})

it.each([
  ['the middle of a surah', 2, 7, 3],
  ['the first ayah', 1, 7, 2],
  ['the last ayah', 7, 7, null],
  ['a one-ayah surah', 1, 1, null],
  ['zero', 0, 7, null],
  ['past the end', 8, 7, null],
  ['a negative number', -1, 7, null],
  ['a fraction', 2.5, 7, null],
])('ayatBerikut: %s', (_judul, nomor, jumlah, hasil) => {
  expect(ayatBerikut(nomor, jumlah)).toBe(hasil)
})

// Free area 72..676, as at 360x740 between the reading bar and the bottom bar.
it.each([
  ['a short ayah fully inside', 100, 400, false],
  ['a short ayah touching both bounds', 72, 676, false],
  ['a short ayah cut off at the bottom', 500, 800, true],
  ['an ayah entirely below the area', 900, 1200, true],
  ['a tall ayah starting right behind the bottom bar', 677, 1401, true],
  ['a tall ayah already aligned at the top bound', 72, 1400, false],
  ['a tall ayah within tolerance of the top bound', 73, 1400, false],
  ['a tall ayah that starts a little lower', 150, 1400, true],
  ['an ayah that starts above the top bound', 20, 300, true],
])('perluGulir: %s', (_judul, atas, bawah, hasil) => {
  expect(perluGulir(atas, bawah, 72, 676)).toBe(hasil)
})
