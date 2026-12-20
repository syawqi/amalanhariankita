import {
  arsip,
  cuplikan,
  formatTanggal,
  kelompokBulan,
  kontenHariIni,
  kontenTanggal,
  semuaKonten as data,
  teksBagikan,
  type Konten,
} from './konten'

const butir = (tanggal: string): Konten => ({
  tanggal,
  jenis: 'ayat',
  arab: 'عربي',
  latin: 'latin',
  terjemah: 'terjemah',
  sumber: 'Sumber',
})

it('hides future-dated items', () => {
  expect(kontenHariIni(data, '2026-12-20')?.tanggal).toBe('2026-12-20')
  expect(arsip(data, '2026-12-20').every((k) => k.tanggal <= '2026-12-20')).toBe(true)
})

it('falls back to the latest earlier item on a day without content', () => {
  expect(kontenHariIni(data, '2026-12-16')?.tanggal).toBe('2026-12-12')
})

it('returns null before the first item', () => {
  expect(kontenHariIni(data, '2026-01-01')).toBeNull()
  expect(arsip(data, '2026-01-01')).toEqual([])
})

it('lists the archive newest first', () => {
  const daftar = arsip([butir('2026-12-01'), butir('2026-12-02'), butir('2026-12-03')], '2026-12-02')
  expect(daftar.map((k) => k.tanggal)).toEqual(['2026-12-02', '2026-12-01'])
})

describe('kontenTanggal', () => {
  const semua = [butir('2026-12-19'), butir('2026-12-21')]

  it('finds an item dated today or earlier', () => {
    expect(kontenTanggal(semua, '2026-12-19', '2026-12-20')?.tanggal).toBe('2026-12-19')
  })

  it('refuses a date still ahead, even when the item is in the bundle', () => {
    expect(kontenTanggal(semua, '2026-12-21', '2026-12-20')).toBeNull()
  })

  it('refuses unknown and malformed dates', () => {
    expect(kontenTanggal(semua, '2026-12-18', '2026-12-20')).toBeNull()
    expect(kontenTanggal(semua, '19-12-2026', '2026-12-20')).toBeNull()
  })
})

it('formats a date as a local calendar date in Indonesian', () => {
  expect(formatTanggal('2026-12-01')).toBe('1 Desember 2026')
  expect(formatTanggal('2026-12-20', true)).toBe('Minggu, 20 Desember 2026')
})

it('groups items under their month in the given order', () => {
  const kelompok = kelompokBulan([butir('2026-12-02'), butir('2026-12-01'), butir('2026-11-30')])
  expect(kelompok.map((k) => [k.bulan, k.isi.length])).toEqual([
    ['Desember 2026', 2],
    ['November 2026', 1],
  ])
})

it('cuts a long translation at a word', () => {
  expect(cuplikan('pendek')).toBe('pendek')
  expect(cuplikan('satu dua tiga empat', 12)).toBe('satu dua…')
})

it('builds the share text from Arabic, translation, source and the account', () => {
  expect(teksBagikan(butir('2026-12-20'))).toBe('عربي\n\nterjemah\n\nSumber\n\n@ayatayat_motivasi')
})
