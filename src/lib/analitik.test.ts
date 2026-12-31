const sdk = vi.hoisted(() => ({
  konfig: { apiKey: '', authDomain: '', projectId: '', appId: '', measurementId: '' },
  initializeApp: vi.fn(() => ({ nama: 'app' })),
  initializeAnalytics: vi.fn(() => ({ nama: 'analytics' })),
  isSupported: vi.fn(async () => true),
  logEvent: vi.fn(),
  setAnalyticsCollectionEnabled: vi.fn(),
}))

// Kept in a variable so the test that breaks the import can put it back.
const tiruan = vi.hoisted(() => ({
  analytics: () => ({
    initializeAnalytics: sdk.initializeAnalytics,
    isSupported: sdk.isSupported,
    logEvent: sdk.logEvent,
    setAnalyticsCollectionEnabled: sdk.setAnalyticsCollectionEnabled,
  }),
}))

vi.mock('./firebase-konfig', () => ({ konfigFirebase: sdk.konfig }))
vi.mock('firebase/app', () => ({ initializeApp: sdk.initializeApp }))
vi.mock('firebase/analytics', tiruan.analytics)

const KONFIG = {
  apiKey: 'kunci-uji',
  authDomain: 'uji.firebaseapp.com',
  projectId: 'uji',
  appId: '1:1:web:1',
  measurementId: 'G-UJI',
}

let senggang: (() => void)[] = []

async function muatModul() {
  return import('./analitik')
}

async function jalankanSenggang() {
  for (const kerja of senggang.splice(0)) kerja()
  await vi.dynamicImportSettled()
}

const terkirim = () => sdk.logEvent.mock.calls.map((c: unknown[]) => c.slice(1))

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  sdk.isSupported.mockResolvedValue(true)
  Object.assign(sdk.konfig, KONFIG)
  senggang = []
  vi.stubGlobal('requestIdleCallback', (kerja: () => void) => senggang.push(kerja))
  vi.stubEnv('PROD', true)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  Reflect.deleteProperty(navigator, 'doNotTrack')
  Reflect.deleteProperty(navigator, 'globalPrivacyControl')
  localStorage.clear()
})

describe('stays off', () => {
  const atur = (nama: string, nilai: unknown) => Object.defineProperty(navigator, nama, { value: nilai, configurable: true })

  it.each<[string, () => void]>([
    ['the measurement ID is empty', () => (sdk.konfig.measurementId = '')],
    ['the app ID is empty', () => (sdk.konfig.appId = '')],
    ['the switch is off', () => localStorage.setItem('aam:analitik', '"mati"')],
    ['Do Not Track is on', () => atur('doNotTrack', '1')],
    ['Global Privacy Control is on', () => atur('globalPrivacyControl', true)],
    ['the build is not for production', () => vi.stubEnv('PROD', false)],
  ])('when %s: nothing is scheduled, loaded or sent', async (_, matikan) => {
    matikan()
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    expect(senggang).toHaveLength(0)
    await jalankanSenggang()
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    expect(sdk.isSupported).not.toHaveBeenCalled()
    expect(sdk.logEvent).not.toHaveBeenCalled()
  })

  it('the committed config is the owner\'s web app for this project', async () => {
    const { konfigFirebase } = await vi.importActual<typeof import('./firebase-konfig')>('./firebase-konfig')
    expect(konfigFirebase.projectId).toBe('amalanhariankita')
    expect(konfigFirebase.measurementId).toMatch(/^G-[A-Z0-9]+$/)
    expect(konfigFirebase.appId).toMatch(/^1:\d+:web:[0-9a-f]+$/)
  })
})

describe('loading', () => {
  it('waits for an idle moment, loads once, and sends queued events in order', async () => {
    const { catat } = await muatModul()
    catat('simpan_amalan', { waktu: 'pagi', jenis: 'surah' })
    catat('centang_amalan', { waktu: 'petang' })
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    expect(senggang).toHaveLength(1)
    await jalankanSenggang()
    catat('putar_ayat')
    expect(sdk.initializeApp).toHaveBeenCalledExactlyOnceWith(KONFIG)
    expect(sdk.initializeAnalytics).toHaveBeenCalledOnce()
    // Queued for Google's tag ahead of the SDK's own commands, so the tag sends no page view of its own.
    const [pertama] = (window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []
    expect(Array.from(pertama)).toEqual([
      'set',
      { send_page_view: false, page_location: `${window.location.origin}/`, page_title: 'Amalan Harian Kita' },
    ])
    expect(Array.isArray(pertama)).toBe(false)
    expect(terkirim()).toEqual([
      ['simpan_amalan', { waktu: 'pagi', jenis: 'surah' }],
      ['centang_amalan', { waktu: 'petang' }],
      ['putar_ayat', undefined],
    ])
  })

  it('falls back to a timer where requestIdleCallback is missing', async () => {
    vi.stubGlobal('requestIdleCallback', undefined)
    vi.useFakeTimers()
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(5000)
    vi.useRealTimers()
    await vi.dynamicImportSettled()
    expect(terkirim()).toEqual([['pasang_aplikasi', undefined]])
  })

  it('turns off automatic page views, Google signals and ad personalisation, and hides the address of the current page', async () => {
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    expect(sdk.initializeAnalytics).toHaveBeenCalledWith(
      { nama: 'app' },
      {
        config: {
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          page_location: `${window.location.origin}/`,
          page_title: 'Amalan Harian Kita',
        },
      },
    )
  })

  it('sends a page view with exactly the params it was given', async () => {
    const { catat } = await muatModul()
    const halaman = { page_path: '/quran/36', page_title: 'Yasin', page_location: 'https://uji.test/quran/36' }
    catat('page_view', halaman)
    await jalankanSenggang()
    expect(terkirim()).toEqual([['page_view', halaman]])
  })

  it('does not throw and sends nothing when the browser is not supported', async () => {
    sdk.isSupported.mockResolvedValue(false)
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    expect(() => catat('putar_ayat')).not.toThrow()
    expect(senggang).toHaveLength(0)
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    expect(sdk.logEvent).not.toHaveBeenCalled()
  })

  it('does not throw when the SDK fails to load or to start', async () => {
    sdk.initializeApp.mockImplementationOnce(() => {
      throw new Error('gagal')
    })
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    expect(() => catat('putar_ayat')).not.toThrow()
    expect(sdk.logEvent).not.toHaveBeenCalled()
  })

  it('stays silent, without throwing, when the SDK cannot be downloaded', async () => {
    vi.doMock('firebase/analytics', () => {
      throw new Error('luring')
    })
    onTestFinished(() => {
      vi.doMock('firebase/analytics', tiruan.analytics)
    })
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    expect(() => catat('putar_ayat')).not.toThrow()
    expect(senggang).toHaveLength(0)
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    expect(sdk.logEvent).not.toHaveBeenCalled()
  })

  it('does not throw when sending fails', async () => {
    sdk.logEvent.mockImplementation(() => {
      throw new Error('gagal')
    })
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    expect(() => catat('putar_ayat')).not.toThrow()
    sdk.logEvent.mockReset()
  })
})

describe('the switch', () => {
  it('is on until the visitor turns it off, and stores the choice under aam:analitik', async () => {
    const { analitikHidup, aturAnalitik } = await muatModul()
    expect(analitikHidup()).toBe(true)
    aturAnalitik(false)
    expect(analitikHidup()).toBe(false)
    expect(localStorage.getItem('aam:analitik')).toBe('"mati"')
    aturAnalitik(true)
    expect(analitikHidup()).toBe(true)
    expect(localStorage.getItem('aam:analitik')).toBe('"hidup"')
  })

  it('stops events and collection at once in this session, and starts them again', async () => {
    const { catat, aturAnalitik } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    aturAnalitik(false)
    catat('putar_ayat')
    expect(sdk.setAnalyticsCollectionEnabled).toHaveBeenLastCalledWith({ nama: 'analytics' }, false)
    expect(sdk.logEvent).toHaveBeenCalledOnce()
    aturAnalitik(true)
    catat('putar_ayat')
    expect(sdk.setAnalyticsCollectionEnabled).toHaveBeenLastCalledWith({ nama: 'analytics' }, true)
    expect(sdk.logEvent).toHaveBeenCalledTimes(2)
  })

  it('drops events still queued when turned off before the SDK has loaded', async () => {
    const { catat, aturAnalitik } = await muatModul()
    catat('pasang_aplikasi')
    aturAnalitik(false)
    await jalankanSenggang()
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    aturAnalitik(true)
    catat('putar_ayat')
    await jalankanSenggang()
    expect(terkirim()).toEqual([['putar_ayat', undefined]])
  })

  it('starts nothing when turned off while the browser check is still pending', async () => {
    let jawab: (didukung: boolean) => void = () => {}
    sdk.isSupported.mockReturnValue(new Promise<boolean>((selesai) => (jawab = selesai)))
    const { catat, aturAnalitik } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    await vi.waitFor(() => expect(sdk.isSupported).toHaveBeenCalled())
    aturAnalitik(false)
    jawab(true)
    await new Promise((selesai) => setTimeout(selesai))
    expect(sdk.initializeApp).not.toHaveBeenCalled()
    expect(sdk.initializeAnalytics).not.toHaveBeenCalled()
    expect(sdk.logEvent).not.toHaveBeenCalled()
  })

  it('follows the switch being turned off and on in another tab', async () => {
    const tabLain = (nilai: string) => {
      localStorage.setItem('aam:analitik', JSON.stringify(nilai))
      window.dispatchEvent(new StorageEvent('storage', { key: 'aam:analitik' }))
    }
    const { catat } = await muatModul()
    catat('pasang_aplikasi')
    await jalankanSenggang()
    tabLain('mati')
    expect(sdk.setAnalyticsCollectionEnabled).toHaveBeenLastCalledWith({ nama: 'analytics' }, false)
    catat('putar_ayat')
    expect(sdk.logEvent).toHaveBeenCalledOnce()
    tabLain('hidup')
    expect(sdk.setAnalyticsCollectionEnabled).toHaveBeenLastCalledWith({ nama: 'analytics' }, true)
    catat('putar_ayat')
    expect(sdk.logEvent).toHaveBeenCalledTimes(2)
  })

  it('lets a later choice in another tab undo a switch-off made in this one', async () => {
    const { analitikHidup, aturAnalitik } = await muatModul()
    aturAnalitik(false)
    localStorage.setItem('aam:analitik', '"hidup"')
    window.dispatchEvent(new StorageEvent('storage', { key: 'aam:analitik' }))
    expect(analitikHidup()).toBe(true)
  })

  it('drops queued events when another tab turns the switch off, and ignores other keys', async () => {
    const { catat, aturAnalitik } = await muatModul()
    catat('pasang_aplikasi')
    window.dispatchEvent(new StorageEvent('storage', { key: 'aam:tema' }))
    localStorage.setItem('aam:analitik', '"mati"')
    window.dispatchEvent(new StorageEvent('storage', { key: 'aam:analitik' }))
    aturAnalitik(true)
    catat('putar_ayat')
    await jalankanSenggang()
    expect(terkirim()).toEqual([['putar_ayat', undefined]])
  })

  it('stays off in this session even when the choice cannot be stored', async () => {
    const tolak = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('penuh')
    })
    const { catat, analitikHidup, aturAnalitik } = await muatModul()
    aturAnalitik(false)
    catat('pasang_aplikasi')
    expect(analitikHidup()).toBe(false)
    expect(senggang).toHaveLength(0)
    tolak.mockRestore()
  })
})
