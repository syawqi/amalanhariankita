import { act, renderHook } from '@testing-library/react'
import indexHtml from '../../index.html?raw'
import { AWALAN } from './store'
import { KUNCI_TEMA, temaTersimpan, terapkanTema, useTema } from './tema'

const akar = document.documentElement

// The page's own theme-color tags, so the test fails if index.html and the module drift apart.
function pasangMetaWarna() {
  document.head.innerHTML = (indexHtml.match(/<meta name="theme-color"[^>]*>/g) ?? []).join('')
}

const mediaMeta = () => [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.getAttribute('media'))

function perangkatGelap(gelap: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: gelap,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia
}

beforeEach(() => {
  localStorage.clear()
  akar.removeAttribute('data-tema')
  pasangMetaWarna()
})

afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia')
  document.head.innerHTML = ''
})

describe('temaTersimpan', () => {
  it('is null when nothing is stored', () => {
    expect(temaTersimpan()).toBeNull()
  })

  it('reads a stored choice', () => {
    localStorage.setItem(`${AWALAN}${KUNCI_TEMA}`, '"gelap"')
    expect(temaTersimpan()).toBe('gelap')
  })

  it.each(['"biru"', '1', '{oops', 'null', '["gelap"]'])('ignores the corrupt value %s', (mentah) => {
    localStorage.setItem(`${AWALAN}${KUNCI_TEMA}`, mentah)
    expect(temaTersimpan()).toBeNull()
  })
})

describe('terapkanTema', () => {
  it('sets data-tema and points both browser-bar colours at the choice', () => {
    terapkanTema('gelap')
    expect(akar.dataset.tema).toBe('gelap')
    expect(mediaMeta()).toEqual(['not all', 'all'])
    terapkanTema('terang')
    expect(akar.dataset.tema).toBe('terang')
    expect(mediaMeta()).toEqual(['all', 'not all'])
  })

  it('removes data-tema and gives the browser bar back to the device when there is no choice', () => {
    terapkanTema('gelap')
    terapkanTema(null)
    expect(akar).not.toHaveAttribute('data-tema')
    expect(mediaMeta()).toEqual(['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)'])
  })
})

describe('useTema', () => {
  it('follows the device while nothing is stored', () => {
    perangkatGelap(true)
    const { result } = renderHook(() => useTema())
    expect(result.current.tema).toBe('gelap')
    expect(akar).not.toHaveAttribute('data-tema')
    expect(localStorage.getItem(`${AWALAN}${KUNCI_TEMA}`)).toBeNull()
  })

  it('treats a device without matchMedia as light', () => {
    const { result } = renderHook(() => useTema())
    expect(result.current.tema).toBe('terang')
  })

  it('applies a stored choice on load, over the device setting', () => {
    perangkatGelap(true)
    localStorage.setItem(`${AWALAN}${KUNCI_TEMA}`, '"terang"')
    const { result } = renderHook(() => useTema())
    expect(result.current.tema).toBe('terang')
    expect(akar.dataset.tema).toBe('terang')
  })

  it('switches to the other theme, stores it, and keeps it on later switches', () => {
    perangkatGelap(false)
    const { result } = renderHook(() => useTema())
    act(() => result.current.gantiTema())
    expect(result.current.tema).toBe('gelap')
    expect(akar.dataset.tema).toBe('gelap')
    expect(localStorage.getItem(`${AWALAN}${KUNCI_TEMA}`)).toBe('"gelap"')
    act(() => result.current.gantiTema())
    expect(result.current.tema).toBe('terang')
    expect(localStorage.getItem(`${AWALAN}${KUNCI_TEMA}`)).toBe('"terang"')
  })
})

describe('the script in index.html that applies the choice before first paint', () => {
  const skrip = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1] ?? ''
  // Runs the page's own inline script, as the browser does before the app loads.
  const jalankan = () => new Function(skrip)()

  it('reads the same storage key as the module', () => {
    expect(skrip).toContain(`localStorage.getItem('${AWALAN}${KUNCI_TEMA}')`)
  })

  it('applies a stored choice', () => {
    localStorage.setItem(`${AWALAN}${KUNCI_TEMA}`, '"gelap"')
    jalankan()
    expect(akar.dataset.tema).toBe('gelap')
  })

  it.each([null, '"biru"', '{oops'])('leaves the device in charge for %s', (mentah) => {
    if (mentah !== null) localStorage.setItem(`${AWALAN}${KUNCI_TEMA}`, mentah)
    expect(jalankan).not.toThrow()
    expect(akar).not.toHaveAttribute('data-tema')
  })
})
