import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { catat } from '../../lib/analitik'
import { Pasang } from './Pasang'

vi.mock('../../lib/analitik', () => ({ catat: vi.fn() }))

const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const INSTAGRAM_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.0'

function aturUa(ua: string) {
  Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true })
}

function kirimPeristiwaPasang() {
  const prompt = vi.fn().mockResolvedValue(undefined)
  const peristiwa = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
  act(() => {
    window.dispatchEvent(peristiwa)
  })
  return { prompt, peristiwa }
}

afterEach(() => {
  for (const kunci of ['userAgent', 'maxTouchPoints', 'standalone']) Reflect.deleteProperty(navigator, kunci)
  Reflect.deleteProperty(window, 'matchMedia')
  localStorage.clear()
})

describe('Chrome and Android', () => {
  it('shows no button until beforeinstallprompt fires', () => {
    render(<Pasang diBeranda />)
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
    kirimPeristiwaPasang()
    expect(screen.getByRole('button', { name: 'Pasang aplikasi' })).toBeInTheDocument()
  })

  it('stops the browser mini-bar and calls prompt() on click, then hides the button', async () => {
    render(<Pasang diBeranda />)
    const { prompt, peristiwa } = kirimPeristiwaPasang()
    expect(peristiwa.defaultPrevented).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Pasang aplikasi' }))
    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })

  it('hides quietly when prompt() rejects', async () => {
    render(<Pasang diBeranda />)
    const { prompt } = kirimPeristiwaPasang()
    prompt.mockRejectedValue(new Error('ditolak'))
    await userEvent.click(screen.getByRole('button', { name: 'Pasang aplikasi' }))
    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })

  it('hides after appinstalled', () => {
    render(<Pasang diBeranda />)
    kirimPeristiwaPasang()
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })

  it('reports an install once, when the browser says it happened', () => {
    vi.mocked(catat).mockClear()
    render(<Pasang diBeranda={false} />)
    kirimPeristiwaPasang()
    expect(catat).not.toHaveBeenCalled()
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(vi.mocked(catat).mock.calls).toEqual([['pasang_aplikasi']])
  })

  it('stays hidden in standalone display mode', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
    render(<Pasang diBeranda />)
    kirimPeristiwaPasang()
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })

  it('renders nothing away from the home screen, but keeps the event for later', () => {
    const { rerender } = render(<Pasang diBeranda={false} />)
    kirimPeristiwaPasang()
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
    rerender(<Pasang diBeranda />)
    expect(screen.getByRole('button', { name: 'Pasang aplikasi' })).toBeInTheDocument()
  })
})

describe('iOS', () => {
  it('names the three controls in Safari', () => {
    aturUa(SAFARI_IPHONE)
    render(<Pasang diBeranda />)
    const langkah = screen.getAllByRole('listitem').map(li => li.textContent)
    expect(langkah).toEqual([
      'Ketuk Bagikan di bilah Safari.',
      'Pilih Tambahkan ke Layar Utama.',
      'Ketuk Tambah.',
    ])
  })

  it('asks to open Safari first inside the Instagram browser', () => {
    aturUa(INSTAGRAM_IPHONE)
    render(<Pasang diBeranda />)
    expect(screen.getByText(/buka halaman ini di Safari dulu/)).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('shows nothing when already added to the home screen', () => {
    aturUa(SAFARI_IPHONE)
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true })
    render(<Pasang diBeranda />)
    expect(screen.queryByRole('region', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })
})

describe('dismissal', () => {
  it('is remembered under aam:pasang:tutup', async () => {
    aturUa(SAFARI_IPHONE)
    const { unmount } = render(<Pasang diBeranda />)
    await userEvent.click(screen.getByRole('button', { name: 'Tutup ajakan memasang' }))
    expect(screen.queryByRole('region', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
    expect(localStorage.getItem('aam:pasang:tutup')).toBe('true')
    unmount()
    render(<Pasang diBeranda />)
    expect(screen.queryByRole('region', { name: 'Pasang aplikasi' })).not.toBeInTheDocument()
  })

  it.each(['"ya"', '1', '{"a":1}', 'bukan json'])('ignores a corrupt stored value %s', mentah => {
    aturUa(SAFARI_IPHONE)
    localStorage.setItem('aam:pasang:tutup', mentah)
    render(<Pasang diBeranda />)
    expect(screen.getByRole('region', { name: 'Pasang aplikasi' })).toBeInTheDocument()
  })
})
