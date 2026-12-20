import doaJson from '../../data/doa.json'

export const KELOMPOK = [
  { id: 'doa', label: 'Doa' },
  { id: 'zikir', label: 'Zikir' },
  { id: 'sholawat', label: 'Sholawat' },
  { id: 'ayat', label: 'Ayat pilihan' },
] as const

export type Kelompok = (typeof KELOMPOK)[number]['id']

export type Bagian = {
  arab: string
  latin: string
  terjemah: string
  catatan: string | null
  ayat?: number
}

/** `url` is the NU page for text copied from NU Online; `quran` points into the Kemenag data instead. */
export type Bacaan = {
  id: string
  kelompok: Kelompok
  /** The list heading within the group, for doa taken from a category page; null elsewhere. */
  kategori: string | null
  judul: string
  bagian: Bagian[]
  sumber: string
  /** The page's own words naming the kitab or author, under one of three labels. */
  asal: { label: 'Kitab' | 'Penyusun' | 'Rujukan'; teks: string } | null
  url: string | null
  quran: { surah: number; ayat: number[] } | null
  target: number | null
  tasbih: boolean
}

const ID_KELOMPOK: readonly string[] = KELOMPOK.map((k) => k.id)

const teks = (x: unknown): x is string => typeof x === 'string'
const teksTerisi = (x: unknown): x is string => teks(x) && x.trim() !== ''
const bulatPositif = (x: unknown): x is number => Number.isInteger(x) && (x as number) > 0

function bagianSah(nilai: unknown): boolean {
  if (typeof nilai !== 'object' || nilai === null) return false
  const b = nilai as Record<string, unknown>
  return (
    teksTerisi(b.arab) &&
    teks(b.latin) &&
    teks(b.terjemah) &&
    (b.catatan === null || teks(b.catatan)) &&
    (b.ayat === undefined || bulatPositif(b.ayat))
  )
}

const LABEL_ASAL: readonly string[] = ['Kitab', 'Penyusun', 'Rujukan']

function asalSah(nilai: unknown): boolean {
  if (nilai === null) return true
  if (typeof nilai !== 'object') return false
  const a = nilai as Record<string, unknown>
  return teks(a.label) && LABEL_ASAL.includes(a.label) && teksTerisi(a.teks)
}

function rujukanQuranSah(nilai: unknown): boolean {
  if (typeof nilai !== 'object' || nilai === null) return false
  const q = nilai as Record<string, unknown>
  return bulatPositif(q.surah) && Array.isArray(q.ayat) && q.ayat.length > 0 && q.ayat.every(bulatPositif)
}

export function bacaanSah(nilai: unknown): nilai is Bacaan {
  if (typeof nilai !== 'object' || nilai === null) return false
  const b = nilai as Record<string, unknown>
  const sumberSah = (teksTerisi(b.url) && b.quran === null) || (b.url === null && rujukanQuranSah(b.quran))
  return (
    [b.id, b.judul, b.sumber].every(teksTerisi) &&
    asalSah(b.asal) &&
    teks(b.kelompok) &&
    ID_KELOMPOK.includes(b.kelompok) &&
    (b.kategori === null || teksTerisi(b.kategori)) &&
    Array.isArray(b.bagian) &&
    b.bagian.length > 0 &&
    b.bagian.every(bagianSah) &&
    sumberSah &&
    (b.target === null || bulatPositif(b.target)) &&
    typeof b.tasbih === 'boolean'
  )
}

// The file is script-generated; a malformed entry is dropped rather than breaking the page.
export const semuaBacaan: Bacaan[] = (doaJson as unknown[]).filter(bacaanSah)

export const kelompokDikenal = (x: string | null): x is Kelompok => x !== null && ID_KELOMPOK.includes(x)

/** The group the menu opens on: the first, in tab order, that has entries. */
export function kelompokAwal(daftar: Bacaan[]): Kelompok {
  return KELOMPOK.find((k) => daftar.some((b) => b.kelompok === k.id))?.id ?? KELOMPOK[0].id
}

/** Entries grouped by category, categories in order of first appearance; entries keep their order. */
export function menurutKategori(daftar: Bacaan[]): { kategori: string | null; isi: Bacaan[] }[] {
  const kelompok = new Map<string | null, Bacaan[]>()
  for (const b of daftar) kelompok.set(b.kategori, [...(kelompok.get(b.kategori) ?? []), b])
  return [...kelompok].map(([kategori, isi]) => ({ kategori, isi }))
}

// Past about 1000 Arabic characters the page would open on a wall of text, so it starts with the first parts.
const ARAB_PANJANG = 1000
const BAGIAN_AWAL = 4

/** How many parts the reading page shows before "Tampilkan seluruhnya". */
export function jumlahBagianAwal(bacaan: Bacaan): number {
  const panjang = bacaan.bagian.reduce((n, b) => n + b.arab.trim().length, 0)
  return panjang > ARAB_PANJANG ? Math.min(BAGIAN_AWAL, bacaan.bagian.length) : bacaan.bagian.length
}
