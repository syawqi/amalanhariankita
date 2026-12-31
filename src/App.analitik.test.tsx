import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { catat } from './lib/analitik'
import { JUDUL_BERANDA } from './lib/situs'

vi.mock('./lib/analitik', () => ({ catat: vi.fn(), analitikHidup: () => true, aturAnalitik: vi.fn() }))

const halaman = () => vi.mocked(catat).mock.calls.filter(([nama]) => nama === 'page_view').map(([, param]) => param)
const isi = (page_path: string, page_title: string) => ({ page_path, page_title, page_location: window.location.origin + page_path })

beforeEach(() => vi.mocked(catat).mockClear())

it('reports the first page and then each route change, with the title the page set', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
  expect(halaman()).toEqual([isi('/', JUDUL_BERANDA), isi('/tasbih', 'Tasbih · Amalan Harian Kita')])
})

it('leaves the query of the address out', async () => {
  window.location.hash = '#/quran/1?ayat=3'
  render(<App />)
  await waitFor(() => expect(halaman()).toHaveLength(1))
  expect(halaman()[0]).toMatchObject({ page_path: '/quran/1', page_location: `${window.location.origin}/quran/1` })
})

it.each(['#/alamat-ketikan', '#/quran/999', '#/doa/tidak-ada', '#/arsip/bukan-tanggal'])(
  'reports %s as not found, never the typed address',
  (alamat) => {
    window.location.hash = alamat
    render(<App />)
    expect(halaman()).toHaveLength(1)
    expect(halaman()[0]).toMatchObject({ page_path: '/tidak-ditemukan' })
    expect(JSON.stringify(halaman()[0])).not.toMatch(/ketikan|999|tidak-ada|bukan-tanggal/)
  },
)
