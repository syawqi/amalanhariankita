import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { semuaBacaan, type Bacaan } from './bacaan'
import { BacaanDoa } from './BacaanDoa'
import { Doa } from './Doa'

const SHOLAWAT: Bacaan = {
  id: 'uji-sholawat',
  kelompok: 'sholawat',
  kategori: null,
  judul: 'Shalawat Uji',
  bagian: [{ arab: '[arab sholawat]', latin: 'latin sholawat', terjemah: 'terjemah sholawat', catatan: null }],
  sumber: 'NU Online',
  asal: { label: 'Kitab', teks: 'Uji karya Syekh Uji' },
  url: 'https://quran.nu.or.id/wirid/shalawat/uji',
  quran: null,
  target: null,
  tasbih: true,
}

const AYAT: Bacaan = {
  id: 'uji-ayat',
  kelompok: 'ayat',
  kategori: null,
  judul: 'Ayat Uji',
  bagian: [
    { arab: ' [arab 255] ', latin: ' latin 255 ', terjemah: ' terjemah 255 ', catatan: null, ayat: 255 },
    { arab: '[arab 256]', latin: 'latin 256', terjemah: 'terjemah 2561)', catatan: ' isi catatan kaki ', ayat: 256 },
  ],
  sumber: 'QS Al-Baqarah : 255–256',
  asal: null,
  url: null,
  quran: { surah: 2, ayat: [255, 256] },
  target: null,
  tasbih: false,
}

const DAFTAR = [SHOLAWAT, AYAT]

function tampil(alamat: string, daftar = DAFTAR) {
  return render(
    <MemoryRouter initialEntries={[alamat]}>
      <Routes>
        <Route path="/doa" element={<Doa daftar={daftar} />} />
        <Route path="/doa/:id" element={<BacaanDoa daftar={daftar} />} />
        <Route path="/tasbih" element={<p>layar tasbih</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const tab = () => within(screen.getByRole('navigation', { name: 'Kelompok bacaan' })).getAllByRole('link')

describe('list', () => {
  it('has one h1 and the four groups in order', () => {
    tampil('/doa')
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Doa'])
    expect(tab().map((t) => t.textContent)).toEqual(['Doa', 'Zikir', 'Sholawat', 'Ayat pilihan'])
    expect(tab()[3]).toHaveAttribute('href', '/doa?kelompok=ayat')
  })

  it('opens the first group that has entries and marks it current', () => {
    tampil('/doa')
    expect(screen.getByRole('link', { name: 'Sholawat' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Shalawat Uji' })).toHaveAttribute('href', '/doa/uji-sholawat')
    expect(screen.queryByRole('link', { name: /Ayat Uji/ })).not.toBeInTheDocument()
  })

  it('shows only the group named in the address', () => {
    tampil('/doa?kelompok=ayat')
    expect(screen.getByRole('link', { name: 'Ayat pilihan' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Ayat Uji/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Shalawat Uji' })).not.toBeInTheDocument()
  })

  it('switches group with a link, keyboard included', async () => {
    const user = userEvent.setup()
    tampil('/doa')
    screen.getByRole('link', { name: 'Ayat pilihan' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('link', { name: /Ayat Uji/ })).toBeInTheDocument()
  })

  it('says plainly when a group has no entries yet', () => {
    tampil('/doa?kelompok=zikir')
    expect(screen.getByText('Belum ada bacaan zikir.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('a group with categories', () => {
  const doa = (id: string, judul: string, kategori: string): Bacaan => ({ ...SHOLAWAT, id, judul, kelompok: 'doa', kategori, tasbih: false })
  const DAFTAR_DOA = [doa('a', 'Doa A', 'Pagi'), doa('b', 'Doa B', 'Malam'), doa('c', 'Doa C', 'Pagi')]

  it('lists each category under its own h2, keeping one h1', () => {
    tampil('/doa?kelompok=doa', DAFTAR_DOA)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Pagi', 'Malam'])
    expect(within(screen.getByRole('list', { name: 'Pagi' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['Doa A', 'Doa C'])
    expect(within(screen.getByRole('list', { name: 'Malam' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['Doa B'])
  })

  it('shows no category heading for a group without categories', () => {
    tampil('/doa?kelompok=sholawat')
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Sholawat' })).toBeInTheDocument()
  })
})

describe('search', () => {
  const doa = (id: string, judul: string, kategori: string | null, latin = '', terjemah = ''): Bacaan => ({
    ...SHOLAWAT,
    id,
    judul,
    kelompok: 'doa',
    kategori,
    tasbih: false,
    bagian: [{ arab: '[arab rahasia]', latin, terjemah, catatan: null }],
  })
  const ENAM = [
    doa('a', 'Doa Sebelum Tidur', 'Malam', 'Bismika', 'Dengan nama-Mu'),
    doa('b', 'Doa Bangun Tidur', 'Pagi', 'Alhamdulillah', 'Segala puji'),
    doa('c', 'Doa Sebelum Makan', 'Pagi', 'Allahumma barik', 'Berkahilah rezeki kami'),
    doa('d', 'Doa Sesudah Makan', 'Pagi', 'Alhamdulillahilladzi', 'Yang telah memberi kami makan'),
    doa('e', 'Doa Masuk Rumah', 'Rumah', 'Bismillahi walajna', 'Dengan nama Allah kami masuk'),
    doa('f', 'Doa Keluar Rumah', 'Rumah', 'Bismillahi tawakkaltu', 'Dengan nama Allah aku berserah'),
  ]
  const dicari = () => screen.queryByRole('searchbox')
  const judulTampil = () => screen.getAllByRole('link').map((a) => a.textContent).filter((t) => t?.startsWith('Doa '))

  it('shows no field for five entries and one field for six', () => {
    const { unmount } = tampil('/doa?kelompok=doa', ENAM.slice(0, 5))
    expect(dicari()).not.toBeInTheDocument()
    unmount()
    tampil('/doa?kelompok=doa', ENAM)
    expect(screen.getAllByRole('searchbox')).toHaveLength(1)
    expect(screen.getByLabelText('Cari doa')).toBe(dicari())
  })

  it('labels the field after the tab', () => {
    const zikir = ENAM.map((b) => ({ ...b, kelompok: 'zikir' as const, kategori: null }))
    tampil('/doa?kelompok=zikir', zikir)
    expect(screen.getByLabelText('Cari zikir')).toBeInTheDocument()
  })

  it('matches the title, the Latin text and the translation', async () => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    await user.type(screen.getByLabelText('Cari doa'), 'tidur')
    expect(judulTampil()).toEqual(['Doa Sebelum Tidur', 'Doa Bangun Tidur'])
    await user.clear(screen.getByLabelText('Cari doa'))
    await user.type(screen.getByLabelText('Cari doa'), 'barik')
    expect(judulTampil()).toEqual(['Doa Sebelum Makan'])
    await user.clear(screen.getByLabelText('Cari doa'))
    await user.type(screen.getByLabelText('Cari doa'), 'berserah')
    expect(judulTampil()).toEqual(['Doa Keluar Rumah'])
  })

  it('does not match the Arabic text', async () => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    await user.type(screen.getByLabelText('Cari doa'), 'rahasia')
    expect(judulTampil()).toEqual([])
  })

  it('hides a category heading with no match and keeps the others, announcing the count', async () => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Malam', 'Pagi', 'Rumah'])
    await user.type(screen.getByLabelText('Cari doa'), 'makan')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Pagi'])
    expect(screen.getByRole('status')).toHaveTextContent('2 bacaan ditemukan')
  })

  it('says plainly when nothing matches and clears with a button, returning focus to the field', async () => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    await user.type(screen.getByLabelText('Cari doa'), 'zzz')
    expect(screen.getByText('Tidak ada bacaan yang cocok dengan “zzz”.')).toHaveClass('kosong')
    // The visible sentence already says it; the status region stays empty so it is not read twice.
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hapus pencarian' }))
    expect(screen.getByLabelText('Cari doa')).toHaveValue('')
    expect(screen.getByLabelText('Cari doa')).toHaveFocus()
    expect(judulTampil()).toHaveLength(6)
  })

  it.each([
    ['Arabic letters', '\u0627\u0644\u0644\u0647'],
    ['punctuation', '?!'],
  ])('shows the whole list and announces nothing for a search of only %s', async (_jenis, kata) => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    await user.type(screen.getByLabelText('Cari doa'), kata)
    expect(judulTampil()).toHaveLength(6)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('keeps focus in the field while typing', async () => {
    const user = userEvent.setup()
    tampil('/doa?kelompok=doa', ENAM)
    await user.type(screen.getByLabelText('Cari doa'), 'tid')
    expect(screen.getByLabelText('Cari doa')).toHaveFocus()
  })

  it('clears the search when the tab changes', async () => {
    const user = userEvent.setup()
    const sholawat = ENAM.map((b) => ({ ...b, id: `s-${b.id}`, kelompok: 'sholawat' as const, kategori: null }))
    tampil('/doa?kelompok=doa', [...ENAM, ...sholawat])
    await user.type(screen.getByLabelText('Cari doa'), 'tidur')
    await user.click(screen.getByRole('link', { name: 'Sholawat' }))
    expect(screen.getByLabelText('Cari sholawat')).toHaveValue('')
    await user.click(screen.getByRole('link', { name: 'Doa' }))
    expect(screen.getByLabelText('Cari doa')).toHaveValue('')
  })
})

describe('the doa of the app data', () => {
  it('opens on the Doa group, listed under its five category headings', () => {
    tampil('/doa', semuaBacaan)
    expect(screen.getByRole('link', { name: 'Doa' })).toHaveAttribute('aria-current', 'page')
    const kategori = ['Keseharian', 'Rezeki', 'Kesehatan', 'Pernikahan & rumah tangga', 'Keselamatan']
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(kategori)
    expect(kategori.map((k) => within(screen.getByRole('list', { name: k })).getAllByRole('link').length)).toEqual([19, 9, 5, 6, 1])
  })

  it('shows a doa with its parts and source, without the tasbih button', () => {
    tampil('/doa/doa-mudah-raih-rezeki', semuaBacaan)
    expect(screen.getByRole('heading', { level: 1, name: 'Doa Mudah Raih Rezeki' })).toBeInTheDocument()
    expect(document.querySelectorAll('.doa-bagian')).toHaveLength(2)
    expect(screen.getByRole('link', { name: /NU Online, Doa Rezeki/ })).toHaveAttribute('href', 'https://quran.nu.or.id/doa/doa-rezeki/doa-mudah-raih-rezeki')
    expect(screen.queryByRole('link', { name: 'Hitung dengan tasbih' })).not.toBeInTheDocument()
  })
})

describe('doa selamat', () => {
  it('shows its text once and links to the NU Online Jabar page', () => {
    tampil('/doa/doa-selamat', semuaBacaan)
    expect(screen.getByRole('heading', { level: 1, name: 'Doa Selamat' })).toBeInTheDocument()
    expect(document.querySelectorAll('.doa-bagian')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /NU Online Jabar/ })).toHaveAttribute(
      'href',
      'https://jabar.nu.or.id/doa/kumpulan-doa-mohon-keselamatan-lengkap-arab-dan-artinya-FKTy6',
    )
  })
})

describe('the zikir of the app data', () => {
  it('lists the six readings in the Zikir group, each counted with the tasbih from its page', async () => {
    tampil('/doa?kelompok=zikir', semuaBacaan)
    const daftar = screen.getByRole('list', { name: 'Zikir' })
    expect(within(daftar).getAllByRole('link').map((a) => a.textContent)).toEqual(['Istighfar', 'Tasbih', 'Tahmid', 'Takbir', 'Tahlil', 'Sayyidul Istighfar'])
    await userEvent.click(within(daftar).getByRole('link', { name: 'Tahlil' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Tahlil' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hitung dengan tasbih' })).toHaveAttribute('href', '/tasbih?bacaan=tahlil')
  })
})

describe('an NU reading', () => {
  it('shows the text, its source and where the text comes from', () => {
    tampil('/doa/uji-sholawat')
    expect(screen.getByRole('heading', { level: 1, name: 'Shalawat Uji' })).toBeInTheDocument()
    expect(screen.getByText('[arab sholawat]')).toHaveAttribute('lang', 'ar')
    expect(screen.getByText('latin sholawat')).toBeInTheDocument()
    expect(screen.getByText('terjemah sholawat')).toBeInTheDocument()
    const sumber = screen.getByRole('link', { name: /NU Online/ })
    expect(sumber).toHaveAttribute('href', 'https://quran.nu.or.id/wirid/shalawat/uji')
    expect(sumber).toHaveAttribute('target', '_blank')
    expect(sumber).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText('Kitab: Uji karya Syekh Uji')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kembali ke daftar' })).toHaveAttribute('href', '/doa?kelompok=sholawat')
  })

  it('opens the tasbih with this reading selected', async () => {
    const user = userEvent.setup()
    tampil('/doa/uji-sholawat')
    const tautan = screen.getByRole('link', { name: 'Hitung dengan tasbih' })
    expect(tautan).toHaveAttribute('href', '/tasbih?bacaan=uji-sholawat')
    await user.click(tautan)
    expect(screen.getByText('layar tasbih')).toBeInTheDocument()
  })

  it('leaves out a Latin or translation line the page does not have', () => {
    tampil('/doa/uji-sholawat', [{ ...SHOLAWAT, bagian: [{ arab: '[arab saja]', latin: '', terjemah: '', catatan: null }] }])
    const arab = screen.getByText('[arab saja]')
    expect(arab.parentElement?.querySelectorAll('p')).toHaveLength(1)
  })
})

describe('an ayat reading', () => {
  it('shows each ayah trimmed, with its number, footnote, and the Kemenag credit', () => {
    tampil('/doa/uji-ayat')
    expect(screen.getByText('[arab 255]').textContent).toBe('[arab 255]')
    expect(screen.getByText('Ayat 256')).toBeInTheDocument()
    expect(screen.getAllByText('Catatan kaki')).toHaveLength(1)
    expect(screen.getByText('isi catatan kaki')).toBeInTheDocument()
    expect(screen.getByText('Sumber: QS Al-Baqarah : 255–256')).toBeInTheDocument()
    expect(screen.getByText("Teks dan terjemahan: Qur'an Kemenag (LPMQ)")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: "Buka di Al-Qur'an" })).toHaveAttribute('href', '/quran/2?ayat=255')
    expect(screen.queryByRole('link', { name: 'Hitung dengan tasbih' })).not.toBeInTheDocument()
  })
})

describe('a long reading', () => {
  const BAIT = Array.from({ length: 8 }, (_, i) => ({ arab: `[bait ${i + 1}] ${'x'.repeat(200)}`, latin: `latin ${i + 1}`, terjemah: `terjemah ${i + 1}`, catatan: null }))

  it('shows the first parts and the rest behind a button', async () => {
    const user = userEvent.setup()
    tampil('/doa/uji-sholawat', [{ ...SHOLAWAT, bagian: BAIT }])
    expect(screen.getByText('latin 4')).toBeInTheDocument()
    expect(screen.queryByText('latin 5')).not.toBeInTheDocument()
    const tombol = screen.getByRole('button', { name: 'Tampilkan seluruhnya' })
    expect(tombol).toHaveAttribute('aria-expanded', 'false')
    await user.click(tombol)
    expect(screen.getByText('latin 8')).toBeInTheDocument()
    expect(screen.getByText('latin 5').closest('[tabindex="-1"]')).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Tampilkan seluruhnya' })).not.toBeInTheDocument()
  })
})

it('says plainly when the address names no reading', () => {
  tampil('/doa/tidak-ada')
  expect(screen.getByRole('heading', { level: 1, name: 'Bacaan tidak ditemukan' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Kembali ke daftar' })).toHaveAttribute('href', '/doa')
})
