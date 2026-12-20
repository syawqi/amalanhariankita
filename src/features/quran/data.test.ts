import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ambilSurah, jumlahTersimpan, unduhSemua, UKURAN_UNDUHAN } from './data'

const surahContoh = { v: 1, a: ['x'], l: ['x'], t: ['x'], f: [null], j: [1], p: [1] }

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
    }
  }
  return { open: buka, toko }
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn(async () => new Response(JSON.stringify(surahContoh)))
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
    await expect(ambilSurah(2)).resolves.toEqual(surahContoh)
    expect(fetchMock.mock.calls[0][0]).toBe(`${import.meta.env.BASE_URL}quran-kemenag/2.json`)
    expect(await jumlahTersimpan()).toBe(1)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(ambilSurah(2)).resolves.toEqual(surahContoh)
  })

  it('falls back to plain fetch when Cache Storage is unavailable', async () => {
    vi.stubGlobal('caches', undefined)
    await expect(ambilSurah(3)).resolves.toEqual(surahContoh)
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
    fetchMock.mockImplementation(async () => {
      if (berhasil >= 10) throw new TypeError('Failed to fetch')
      berhasil++
      return new Response(JSON.stringify(surahContoh))
    })
    await expect(unduhSemua(() => {})).rejects.toThrow('luring')
    const tersimpan = await jumlahTersimpan()
    expect(tersimpan).toBe(10)

    fetchMock.mockReset()
    fetchMock.mockImplementation(async () => new Response(JSON.stringify(surahContoh)))
    await unduhSemua(() => {})
    expect(fetchMock).toHaveBeenCalledTimes(114 - tersimpan)
    expect(await jumlahTersimpan()).toBe(114)
  })

  it('never has more than 4 requests in flight', async () => {
    let berjalan = 0
    let puncak = 0
    fetchMock.mockImplementation(async () => {
      berjalan++
      puncak = Math.max(puncak, berjalan)
      await new Promise((r) => setTimeout(r, 0))
      berjalan--
      return new Response(JSON.stringify(surahContoh))
    })
    await unduhSemua(() => {})
    expect(puncak).toBe(4)
  })

  it('exports the download size', () => {
    expect(UKURAN_UNDUHAN).toBe(3_442_402)
  })
})
