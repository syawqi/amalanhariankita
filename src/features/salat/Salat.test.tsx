import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { hitungJadwal, formatJam } from './hitung'
import { CATATAN_SELISIH_JADWAL } from '../../lib/catatan-jadwal'
import { Salat } from './Salat'

const JAKARTA = { nama: 'Kota Jakarta Pusat', lat: -6.17, lon: 106.82, zona: 'Asia/Jakarta' }
const JAYAPURA = { nama: 'Kota Jayapura', lat: -2.5425, lon: 140.7045, zona: 'Asia/Jayapura' }

function simpanLokasi(l: unknown) {
  localStorage.setItem('aam:lokasi', JSON.stringify(l))
}

function tampil() {
  return render(
    <MemoryRouter>
      <Salat />
    </MemoryRouter>,
  )
}

function pasangGps(getCurrentPosition: (ok: PositionCallback, gagal: PositionErrorCallback) => void) {
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true })
}

function jam(waktu: Date) {
  return formatJam(waktu, 'Asia/Jakarta')
}

function baris(nama: string) {
  return within(screen.getByRole('list', { name: 'Waktu salat hari ini' })).getByText(nama).closest('li') as HTMLElement
}

// Only the clock is faked: real timers keep findBy and userEvent working.
function mulaiWaktu(iso: string) {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(new Date(iso))
}

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'geolocation')
  localStorage.clear()
})

describe('without a saved location', () => {
  it('shows the city picker and never asks for location on its own', async () => {
    const minta = vi.fn()
    pasangGps(minta)
    tampil()
    expect(await screen.findByRole('heading', { name: 'Pilih kota' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gunakan lokasi saya' })).toBeInTheDocument()
    expect(minta).not.toHaveBeenCalled()
  })

  it('offers the city picker when location permission is refused', async () => {
    pasangGps((_ok, gagal) => gagal({ code: 1, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }))
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Gunakan lokasi saya' }))
    expect(await screen.findByText(/izin lokasi ditolak/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Pilih kota' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Kota Makassar/ })).toBeInTheDocument()
    expect(screen.queryByText(/mencari lokasi/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gunakan lokasi saya' })).toBeEnabled()
  })

  it('offers the city picker when the device has no geolocation', async () => {
    tampil()
    expect(screen.getByText(/tidak punya GPS/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Gunakan lokasi saya' })).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Kota Makassar/ })).toBeInTheDocument()
  })

  it('shows a waiting note while the position is being looked up, then the schedule', async () => {
    mulaiWaktu('2026-12-20T05:00:00Z')
    let jawab: PositionCallback = () => {}
    pasangGps((ok) => {
      jawab = ok
    })
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Gunakan lokasi saya' }))
    expect(screen.getByText(/mencari lokasi/i)).toBeInTheDocument()
    await act(async () => jawab({ coords: { latitude: -6.2, longitude: 106.8 } } as GeolocationPosition))
    expect(screen.getByText('Lokasi saya')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Waktu salat hari ini' })).toBeInTheDocument()
  })

  it('finds a city by partial name', async () => {
    tampil()
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Cari kota atau kabupaten' }), 'makas')
    expect(screen.getByRole('button', { name: /Kota Makassar/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Kota Pontianak/ })).not.toBeInTheDocument()
  })

  it('finds a city by province and says when nothing matches', async () => {
    tampil()
    const cari = await screen.findByRole('searchbox', { name: 'Cari kota atau kabupaten' })
    await userEvent.type(cari, 'sulawesi barat')
    expect(screen.getByRole('button', { name: 'Kabupaten Mamuju Sulawesi Barat' })).toBeInTheDocument()
    await userEvent.clear(cari)
    await userEvent.type(cari, 'zzzz')
    expect(screen.getByText(/Tidak ada kota atau kabupaten yang cocok dengan “zzzz”/)).toBeInTheDocument()
  })

  it('saves the picked city and shows its schedule', async () => {
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Cari kota atau kabupaten' }), 'makassar')
    await userEvent.click(screen.getByRole('button', { name: /Kota Makassar/ }))
    expect(screen.getByRole('heading', { name: 'Jadwal salat' })).toBeInTheDocument()
    expect(screen.getByText('Kota Makassar')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('aam:lokasi')!)).toMatchObject({ nama: 'Kota Makassar', zona: 'Asia/Makassar' })
  })

  it('treats a corrupt saved location as no location', async () => {
    simpanLokasi({ nama: 'Kota Rusak', lat: 999, lon: 0, zona: 'Asia/Jakarta' })
    tampil()
    expect(await screen.findByRole('heading', { name: 'Pilih kota' })).toBeInTheDocument()
  })
})

describe('with a saved location', () => {
  it('shows seven times and a countdown to the next prayer', () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    const hari = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 20, 12))
    const urutan = [
      ['Imsak', hari.imsak],
      ['Subuh', hari.subuh],
      ['Terbit', hari.terbit],
      ['Zuhur', hari.zuhur],
      ['Asar', hari.asar],
      ['Magrib', hari.magrib],
      ['Isya', hari.isya],
    ] as const
    const rows = within(screen.getByRole('list', { name: 'Waktu salat hari ini' })).getAllByRole('listitem')
    expect(rows).toHaveLength(7)
    urutan.forEach(([nama, waktu], i) => {
      expect(rows[i]).toHaveTextContent(nama)
      expect(rows[i]).toHaveTextContent(jam(waktu))
    })
    expect(baris('Asar')).toHaveAttribute('aria-current', 'time')
    expect(baris('Zuhur')).not.toHaveAttribute('aria-current')
    const sisa = hari.asar.getTime() - Date.now()
    const detik = Math.floor(sisa / 1000)
    const format = [Math.floor(detik / 3600), Math.floor((detik % 3600) / 60), detik % 60].map((n) => String(n).padStart(2, '0')).join(':')
    expect(screen.getByText(format)).toBeInTheDocument()
    expect(screen.getByText(/Salat berikutnya/)).toBeInTheDocument()
  })

  it('counts down each second', async () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    const hari = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 20, 12))
    const awal = Math.floor((hari.asar.getTime() - Date.now()) / 1000)
    const tulis = (d: number) => [Math.floor(d / 3600), Math.floor((d % 3600) / 60), d % 60].map((n) => String(n).padStart(2, '0')).join(':')
    expect(screen.getByText(tulis(awal))).toBeInTheDocument()
    await act(async () => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByText(tulis(awal - 3))).toBeInTheDocument()
  })

  it('moves the highlight to the next prayer when the time passes', async () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    const hari = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 20, 12))
    await act(async () => {
      vi.setSystemTime(hari.asar.getTime() + 5000)
      vi.advanceTimersByTime(1000)
    })
    expect(baris('Magrib')).toHaveAttribute('aria-current', 'time')
    expect(baris('Asar')).not.toHaveAttribute('aria-current')
  })

  it('shows tomorrow’s Subuh with its countdown after Isya', () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T14:00:00Z')
    tampil()
    const besok = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 21, 12))
    const sisa = Math.floor((besok.subuh.getTime() - Date.now()) / 1000)
    const format = [Math.floor(sisa / 3600), Math.floor((sisa % 3600) / 60), sisa % 60].map((n) => String(n).padStart(2, '0')).join(':')
    expect(screen.getByText(/Subuh besok/)).toBeInTheDocument()
    expect(screen.getByText(format)).toBeInTheDocument()
    expect(screen.getByText(jam(besok.subuh), { selector: '.berikut-jam' })).toBeInTheDocument()
    const daftar = within(screen.getByRole('list', { name: 'Waktu salat hari ini' }))
    expect(daftar.getAllByRole('listitem')).toHaveLength(7)
    expect(document.querySelector('[aria-current]')).toBeNull()
  })

  it('switches to the new day when the tab becomes visible after midnight', async () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T16:59:30Z')
    tampil()
    expect(screen.getByText('Minggu, 20 Desember 2026')).toBeInTheDocument()
    await act(async () => {
      vi.setSystemTime(new Date('2026-12-21T05:00:00Z'))
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(screen.getByText('Senin, 21 Desember 2026')).toBeInTheDocument()
    const hari = hitungJadwal(JAKARTA.lat, JAKARTA.lon, new Date(2026, 11, 21, 12))
    expect(baris('Subuh')).toHaveTextContent(jam(hari.subuh))
    expect(baris('Asar')).toHaveAttribute('aria-current', 'time')
  })

  it('shows the date of the chosen city’s zone when the device is on another day', () => {
    mulaiWaktu('2026-12-20T16:30:00Z')
    simpanLokasi(JAYAPURA)
    tampil()
    expect(screen.getByText('Senin, 21 Desember 2026')).toBeInTheDocument()
    const hari = hitungJadwal(JAYAPURA.lat, JAYAPURA.lon, new Date(2026, 11, 21, 12))
    expect(baris('Subuh')).toHaveTextContent(formatJam(hari.subuh, 'Asia/Jayapura'))
    expect(screen.getByText(/WIT/)).toBeInTheDocument()
  })

  it('opens the picker from "Ubah" and keeps the old city if cancelled', async () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Ubah' }))
    expect(await screen.findByRole('heading', { name: 'Pilih kota' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Batal' }))
    expect(screen.getByText('Kota Jakarta Pusat')).toBeInTheDocument()
  })

  it('notes that the times are calculated', () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    expect(screen.getByText(CATATAN_SELISIH_JADWAL)).toBeInTheDocument()
  })
})

describe('link to Kiblat', () => {
  const cekTautan = () => expect(screen.getAllByRole('link', { name: 'Arah kiblat' })).toHaveLength(1)

  it('shows in the picker when no location is saved', () => {
    tampil()
    cekTautan()
    expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveAttribute('href', '/kiblat')
    expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveClass('tombol-garis')
  })

  it('shows with the schedule and while the picker is open for a saved location', async () => {
    simpanLokasi(JAKARTA)
    mulaiWaktu('2026-12-20T05:00:00Z')
    tampil()
    cekTautan()
    expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveAttribute('href', '/kiblat')
    await userEvent.click(screen.getByRole('button', { name: 'Ubah' }))
    cekTautan()
  })
})

it('says the schedule cannot be computed instead of failing near the pole', () => {
  mulaiWaktu('2026-06-21T10:00:00Z')
  simpanLokasi({ nama: 'Longyearbyen', lat: 78.22, lon: 15.65, zona: 'Arctic/Longyearbyen' })
  tampil()
  expect(screen.getByText(/Waktu salat tidak bisa dihitung untuk lokasi ini/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Ubah' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveAttribute('href', '/kiblat')
})
