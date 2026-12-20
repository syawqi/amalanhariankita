import { kondisiIos, perangkatIos, sudahTerpasang } from './lingkungan'

const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const INSTAGRAM_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.0'
const CHROME_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1'
const FIREFOX_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/127.0 Mobile/15E148 Safari/605.1.15'
const EDGE_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 EdgiOS/126.2592.86 Mobile/15E148 Safari/605.1.15'
const OPERA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 OPiOS/16.0.15.124050 Mobile/15E148 Safari/9537.53'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'

function aturPerangkat(ua: string, sentuhan = 0) {
  Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true })
  Object.defineProperty(navigator, 'maxTouchPoints', { value: sentuhan, configurable: true })
}

afterEach(() => {
  for (const kunci of ['userAgent', 'maxTouchPoints', 'standalone']) Reflect.deleteProperty(navigator, kunci)
  Reflect.deleteProperty(window, 'matchMedia')
})

describe('kondisiIos', () => {
  it('is safari on an iPhone in Safari', () => {
    aturPerangkat(SAFARI_IPHONE)
    expect(kondisiIos()).toBe('safari')
  })

  it('is dalam-aplikasi in the Instagram browser', () => {
    aturPerangkat(INSTAGRAM_IPHONE)
    expect(kondisiIos()).toBe('dalam-aplikasi')
  })

  it.each([
    ['Chrome', CHROME_IPHONE],
    ['Firefox', FIREFOX_IPHONE],
    ['Edge', EDGE_IPHONE],
    ['Opera', OPERA_IPHONE],
  ])('sends %s on iOS to Safari', (_nama, ua) => {
    aturPerangkat(ua)
    expect(kondisiIos()).toBe('dalam-aplikasi')
  })

  it('treats a Mac with touch points as an iPad, and a plain Mac as not iOS', () => {
    aturPerangkat(MAC, 5)
    expect(perangkatIos()).toBe(true)
    expect(kondisiIos()).toBe('safari')
    aturPerangkat(MAC, 0)
    expect(perangkatIos()).toBe(false)
    expect(kondisiIos()).toBeNull()
  })

  it('is null once the app runs from the home screen', () => {
    aturPerangkat(SAFARI_IPHONE)
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true })
    expect(sudahTerpasang()).toBe(true)
    expect(kondisiIos()).toBeNull()
  })
})

it('reads display-mode standalone from matchMedia', () => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
  expect(sudahTerpasang()).toBe(true)
})
