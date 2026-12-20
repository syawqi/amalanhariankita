import { hitunganHariIni, idTersimpan, petaDariTersimpan, pilihZikir, tambah, ulang } from './hitung'
import type { Zikir } from './zikir'

const HARI = '2026-12-20'

function zikir(id: string): Zikir {
  return { id, judul: id, arab: '[arab]', latin: id, arti: 'arti', sumber: 'sumber', url: 'https://contoh.test', target: null }
}

describe('tambah', () => {
  it('counts up', () => {
    expect(tambah({ zikir: 'a', jumlah: 4, tanggal: HARI }, HARI).jumlah).toBe(5)
  })

  it('starts again on a new day', () => {
    expect(tambah({ zikir: 'a', jumlah: 40, tanggal: '2026-12-19' }, HARI)).toEqual({ zikir: 'a', jumlah: 1, tanggal: HARI })
  })
})

it('ulang resets to zero for today', () => {
  expect(ulang({ zikir: 'a', jumlah: 9, tanggal: '2026-12-19' }, HARI)).toEqual({ zikir: 'a', jumlah: 0, tanggal: HARI })
})

describe('petaDariTersimpan', () => {
  it('keeps well-formed entries', () => {
    const peta = { a: { zikir: 'a', jumlah: 3, tanggal: HARI } }
    expect(petaDariTersimpan(peta)).toEqual(peta)
  })

  it.each([null, 'teks', 7, [], { a: 5 }, { a: { zikir: 'a', jumlah: -1, tanggal: HARI } }, { a: { zikir: 'b', jumlah: 1, tanggal: HARI } }])(
    'treats %j as empty',
    (mentah) => {
      expect(petaDariTersimpan(mentah)).toEqual({})
    },
  )
})

it('shows zero for a count saved on an earlier day', () => {
  const peta = { a: { zikir: 'a', jumlah: 12, tanggal: '2026-12-19' } }
  expect(hitunganHariIni(peta, 'a', HARI).jumlah).toBe(0)
  expect(hitunganHariIni(peta, 'b', HARI).jumlah).toBe(0)
})

it('only accepts a string as the last used id', () => {
  expect(idTersimpan('a')).toBe('a')
  expect(idTersimpan(3)).toBeNull()
})

describe('pilihZikir', () => {
  const daftar = [zikir('satu'), zikir('dua'), zikir('tiga')]

  it('prefers the id from the link, then the last used, then the first', () => {
    expect(pilihZikir(daftar, 'tiga', 'dua')?.id).toBe('tiga')
    expect(pilihZikir(daftar, 'tidak-ada', 'dua')?.id).toBe('dua')
    expect(pilihZikir(daftar, null, 'tidak-ada')?.id).toBe('satu')
  })

  it('returns null for an empty list', () => {
    expect(pilihZikir([], 'a', 'b')).toBeNull()
  })
})
