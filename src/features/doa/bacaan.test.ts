import doaJson from '../../data/doa.json'
import { bacaanSah, kelompokAwal, menurutKategori, semuaBacaan, type Bacaan } from './bacaan'

const NU: Bacaan = {
  id: 'contoh',
  kelompok: 'sholawat',
  kategori: null,
  judul: 'Shalawat Contoh',
  bagian: [{ arab: '[arab]', latin: 'a', terjemah: 'satu', catatan: null }],
  sumber: 'NU Online',
  asal: { label: 'Kitab', teks: 'Contoh karya Syekh Contoh' },
  url: 'https://quran.nu.or.id/wirid/shalawat/contoh',
  quran: null,
  target: null,
  tasbih: true,
}

const AYAT: Bacaan = {
  ...NU,
  id: 'ayat-contoh',
  kelompok: 'ayat',
  bagian: [{ arab: ' [arab] ', latin: 'a', terjemah: 'satu1)', catatan: 'catatan', ayat: 255 }],
  sumber: 'QS Al-Baqarah : 255',
  asal: null,
  url: null,
  quran: { surah: 2, ayat: [255] },
  tasbih: false,
}

describe('bacaanSah', () => {
  it('accepts an NU entry and an ayat entry', () => {
    expect(bacaanSah(NU)).toBe(true)
    expect(bacaanSah(AYAT)).toBe(true)
  })

  it('accepts a category name', () => {
    expect(bacaanSah({ ...NU, kelompok: 'doa', kategori: 'Keseharian' })).toBe(true)
  })

  it('accepts a part with no Latin or translation', () => {
    expect(bacaanSah({ ...NU, bagian: [{ arab: '[arab]', latin: '', terjemah: '', catatan: null }] })).toBe(true)
  })

  it.each([
    ['not an object', 'teks'],
    ['unknown group', { ...NU, kelompok: 'pagi' }],
    ['no parts', { ...NU, bagian: [] }],
    ['blank Arabic', { ...NU, bagian: [{ arab: ' ', latin: '', terjemah: '', catatan: null }] }],
    ['numeric footnote', { ...NU, bagian: [{ arab: '[arab]', latin: '', terjemah: '', catatan: 3 }] }],
    ['unknown source label', { ...NU, asal: { label: 'Sumber', teks: 'x' } }],
    ['plain-string source', { ...NU, asal: 'kitab Contoh' }],
    ['neither url nor surah', { ...NU, url: null }],
    ['both url and surah', { ...NU, quran: { surah: 2, ayat: [255] } }],
    ['zero target', { ...NU, target: 0 }],
    ['string tasbih', { ...NU, tasbih: 'ya' }],
    ['blank category', { ...NU, kategori: ' ' }],
    ['missing category', { ...NU, kategori: undefined }],
  ])('rejects %s', (_nama, nilai) => {
    expect(bacaanSah(nilai)).toBe(false)
  })
})

describe('kelompokAwal', () => {
  it('opens the first group that has entries', () => {
    expect(kelompokAwal([AYAT, NU])).toBe('sholawat')
    expect(kelompokAwal([{ ...NU, kelompok: 'doa' }, AYAT])).toBe('doa')
    expect(kelompokAwal([])).toBe('doa')
  })
})

describe('menurutKategori', () => {
  const doa = (id: string, kategori: string | null): Bacaan => ({ ...NU, id, kelompok: 'doa', kategori })

  it('groups entries by category in the order the categories first appear, keeping entry order', () => {
    const hasil = menurutKategori([doa('a', 'Satu'), doa('b', 'Dua'), doa('c', 'Satu')])
    expect(hasil.map((k) => [k.kategori, k.isi.map((b) => b.id)])).toEqual([
      ['Satu', ['a', 'c']],
      ['Dua', ['b']],
    ])
  })

  it('keeps entries without a category in one group without a name', () => {
    expect(menurutKategori([doa('a', null), doa('b', null)]).map((k) => [k.kategori, k.isi.length])).toEqual([[null, 2]])
  })
})

it('every entry in doa.json is valid', () => {
  expect(semuaBacaan).toHaveLength(doaJson.length)
})
