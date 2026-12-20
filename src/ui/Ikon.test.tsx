import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, vi } from 'vitest'
import App from '../App'
import { ambilSurah, type SurahFile } from '../features/quran/data'
import { pageRoutes } from '../routes'
import surah1 from '../../public/quran-kemenag/1.json'
import { Ikon } from './Ikon'
import { IKON, SEMUA_IKON } from './ikon-data'

vi.mock('../features/quran/data', async (asli) => ({
  ...(await asli<typeof import('../features/quran/data')>()),
  ambilSurah: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(ambilSurah).mockReset().mockResolvedValue(surah1 as SurahFile)
})

it('renders every named icon as a decorative svg with drawable content', () => {
  for (const nama of SEMUA_IKON) {
    const { container, unmount } = render(<Ikon nama={nama} />)
    const svg = container.querySelector('svg')!
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
    expect(svg.querySelectorAll('path, circle, rect, line, polyline, ellipse').length).toBeGreaterThan(0)
    unmount()
  }
})

it('draws at the requested size on the same 24-unit grid', () => {
  const { container } = render(<Ikon nama="quran" ukuran={48} />)
  const svg = container.querySelector('svg')!
  expect(svg).toHaveAttribute('width', '48')
  expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
})

it('has no two icons with identical path data', () => {
  const data = SEMUA_IKON.map((nama) => JSON.stringify(IKON[nama]))
  expect(new Set(data).size).toBe(data.length)
})

it('keeps the five navigation labels as the accessible names', () => {
  render(<App />)
  const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
  for (const label of ['Beranda', "Qur'an", 'Salat', 'Tasbih', 'Doa']) {
    expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument()
  }
})

it('gives every icon-only button an accessible name', async () => {
  const router = createMemoryRouter(pageRoutes, { initialEntries: ['/quran/1'] })
  render(<RouterProvider router={router} />)
  await screen.findAllByRole('article')
  for (const tombol of screen.getAllByRole('button')) {
    expect(tombol).toHaveAccessibleName(/\S/)
  }
})
