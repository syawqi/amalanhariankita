import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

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
