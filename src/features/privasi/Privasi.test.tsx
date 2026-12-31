import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { URL_INSTAGRAM } from '../../lib/instagram'
import { Privasi } from './Privasi'

function tampil() {
  return render(
    <MemoryRouter>
      <Privasi />
    </MemoryRouter>,
  )
}

const bagian = (nama: string) => screen.getByRole('heading', { level: 2, name: nama }).parentElement!

it('has one h1 and the seven sections in order', () => {
  tampil()
  expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Kebijakan privasi'])
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
    'Ringkasnya',
    'Yang disimpan di perangkat Anda',
    'Lokasi',
    'Yang terhubung ke internet',
    'Anak-anak',
    'Perubahan',
    'Kontak',
  ])
})

it('says there is no account, ad, analytics or tracking script', () => {
  tampil()
  expect(within(bagian('Ringkasnya')).getByText(/tidak memakai akun, iklan, analitik, atau skrip pelacak/)).toBeInTheDocument()
})

describe('what stays on the device', () => {
  it.each([
    /nama kota atau "Lokasi saya", garis lintang, garis bujur, dan zona waktu/,
    /dibulatkan sampai empat angka di belakang koma/,
    /nomor surah dan ayat terakhir yang Anda baca/i,
    /penanda ayat/i,
    /tampilkan Latin, tampilkan terjemahan, dan ukuran huruf Arab/,
    /hitungan tasbih/i,
    /bacaan tasbih terakhir/,
    /tema terang atau gelap/i,
    /menutup ajakan memasang aplikasi/,
    /surah yang pernah Anda buka/,
    /berkas aplikasi/i,
    /daftar amalan pagi dan petang yang Anda simpan/i,
    /centang amalan yang sudah dibaca hari ini/i,
  ])('names %s', (frasa) => {
    tampil()
    expect(within(bagian('Yang disimpan di perangkat Anda')).getByText(frasa)).toBeInTheDocument()
  })

  it('says how to delete it and which controls remove a part', () => {
    tampil()
    const isi = bagian('Yang disimpan di perangkat Anda')
    expect(within(isi).queryByText(/Android/)).not.toBeInTheDocument()
    expect(within(isi).getByText(/hapus data situs amalanhariankita\.web\.app/)).toBeInTheDocument()
    expect(within(isi).getByText(/tombol Ulang di Tasbih/)).toBeInTheDocument()
    expect(within(isi).getByText(/tombol Lepas di Amalan saya, atau tombol Pagi dan Petang/)).toBeInTheDocument()
    expect(within(isi).getByText(/Tidak ada tombol untuk menghapus semuanya sekaligus/)).toBeInTheDocument()
  })
})

it('says location is used on the device only and may be refused', () => {
  tampil()
  const isi = bagian('Lokasi')
  expect(within(isi).getByText(/Permintaan jaringan dari aplikasi hanya ke dua alamat yang disebut di bawah/)).toBeInTheDocument()
  expect(within(isi).getByText(/Alamat permintaan suara hanya berisi nomor surah dan ayat/)).toBeInTheDocument()
  expect(isi.textContent).not.toMatch(/Satu-satunya permintaan/)
  expect(within(isi).getByText(/hanya untuk menghitung waktu salat dan arah kiblat di perangkat Anda/)).toBeInTheDocument()
  expect(within(isi).getByText(/Koordinat tidak pernah dikirim ke server mana pun/)).toBeInTheDocument()
  expect(within(isi).getByText(/menolak izin lokasi dan memilih kota/)).toBeInTheDocument()
})

describe('what connects to the internet', () => {
  it('names the two hosts the app contacts and what each sees', () => {
    tampil()
    const isi = bagian('Yang terhubung ke internet')
    expect(within(isi).getByText(/amalanhariankita\.web\.app/)).toBeInTheDocument()
    expect(within(isi).getByText(/Firebase Hosting/)).toBeInTheDocument()
    expect(within(isi).getByText(/verses\.quran\.com/)).toBeInTheDocument()
    expect(within(isi).getByText(/hanya saat Anda menekan tombol putar/)).toBeInTheDocument()
    expect(within(isi).getByText(/Aplikasi tidak menyimpan berkas suara/)).toBeInTheDocument()
    expect(within(isi).getAllByText(/alamat IP/).length).toBeGreaterThanOrEqual(2)
  })

  it('lists the sites that are only links', () => {
    tampil()
    const isi = bagian('Yang terhubung ke internet')
    expect(within(isi).getByText(/Hanya tautan yang Anda buka sendiri/)).toBeInTheDocument()
    expect(within(isi).getByRole('link', { name: /instagram\.com\/ayatayat_motivasi/ })).toHaveAttribute('href', URL_INSTAGRAM)
    expect(within(isi).getByText(/quran\.nu\.or\.id, hadits\.nu\.or\.id, jabar\.nu\.or\.id,/)).toBeInTheDocument()
  })
})

it('states the policy date and where changes appear', () => {
  tampil()
  expect(within(bagian('Perubahan')).getByText(/Berlaku sejak 1 Januari 2027/)).toBeInTheDocument()
  expect(within(bagian('Perubahan')).getByText(/diperbarui di halaman ini/)).toBeInTheDocument()
})

it('gives the Instagram account as the contact, and no email address', () => {
  const { container } = tampil()
  const tautan = within(bagian('Kontak')).getByRole('link', { name: '@ayatayat_motivasi, membuka tab baru' })
  expect(tautan).toHaveAttribute('href', URL_INSTAGRAM)
  expect(container.textContent).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}|mailto:/i)
})

it('opens every external link safely in a new tab', () => {
  tampil()
  const luar = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('http'))
  expect(luar.length).toBeGreaterThanOrEqual(2)
  for (const tautan of luar) {
    expect(tautan).toHaveAttribute('target', '_blank')
    expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

it('has no em dash', () => {
  const { container } = tampil()
  expect(container.textContent).not.toContain('\u2014')
})
