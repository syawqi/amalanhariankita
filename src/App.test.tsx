import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { JUDUL_BERANDA } from './lib/situs'

it('shows the five main navigation links', () => {
  render(<App />)
  const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
  expect(within(nav).getAllByRole('link').map(a => a.textContent)).toEqual(['Beranda', "Qur'an", 'Salat', 'Tasbih', 'Doa'])
})

it('marks the current section', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
  expect(screen.getByRole('link', { name: 'Tasbih' })).toHaveAttribute('aria-current', 'page')
})

it('skip link moves focus to the main content without changing the route', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
  await userEvent.click(screen.getByRole('link', { name: 'Lewati ke isi' }))
  expect(screen.getByRole('main')).toHaveFocus()
  expect(screen.getByRole('link', { name: 'Tasbih' })).toHaveAttribute('aria-current', 'page')
})

describe('credits and sources link', () => {
  it.each(['#/', '#/quran/1'])('is on %s and opens the credits page', async (alamat) => {
    window.location.hash = alamat
    render(<App />)
    const tautan = screen.getByRole('link', { name: /^Kredit dan sumber$/i })
    expect(tautan).not.toHaveAttribute('aria-current')
    await userEvent.click(tautan)
    expect(window.location.hash).toBe('#/tentang')
    expect(screen.getByRole('link', { name: /^Kredit dan sumber$/i })).toHaveAttribute('aria-current', 'page')
  })
})

it('puts the theme switch in the header, right before the credits link', () => {
  render(<App />)
  const kepala = screen.getByRole('banner')
  const kontrol = [...kepala.querySelectorAll('a, button')]
  expect(kontrol.map((k) => k.textContent?.trim())).toEqual(['Tema', 'Kredit dan Sumber'])
  expect(within(kepala).getByRole('button', { name: /^Tema: (terang|gelap)\. Ganti ke (gelap|terang)\.$/ })).toBe(kontrol[0])
})

describe('back control in the header', () => {
  afterEach(() => {
    window.location.hash = ''
  })

  it.each(['#/', '#/quran', '#/salat', '#/tasbih', '#/doa'])('is absent on the root %s', (alamat) => {
    window.location.hash = alamat
    render(<App />)
    expect(screen.queryByRole('link', { name: 'Kembali' })).not.toBeInTheDocument()
  })

  it.each([
    ['#/quran/1', '#/quran'],
    ['#/kiblat', '#/salat'],
    ['#/arsip', '#/'],
    ['#/arsip/2026-12-20', '#/arsip'],
    ['#/tentang', '#/'],
    ['#/privasi', '#/tentang'],
    ['#/tidak-ada', '#/'],
  ])('on %s is a link in the header to %s', (alamat, tujuan) => {
    window.location.hash = alamat
    render(<App />)
    const kepala = screen.getAllByRole('banner')[0]
    const kembali = within(kepala).getByRole('link', { name: 'Kembali' })
    expect(kembali).toHaveAttribute('href', tujuan)
  })

  it('comes first in the header, ahead of the theme switch and the credits link', () => {
    window.location.hash = '#/tentang'
    render(<App />)
    const kontrol = [...screen.getByRole('banner').querySelectorAll('a, button')]
    expect(kontrol.map((k) => k.textContent?.trim())).toEqual(['Kembali', 'Tema', 'Kredit dan Sumber'])
  })

  it('takes the visitor to the parent page, not out of the app', async () => {
    window.location.hash = '#/quran/1'
    render(<App />)
    await userEvent.click(screen.getByRole('link', { name: 'Kembali' }))
    expect(window.location.hash).toBe('#/quran')
    expect(screen.queryByRole('link', { name: 'Kembali' })).not.toBeInTheDocument()
  })
})

describe('scroll position on route change', () => {
  let posisi = 0
  const asli = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop')

  beforeEach(() => {
    posisi = 0
    Object.defineProperty(document.documentElement, 'scrollTop', {
      configurable: true,
      get: () => posisi,
      set: (v: number) => {
        posisi = v
      },
    })
  })

  afterEach(() => {
    Reflect.deleteProperty(document.documentElement, 'scrollTop')
    if (asli) Object.defineProperty(Element.prototype, 'scrollTop', asli)
  })

  it('returns to the top when another section opens', async () => {
    render(<App />)
    posisi = 640
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    expect(posisi).toBe(0)
  })

  it('leaves the position alone when the link names an ayah, so the reader can scroll to it', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    posisi = 640
    window.location.hash = '#/quran/2?ayat=7'
    await waitFor(() => expect(screen.getByRole('link', { name: "Qur'an" })).toHaveAttribute('aria-current', 'page'))
    expect(posisi).toBe(640)
  })
})

it('shows a not-found page with the navigation for an unknown address', async () => {
  window.location.hash = '#/apa-saja'
  render(<App />)
  expect(await screen.findByRole('heading', { level: 1, name: 'Halaman tidak ditemukan' })).toBeInTheDocument()
  expect(screen.getByRole('navigation', { name: 'Navigasi utama' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toHaveAttribute('href', '#/')
})

describe('route changes for screen readers', () => {
  it('names the tab after the page heading', async () => {
    render(<App />)
    await waitFor(() => expect(document.title).toBe(JUDUL_BERANDA))
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    expect(document.title).toBe('Tasbih · Amalan Harian Kita')
    await userEvent.click(screen.getByRole('link', { name: "Qur'an" }))
    expect(document.title).toBe("Baca Al-Qur'an · Amalan Harian Kita")
  })

  it('opens the privacy policy by its address, titled after its heading', async () => {
    window.location.hash = '#/privasi'
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'Kebijakan privasi' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Kebijakan privasi · Amalan Harian Kita'))
  })

  it('restores the search title when returning to Beranda', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    expect(document.title).toBe('Tasbih · Amalan Harian Kita')
    await userEvent.click(screen.getByRole('link', { name: 'Beranda' }))
    expect(document.title).toBe(JUDUL_BERANDA)
  })

  it('names an unknown address as not found', async () => {
    window.location.hash = '#/apa-saja'
    render(<App />)
    await waitFor(() => expect(document.title).toBe('Halaman tidak ditemukan · Amalan Harian Kita'))
  })

  it('moves focus to the new page heading, but not on first load', async () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus()
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Tasbih' })).toHaveFocus()
  })

  it('leaves focus to the reader when the link names an ayah', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
    window.location.hash = '#/quran/1?ayat=3'
    await waitFor(() => expect(screen.getByRole('link', { name: "Qur'an" })).toHaveAttribute('aria-current', 'page'))
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus()
  })
})
