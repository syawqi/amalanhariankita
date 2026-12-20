import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Beranda } from './Beranda'
import { kontenTanggal, semuaKonten } from './konten'

function konten(tanggal: string) {
  const k = kontenTanggal(semuaKonten, tanggal, tanggal)
  if (!k) throw new Error(`no item for ${tanggal}`)
  return k
}

function tampil() {
  return render(
    <MemoryRouter>
      <Beranda />
    </MemoryRouter>,
  )
}

// Only the clock is faked: real timers keep findBy and userEvent working.
function mulaiWaktu(waktu: Date) {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(waktu)
}

function pasang(nama: 'share' | 'clipboard', nilai: unknown) {
  Object.defineProperty(navigator, nama, { value: nilai, configurable: true })
}

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'share')
  Reflect.deleteProperty(navigator, 'clipboard')
  localStorage.clear()
})

it("shows today's item with its label, text and source", () => {
  mulaiWaktu(new Date(2026, 11, 19, 7))
  tampil()
  const k = konten('2026-12-19')
  expect(screen.getByRole('heading', { level: 1, name: 'Hari ini' })).toBeInTheDocument()
  expect(screen.getByText('Sabtu, 19 Desember 2026')).toBeInTheDocument()
  expect(screen.getByText('Ayat')).toBeInTheDocument()
  expect(screen.getByText(k.arab.trim())).toHaveAttribute('lang', 'ar')
  expect(screen.getByText(k.terjemah)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Ali ‘Imran : 159/ })).toHaveAttribute('href', k.url)
})

it('says plainly when the item shown is from an earlier day', () => {
  mulaiWaktu(new Date(2026, 11, 16, 7))
  tampil()
  expect(screen.getByRole('heading', { level: 1, name: 'Konten 12 Desember 2026' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Hari ini' })).not.toBeInTheDocument()
  expect(screen.getByText(konten('2026-12-12').terjemah)).toBeInTheDocument()
})

it('shows a plain empty state before the first item', () => {
  mulaiWaktu(new Date(2026, 0, 1, 7))
  tampil()
  expect(screen.getByText(/belum ada konten/i)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: "Baca Al-Qur'an" })).toHaveAttribute('href', '/quran')
})

it('names the Kemenag text for an item made from a reel', () => {
  mulaiWaktu(new Date(2026, 11, 20, 7))
  tampil()
  expect(screen.getByText(/QS Al-Baqarah : 186/)).toBeInTheDocument()
  expect(screen.getByText(/Teks dan terjemahan: Qur'an Kemenag \(LPMQ\)/)).toBeInTheDocument()
})

it('switches item when the day changes while the app is open', async () => {
  mulaiWaktu(new Date(2026, 11, 19, 23, 59))
  tampil()
  expect(screen.getByText(konten('2026-12-19').terjemah)).toBeInTheDocument()
  vi.setSystemTime(new Date(2026, 11, 20, 0, 1))
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(screen.getByText(konten('2026-12-20').terjemah)).toBeInTheDocument()
  expect(screen.getByText('Minggu, 20 Desember 2026')).toBeInTheDocument()
})

describe('sharing', () => {
  it('copies the text when the share sheet is unavailable', async () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    const writeText = vi.fn().mockResolvedValue(undefined)
    pasang('clipboard', { writeText })
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Bagikan' }))
    const k = konten('2026-12-19')
    expect(writeText).toHaveBeenCalledWith(`${k.arab}\n\n${k.terjemah}\n\n${k.sumber}\n\n@ayatayat_motivasi`)
    expect(await screen.findByRole('status')).toHaveTextContent('Teks sudah disalin')
  })

  it('does nothing visible when the share sheet is closed', async () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    const share = vi.fn().mockRejectedValue(new DOMException('dibatalkan', 'AbortError'))
    pasang('share', share)
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Bagikan' }))
    expect(share).toHaveBeenCalled()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows the text to copy by hand when the clipboard refuses', async () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    pasang('clipboard', { writeText: vi.fn().mockRejectedValue(new DOMException('ditolak', 'NotAllowedError')) })
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Bagikan' }))
    const kotak = await screen.findByRole('textbox', { name: /salin teks di bawah ini/i })
    expect(kotak).toHaveAttribute('readonly')
    expect((kotak as HTMLTextAreaElement).value).toContain('@ayatayat_motivasi')
  })
})

it('links to the second item of a day that has two', () => {
  mulaiWaktu(new Date(2026, 10, 30, 7))
  tampil()
  expect(screen.getByText(konten('2026-11-30').terjemah)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Ada satu lagi untuk hari ini: Doa mohon istiqamah · Ali ‘Imran : 8' })).toHaveAttribute(
    'href',
    '/arsip/2026-11-30/2',
  )
})

it('has no link to another item on a day with one', () => {
  mulaiWaktu(new Date(2026, 11, 19, 7))
  tampil()
  expect(screen.queryByRole('link', { name: /ada satu lagi/i })).not.toBeInTheDocument()
})

describe('footnotes', () => {
  it('shows the Kemenag footnote of a reel item under the translation', () => {
    mulaiWaktu(new Date(2026, 11, 22, 7))
    const { container } = tampil()
    const catatan = konten('2026-12-22').catatan ?? []
    expect(catatan.length).toBeGreaterThan(0)
    const rincian = container.querySelector('details')
    expect(rincian).not.toBeNull()
    expect(screen.getByText('Catatan kaki')).toBeInTheDocument()
    expect(screen.getByText(catatan[0])).toBeInTheDocument()
  })

  it('renders no footnote section for an item without footnotes', () => {
    mulaiWaktu(new Date(2026, 11, 20, 7))
    const { container } = tampil()
    expect(container.querySelector('details')).toBeNull()
  })

  it('leaves the footnotes out of the shared text', async () => {
    mulaiWaktu(new Date(2026, 11, 22, 7))
    const writeText = vi.fn().mockResolvedValue(undefined)
    pasang('clipboard', { writeText })
    tampil()
    await userEvent.click(screen.getByRole('button', { name: 'Bagikan' }))
    expect(writeText.mock.calls[0][0]).not.toContain('Ayat ini menekankan')
  })
})

it('clears the copy status when the item changes', async () => {
  mulaiWaktu(new Date(2026, 11, 19, 23, 59))
  pasang('clipboard', { writeText: vi.fn().mockResolvedValue(undefined) })
  tampil()
  await userEvent.click(screen.getByRole('button', { name: 'Bagikan' }))
  expect(await screen.findByRole('status')).toHaveTextContent('Teks sudah disalin')
  vi.setSystemTime(new Date(2026, 11, 20, 0, 1))
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('links to the Instagram account in a new tab', () => {
  mulaiWaktu(new Date(2026, 11, 19, 7))
  tampil()
  const tautan = screen.getByRole('link', { name: /Instagram @ayatayat_motivasi/ })
  expect(tautan).toHaveAttribute('href', 'https://www.instagram.com/ayatayat_motivasi/')
  expect(tautan).toHaveAttribute('target', '_blank')
  expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
})

describe('secondary rows', () => {
  it('asks for a location when none is saved', () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    tampil()
    expect(screen.getByRole('link', { name: /atur lokasi/i })).toHaveAttribute('href', '/salat')
  })

  it('shows the next prayer for the saved location', () => {
    mulaiWaktu(new Date('2026-12-19T05:00:00Z'))
    localStorage.setItem('aam:lokasi', JSON.stringify({ nama: 'Kota Jakarta Pusat', lat: -6.17, lon: 106.82, zona: 'Asia/Jakarta' }))
    tampil()
    expect(screen.getByRole('link', { name: /^Salat berikutnya: Asar pukul \d\d:\d\d WIB, \d+ jam \d+ menit lagi$/ })).toHaveAttribute(
      'href',
      '/salat',
    )
  })

  it('offers to continue reading only after something was read', () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    const { unmount } = tampil()
    expect(screen.queryByRole('link', { name: /lanjutkan membaca/i })).not.toBeInTheDocument()
    unmount()
    localStorage.setItem('aam:quran:terakhir', JSON.stringify({ surah: 2, ayat: 255 }))
    tampil()
    expect(screen.getByRole('link', { name: 'Lanjutkan membaca Al-Baqarah, ayat 255' })).toHaveAttribute('href', '/quran/2?ayat=255')
  })

  it('links to the qibla page with and without a saved location', () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    const { unmount } = tampil()
    expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveAttribute('href', '/kiblat')
    unmount()
    localStorage.setItem('aam:lokasi', JSON.stringify({ nama: 'Kota Jakarta Pusat', lat: -6.17, lon: 106.82, zona: 'Asia/Jakarta' }))
    tampil()
    expect(screen.getByRole('link', { name: 'Arah kiblat' })).toHaveAttribute('href', '/kiblat')
  })

  it('links to the archive', () => {
    mulaiWaktu(new Date(2026, 11, 19, 7))
    tampil()
    expect(screen.getByRole('link', { name: 'Arsip konten' })).toHaveAttribute('href', '/arsip')
  })
})

it('does not fail when the saved location has no prayer times today', () => {
  mulaiWaktu(new Date('2026-06-21T10:00:00Z'))
  localStorage.setItem('aam:lokasi', JSON.stringify({ nama: 'Longyearbyen', lat: 78.22, lon: 15.65, zona: 'Arctic/Longyearbyen' }))
  tampil()
  expect(screen.getByRole('link', { name: 'Jadwal salat tidak bisa dihitung untuk lokasi ini' })).toHaveAttribute('href', '/salat')
})
