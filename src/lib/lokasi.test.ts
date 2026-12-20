import { act, renderHook } from '@testing-library/react'
import { lokasiValid, useLokasi } from './lokasi'

function pasangGps(getCurrentPosition: (ok: PositionCallback, gagal: PositionErrorCallback, opsi?: PositionOptions) => void) {
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true })
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'geolocation')
  localStorage.clear()
})

describe('lokasiValid', () => {
  const baik = { nama: 'Kota Bandung', lat: -6.9, lon: 107.6, zona: 'Asia/Jakarta' }

  it('accepts a complete location', () => {
    expect(lokasiValid(baik)).toEqual(baik)
  })

  it.each([
    ['null', null],
    ['a string', 'Bandung'],
    ['no name', { ...baik, nama: '' }],
    ['latitude out of range', { ...baik, lat: 91 }],
    ['longitude out of range', { ...baik, lon: -181 }],
    ['latitude as text', { ...baik, lat: '-6.9' }],
    ['NaN', { ...baik, lon: NaN }],
    ['empty zone', { ...baik, zona: '' }],
    ['unknown zone', { ...baik, zona: 'Mars/Olympus' }],
    ['zone not a string', { ...baik, zona: 7 }],
  ])('rejects %s', (_judul, nilai) => {
    expect(lokasiValid(nilai)).toBeNull()
  })
})

describe('useLokasi', () => {
  it('treats a corrupt stored value as no location', () => {
    localStorage.setItem('aam:lokasi', JSON.stringify({ nama: 'x', lat: 500, lon: 0, zona: 'Asia/Jakarta' }))
    const { result } = renderHook(() => useLokasi())
    expect(result.current.lokasi).toBeNull()
  })

  it('keeps a chosen location across reloads', () => {
    const kota = { nama: 'Kota Makassar', lat: -5.1331, lon: 119.4136, zona: 'Asia/Makassar' }
    const { result, unmount } = renderHook(() => useLokasi())
    act(() => result.current.pilih(kota))
    unmount()
    expect(renderHook(() => useLokasi()).result.current.lokasi).toEqual(kota)
  })

  it('reports "tidak-ada" without geolocation', async () => {
    const { result } = renderHook(() => useLokasi())
    await expect(result.current.mintaGps()).resolves.toBe('tidak-ada')
    expect(result.current.lokasi).toBeNull()
  })

  it('reports "ditolak" when permission is refused', async () => {
    pasangGps((_ok, gagal) => gagal({ code: 1, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }))
    const { result } = renderHook(() => useLokasi())
    await expect(result.current.mintaGps()).resolves.toBe('ditolak')
    expect(result.current.lokasi).toBeNull()
  })

  it('reports "tidak-ada" when no position can be found', async () => {
    pasangGps((_ok, gagal) => gagal({ code: 2, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }))
    const { result } = renderHook(() => useLokasi())
    await expect(result.current.mintaGps()).resolves.toBe('tidak-ada')
  })

  it('stores a GPS fix as "Lokasi saya" in the device zone, asking for at most 10 seconds', async () => {
    const minta = vi.fn((ok: PositionCallback, _gagal?: PositionErrorCallback, _opsi?: PositionOptions) => ok({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
    pasangGps(minta)
    const { result } = renderHook(() => useLokasi())
    let hasil: string | undefined
    await act(async () => {
      hasil = await result.current.mintaGps()
    })
    expect(hasil).toBe('ok')
    expect(result.current.lokasi).toEqual({
      nama: 'Lokasi saya',
      lat: -6.2,
      lon: 106.8,
      zona: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
    expect(minta.mock.calls[0][2]).toMatchObject({ timeout: 10_000 })
  })

  it('gives up with "tidak-ada" if the browser never answers', async () => {
    vi.useFakeTimers()
    try {
      pasangGps(() => {})
      const { result } = renderHook(() => useLokasi())
      const janji = result.current.mintaGps()
      await vi.advanceTimersByTimeAsync(30_000)
      await expect(janji).resolves.toBe('tidak-ada')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps a city picked while GPS is still searching', async () => {
    let jawab: PositionCallback = () => {}
    pasangGps((ok) => {
      jawab = ok
    })
    const kota = { nama: 'Kota Makassar', lat: -5.1331, lon: 119.4136, zona: 'Asia/Makassar' }
    const { result } = renderHook(() => useLokasi())
    act(() => {
      void result.current.mintaGps()
    })
    act(() => result.current.pilih(kota))
    act(() => jawab({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
    expect(result.current.lokasi).toEqual(kota)
  })

  it('keeps the stored location when GPS is cancelled before it answers', () => {
    let jawab: PositionCallback = () => {}
    pasangGps((ok) => {
      jawab = ok
    })
    const kota = { nama: 'Kota Makassar', lat: -5.1331, lon: 119.4136, zona: 'Asia/Makassar' }
    const { result } = renderHook(() => useLokasi())
    act(() => result.current.pilih(kota))
    act(() => {
      void result.current.mintaGps()
    })
    act(() => result.current.batalkanGps())
    act(() => jawab({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
    expect(result.current.lokasi).toEqual(kota)
  })

  it('ignores a GPS answer that arrives after it gave up', async () => {
    vi.useFakeTimers()
    try {
      let jawab: PositionCallback = () => {}
      pasangGps((ok) => {
        jawab = ok
      })
      const { result } = renderHook(() => useLokasi())
      const janji = result.current.mintaGps()
      await vi.advanceTimersByTimeAsync(30_000)
      await expect(janji).resolves.toBe('tidak-ada')
      act(() => jawab({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
      expect(result.current.lokasi).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets a newer request store its answer after an abandoned one times out', async () => {
    vi.useFakeTimers()
    try {
      const jawaban: PositionCallback[] = []
      pasangGps((ok) => {
        jawaban.push(ok)
      })
      const { result } = renderHook(() => useLokasi())
      const lama = result.current.mintaGps()
      act(() => result.current.batalkanGps())
      await vi.advanceTimersByTimeAsync(20_000)
      const baru = result.current.mintaGps()
      await vi.advanceTimersByTimeAsync(10_000)
      await expect(lama).resolves.toBe('tidak-ada')
      act(() => jawaban[1]({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
      await expect(baru).resolves.toBe('ok')
      expect(result.current.lokasi?.nama).toBe('Lokasi saya')
    } finally {
      vi.useRealTimers()
    }
  })
})
