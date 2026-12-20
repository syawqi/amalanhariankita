import { expect, it } from 'vitest'
import { alamatAudio, ayatBerikut } from './audio'

it('builds the zero-padded audio address', () => {
  expect(alamatAudio(2, 186)).toBe('https://verses.quran.com/Alafasy/mp3/002186.mp3')
  expect(alamatAudio(114, 6)).toBe('https://verses.quran.com/Alafasy/mp3/114006.mp3')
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
