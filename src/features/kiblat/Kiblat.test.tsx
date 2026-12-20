import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Kiblat } from './Kiblat'

const JAKARTA = { nama: 'Kota Jakarta Pusat', lat: -6.2088, lon: 106.8456, zona: 'Asia/Jakarta' }

type KelasOrientasi = { requestPermission?: () => Promise<string> }

function pasangSensor(izin?: () => Promise<string>) {
  const kelas = function DeviceOrientationEvent() {} as unknown as KelasOrientasi
  if (izin) kelas.requestPermission = izin
  Object.defineProperty(window, 'DeviceOrientationEvent', { value: kelas, configurable: true, writable: true })
}

function kirimArah(webkitCompassHeading: number) {
  act(() => {
    window.dispatchEvent(Object.assign(new Event('deviceorientation'), { webkitCompassHeading }))
  })
}

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(window, 'DeviceOrientationEvent')
  Reflect.deleteProperty(navigator, 'geolocation')
  localStorage.clear()
})

describe('without a saved location', () => {
  it('offers GPS and the city picker, and shows no bearing', async () => {
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: vi.fn() }, configurable: true })
    render(<Kiblat />)
    expect(await screen.findByRole('heading', { name: 'Pilih kota' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gunakan lokasi saya' })).toBeInTheDocument()
    expect(screen.queryByText(/dari utara/)).not.toBeInTheDocument()
  })

  it('shows the bearing after a city is picked', async () => {
    render(<Kiblat />)
    await userEvent.click(await screen.findByRole('button', { name: /Kota Jakarta Pusat/ }))
    expect(screen.getByText('295° dari utara')).toBeInTheDocument()
  })
})

describe('with a saved location', () => {
  beforeEach(() => localStorage.setItem('aam:lokasi', JSON.stringify(JAKARTA)))

  it('shows degrees from north, the compass point and how to use it when the sensor is missing', () => {
    render(<Kiblat />)
    expect(screen.getByText('295° dari utara')).toBeInTheDocument()
    expect(screen.getByText('ke arah barat laut')).toBeInTheDocument()
    expect(screen.getByText(/Hadapkan kompas fisik atau kompas ponsel/)).toBeInTheDocument()
    expect(screen.getByText(/Perangkat ini tidak punya sensor arah/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aktifkan kompas' })).not.toBeInTheDocument()
  })

  it('draws the dial as a fixed picture with the needle at the qibla angle when there is no sensor', () => {
    const { container } = render(<Kiblat />)
    expect(screen.getByRole('img', { name: /Gambar tetap dengan utara di atas\. Jarum menunjuk kiblat 295° dari utara/ })).toBeInTheDocument()
    expect(container.querySelector<SVGGElement>('.piringan-cincin')!.style.transform).toBe('rotate(0deg)')
    expect(container.querySelector('.piringan-kiblat')).toHaveAttribute('transform', expect.stringMatching(/^rotate\(295\.\d+ 100 100\)$/))
    expect(screen.getByText(/Gambar tetap, bukan kompas\. Utara di atas\. Jarum menunjuk arah kiblat dari utara\./)).toBeInTheDocument()
  })

  it('keeps the dial and the fixed-picture caption next to the permission button', () => {
    pasangSensor(() => Promise.resolve('granted'))
    const { container } = render(<Kiblat />)
    expect(screen.getByRole('button', { name: 'Aktifkan kompas' })).toBeInTheDocument()
    expect(container.querySelector('.piringan')).toBeInTheDocument()
    expect(screen.getByText(/Gambar tetap, bukan kompas/)).toBeInTheDocument()
  })

  it('waits quietly for the first reading instead of saying the compass is missing', async () => {
    pasangSensor(() => Promise.resolve('granted'))
    const { container } = render(<Kiblat />)
    await userEvent.click(screen.getByRole('button', { name: 'Aktifkan kompas' }))
    expect(screen.getByText('Menunggu arah dari sensor ponsel…')).toBeInTheDocument()
    expect(screen.queryByText(/tidak punya sensor/)).not.toBeInTheDocument()
    expect(screen.getByText(/Gambar tetap, bukan kompas/)).toBeInTheDocument()
    kirimArah(255)
    expect(screen.queryByText(/Menunggu arah/)).not.toBeInTheDocument()
    // North-up is 0; the shortest way to a heading of 255 degrees is 105 forward, the same angle as -255.
    expect(container.querySelector<SVGGElement>('.piringan-cincin')!.style.transform).toBe('rotate(105deg)')
  })

  it('mentions calibration once', () => {
    render(<Kiblat />)
    expect(screen.getAllByText(/angka delapan/)).toHaveLength(1)
  })

  it('keeps the degrees and explains when compass permission is refused', async () => {
    pasangSensor(() => Promise.resolve('denied'))
    render(<Kiblat />)
    await userEvent.click(screen.getByRole('button', { name: 'Aktifkan kompas' }))
    expect(await screen.findByText(/Izin sensor arah ditolak/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Gambar tetap/ })).toBeInTheDocument()
    expect(screen.getByText('295° dari utara')).toBeInTheDocument()
  })

  it('does not ask for permission until the button is tapped', () => {
    const izin = vi.fn().mockResolvedValue('granted')
    pasangSensor(izin)
    render(<Kiblat />)
    expect(izin).not.toHaveBeenCalled()
  })

  it('announces the direction in text at a calm rate, not on every reading', async () => {
    pasangSensor(() => Promise.resolve('granted'))
    render(<Kiblat />)
    await userEvent.click(screen.getByRole('button', { name: 'Aktifkan kompas' }))
    vi.useFakeTimers()
    kirimArah(255)
    expect(screen.getByRole('status')).toHaveTextContent('Putar ke kanan sekitar 40°.')
    expect(screen.queryByText(/Gambar tetap/)).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Piringan kompas yang berputar/ })).toBeInTheDocument()

    kirimArah(295)
    kirimArah(330)
    expect(screen.getByRole('status')).toHaveTextContent('Putar ke kanan sekitar 40°.')

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('status')).toHaveTextContent('Putar ke kiri sekitar 35°.')
  })

  it('says so when the phone already faces the qibla', async () => {
    pasangSensor(() => Promise.resolve('granted'))
    render(<Kiblat />)
    await userEvent.click(screen.getByRole('button', { name: 'Aktifkan kompas' }))
    kirimArah(293)
    expect(screen.getByRole('status')).toHaveTextContent('Ponsel sudah menghadap kiblat.')
  })

  it('removes the orientation listener when the page is left', async () => {
    pasangSensor(() => Promise.resolve('granted'))
    const hapus = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<Kiblat />)
    await userEvent.click(screen.getByRole('button', { name: 'Aktifkan kompas' }))
    unmount()
    expect(hapus).toHaveBeenCalledWith('deviceorientation', expect.any(Function))
    hapus.mockRestore()
  })
})
