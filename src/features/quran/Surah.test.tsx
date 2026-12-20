import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, onTestFinished, vi } from 'vitest'
import { pageRoutes } from '../../routes'
import { ambilSurah, type SurahFile } from './data'
import { lupakanGagalAudio } from './audio'
import surah1 from '../../../public/quran-kemenag/1.json'
import surah2 from '../../../public/quran-kemenag/2.json'

vi.mock('./data', async (asli) => ({
  ...(await asli<typeof import('./data')>()),
  ambilSurah: vi.fn(),
}))

const ambilMock = vi.mocked(ambilSurah)

const fatihah = surah1 as SurahFile
const baqarah = surah2 as SurahFile

function tampilkan(alamat: string) {
  const router = createMemoryRouter(pageRoutes, { initialEntries: [alamat] })
  return render(<RouterProvider router={router} />)
}

type Pengamat = { panggil: IntersectionObserverCallback; elemen: Set<Element> }
let pengamat: Pengamat[] = []

class IntersectionObserverPalsu {
  catatan: Pengamat
  constructor(panggil: IntersectionObserverCallback) {
    this.catatan = { panggil, elemen: new Set() }
    pengamat.push(this.catatan)
  }
  observe(el: Element) {
    this.catatan.elemen.add(el)
  }
  unobserve(el: Element) {
    this.catatan.elemen.delete(el)
  }
  disconnect() {
    this.catatan.elemen.clear()
  }
  takeRecords() {
    return []
  }
}

function terlihat(el: Element, isIntersecting: boolean) {
  for (const p of pengamat) {
    if (p.elemen.has(el)) {
      p.panggil([{ target: el, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver)
    }
  }
}

beforeEach(() => {
  localStorage.clear()
  lupakanGagalAudio()
  pengamat = []
  ambilMock.mockReset().mockImplementation(async (id) => (id === 2 ? baqarah : fatihah))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('shows every ayah with its Arabic text exactly as stored, latin, translation, and the sources', async () => {
  tampilkan('/quran/1')
  expect(screen.getByRole('heading', { level: 1, name: 'Al-Fatihah' })).toBeInTheDocument()
  const ayat = await screen.findAllByRole('article')
  expect(ayat).toHaveLength(7)
  const arab = within(ayat[0]).getByText(fatihah.a[0].trim())
  expect(arab).toHaveAttribute('lang', 'ar')
  expect(arab).toHaveAttribute('dir', 'rtl')
  expect(within(ayat[1]).getByText(fatihah.l[1].trim())).toBeInTheDocument()
  expect(within(ayat[1]).getByText(fatihah.t[1].trim())).toBeInTheDocument()
  expect(screen.getByText("Teks dan terjemahan: Qur'an Kemenag (LPMQ)")).toBeInTheDocument()
  expect(screen.getByText('Qari: Mishary Rashid Alafasy · Audio: Quran Foundation (Quran.com)')).toBeInTheDocument()
})

it('puts each footnote in a "Catatan kaki" disclosure only where the ayah has one', async () => {
  tampilkan('/quran/1')
  const ayat = await screen.findAllByRole('article')
  expect(within(ayat[0]).queryByText('Catatan kaki')).not.toBeInTheDocument()
  const ringkasan = within(ayat[1]).getByText('Catatan kaki')
  expect(ringkasan.tagName).toBe('SUMMARY')
  expect(ringkasan.closest('details')).toHaveTextContent(fatihah.f[1]!.trim())
})

it('shows a retry message when the surah cannot be loaded offline', async () => {
  ambilMock.mockRejectedValueOnce(new Error('luring'))
  tampilkan('/quran/1')
  expect(await screen.findByText(/Surah ini belum tersimpan di perangkat/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
  expect(await screen.findAllByRole('article')).toHaveLength(7)
})

it('shows "Surah tidak ditemukan" for an id outside 1 to 114', async () => {
  for (const alamat of ['/quran/115', '/quran/abc', '/quran/0']) {
    const { unmount } = tampilkan(alamat)
    expect(screen.getByRole('heading', { level: 1, name: 'Surah tidak ditemukan' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kembali ke daftar surah' })).toHaveAttribute('href', '/quran')
    unmount()
  }
  expect(ambilMock).not.toHaveBeenCalled()
})

it.each([
  ['not JSON', '{rusak'],
  ['a string', '"besar"'],
  ['wrong field types', JSON.stringify({ latin: 'ya', terjemah: 0, ukuranArab: 7 })],
])('falls back to the default display when the stored setting is %s', async (_judul, isi) => {
  localStorage.setItem('aam:quran:tampilan', isi)
  tampilkan('/quran/1')
  await screen.findAllByRole('article')
  expect(screen.getByText(fatihah.l[0].trim())).toBeInTheDocument()
  expect(screen.getByText(fatihah.t[0].trim())).toBeInTheDocument()
  expect(screen.getByRole('list', { name: 'Ayat' })).toHaveStyle({ '--ukuran-arab': '2rem' })
})

it('leaves going back to the list to the header, so the reading bar holds only the display button', async () => {
  tampilkan('/quran/1')
  await screen.findAllByRole('article')
  const bilah = screen.getByRole('button', { name: 'Tampilan' }).closest<HTMLElement>('.surah-bilah')!
  expect(within(bilah).queryByRole('link')).not.toBeInTheDocument()
})

it.each(['1', '36', '114'])('ends surah %s with a link back to the surah list', async (nomor) => {
  ambilMock.mockResolvedValue(fatihah)
  tampilkan(`/quran/${nomor}`)
  await screen.findAllByRole('article')
  const lain = screen.getByRole('navigation', { name: 'Surah lain' })
  expect(within(lain).getByRole('link', { name: 'Daftar surah' })).toHaveAttribute('href', '/quran')
})

it('hides latin when the reader turns it off and remembers it', async () => {
  const { unmount } = tampilkan('/quran/1')
  await screen.findAllByRole('article')
  expect(screen.getByText(fatihah.l[0].trim())).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Tampilan' }))
  await userEvent.click(screen.getByLabelText('Tampilkan latin'))
  expect(screen.queryByText(fatihah.l[0].trim())).not.toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem('aam:quran:tampilan')!)).toMatchObject({ latin: false, terjemah: true })
  unmount()

  tampilkan('/quran/1')
  await screen.findAllByRole('article')
  expect(screen.queryByText(fatihah.l[0].trim())).not.toBeInTheDocument()
  expect(screen.getByText(fatihah.t[0].trim())).toBeInTheDocument()
})

it('changes the Arabic size on the reading area only', async () => {
  tampilkan('/quran/1')
  await screen.findAllByRole('article')
  const area = screen.getByRole('list', { name: 'Ayat' })
  expect(area.style.getPropertyValue('--ukuran-arab')).toBe('2rem')
  await userEvent.click(screen.getByRole('button', { name: 'Tampilan' }))
  await userEvent.click(screen.getByLabelText('Besar'))
  expect(area.style.getPropertyValue('--ukuran-arab')).toBe('2.5rem')
  expect(document.documentElement.style.getPropertyValue('--ukuran-arab')).toBe('')
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByLabelText('Besar')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Tampilan' })).toHaveFocus()
})

it('records the last-read ayah when an ayah scrolls into view', async () => {
  vi.stubGlobal('IntersectionObserver', IntersectionObserverPalsu)
  vi.useFakeTimers({ shouldAdvanceTime: true })
  tampilkan('/quran/2')
  await screen.findAllByRole('article')
  const ayat = (n: number) => screen.getByRole('article', { name: `Ayat ${n}` })

  act(() => {
    terlihat(ayat(5), true)
    terlihat(ayat(6), true)
  })
  act(() => vi.advanceTimersByTime(500))
  expect(localStorage.getItem('aam:quran:terakhir')).toBeNull()
  act(() => vi.advanceTimersByTime(600))
  expect(JSON.parse(localStorage.getItem('aam:quran:terakhir')!)).toEqual({ surah: 2, ayat: 5 })

  const tulis = vi.spyOn(Storage.prototype, 'setItem')
  act(() => {
    terlihat(ayat(5), false)
    terlihat(ayat(5), true)
  })
  act(() => vi.advanceTimersByTime(1100))
  expect(tulis).not.toHaveBeenCalled()

  act(() => terlihat(ayat(5), false))
  act(() => vi.advanceTimersByTime(1100))
  expect(JSON.parse(localStorage.getItem('aam:quran:terakhir')!)).toEqual({ surah: 2, ayat: 6 })
  tulis.mockRestore()
})

it('does not replace the place read before while the first ayah is still on top', async () => {
  localStorage.setItem('aam:quran:terakhir', JSON.stringify({ surah: 18, ayat: 40 }))
  vi.stubGlobal('IntersectionObserver', IntersectionObserverPalsu)
  vi.useFakeTimers({ shouldAdvanceTime: true })
  tampilkan('/quran/2')
  await screen.findAllByRole('article')
  const ayat = (n: number) => screen.getByRole('article', { name: `Ayat ${n}` })

  act(() => {
    terlihat(ayat(1), true)
    terlihat(ayat(2), true)
  })
  act(() => vi.advanceTimersByTime(5000))
  expect(JSON.parse(localStorage.getItem('aam:quran:terakhir')!)).toEqual({ surah: 18, ayat: 40 })

  act(() => terlihat(ayat(1), false))
  act(() => vi.advanceTimersByTime(1100))
  expect(JSON.parse(localStorage.getItem('aam:quran:terakhir')!)).toEqual({ surah: 2, ayat: 2 })
})

it('scrolls to and focuses the ayah named in the link', async () => {
  const gulir = vi.fn()
  const asli = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = gulir
  onTestFinished(() => {
    Element.prototype.scrollIntoView = asli
  })
  tampilkan('/quran/2?ayat=255')
  const sasaran = await screen.findByRole('article', { name: 'Ayat 255' })
  await vi.waitFor(() => expect(sasaran).toHaveFocus())
  expect(gulir.mock.contexts).toContain(sasaran)
})

it('toggles a bookmark on an ayah', async () => {
  tampilkan('/quran/1')
  await screen.findAllByRole('article')
  const tombol = screen.getByRole('button', { name: 'Bookmark ayat 3' })
  expect(tombol).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(tombol)
  expect(tombol).toHaveAttribute('aria-pressed', 'true')
  expect(JSON.parse(localStorage.getItem('aam:quran:bookmark')!)).toEqual([{ surah: 1, ayat: 3 }])
  await userEvent.click(tombol)
  expect(tombol).toHaveAttribute('aria-pressed', 'false')
})

it('plays one ayah at a time through a single audio element', async () => {
  const putar = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  const jeda = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  const { container } = tampilkan('/quran/1')
  await screen.findAllByRole('article')
  const audio = container.querySelectorAll('audio')
  expect(audio).toHaveLength(1)
  expect(audio[0]).toHaveAttribute('preload', 'none')

  await userEvent.click(screen.getByRole('button', { name: 'Putar ayat 5' }))
  expect(audio[0].src).toBe('https://verses.quran.com/Alafasy/mp3/001005.mp3')
  expect(screen.getByRole('button', { name: 'Hentikan ayat 5' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Putar ayat 6' }))
  expect(audio[0].src).toBe('https://verses.quran.com/Alafasy/mp3/001006.mp3')
  expect(screen.getByRole('button', { name: 'Putar ayat 5' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Hentikan ayat 6' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Hentikan ayat 6' }))
  expect(jeda).toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Putar ayat 6' })).toBeInTheDocument()
  expect(putar).toHaveBeenCalledTimes(2)
  putar.mockRestore()
  jeda.mockRestore()
})

it('hides the play button after an audio error', async () => {
  const { container } = tampilkan('/quran/1')
  await screen.findAllByRole('article')
  expect(screen.getAllByRole('button', { name: /^Putar ayat/ })).toHaveLength(7)
  fireEvent.error(container.querySelector('audio')!)
  expect(screen.queryAllByRole('button', { name: /^Putar ayat/ })).toHaveLength(0)
  expect(screen.getAllByText(/Audio tidak bisa dimuat saat ini\./)).toHaveLength(1)
  expect(screen.queryByText(/internet/)).not.toBeInTheDocument()
})

it('offers play again when another surah is opened after an audio error', async () => {
  const { container } = tampilkan('/quran/1')
  await screen.findAllByRole('article')
  fireEvent.error(container.querySelector('audio')!)
  expect(screen.queryAllByRole('button', { name: /^Putar ayat/ })).toHaveLength(0)
  await userEvent.click(screen.getByRole('link', { name: /Al-Baqarah/ }))
  expect(await screen.findByRole('button', { name: 'Putar ayat 1' })).toBeInTheDocument()
  expect(screen.queryByText(/Audio tidak bisa dimuat/)).not.toBeInTheDocument()
})

it('offers play again when the device comes back online', async () => {
  const { container } = tampilkan('/quran/1')
  await screen.findAllByRole('article')
  fireEvent.error(container.querySelector('audio')!)
  act(() => {
    window.dispatchEvent(new Event('online'))
  })
  expect(screen.getAllByRole('button', { name: /^Putar ayat/ })).toHaveLength(7)
})
