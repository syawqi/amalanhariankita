import {
  alamatArsip,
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
  arab: 'teks arab',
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

it("returns a day's first item when the day has two", () => {
  const hari = data.filter((k) => k.tanggal === '2026-11-30')
  expect(hari).toHaveLength(2)
  expect(kontenHariIni(data, '2026-11-30')).toBe(hari[0])
})

it('returns null before the first item', () => {
  expect(kontenHariIni(data, '2026-01-01')).toBeNull()
  expect(arsip(data, '2026-01-01')).toEqual([])
})

it('lists the archive newest date first, keeping the order within a date', () => {
  const a = { ...butir('2026-12-02'), sumber: 'a' }
  const b = { ...butir('2026-12-02'), sumber: 'b' }
  const daftar = arsip([butir('2026-12-01'), a, b, butir('2026-12-03')], '2026-12-02')
  expect(daftar.map((k) => `${k.tanggal} ${k.sumber}`)).toEqual(['2026-12-02 a', '2026-12-02 b', '2026-12-01 Sumber'])
})

describe('kontenTanggal', () => {
  const kedua = { ...butir('2026-12-19'), sumber: 'kedua' }
  const semua = [butir('2026-12-19'), kedua, butir('2026-12-21'), { ...butir('2026-12-21'), sumber: 'kedua' }]

  it('finds the second item of a date by its position', () => {
    expect(kontenTanggal(semua, '2026-12-19', '2026-12-20', '2')).toBe(kedua)
    expect(alamatArsip(semua, kedua)).toBe('/arsip/2026-12-19/2')
    expect(alamatArsip(semua, semua[0])).toBe('/arsip/2026-12-19')
  })

  it('refuses a position that is out of range or not a number', () => {
    expect(kontenTanggal(semua, '2026-12-19', '2026-12-20', '3')).toBeNull()
    expect(kontenTanggal(semua, '2026-12-19', '2026-12-20', '0')).toBeNull()
    expect(kontenTanggal(semua, '2026-12-19', '2026-12-20', 'dua')).toBeNull()
  })

  it('refuses every position of a date still ahead', () => {
    expect(kontenTanggal(semua, '2026-12-21', '2026-12-20', '2')).toBeNull()
  })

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
  expect(teksBagikan(butir('2026-12-20'))).toBe('teks arab\n\nterjemah\n\nSumber\n\n@ayatayat_motivasi')
})
