import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ambilSurah, daftarSurah, hapusCacheLama, jumlahTersimpan, unduhSemua, UKURAN_UNDUHAN } from './data'
import { NAMA_CACHE, VERSI_DATA } from './versi-data'
import alFatihah from '../../../public/quran-kemenag/1.json'

/** A well-formed file for surah `id`: one entry per ayah in every array. */
function contoh(id: number) {
  const n = daftarSurah[id - 1].ayat
  const isi = <T,>(x: T) => Array.from({ length: n }, () => x)
  return { v: VERSI_DATA, a: isi('x'), l: isi('x'), t: isi('x'), f: isi(null), j: isi(1), p: isi(1) }
}

const nomorDari = (url: unknown) => Number(/(\d+)\.json$/.exec(String(url))?.[1])
const jawabContoh = async (url: unknown) => new Response(JSON.stringify(contoh(nomorDari(url))))

function buatCaches() {
  const toko = new Map<string, Map<string, Response>>()
  const buka = async (nama: string) => {
    if (!toko.has(nama)) toko.set(nama, new Map())
    const isi = toko.get(nama)!
    const kunci = (r: RequestInfo | URL) => (typeof r === 'string' ? r : r instanceof URL ? r.href : r.url)
    return {
      match: async (r: RequestInfo | URL) => isi.get(kunci(r))?.clone(),
      put: async (r: RequestInfo | URL, res: Response) => void isi.set(kunci(r), res),
      keys: async () => [...isi.keys()].map((u) => new Request(new URL(u, 'http://localhost/'))),
      delete: async (r: RequestInfo | URL) => isi.delete(kunci(r)),
    }
  }
  return {
    open: buka,
    keys: async () => [...toko.keys()],
    delete: async (nama: string) => toko.delete(nama),
    toko,
  }
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn(jawabContoh)
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('caches', buatCaches())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ambilSurah', () => {
  it('rejects with "luring" when offline and not cached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(ambilSurah(2)).rejects.toThrow('luring')
  })

  it('rejects with "luring" when the server answers with an error status', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 503 }))
    await expect(ambilSurah(2)).rejects.toThrow('luring')
  })

  it('rejects ids outside 1..114', async () => {
    await expect(ambilSurah(115)).rejects.toThrow('tidak-ada')
    await expect(ambilSurah(0)).rejects.toThrow('tidak-ada')
    await expect(ambilSurah(1.5)).rejects.toThrow('tidak-ada')
  })

  it('requests the file relative to the app base and caches it', async () => {
    await expect(ambilSurah(2)).resolves.toEqual(contoh(2))
    expect(fetchMock.mock.calls[0][0]).toBe(`${import.meta.env.BASE_URL}quran-kemenag/2.json`)
    expect(await jumlahTersimpan()).toBe(1)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(ambilSurah(2)).resolves.toEqual(contoh(2))
  })

  it.each([
    ['another data version', { ...contoh(2), v: VERSI_DATA + 1 }],
    ['an array shorter than the surah', { ...contoh(2), t: ['x'] }],
    ['a missing array', { ...contoh(2), f: undefined }],
    ['not JSON at all', '<html>'],
  ])('rejects a downloaded file with %s and does not keep it', async (_judul, isi) => {
    fetchMock.mockResolvedValue(new Response(typeof isi === 'string' ? isi : JSON.stringify(isi)))
    await expect(ambilSurah(2)).rejects.toThrow('rusak')
    expect(await jumlahTersimpan()).toBe(0)
  })

  it('evicts a bad cached file and downloads it again', async () => {
    const cache = await caches.open(NAMA_CACHE)
    await cache.put(`${import.meta.env.BASE_URL}quran-kemenag/2.json`, new Response(JSON.stringify({ ...contoh(2), a: [] })))
    await expect(ambilSurah(2)).resolves.toEqual(contoh(2))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(ambilSurah(2)).resolves.toEqual(contoh(2))
  })

  it('falls back to plain fetch when Cache Storage is unavailable', async () => {
    vi.stubGlobal('caches', undefined)
    await expect(ambilSurah(3)).resolves.toEqual(contoh(3))
    expect(await jumlahTersimpan()).toBe(0)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(ambilSurah(3)).rejects.toThrow('luring')
  })
})

describe('unduhSemua', () => {
  it('downloads only what is missing and reports progress', async () => {
    await ambilSurah(1)
    fetchMock.mockClear()
    const maju = vi.fn()
    await unduhSemua(maju)
    expect(fetchMock).toHaveBeenCalledTimes(113)
    expect(maju).toHaveBeenLastCalledWith(114, 114)
    expect(await jumlahTersimpan()).toBe(114)
  })

  it('keeps cached files after a failure and resumes on the next call', async () => {
    let berhasil = 0
    fetchMock.mockImplementation(async (url: unknown) => {
      if (berhasil >= 10) throw new TypeError('Failed to fetch')
      berhasil++
      return jawabContoh(url)
    })
    await expect(unduhSemua(() => {})).rejects.toThrow('luring')
    const tersimpan = await jumlahTersimpan()
    expect(tersimpan).toBe(10)

    fetchMock.mockReset()
    fetchMock.mockImplementation(jawabContoh)
    await unduhSemua(() => {})
    expect(fetchMock).toHaveBeenCalledTimes(114 - tersimpan)
    expect(await jumlahTersimpan()).toBe(114)
  })

  it('never has more than 4 requests in flight', async () => {
    let berjalan = 0
    let puncak = 0
    fetchMock.mockImplementation(async (url: unknown) => {
      berjalan++
      puncak = Math.max(puncak, berjalan)
      await new Promise((r) => setTimeout(r, 0))
      berjalan--
      return jawabContoh(url)
    })
    await unduhSemua(() => {})
    expect(puncak).toBe(4)
  })

  it('stops at the first bad file and keeps none of it', async () => {
    fetchMock.mockImplementation(async (url: unknown) =>
      nomorDari(url) === 5 ? new Response(JSON.stringify({ ...contoh(5), v: 0 })) : jawabContoh(url),
    )
    await expect(unduhSemua(() => {})).rejects.toThrow('rusak')
    const cache = await caches.open(NAMA_CACHE)
    expect(await cache.match(`${import.meta.env.BASE_URL}quran-kemenag/5.json`)).toBeUndefined()
  })

  it('downloads nothing and says so when Cache Storage is unavailable', async () => {
    vi.stubGlobal('caches', undefined)
    await expect(unduhSemua(() => {})).resolves.toBe('tidak-bisa')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('exports the download size', () => {
    expect(UKURAN_UNDUHAN).toBe(3_442_402)
  })
})

describe('hapusCacheLama', () => {
  it('deletes caches of older data versions and keeps the current one and unrelated ones', async () => {
    const tiruan = buatCaches()
    vi.stubGlobal('caches', tiruan)
    for (const nama of ['quran-kemenag-v0', NAMA_CACHE, 'workbox-precache-v2']) await tiruan.open(nama)
    await hapusCacheLama()
    expect([...tiruan.toko.keys()]).toEqual([NAMA_CACHE, 'workbox-precache-v2'])
  })

  it('does nothing without Cache Storage', async () => {
    vi.stubGlobal('caches', undefined)
    await expect(hapusCacheLama()).resolves.toBeUndefined()
  })
})

it('matches the version written in the data files', () => {
  expect(alFatihah.v).toBe(VERSI_DATA)
})
