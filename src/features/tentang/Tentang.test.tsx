import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { CATATAN_SELISIH_JADWAL } from '../../lib/catatan-jadwal'
import { VERSI_APLIKASI } from '../../lib/versi'
import { Tentang } from './Tentang'

function tampil() {
  return render(
    <MemoryRouter>
      <Tentang />
    </MemoryRouter>,
  )
}

const bagian = (nama: string) => screen.getByRole('heading', { level: 2, name: nama })

it('has one h1 and the sections in order', () => {
  tampil()
  expect(screen.getAllByRole('heading', { level: 1 }).map(h => h.textContent)).toEqual(['Kredit dan sumber'])
  expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
    'Persembahan',
    "Al-Qur'an",
    'Audio',
    'Doa, zikir, dan sholawat',
    'Konten harian',
    'Jadwal salat dan kiblat',
    'Daftar kota',
    'Huruf',
    'Ikon',
    'Privasi',
    'Tanpa biaya',
  ])
})

it('gives the exact credit lines and the honest LPMQ status', () => {
  tampil()
  expect(screen.getByText("Teks dan terjemahan: Qur'an Kemenag (LPMQ).")).toBeInTheDocument()
  expect(screen.getByText('Qari: Abdurrahman as-Sudais · Audio: Quran Foundation (Quran.com)')).toBeInTheDocument()
  expect(screen.getByText(/Izin tertulis dari LPMQ belum ada\./)).toBeInTheDocument()
  expect(screen.queryByText(/sedang disiapkan/)).not.toBeInTheDocument()
  expect(screen.queryByText(/sedang diurus/)).not.toBeInTheDocument()
  expect(screen.getByText(/Teks tidak diubah/)).toBeInTheDocument()
})

it('keeps the one-sentence caveat from the Salat page', () => {
  tampil()
  expect(screen.getByText(CATATAN_SELISIH_JADWAL)).toBeInTheDocument()
})

it('opens every external link safely in a new tab', () => {
  tampil()
  const luar = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('http'))
  expect(luar.length).toBeGreaterThanOrEqual(10)
  for (const tautan of luar) {
    expect(tautan).toHaveAttribute('target', '_blank')
    expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

it('links each source to its public address', () => {
  tampil()
  // Every external link tells a screen reader that it opens a new tab.
  const alamat = (nama: string) => screen.getAllByRole('link', { name: `${nama}, membuka tab baru` })[0].getAttribute('href')
  expect(alamat('quran.nu.or.id')).toBe('https://quran.nu.or.id/')
  expect(alamat('hadits.nu.or.id')).toBe('https://hadits.nu.or.id/')
  expect(alamat('jabar.nu.or.id')).toBe('https://jabar.nu.or.id/')
  expect(alamat('Quran Foundation')).toBe('https://quran.foundation/')
  expect(alamat('adhan')).toBe('https://github.com/batoulapps/adhan-js')
  expect(alamat('Wikidata')).toBe('https://www.wikidata.org/')
  expect(alamat('@ayatayat_motivasi')).toBe('https://www.instagram.com/ayatayat_motivasi/')
  expect(alamat('dyazincahya/quran-json-kemenag')).toBe('https://github.com/dyazincahya/quran-json-kemenag')
})

it('links Instagram only, never Facebook', () => {
  tampil()
  expect(screen.queryByText(/facebook/i)).not.toBeInTheDocument()
  expect(document.querySelector('a[href*="facebook"]')).toBeNull()
})

it('makes no claim of approval or certification', () => {
  const { container } = tampil()
  expect(container.textContent).not.toMatch(/disetujui|terverifikasi|bersertifikat|disahkan/i)
})

it('summarises privacy in one sentence that points to the policy, and says a mistake can be reported', () => {
  tampil()
  const ringkas = screen.getByText(/tidak memakai akun atau iklan/)
  expect(ringkas.textContent).toMatch(/mengirim data pemakaian ke Google Analytics, yang bisa Anda matikan/)
  expect(ringkas.textContent).not.toMatch(/pelacakan|tetap di perangkat/)
  expect(within(ringkas).getByRole('link', { name: 'Kebijakan privasi' })).toHaveAttribute('href', '/privasi')
  expect(screen.getAllByRole('link', { name: 'Kebijakan privasi' })).toHaveLength(1)
  expect(bagian('Privasi').nextElementSibling).toBe(ringkas)
  expect(bagian('Privasi').nextElementSibling?.nextElementSibling?.tagName).toBe('H2')
  expect(bagian('Tanpa biaya')).toBeInTheDocument()
  expect(screen.getByText(/gratis dan nirlaba/)).toBeInTheDocument()
  expect(screen.getByText(/Bila ada teks yang keliru, kabari lewat Instagram/)).toBeInTheDocument()
})

it('leaves the dedication list free of the prose list styling', () => {
  const { container } = tampil()
  expect(container.querySelector('.persembahan-nama')).not.toHaveClass('daftar-teks')
})

it('names where the Doa menu takes its text from', () => {
  tampil()
  const asal = screen.getByText(/^Doa, zikir, dan sholawat di menu Doa disalin dari NU Online/)
  expect(asal.textContent).toMatch(/NU Online Jabar/)
  expect(screen.getByText("Ayat pilihan di menu Doa diambil dari data Qur'an Kemenag di atas.")).toBeInTheDocument()
})

describe('the dedication', () => {
  const NAMA = [
    'H M Ridwan',
    'Hj Saariah',
    'H Herman Bin Amir',
    'Hj Masitah Binti Alan',
    'Hj Sri Isnayanti Binti H Herman',
    'Abdul Rahman Bin H M Ridwan',
    'Abdul Karim Bin H M Ridwan',
    'Irniyansyah Bin H Herman',
    'Abdul Kanip Bin Mahmud',
    'Salbiah Binti Marmo',
    'Siti Komariah Binti M Udin',
    'Ratna Ningsih Binti M Udin',
    'Santoro Atmoju Bin Marsup',
    'Nunuk Siti Rohani Binti Arjo Boiran',
  ]

  it('opens the page, before the introduction, with the twelve names in the order the owner gave them', () => {
    const { container } = tampil()
    const judul = bagian('Persembahan')
    expect(screen.getAllByRole('heading', { level: 2 })[0]).toBe(judul)
    expect(container.querySelector('h1')?.nextElementSibling?.firstElementChild).toBe(judul)
    const pembuka = screen.getByText('Aplikasi ini dipersembahkan untuk almarhum dan almarhumah:')
    expect(judul.nextElementSibling).toBe(pembuka)
    const pengantar = screen.getByText(/^Halaman ini menyebut asal setiap bahan/)
    expect(pembuka.compareDocumentPosition(pengantar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(screen.getByRole('list', { name: 'Nama yang didoakan' })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(NAMA)
    expect(screen.getByText('serta kaum muslimin dan muslimat yang telah mendahului kita.')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Semoga Allah mengampuni mereka, merahmati mereka, melapangkan kubur mereka, dan menempatkan mereka di tempat terbaik di sisi-Nya.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Semoga setiap bacaan di aplikasi ini menjadi kebaikan bagi mereka.')).toBeInTheDocument()
  })

  it('ends with the link to the doa for both parents in the Doa menu', () => {
    tampil()
    const tautan = screen.getByRole('link', { name: 'Doa untuk kedua orang tua' })
    expect(tautan).toHaveAttribute('href', '/doa/doa-untuk-kedua-orang-tua')
    expect(tautan.parentElement?.nextElementSibling).toBeNull()
    expect(tautan.closest('section')?.nextElementSibling).toBe(screen.getByText(/^Halaman ini menyebut asal setiap bahan/))
  })
})

it('ends with the app version', () => {
  const { container } = tampil()
  const terakhir = container.querySelector('.tentang')?.lastElementChild
  expect(terakhir).toHaveTextContent(`Versi ${VERSI_APLIKASI}`)
  expect(terakhir?.textContent).toBe(`Versi ${VERSI_APLIKASI}`)
})
