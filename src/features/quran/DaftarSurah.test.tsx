import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { pageRoutes } from '../../routes'
import { jumlahTersimpan, unduhSemua } from './data'
import { ubahBookmark } from './penanda'

vi.mock('./data', async (asli) => ({
  ...(await asli<typeof import('./data')>()),
  jumlahTersimpan: vi.fn(),
  unduhSemua: vi.fn(),
}))

const jumlahMock = vi.mocked(jumlahTersimpan)
const unduhMock = vi.mocked(unduhSemua)

function tampilkan() {
  const router = createMemoryRouter(pageRoutes, { initialEntries: ['/quran'] })
  return render(<RouterProvider router={router} />)
}

beforeEach(() => {
  localStorage.clear()
  jumlahMock.mockReset().mockResolvedValue(0)
  unduhMock.mockReset().mockResolvedValue('selesai')
})

it('lists all 114 surahs with meaning, ayah count, and place', async () => {
  tampilkan()
  const daftar = screen.getByRole('list', { name: 'Daftar surah' })
  const baris = within(daftar).getAllByRole('listitem')
  expect(baris).toHaveLength(114)
  expect(baris[1]).toHaveTextContent('Al-Baqarah')
  expect(baris[1]).toHaveTextContent('Sapi')
  expect(baris[1]).toHaveTextContent('286 ayat')
  expect(baris[1]).toHaveTextContent('Madaniyah')
  expect(within(baris[1]).getByRole('link')).toHaveAttribute('href', '/quran/2')
  expect(await screen.findByRole('button', { name: 'Unduh untuk luring' })).toBeInTheDocument()
})

it('filters the surah list by name, ignoring case and hyphens', async () => {
  tampilkan()
  await userEvent.type(screen.getByLabelText('Cari surah'), 'al baqarah')
  const baris = within(screen.getByRole('list', { name: 'Daftar surah' })).getAllByRole('listitem')
  expect(baris).toHaveLength(1)
  expect(baris[0]).toHaveTextContent('Al-Baqarah')
})

it('says so when no surah matches the search', async () => {
  tampilkan()
  await userEvent.type(screen.getByLabelText('Cari surah'), 'zzz')
  expect(screen.queryByRole('list', { name: 'Daftar surah' })).not.toBeInTheDocument()
  expect(screen.getByText('Tidak ada surah yang cocok dengan “zzz”.')).toBeInTheDocument()
})

it('shows the download size, progress, and a finished state', async () => {
  let lapor: (selesai: number, total: number) => void = () => {}
  let tuntas: () => void = () => {}
  unduhMock.mockImplementation((onMaju) => {
    lapor = onMaju
    return new Promise((r) => (tuntas = () => r('selesai')))
  })
  tampilkan()
  expect(await screen.findByText(/3,4 MB/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Unduh untuk luring' }))
  lapor(40, 114)
  expect(await screen.findByText('40 dari 114')).toBeInTheDocument()
  jumlahMock.mockResolvedValue(114)
  lapor(114, 114)
  tuntas()
  expect(await screen.findByText('Semua 114 surah sudah tersimpan di perangkat ini.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Unduh untuk luring' })).not.toBeInTheDocument()
})

it('offers a retry when the download stops', async () => {
  unduhMock.mockRejectedValueOnce(new Error('luring'))
  tampilkan()
  await userEvent.click(await screen.findByRole('button', { name: 'Unduh untuk luring' }))
  expect(await screen.findByText(/Unduhan terhenti karena koneksi terputus/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
  expect(unduhMock).toHaveBeenCalledTimes(2)
})

it('does not blame the connection when a downloaded file is bad', async () => {
  unduhMock.mockRejectedValueOnce(new Error('rusak'))
  tampilkan()
  await userEvent.click(await screen.findByRole('button', { name: 'Unduh untuk luring' }))
  expect(await screen.findByText(/Unduhan terhenti karena ada berkas surah yang tidak bisa dibaca/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument()
})

it('says the device cannot store the Quran when the browser has no Cache Storage', async () => {
  unduhMock.mockResolvedValue('tidak-bisa')
  tampilkan()
  await userEvent.click(await screen.findByRole('button', { name: 'Unduh untuk luring' }))
  expect(await screen.findByText('Peramban ini tidak bisa menyimpan Al-Qur’an untuk dibaca tanpa internet.')).toBeInTheDocument()
  expect(jumlahMock).toHaveBeenCalledTimes(1)
})

it('says the device cannot store the Quran when the download resolves but nothing was kept', async () => {
  tampilkan()
  await userEvent.click(await screen.findByRole('button', { name: 'Unduh untuk luring' }))
  expect(await screen.findByText('Peramban ini tidak bisa menyimpan Al-Qur’an untuk dibaca tanpa internet.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Coba lagi' })).not.toBeInTheDocument()
  expect(screen.queryByText(/sudah tersimpan/)).not.toBeInTheDocument()
})

it('hides the download button when every surah is already stored', async () => {
  jumlahMock.mockResolvedValue(114)
  tampilkan()
  await vi.waitFor(() => expect(jumlahMock).toHaveBeenCalled())
  await new Promise((r) => setTimeout(r, 0))
  expect(screen.queryByRole('button', { name: 'Unduh untuk luring' })).not.toBeInTheDocument()
})

it('offers to continue from the last-read ayah, and nothing when there is none', async () => {
  const pertama = tampilkan()
  expect(screen.queryByRole('link', { name: /Lanjutkan membaca/ })).not.toBeInTheDocument()
  pertama.unmount()

  localStorage.setItem('aam:quran:terakhir', JSON.stringify({ surah: 18, ayat: 40 }))
  tampilkan()
  expect(screen.getByRole('link', { name: 'Lanjutkan membaca Al-Kahf, ayat 40' })).toHaveAttribute('href', '/quran/18?ayat=40')
})

it('lists bookmarked ayahs with links to them, and nothing when there are none', async () => {
  const pertama = tampilkan()
  expect(screen.queryByRole('heading', { name: 'Bookmark' })).not.toBeInTheDocument()
  pertama.unmount()

  ubahBookmark(2, 255)
  tampilkan()
  const bagian = screen.getByRole('region', { name: 'Bookmark' })
  expect(within(bagian).getByRole('link', { name: 'Al-Baqarah, ayat 255' })).toHaveAttribute('href', '/quran/2?ayat=255')
})
