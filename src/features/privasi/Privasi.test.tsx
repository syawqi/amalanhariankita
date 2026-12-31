import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { aturAnalitik } from '../../lib/analitik'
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

afterEach(() => {
  aturAnalitik(true)
  localStorage.clear()
})

it('has one h1 and the eight sections in order', () => {
  tampil()
  expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Kebijakan privasi'])
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
    'Ringkasnya',
    'Data pemakaian',
    'Yang disimpan di perangkat Anda',
    'Lokasi',
    'Yang terhubung ke internet',
    'Anak-anak',
    'Perubahan',
    'Kontak',
  ])
})

it('says there is no account or ad, and that usage data goes to Google Analytics and can be turned off', () => {
  const { container } = tampil()
  const isi = bagian('Ringkasnya')
  expect(within(isi).getByText(/tidak memakai akun atau iklan/)).toBeInTheDocument()
  expect(within(isi).getByText(/data pemakaian tanpa nama Anda ke Google Analytics \(Firebase\)/)).toBeInTheDocument()
  expect(within(isi).getByText(/bisa dimatikan di bagian Data pemakaian/)).toBeInTheDocument()
  expect(container.textContent).not.toMatch(/tanpa pelacakan|skrip pelacak|tidak memakai[^.]*(analitik|pelacak|cookie)/i)
  expect(container.textContent).not.toMatch(/tidak mengumpulkan data|bukan dari pihak lain/i)
})

describe('usage data', () => {
  it.each([
    /halaman yang dibuka/i,
    /menyimpan bacaan atau surah ke amalan, dan ke daftar pagi atau petang/,
    /mencentang amalan/,
    /memutar suara ayat/,
    /aplikasi dipasang/,
    /jenis perangkat dan peramban/,
    /perkiraan negara atau kota dari alamat IP/,
    /bahasa dan ukuran layar perangkat/,
    /alamat halaman yang Anda buka sebelum aplikasi ini bila ada/,
    /kunjungan pertama, awal tiap kunjungan, dan lamanya aplikasi aktif/,
    /apa yang Anda simpan bisa disimpulkan/,
    /pengenal acak yang disimpan di perangkat ini/,
    /lokasi untuk jadwal salat dan kiblat/,
    /Yang tidak dikirim: [^.]*daftar amalan itu sendiri/,
    /bookmark/,
    /apa pun yang Anda ketik/,
    /Penerimanya Google/,
    /hanya untuk memutuskan apa yang perlu diperbaiki/,
    /Do Not Track atau Global Privacy Control/,
    /disimpan di perangkat ini dan berlaku saat itu juga/,
  ])('says %s', (frasa) => {
    tampil()
    expect(bagian('Data pemakaian').textContent).toMatch(frasa)
  })

  it('has a switch that shows its state, stores it, and can be turned back on', async () => {
    const { unmount } = tampil()
    const sakelar = within(bagian('Data pemakaian')).getByRole('button', { name: 'Kirim data pemakaian: hidup' })
    expect(sakelar).toHaveAttribute('aria-pressed', 'true')
    expect(sakelar).toHaveClass('tombol-kecil')
    await userEvent.click(sakelar)
    expect(sakelar).toHaveAccessibleName('Kirim data pemakaian: mati')
    expect(sakelar).toHaveAttribute('aria-pressed', 'false')
    expect(localStorage.getItem('aam:analitik')).toBe('"mati"')
    unmount()
    tampil()
    const lagi = screen.getByRole('button', { name: 'Kirim data pemakaian: mati' })
    await userEvent.click(lagi)
    expect(lagi).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('aam:analitik')).toBe('"hidup"')
  })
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
    /pilihan mengirim data pemakaian/i,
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

  it('says what Google Analytics keeps on the device', () => {
    tampil()
    const isi = within(bagian('Yang disimpan di perangkat Anda'))
    expect(isi.getByText(/cookie dan pengenal acak milik Google Analytics/)).toBeInTheDocument()
    expect(isi.getByText(/_ga dan _ga_/)).toBeInTheDocument()
  })
})

it('says location is used on the device only and may be refused', () => {
  tampil()
  const isi = bagian('Lokasi')
  expect(within(isi).getByText(/aplikasi tidak memasukkan lokasi Anda ke dalam permintaan jaringan/i)).toBeInTheDocument()
  expect(within(isi).getByText(/bukan dari lokasi yang Anda pilih atau dari GPS/)).toBeInTheDocument()
  expect(within(isi).getByText(/Alamat permintaan suara hanya berisi nomor surah dan ayat/)).toBeInTheDocument()
  expect(isi.textContent).not.toMatch(/Satu-satunya permintaan/)
  expect(within(isi).getByText(/hanya untuk menghitung waktu salat dan arah kiblat di perangkat Anda/)).toBeInTheDocument()
  expect(within(isi).getByText(/Koordinat tidak pernah dikirim ke server mana pun/)).toBeInTheDocument()
  expect(within(isi).getByText(/menolak izin lokasi dan memilih kota/)).toBeInTheDocument()
})

describe('what connects to the internet', () => {
  it('names the hosts the app contacts and what each sees', () => {
    tampil()
    const isi = bagian('Yang terhubung ke internet')
    expect(within(isi).getByText(/amalanhariankita\.web\.app/)).toBeInTheDocument()
    expect(within(isi).getByText(/Firebase Hosting/)).toBeInTheDocument()
    expect(within(isi).getByText(/verses\.quran\.com/)).toBeInTheDocument()
    expect(within(isi).getByText(/hanya saat Anda menekan tombol putar/)).toBeInTheDocument()
    expect(within(isi).getByText(/Aplikasi tidak menyimpan berkas suara/)).toBeInTheDocument()
    expect(within(isi).getAllByText(/alamat IP/).length).toBeGreaterThanOrEqual(3)
    for (const host of [
      'www.googletagmanager.com',
      'firebaseinstallations.googleapis.com',
      'firebase.googleapis.com',
      'www.google-analytics.com',
    ]) {
      expect(isi.textContent).toContain(host)
    }
    expect(isi.textContent).not.toMatch(/dua alamat/)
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
