import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Tasbih } from './Tasbih'
import { semuaZikir, type Zikir } from './zikir'

const DAFTAR: Zikir[] = [
  { id: 'uji-seratus', kelompok: 'zikir', judul: 'Uji seratus', arab: '[arab seratus]', latin: 'latin seratus', arti: 'arti seratus', sumber: 'Sumber seratus', url: 'https://contoh.test/seratus', target: 100 },
  { id: 'uji-tanpa-target', kelompok: 'zikir', judul: 'Uji bebas', arab: '[arab bebas]', latin: 'latin bebas', arti: 'arti bebas', sumber: 'Sumber bebas', url: 'https://contoh.test/bebas', target: null },
]

function tampil(awal = '/tasbih', daftar = DAFTAR) {
  return render(
    <MemoryRouter initialEntries={[awal]}>
      <Tasbih daftar={daftar} />
    </MemoryRouter>,
  )
}

const tombolHitung = () => screen.getByRole('button', { name: /^Hitung,/ })

// Only the clock is faked: real timers keep userEvent working.
function mulaiWaktu(waktu: Date) {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(waktu)
}

const pencet = (kali: number) => {
  for (let i = 0; i < kali; i++) act(() => tombolHitung().click())
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'vibrate')
  localStorage.clear()
})

const SHOLAWAT: Zikir = {
  id: 'uji-sholawat', kelompok: 'sholawat', judul: 'Uji sholawat', arab: '[arab sholawat]', latin: 'latin sholawat', arti: 'arti sholawat', sumber: 'Sumber sholawat', url: 'https://contoh.test/sholawat', target: null,
}

describe('zikir only in the picker', () => {
  const pilihan = () => screen.getAllByRole('option').filter((o) => !(o as HTMLOptionElement).hidden).map((o) => o.textContent)

  it('lists free counting, then the zikir readings, never a sholawat', () => {
    tampil('/tasbih', [...DAFTAR, SHOLAWAT])
    expect(pilihan()).toEqual(['Hitung bebas', 'Uji seratus', 'Uji bebas'])
  })

  it('offers only free counting when the data has no zikir', () => {
    tampil('/tasbih', [SHOLAWAT])
    expect(pilihan()).toEqual(['Hitung bebas'])
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveDisplayValue('Hitung bebas')
  })

  it('lists the zikir of the app data, each with its text, source and the target its page states', async () => {
    tampil('/tasbih', semuaZikir)
    expect(pilihan()).toEqual(['Hitung bebas', 'Istighfar', 'Tasbih', 'Tahmid', 'Takbir', 'Tahlil', 'Sayyidul Istighfar'])
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Tasbih')
    expect(screen.getByText('Subhânallâh(i)')).toBeInTheDocument()
    expect(screen.getByText('Mahasuci Allah')).toBeInTheDocument()
    expect(screen.getByText('Target dari sumber: 33 kali')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /NU Online, Wirid Bakda Shalat Fardhu/ })).toHaveAttribute('href', 'https://quran.nu.or.id/wirid/wirid-harian/wirid-bakda-shalat-fardhu')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Istighfar')
    expect(screen.queryByText(/Target dari sumber/)).not.toBeInTheDocument()
  })

  it('still counts a sholawat opened from its link, with its text and source, and leads back to free counting', async () => {
    tampil('/tasbih?bacaan=uji-sholawat', [...DAFTAR, SHOLAWAT])
    expect(screen.getByText('[arab sholawat]')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sumber sholawat, membuka tab baru' })).toBeInTheDocument()
    expect(pilihan()).not.toContain('Uji sholawat')
    pencet(2)
    expect(tombolHitung()).toHaveAccessibleName('Hitung, Uji sholawat')
    expect(tombolHitung()).toHaveTextContent('2')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Hitung bebas')
    expect(screen.queryByText('[arab sholawat]')).not.toBeInTheDocument()
  })

  it('ignores a choice and count saved under a built-in count that no longer exists', () => {
    localStorage.setItem('aam:tasbih-terakhir', JSON.stringify(':tasbih'))
    localStorage.setItem('aam:tasbih', JSON.stringify({ ':tasbih': { zikir: ':tasbih', jumlah: 12, tanggal: '2026-12-20' } }))
    tampil()
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveDisplayValue('Uji seratus')
    expect(tombolHitung()).toHaveTextContent('0')
  })

  it('opens on free counting, without failing, when the saved choice and counts belong to readings no longer listed', () => {
    localStorage.setItem('aam:tasbih-terakhir', JSON.stringify('shalawat-badar'))
    localStorage.setItem('aam:tasbih', JSON.stringify({ 'shalawat-badar': { zikir: 'shalawat-badar', jumlah: 12, tanggal: '2026-12-20' } }))
    tampil('/tasbih', [SHOLAWAT])
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveDisplayValue('Hitung bebas')
    expect(tombolHitung()).toHaveTextContent('0')
  })
})

describe('counting freely', () => {
  it('counts freely when there are no readings', () => {
    tampil('/tasbih', [])
    expect(screen.getByRole('heading', { level: 1, name: 'Tasbih' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveDisplayValue('Hitung bebas')
    pencet(3)
    expect(tombolHitung()).toHaveAccessibleName('Hitung, Hitung bebas')
    expect(tombolHitung()).toHaveTextContent('3')
  })

  it('is the first choice in the picker', () => {
    tampil()
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Hitung bebas')
  })

  it('shows no text, no target and no source line', async () => {
    tampil()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Hitung bebas')
    expect(document.querySelector('[lang="ar"]')).toBeNull()
    expect(screen.queryByText(/Target dari sumber/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Sumber:/)).not.toBeInTheDocument()
    pencet(2)
    expect(tombolHitung()).toHaveTextContent('2')
  })

  it('keeps its own count apart from the readings', async () => {
    tampil()
    pencet(4)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Hitung bebas')
    expect(tombolHitung()).toHaveTextContent('0')
    pencet(1)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Uji seratus')
    expect(tombolHitung()).toHaveTextContent('4')
  })

  it('is remembered as the last choice', async () => {
    const { unmount } = tampil()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'Hitung bebas')
    pencet(1)
    unmount()
    tampil()
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveDisplayValue('Hitung bebas')
  })
})

describe('choosing the reading', () => {
  it('opens the one named in the link and shows its text above the counter', () => {
    tampil('/tasbih?bacaan=uji-tanpa-target')
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveValue('uji-tanpa-target')
    expect(screen.getByText('[arab bebas]')).toBeInTheDocument()
    expect(tombolHitung()).toHaveAccessibleName('Hitung, Uji bebas')
  })

  it('falls back to the last used reading when the id is unknown', () => {
    localStorage.setItem('aam:tasbih-terakhir', JSON.stringify('uji-tanpa-target'))
    tampil('/tasbih?bacaan=tidak-ada')
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveValue('uji-tanpa-target')
  })

  it('falls back to the first zikir with no link and nothing saved', () => {
    tampil()
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveValue('uji-seratus')
  })

  it('names each reading by its title in the list', () => {
    tampil()
    expect(screen.getByRole('option', { name: 'Uji bebas' })).toHaveValue('uji-tanpa-target')
  })

  it('keeps each reading its own count for today', async () => {
    const user = userEvent.setup()
    tampil()
    await user.click(tombolHitung())
    await user.click(tombolHitung())
    await user.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'uji-tanpa-target')
    expect(within(tombolHitung()).getByText('0')).toBeInTheDocument()
    await user.click(tombolHitung())
    await user.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'uji-seratus')
    expect(within(tombolHitung()).getByText('2')).toBeInTheDocument()
  })

  it('lets the picker override the link', async () => {
    const user = userEvent.setup()
    tampil('/tasbih?bacaan=uji-tanpa-target')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'uji-seratus')
    expect(screen.getByRole('combobox', { name: 'Bacaan' })).toHaveValue('uji-seratus')
  })
})

describe('counting', () => {
  it('counts with the keyboard', async () => {
    const user = userEvent.setup()
    tampil()
    tombolHitung().focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(within(tombolHitung()).getByText('2')).toBeInTheDocument()
  })

  it('ignores storage that has the wrong shape', () => {
    localStorage.setItem('aam:tasbih', JSON.stringify([1, 2]))
    tampil()
    expect(within(tombolHitung()).getByText('0')).toBeInTheDocument()
  })

  it('shows zero after midnight when the tab becomes visible', () => {
    mulaiWaktu(new Date(2026, 11, 20, 23, 59))
    tampil()
    pencet(3)
    expect(within(tombolHitung()).getByText('3')).toBeInTheDocument()
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 21, 0, 1))
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(within(tombolHitung()).getByText('0')).toBeInTheDocument()
  })
})

describe('target', () => {
  it('describes the target by its source', () => {
    tampil()
    expect(screen.getByText('Target dari sumber: 100 kali')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Sumber seratus/ })).toHaveAttribute('href', 'https://contoh.test/seratus')
  })

  it('has no target when the source gives none', () => {
    tampil('/tasbih?bacaan=uji-tanpa-target')
    expect(screen.queryByText(/Target dari sumber/)).not.toBeInTheDocument()
    pencet(3)
    expect(document.querySelector('.target')).toBeNull()
  })

  it('vibrates once when the target is reached, not on every tap after', () => {
    const getar = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: getar, configurable: true })
    localStorage.setItem('aam:tasbih', JSON.stringify({ 'uji-seratus': { zikir: 'uji-seratus', jumlah: 98, tanggal: new Date().toLocaleDateString('sv') } }))
    tampil()
    pencet(1)
    expect(getar).not.toHaveBeenCalled()
    pencet(1)
    expect(getar).toHaveBeenCalledTimes(1)
    pencet(2)
    expect(getar).toHaveBeenCalledTimes(1)
    expect(document.querySelector('.target')).toHaveTextContent('Sudah 102 dari 100')
  })

  it('works without navigator.vibrate', () => {
    localStorage.setItem('aam:tasbih', JSON.stringify({ 'uji-seratus': { zikir: 'uji-seratus', jumlah: 99, tanggal: new Date().toLocaleDateString('sv') } }))
    tampil()
    pencet(1)
    expect(document.querySelector('.target')).toHaveTextContent('Sudah 100 dari 100')
  })
})

describe('edge cases', () => {
  it('vibrates again when the target is reached again after Ulang', async () => {
    const getar = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: getar, configurable: true })
    const user = userEvent.setup()
    localStorage.setItem('aam:tasbih', JSON.stringify({ 'uji-seratus': { zikir: 'uji-seratus', jumlah: 99, tanggal: new Date().toLocaleDateString('sv') } }))
    tampil()
    await user.click(tombolHitung())
    expect(getar).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Ulang' }))
    await user.click(screen.getByRole('button', { name: 'Ya, ulang' }))
    for (let i = 0; i < 100; i++) await user.click(tombolHitung())
    expect(getar).toHaveBeenCalledTimes(2)
  })

  it('keeps counting when localStorage.setItem throws', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    const user = userEvent.setup()
    tampil()
    await user.click(tombolHitung())
    await user.click(tombolHitung())
    expect(within(tombolHitung()).getByText('2')).toBeInTheDocument()
  })
})

describe('live region', () => {
  const wilayah = () => document.querySelector('[aria-live="polite"]')

  it('announces at a calm rate and always announces the target', () => {
    mulaiWaktu(new Date(2026, 11, 20, 8))
    localStorage.setItem('aam:tasbih', JSON.stringify({ 'uji-seratus': { zikir: 'uji-seratus', jumlah: 96, tanggal: '2026-12-20' } }))
    tampil()
    pencet(1)
    expect(wilayah()).toHaveTextContent('Hitungan 97')
    pencet(1)
    expect(wilayah()).toHaveTextContent('Hitungan 97')
    act(() => vi.advanceTimersByTime(1000))
    expect(wilayah()).toHaveTextContent('Hitungan 98')
    pencet(2)
    expect(wilayah()).toHaveTextContent('Sudah 100 dari 100')
  })
})

describe('Ulang', () => {
  it('asks inline, resets on confirm, and returns focus to the counter', async () => {
    const user = userEvent.setup()
    tampil()
    await user.click(tombolHitung())
    await user.click(screen.getByRole('button', { name: 'Ulang' }))
    expect(screen.getByText('Ulang hitungan dari nol?')).toBeInTheDocument()
    expect(within(tombolHitung()).getByText('1')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ya, ulang' }))
    expect(within(tombolHitung()).getByText('0')).toBeInTheDocument()
    expect(tombolHitung()).toHaveFocus()
  })

  it('keeps the count on cancel and returns focus to the counter', async () => {
    const user = userEvent.setup()
    tampil()
    await user.click(tombolHitung())
    await user.click(screen.getByRole('button', { name: 'Ulang' }))
    await user.click(screen.getByRole('button', { name: 'Batal' }))
    expect(within(tombolHitung()).getByText('1')).toBeInTheDocument()
    expect(tombolHitung()).toHaveFocus()
  })
})

describe('a long reading above the counter', () => {
  const PANJANG: Zikir = { ...DAFTAR[1], id: 'uji-panjang', arab: '[arab panjang] '.repeat(20), latin: 'latin panjang', arti: 'arti panjang' }

  it('starts shortened, with its Latin and translation behind a toggle', async () => {
    const user = userEvent.setup()
    tampil('/tasbih', [PANJANG])
    const tombol = screen.getByRole('button', { name: 'Tampilkan seluruhnya' })
    expect(tombol).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('latin panjang')).not.toBeInTheDocument()
    await user.click(tombol)
    expect(screen.getByText('latin panjang')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ringkas' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows only the newly chosen reading after switching', async () => {
    const user = userEvent.setup()
    tampil('/tasbih', [PANJANG, DAFTAR[0]])
    await user.selectOptions(screen.getByRole('combobox', { name: 'Bacaan' }), 'uji-seratus')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.queryByText(/arab panjang/)).not.toBeInTheDocument()
  })

  it('shows a short reading whole, with no toggle', () => {
    tampil()
    expect(screen.getByText('latin seratus')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tampilkan seluruhnya' })).not.toBeInTheDocument()
  })
})
