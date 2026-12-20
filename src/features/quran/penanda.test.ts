import { beforeEach, expect, it } from 'vitest'
import { catatTerakhir, daftarBookmark, terakhirDibaca, ubahBookmark } from './penanda'

beforeEach(() => localStorage.clear())

it('returns null when nothing has been read yet', () => {
  expect(terakhirDibaca()).toBeNull()
})

it('stores and returns the last-read ayah', () => {
  catatTerakhir(2, 255)
  expect(terakhirDibaca()).toEqual({ surah: 2, ayat: 255 })
  expect(JSON.parse(localStorage.getItem('aam:quran:terakhir')!)).toEqual({ surah: 2, ayat: 255 })
})

it('ignores a stored position that does not exist', () => {
  localStorage.setItem('aam:quran:terakhir', JSON.stringify({ surah: 1, ayat: 8 }))
  expect(terakhirDibaca()).toBeNull()
  localStorage.setItem('aam:quran:terakhir', '"rusak"')
  expect(terakhirDibaca()).toBeNull()
})

it('toggles bookmarks and lists them in mushaf order', () => {
  ubahBookmark(2, 255)
  ubahBookmark(1, 5)
  expect(daftarBookmark()).toEqual([
    { surah: 1, ayat: 5 },
    { surah: 2, ayat: 255 },
  ])
  ubahBookmark(2, 255)
  expect(daftarBookmark()).toEqual([{ surah: 1, ayat: 5 }])
})

it('lists a bookmark stored twice only once, and removes it with one toggle', () => {
  localStorage.setItem('aam:quran:bookmark', JSON.stringify([{ surah: 2, ayat: 255 }, { surah: 1, ayat: 5 }, { surah: 2, ayat: 255 }]))
  expect(daftarBookmark()).toEqual([
    { surah: 1, ayat: 5 },
    { surah: 2, ayat: 255 },
  ])
  ubahBookmark(2, 255)
  expect(daftarBookmark()).toEqual([{ surah: 1, ayat: 5 }])
})

it('drops invalid bookmark entries instead of failing', () => {
  localStorage.setItem('aam:quran:bookmark', JSON.stringify([{ surah: 1, ayat: 2 }, { surah: 999, ayat: 1 }, 'x', null]))
  expect(daftarBookmark()).toEqual([{ surah: 1, ayat: 2 }])
  localStorage.setItem('aam:quran:bookmark', '{}')
  expect(daftarBookmark()).toEqual([])
})
