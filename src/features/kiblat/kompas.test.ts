import { act, renderHook } from '@testing-library/react'
import { useKompas } from './kompas'

type KelasOrientasi = { requestPermission?: () => Promise<string> }

function pasangSensor(opsi: { izin?: () => Promise<string>; mutlak?: boolean } = {}) {
  const kelas = function DeviceOrientationEvent() {} as unknown as KelasOrientasi
  if (opsi.izin) kelas.requestPermission = opsi.izin
  Object.defineProperty(window, 'DeviceOrientationEvent', { value: kelas, configurable: true, writable: true })
  if (opsi.mutlak) Object.defineProperty(window, 'ondeviceorientationabsolute', { value: null, configurable: true })
}

function kirim(nama: string, isi: Record<string, unknown>) {
  act(() => {
    window.dispatchEvent(Object.assign(new Event(nama), isi))
  })
}

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(window, 'DeviceOrientationEvent')
  Reflect.deleteProperty(window, 'ondeviceorientationabsolute')
})

describe('without a sensor API', () => {
  it('reports tidak-ada and never throws', async () => {
    Reflect.deleteProperty(window, 'DeviceOrientationEvent')
    const { result } = renderHook(() => useKompas())
    expect(result.current).toMatchObject({ status: 'tidak-ada', arah: null })
    await act(() => result.current.mintaIzin())
    expect(result.current.status).toBe('tidak-ada')
  })
})

describe('iOS (permission needed)', () => {
  it('waits for a tap, then reads webkitCompassHeading', async () => {
    const izin = vi.fn().mockResolvedValue('granted')
    pasangSensor({ izin })
    const { result } = renderHook(() => useKompas())
    expect(result.current.status).toBe('perlu-izin')
    expect(izin).not.toHaveBeenCalled()

    await act(() => result.current.mintaIzin())
    kirim('deviceorientation', { webkitCompassHeading: 123 })
    expect(result.current).toMatchObject({ status: 'aktif', arah: 123 })
  })

  it('reports ditolak when permission is denied', async () => {
    pasangSensor({ izin: () => Promise.resolve('denied') })
    const { result } = renderHook(() => useKompas())
    await act(() => result.current.mintaIzin())
    expect(result.current.status).toBe('ditolak')
  })

  it('reports ditolak when the permission promise rejects', async () => {
    pasangSensor({ izin: () => Promise.reject(new Error('NotAllowedError')) })
    const { result } = renderHook(() => useKompas())
    await act(() => result.current.mintaIzin())
    expect(result.current.status).toBe('ditolak')
  })

  it('falls back after about 3 seconds when permission is granted but no reading comes', async () => {
    pasangSensor({ izin: () => Promise.resolve('granted') })
    const { result } = renderHook(() => useKompas())
    await act(() => result.current.mintaIzin())
    expect(result.current.status).toBe('menunggu')
    act(() => {
      vi.advanceTimersByTime(3100)
    })
    expect(result.current).toMatchObject({ status: 'tidak-ada', arah: null })
  })
})

describe('Android and other browsers', () => {
  it('converts the absolute alpha to a compass heading', () => {
    pasangSensor({ mutlak: true })
    const { result } = renderHook(() => useKompas())
    kirim('deviceorientationabsolute', { alpha: 90, absolute: true })
    expect(result.current).toMatchObject({ status: 'aktif', arah: 270 })
  })

  it('ignores relative alpha readings from plain deviceorientation', () => {
    pasangSensor()
    const { result } = renderHook(() => useKompas())
    kirim('deviceorientation', { alpha: 90, absolute: false })
    expect(result.current.arah).toBeNull()
  })

  it('falls back when no reading arrives within 3 seconds, and recovers if one comes later', () => {
    pasangSensor({ mutlak: true })
    const { result } = renderHook(() => useKompas())
    expect(result.current.status).toBe('menunggu')
    act(() => {
      vi.advanceTimersByTime(3100)
    })
    expect(result.current.status).toBe('tidak-ada')
    kirim('deviceorientationabsolute', { alpha: 0, absolute: true })
    expect(result.current.status).toBe('aktif')
  })

  it('removes its listener when unmounted', () => {
    pasangSensor({ mutlak: true })
    const hapus = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useKompas())
    unmount()
    expect(hapus).toHaveBeenCalledWith('deviceorientationabsolute', expect.any(Function))
    hapus.mockRestore()
  })
})
