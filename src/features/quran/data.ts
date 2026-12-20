import surahMeta from '../../data/surah.json'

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

export const NAMA_CACHE = 'quran-kemenag-v1'
const JUMLAH_SURAH = 114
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

async function simpan(cache: Cache | null, url: string, res: Response): Promise<void> {
  if (!cache) return
  try {
    await cache.put(url, res)
  } catch {
    // Storage full or blocked: the surah still opens, it just is not kept.
  }
}

export async function ambilSurah(id: number): Promise<SurahFile> {
  if (!idSah(id)) throw new Error('tidak-ada')
  const url = alamat(id)
  const cache = await bukaCache()
  const tersimpan = await cache?.match(url)
  if (tersimpan) return tersimpan.json()
  const res = await unduh(url)
  await simpan(cache, url, res.clone())
  return res.json()
}

export async function jumlahTersimpan(): Promise<number> {
  const cache = await bukaCache()
  if (!cache) return 0
  const kunci = await cache.keys()
  return kunci.filter((k) => /\/quran-kemenag\/\d+\.json$/.test(k.url)).length
}

export async function unduhSemua(onMaju: (selesai: number, total: number) => void): Promise<void> {
  const cache = await bukaCache()
  const antrean: number[] = []
  let selesai = 0
  for (let id = 1; id <= JUMLAH_SURAH; id++) {
    const url = alamat(id)
    if (cache && (await cache.match(url))) selesai++
    else antrean.push(id)
  }
  onMaju(selesai, JUMLAH_SURAH)

  let gagal = false
  const pekerja = async () => {
    while (!gagal) {
      const id = antrean.shift()
      if (id === undefined) return
      const url = alamat(id)
      try {
        const res = await unduh(url)
        await simpan(cache, url, res)
        selesai++
        onMaju(selesai, JUMLAH_SURAH)
      } catch {
        gagal = true
      }
    }
  }
  await Promise.all(Array.from({ length: KONKURENSI }, pekerja))
  if (gagal) throw new Error('luring')
}
