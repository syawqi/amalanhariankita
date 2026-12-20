import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { pageRoutes } from '../../routes'
import { kontenTanggal, semuaKonten } from './konten'

function buka(alamat: string) {
  const router = createMemoryRouter(pageRoutes, { initialEntries: [alamat] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(new Date(2026, 11, 20, 7))
})

afterEach(() => {
  vi.useRealTimers()
})

it('lists past items newest first, grouped by month', () => {
  buka('/arsip')
  expect(screen.getByRole('heading', { level: 1, name: 'Arsip' })).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Desember 2026', 'November 2026'])
  const desember = screen.getByRole('list', { name: 'Desember 2026' })
  const tautan = within(desember).getAllByRole('link')
  expect(tautan[0]).toHaveAttribute('href', '/arsip/2026-12-20')
  expect(tautan[0]).toHaveTextContent('20 Desember 2026')
  expect(tautan[0]).toHaveTextContent('Ayat')
  expect(tautan[1]).toHaveAttribute('href', '/arsip/2026-12-19')
})

it('never lists an item dated after today', () => {
  buka('/arsip')
  const alamat = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '')
  expect(alamat.filter((a) => a.startsWith('/arsip/')).every((a) => a.slice('/arsip/'.length) <= '2026-12-20')).toBe(true)
  expect(alamat).not.toContain('/arsip/2026-12-21')
})

it('opens the full item from the list', async () => {
  const router = buka('/arsip')
  await userEvent.click(screen.getByRole('link', { name: /19 Desember 2026/ }))
  expect(router.state.location.pathname).toBe('/arsip/2026-12-19')
  const k = kontenTanggal(semuaKonten, '2026-12-19', '2026-12-20')
  expect(screen.getByRole('heading', { level: 1, name: 'Konten 19 Desember 2026' })).toBeInTheDocument()
  expect(screen.getByText(k?.terjemah ?? '')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Bagikan' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Kembali ke arsip' })).toHaveAttribute('href', '/arsip')
})

it.each(['2026-12-21', '2026-12-31', '2026-12-15', 'kemarin'])('does not show an item for %s', (tanggal) => {
  buka(`/arsip/${tanggal}`)
  expect(screen.getByRole('heading', { level: 1, name: 'Konten tidak ditemukan' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Bagikan' })).not.toBeInTheDocument()
  const masaDepan = semuaKonten.find((k) => k.tanggal === tanggal)
  if (masaDepan) expect(screen.queryByText(masaDepan.terjemah)).not.toBeInTheDocument()
})

it('lists both items of a day and opens the second at its own address', async () => {
  const router = buka('/arsip')
  const november = screen.getByRole('list', { name: 'November 2026' })
  const hari = within(november)
    .getAllByRole('link')
    .filter((a) => a.getAttribute('href')?.startsWith('/arsip/2026-11-30'))
  expect(hari.map((a) => a.getAttribute('href'))).toEqual(['/arsip/2026-11-30', '/arsip/2026-11-30/2'])
  await userEvent.click(hari[1])
  expect(router.state.location.pathname).toBe('/arsip/2026-11-30/2')
  expect(screen.getByText('Doa mohon istiqamah · Ali ‘Imran : 8', { exact: false })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: /Ada satu lagi untuk tanggal ini: HR\. Abu Daud/ }))
  expect(router.state.location.pathname).toBe('/arsip/2026-11-30')
})

it.each(['/arsip/2026-11-30/3', '/arsip/2026-11-30/0', '/arsip/2026-11-30/dua', '/arsip/2026-12-21/2', '/arsip/2026-12-21/1'])(
  'does not show an item at %s',
  (alamat) => {
    buka(alamat)
    expect(screen.getByRole('heading', { level: 1, name: 'Konten tidak ditemukan' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bagikan' })).not.toBeInTheDocument()
  },
)
