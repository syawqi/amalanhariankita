import { AMBANG_CARI, cariBacaan, menyaring, perluCari } from './cari-bacaan'
import type { Bacaan } from './bacaan'

const bacaan = (id: string, judul: string, latin = '', terjemah = '', arab = '[arab]'): Bacaan => ({
  id,
  kelompok: 'doa',
  kategori: null,
  judul,
  bagian: [{ arab, latin, terjemah, catatan: null }],
  sumber: 'NU Online',
  asal: null,
  url: 'https://quran.nu.or.id/doa/uji',
  quran: null,
  target: null,
  tasbih: false,
})

const DAFTAR = [
  bacaan('a', 'Doa Sebelum Tidur', 'Bismika allahumma', 'Dengan nama-Mu ya Allah'),
  bacaan('b', 'Doa Bangun Tidur', 'Alhamdulillah', 'Segala puji bagi Allah yang menghidupkan kami'),
  bacaan('c', 'Doa Sebelum Makan', 'Allahumma barik lana', 'Ya Allah berkahilah rezeki kami'),
  bacaan('d', 'Doa Sesudah Makan', 'Alhamdulillahilladzi ath\u2019amana', 'Segala puji bagi Allah yang telah memberi kami makan'),
]

const judul = (daftar: Bacaan[]) => daftar.map((b) => b.judul)

describe('perluCari', () => {
  it('is off at the threshold and on above it', () => {
    expect(perluCari(AMBANG_CARI)).toBe(false)
    expect(perluCari(AMBANG_CARI + 1)).toBe(true)
  })
})

describe('cariBacaan', () => {
  it('returns every reading for an empty or blank search', () => {
    expect(cariBacaan(DAFTAR, '')).toBe(DAFTAR)
    expect(cariBacaan(DAFTAR, '  ')).toBe(DAFTAR)
  })

  it('matches the title, ignoring case', () => {
    expect(judul(cariBacaan(DAFTAR, 'TIDUR'))).toEqual(['Doa Sebelum Tidur', 'Doa Bangun Tidur'])
  })

  it('matches the Latin text', () => {
    expect(judul(cariBacaan(DAFTAR, 'barik lana'))).toEqual(['Doa Sebelum Makan'])
  })

  it('matches the translation', () => {
    expect(judul(cariBacaan(DAFTAR, 'menghidupkan'))).toEqual(['Doa Bangun Tidur'])
    expect(judul(cariBacaan(DAFTAR, 'makan'))).toEqual(['Doa Sebelum Makan', 'Doa Sesudah Makan'])
  })

  it('ignores diacritics and apostrophes', () => {
    expect(judul(cariBacaan(DAFTAR, 'athamana'))).toEqual(['Doa Sesudah Makan'])
  })

  it('never matches the Arabic text', () => {
    const daftar = [bacaan('x', 'Judul', 'latin', 'terjemah', '[arab rahasia]')]
    expect(cariBacaan(daftar, 'rahasia')).toEqual([])
  })

  it('finds text split by zero-width characters', () => {
    const daftar = [bacaan('x', 'Judul', 'Alla\u200bhumma sholli', '')]
    expect(judul(cariBacaan(daftar, 'allahumma'))).toEqual(['Judul'])
  })

  it('returns every reading for a search of only Arabic letters or only punctuation', () => {
    expect(cariBacaan(DAFTAR, '\u0627\u0644\u0644\u0647')).toBe(DAFTAR)
    expect(cariBacaan(DAFTAR, '?! -')).toBe(DAFTAR)
    expect(menyaring('\u0627\u0644\u0644\u0647')).toBe(false)
    expect(menyaring('?! -')).toBe(false)
    expect(menyaring(' tidur ')).toBe(true)
  })

  it('never filters on Arabic text in a reading, even when the search repeats it', () => {
    const arab = '\u0628\u0650\u0633\u0652\u0645\u0650'
    const daftar = [bacaan('x', 'Judul', 'bismi', 'dengan nama', arab), bacaan('y', 'Lain', 'lain', 'lain')]
    expect(cariBacaan(daftar, arab)).toBe(daftar)
    expect(cariBacaan(daftar, `${arab} zzz`)).toEqual([])
  })

  it('returns nothing when no reading matches', () => {
    expect(cariBacaan(DAFTAR, 'zzz')).toEqual([])
  })
})
