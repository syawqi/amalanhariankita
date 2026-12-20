import surahMeta from '../../data/surah.json'
import { AWALAN_CACHE, NAMA_CACHE, VERSI_DATA } from './versi-data'

export type SurahFile = {
  v: 1
  /** Arabic, Latin transliteration, translation, footnote (or null), juz, page: one entry per ayah. */
  a: string[]
  l: string[]
  t: string[]
  f: (string | null)[]
  j: number[]
  p: number[]
}

export type SurahMeta = {
  id: number
  nama: string
  arab: string
  arti: string
  ayat: number
  tempat: 'Makkiyah' | 'Madaniyah'
}

export const daftarSurah: SurahMeta[] = surahMeta as SurahMeta[]

export const UKURAN_UNDUHAN = 3_442_402

export const JUMLAH_SURAH = 114
const KONKURENSI = 4

function alamat(id: number): string {
  return `${import.meta.env.BASE_URL}quran-kemenag/${id}.json`
}

function idSah(id: number): boolean {
  return Number.isInteger(id) && id >= 1 && id <= JUMLAH_SURAH
}

async function bukaCache(): Promise<Cache | null> {
  try {
    if (typeof caches === 'undefined') return null
    return await caches.open(NAMA_CACHE)
  } catch {
    return null
  }
}

async function unduh(url: string): Promise<Response> {
  let res: Response
  try {
    res = await fetch(url)
  } catch {
    throw new Error('luring')
  }
  if (!res.ok) throw new Error('luring')
  return res
}

async function simpan(cache: Cache | null, url: string, data: SurahFile): Promise<void> {
  if (!cache) return
  try {
    await cache.put(url, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }))
  } catch {
    // Storage full or blocked: the surah still opens, it just is not kept.
  }
}

async function hapus(cache: Cache | null, url: string): Promise<void> {
  try {
    await cache?.delete(url)
  } catch {
    // Nothing more to do: the next read checks the file again.
  }
}

const daftarSemua = <T>(x: unknown, jumlah: number, cocok: (isi: unknown) => isi is T): x is T[] =>
  Array.isArray(x) && x.length === jumlah && x.every(cocok)
const teks = (x: unknown): x is string => typeof x === 'string'
const teksAtauKosong = (x: unknown): x is string | null => x === null || typeof x === 'string'
const angka = (x: unknown): x is number => typeof x === 'number'

/** A file of this data version with one entry per ayah of surah `id` in every array. */
function surahValid(data: unknown, id: number): data is SurahFile {
  if (typeof data !== 'object' || data === null) return false
  const { v, a, l, t, f, j, p } = data as Record<string, unknown>
  const n = daftarSurah[id - 1].ayat
  return (
    v === VERSI_DATA &&
    daftarSemua(a, n, teks) &&
    daftarSemua(l, n, teks) &&
    daftarSemua(t, n, teks) &&
    daftarSemua(f, n, teksAtauKosong) &&
    daftarSemua(j, n, angka) &&
    daftarSemua(p, n, angka)
  )
}

async function bacaJson(res: Response): Promise<unknown> {
  try {
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Downloads and checks one file. A bad file is removed from the cache too, because the service
 * worker may already have stored it on the way.
 */
async function unduhSurah(cache: Cache | null, id: number): Promise<SurahFile> {
  const url = alamat(id)
  const data = await bacaJson(await unduh(url))
  if (!surahValid(data, id)) {
    await hapus(cache, url)
    throw new Error('rusak')
  }
  await simpan(cache, url, data)
  return data
}

export async function ambilSurah(id: number): Promise<SurahFile> {
  if (!idSah(id)) throw new Error('tidak-ada')
  const url = alamat(id)
  const cache = await bukaCache()
  const tersimpan = await cache?.match(url)
  if (tersimpan) {
    const data = await bacaJson(tersimpan)
    if (surahValid(data, id)) return data
    await hapus(cache, url)
  }
  return unduhSurah(cache, id)
}

/** Deletes surah caches of earlier data versions. Called once when the app starts. */
export async function hapusCacheLama(): Promise<void> {
  try {
    if (typeof caches === 'undefined') return
    const lama = (await caches.keys()).filter((nama) => nama.startsWith(AWALAN_CACHE) && nama !== NAMA_CACHE)
    await Promise.all(lama.map((nama) => caches.delete(nama)))
  } catch {
    // Blocked storage: the old files only take space, they are never read.
  }
}

export async function jumlahTersimpan(): Promise<number> {
  const cache = await bukaCache()
  if (!cache) return 0
  const kunci = await cache.keys()
  return kunci.filter((k) => /\/quran-kemenag\/\d+\.json$/.test(k.url)).length
}

/** Resolves 'tidak-bisa' at once, without downloading, when the browser cannot keep files. */
export async function unduhSemua(onMaju: (selesai: number, total: number) => void): Promise<'selesai' | 'tidak-bisa'> {
  const cache = await bukaCache()
  if (!cache) return 'tidak-bisa'
  const antrean: number[] = []
  let selesai = 0
  for (let id = 1; id <= JUMLAH_SURAH; id++) {
    const url = alamat(id)
    if (await cache.match(url)) selesai++
    else antrean.push(id)
  }
  onMaju(selesai, JUMLAH_SURAH)

  let galat: unknown = null
  const pekerja = async () => {
    while (galat === null) {
      const id = antrean.shift()
      if (id === undefined) return
      try {
        await unduhSurah(cache, id)
        selesai++
        onMaju(selesai, JUMLAH_SURAH)
      } catch (e) {
        galat = e
      }
    }
  }
  await Promise.all(Array.from({ length: KONKURENSI }, pekerja))
  if (galat !== null) throw galat
  return 'selesai'
}
