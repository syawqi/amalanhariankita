import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { pageRoutes } from '../../routes'
import { catat } from '../../lib/analitik'
import { semuaBacaan } from '../doa/bacaan'
import { judulButir, simpanDaftar, type Butir } from './daftar'

vi.mock('../../lib/analitik', () => ({ catat: vi.fn() }))

const BACAAN = semuaBacaan[0]
const DOA: Butir = { jenis: 'bacaan', id: BACAAN.id }
const YASIN: Butir = { jenis: 'surah', nomor: 36 }
const MULK: Butir = { jenis: 'surah', nomor: 67 }

// Only the clock is faked: real timers keep findBy and userEvent working.
function mulaiWaktu(jam: number) {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(new Date(2027, 0, 1, jam))
}

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

function tampil() {
  return render(<RouterProvider router={createMemoryRouter(pageRoutes, { initialEntries: ['/'] })} />)
}

const bagian = () => screen.getByRole('region', { name: 'Amalan saya' })
const waktu = (nama: 'Pagi' | 'Petang') => within(bagian()).getByRole('button', { name: nama })
const judul = () => within(bagian()).queryAllByRole('link').map((a) => a.textContent)
const tombol = (nama: string) => within(bagian()).getByRole('button', { name: nama })
const kotak = (nama: string) => within(bagian()).getByRole('checkbox', { name: `Sudah dibaca: ${nama}` })

const isiDua = () => simpanDaftar({ pagi: [DOA, YASIN], petang: [MULK] })

it('shows the morning list at 09:00', () => {
  mulaiWaktu(9)
  isiDua()
  tampil()
  expect(waktu('Pagi')).toHaveAttribute('aria-pressed', 'true')
  expect(judul()).toEqual([BACAAN.judul, 'Surah Yasin'])
  expect(within(bagian()).getByRole('link', { name: 'Surah Yasin' })).toHaveAttribute('href', '/quran/36')
  expect(within(bagian()).getByRole('link', { name: BACAAN.judul })).toHaveAttribute('href', `/doa/${BACAAN.id}`)
})

it('shows the evening list at 16:00, and the tap of the user wins', async () => {
  mulaiWaktu(16)
  isiDua()
  tampil()
  expect(waktu('Petang')).toHaveAttribute('aria-pressed', 'true')
  expect(judul()).toEqual(['Surah Al-Mulk'])
  await userEvent.click(waktu('Pagi'))
  expect(judul()).toEqual([BACAAN.judul, 'Surah Yasin'])
})

it('sits above the daily content', () => {
  mulaiWaktu(9)
  const { container } = tampil()
  const urutan = [...container.querySelectorAll('.amalan, .konten, .pintasan')].map((e) => e.classList[0])
  expect(urutan).toEqual(['amalan', 'konten', 'pintasan'])
})

it.each([
  [9, 'Pagi', 'pagi'],
  [16, 'Petang', 'petang'],
])('says how to fill an empty list at %i:00', (jam, label, kata) => {
  mulaiWaktu(jam)
  tampil()
  expect(
    within(bagian()).getByText(`Belum ada amalan ${kata}. Buka doa atau surah, lalu pilih ${label} di 'Simpan ke amalan'.`),
  ).toBeInTheDocument()
  expect(within(bagian()).queryByRole('button', { name: 'Atur' })).not.toBeInTheDocument()
  expect(within(bagian()).queryByText(/sudah dibaca hari ini/)).not.toBeInTheDocument()
})

describe('ticks', () => {
  it('count what was read today, separately per list, and survive leaving the page', async () => {
    mulaiWaktu(9)
    simpanDaftar({ pagi: [DOA, YASIN], petang: [YASIN] })
    const { unmount } = tampil()
    expect(within(bagian()).getByText('0 dari 2 sudah dibaca hari ini')).toBeInTheDocument()
    await userEvent.click(kotak('Surah Yasin'))
    expect(kotak('Surah Yasin')).toBeChecked()
    expect(within(bagian()).getByText('1 dari 2 sudah dibaca hari ini')).toBeInTheDocument()
    await userEvent.click(waktu('Petang'))
    expect(kotak('Surah Yasin')).not.toBeChecked()
    unmount()
    tampil()
    expect(kotak('Surah Yasin')).toBeChecked()
  })

  it('clear when the date changes while the app is open', async () => {
    mulaiWaktu(9)
    isiDua()
    tampil()
    await userEvent.click(kotak('Surah Yasin'))
    vi.setSystemTime(new Date(2027, 0, 2, 0, 1))
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(kotak('Surah Yasin')).not.toBeChecked()
    expect(within(bagian()).getByText('0 dari 2 sudah dibaca hari ini')).toBeInTheDocument()
  })
})

describe('arranging', () => {
  it('moves items, disables the ends, and keeps focus on a usable button', async () => {
    mulaiWaktu(9)
    simpanDaftar({ pagi: [DOA, YASIN, MULK], petang: [] })
    tampil()
    await userEvent.click(tombol('Atur'))
    expect(tombol(`Naikkan ${BACAAN.judul}`)).toBeDisabled()
    expect(tombol('Turunkan Surah Al-Mulk')).toBeDisabled()
    await userEvent.click(tombol('Naikkan Surah Al-Mulk'))
    expect(judul()).toEqual([BACAAN.judul, 'Surah Al-Mulk', 'Surah Yasin'])
    expect(tombol('Naikkan Surah Al-Mulk')).toHaveFocus()
    await userEvent.click(tombol('Naikkan Surah Al-Mulk'))
    expect(tombol('Turunkan Surah Al-Mulk')).toHaveFocus()
    await userEvent.click(tombol('Selesai'))
    expect(within(bagian()).queryByRole('button', { name: /^Lepas/ })).not.toBeInTheDocument()
    expect(judul()).toEqual(['Surah Al-Mulk', BACAAN.judul, 'Surah Yasin'])
  })

  it('announces the new position after a move', async () => {
    mulaiWaktu(9)
    simpanDaftar({ pagi: [DOA, YASIN, MULK], petang: [] })
    tampil()
    await userEvent.click(tombol('Atur'))
    const kabar = within(bagian()).getByRole('status')
    expect(kabar).toBeEmptyDOMElement()
    await userEvent.click(tombol('Naikkan Surah Al-Mulk'))
    expect(kabar).toHaveTextContent('Surah Al-Mulk sekarang urutan 2 dari 3')
    await userEvent.click(tombol('Turunkan Surah Al-Mulk'))
    expect(kabar).toHaveTextContent('Surah Al-Mulk sekarang urutan 3 dari 3')
  })

  it('removes at once, forgets the tick, and ends with the empty sentence', async () => {
    mulaiWaktu(9)
    isiDua()
    tampil()
    await userEvent.click(kotak('Surah Yasin'))
    await userEvent.click(tombol('Atur'))
    await userEvent.click(tombol('Lepas Surah Yasin'))
    expect(judul()).toEqual([BACAAN.judul])
    expect(tombol(`Lepas ${BACAAN.judul}`)).toHaveFocus()
    expect(within(bagian()).getByText('0 dari 1 sudah dibaca hari ini')).toBeInTheDocument()
    expect(localStorage.getItem('aam:amalan:centang')).not.toContain('surah:36')
    await userEvent.click(tombol(`Lepas ${BACAAN.judul}`))
    expect(within(bagian()).getByText(/Belum ada amalan pagi/)).toBeInTheDocument()
    expect(within(bagian()).getByRole('heading', { name: 'Amalan saya' })).toHaveFocus()
  })

  it('leaves edit mode when the other list is shown', async () => {
    mulaiWaktu(9)
    isiDua()
    tampil()
    await userEvent.click(tombol('Atur'))
    await userEvent.click(waktu('Petang'))
    expect(tombol('Atur')).toBeInTheDocument()
  })
})

describe('coming back from a reading', () => {
  it.each([
    ['Surah Yasin', '#/quran/36'],
    [BACAAN.judul, `#/doa/${BACAAN.id}`],
  ])('returns to Beranda with %s focused, on the list it was opened from', async (nama, alamat) => {
    mulaiWaktu(9)
    simpanDaftar({ pagi: [], petang: [DOA, YASIN] })
    window.location.hash = '#/'
    render(<App />)
    await userEvent.click(waktu('Petang'))
    await userEvent.click(within(bagian()).getByRole('link', { name: nama }))
    await waitFor(() => expect(window.location.hash).toBe(alamat))
    const kembali = await screen.findByRole('link', { name: 'Kembali' })
    expect(kembali).toHaveAttribute('href', '#/')
    await userEvent.click(kembali)
    expect(waktu('Petang')).toHaveAttribute('aria-pressed', 'true')
    expect(within(bagian()).getByRole('link', { name: nama })).toHaveFocus()
  })

  async function bukaDariPetang(nama: string, alamat: string) {
    mulaiWaktu(9)
    simpanDaftar({ pagi: [], petang: [DOA, YASIN] })
    window.location.hash = '#/'
    render(<App />)
    await userEvent.click(waktu('Petang'))
    await userEvent.click(within(bagian()).getByRole('link', { name: nama }))
    await waitFor(() => expect(window.location.hash).toBe(alamat))
    await screen.findByRole('link', { name: 'Kembali' })
  }

  it.each([
    ['Surah Yasin', '#/quran/36'],
    [BACAAN.judul, `#/doa/${BACAAN.id}`],
  ])('returns from the link at the end of %s the same way as the header', async (nama, alamat) => {
    await bukaDariPetang(nama, alamat)
    const tautan = await screen.findByRole('link', { name: 'Kembali ke amalan saya' })
    expect(tautan).toHaveAttribute('href', '#/')
    await userEvent.click(tautan)
    expect(waktu('Petang')).toHaveAttribute('aria-pressed', 'true')
    expect(within(bagian()).getByRole('link', { name: nama })).toHaveFocus()
  })

  it.each([
    ['Surah Yasin', '#/quran/36'],
    [BACAAN.judul, `#/doa/${BACAAN.id}`],
  ])('returns with the browser Back button to the list and row of %s, once', async (nama, alamat) => {
    await bukaDariPetang(nama, alamat)
    act(() => window.history.back())
    await waitFor(() => expect(within(bagian()).getByRole('link', { name: nama })).toHaveFocus())
    expect(waktu('Petang')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(window.history.state?.usr ?? null).toBeNull())
    expect(window.location.hash).toBe('#/')
    expect(localStorage.length).toBe(1)
    expect(sessionStorage.length).toBe(0)
  })

  it('leaves the end of a page as it was when opened any other way', () => {
    window.location.hash = `#/doa/${BACAAN.id}`
    const { unmount } = render(<App />)
    expect(screen.getByRole('link', { name: 'Kembali ke daftar' })).toHaveAttribute('href', `#/doa?kelompok=${BACAAN.kelompok}`)
    expect(screen.queryByRole('link', { name: 'Kembali ke amalan saya' })).not.toBeInTheDocument()
    unmount()
    window.location.hash = '#/quran/36'
    render(<App />)
    expect(screen.getByRole('link', { name: 'Daftar surah' })).toHaveAttribute('href', '#/quran')
    expect(screen.queryByRole('link', { name: 'Kembali ke amalan saya' })).not.toBeInTheDocument()
  })

  it('keeps the usual back target for a page opened any other way', () => {
    window.location.hash = '#/quran/36'
    render(<App />)
    expect(screen.getByRole('link', { name: 'Kembali' })).toHaveAttribute('href', '#/quran')
  })
})

it('reports a tick when it is set, not when it is cleared', async () => {
  vi.mocked(catat).mockClear()
  mulaiWaktu(16)
  isiDua()
  tampil()
  await userEvent.click(kotak(judulButir(MULK)))
  expect(vi.mocked(catat).mock.calls).toEqual([['centang_amalan', { waktu: 'petang' }]])
  await userEvent.click(kotak(judulButir(MULK)))
  expect(catat).toHaveBeenCalledOnce()
})
