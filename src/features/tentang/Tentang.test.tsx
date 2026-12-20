import { render, screen, within } from '@testing-library/react'
import { CATATAN_SELISIH_JADWAL } from '../../lib/catatan-jadwal'
import { Tentang } from './Tentang'

function tampil() {
  return render(<Tentang />)
}

const bagian = (nama: string) => screen.getByRole('heading', { level: 2, name: nama })

it('has one h1 and the sections in order', () => {
  tampil()
  expect(screen.getAllByRole('heading', { level: 1 }).map(h => h.textContent)).toEqual(['Kredit dan sumber'])
  expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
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
  expect(screen.getByText('Qari: Mishary Rashid Alafasy · Audio: Quran Foundation (Quran.com)')).toBeInTheDocument()
  expect(screen.getByText(/Izin tertulis dari LPMQ belum ada; permohonannya sedang disiapkan\./)).toBeInTheDocument()
  expect(screen.queryByText(/sedang diurus/)).not.toBeInTheDocument()
  expect(screen.getByText(/Teks tidak diubah/)).toBeInTheDocument()
})

it('keeps the one-sentence caveat from the Salat page', () => {
  tampil()
  expect(screen.getByText(CATATAN_SELISIH_JADWAL)).toBeInTheDocument()
})

it('opens every external link safely in a new tab', () => {
  tampil()
  const luar = screen.getAllByRole('link')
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

it('states privacy, and that a mistake can be reported', () => {
  tampil()
  expect(within(screen.getByText(/tidak memakai akun, iklan, analitik, atau pelacakan/).parentElement!).getByText(/hapus data situs/)).toBeInTheDocument()
  expect(screen.getByText(/surah yang Anda simpan untuk dibaca tanpa internet/)).toBeInTheDocument()
  expect(bagian('Tanpa biaya')).toBeInTheDocument()
  expect(screen.getByText(/gratis dan nirlaba/)).toBeInTheDocument()
  expect(screen.getByText(/Bila ada teks yang keliru, kabari lewat Instagram/)).toBeInTheDocument()
})

it('names where the Doa menu takes its text from', () => {
  tampil()
  expect(screen.getByText(/^Doa, zikir, dan sholawat di menu Doa disalin dari NU Online/)).toBeInTheDocument()
  expect(screen.getByText("Ayat pilihan di menu Doa diambil dari data Qur'an Kemenag di atas.")).toBeInTheDocument()
})
