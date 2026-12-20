import { expect, it } from 'vitest'
import { alamatAudio } from './audio'

it('builds the zero-padded audio address', () => {
  expect(alamatAudio(2, 186)).toBe('https://verses.quran.com/Alafasy/mp3/002186.mp3')
  expect(alamatAudio(114, 6)).toBe('https://verses.quran.com/Alafasy/mp3/114006.mp3')
})
