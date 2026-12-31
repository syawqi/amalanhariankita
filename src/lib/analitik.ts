import { konfigFirebase } from './firebase-konfig'
import { NAMA_APLIKASI } from './nama'
import { AWALAN, baca, tulis } from './store'

type Waktu = 'pagi' | 'petang'

/** Every event the app sends, with all of its params. Only page_view names the open page. */
type ParamKejadian = {
  page_view: { page_path: string; page_title: string; page_location: string }
  simpan_amalan: { waktu: Waktu; jenis: 'bacaan' | 'surah' }
  centang_amalan: { waktu: Waktu }
  putar_ayat: undefined
  pasang_aplikasi: undefined
}

type Kejadian = { [N in keyof ParamKejadian]: [N, ParamKejadian[N]] }[keyof ParamKejadian]

const KUNCI = 'analitik'
const BATAS_TUNGGU_MS = 3000

let antrean: Kejadian[] = []
let kirim: ((...kejadian: Kejadian) => void) | null = null
let aturPengumpulan: ((hidup: boolean) => void) | null = null
let dijadwalkan = false
let takBisa = false
// Kept beside storage so that switching off holds even where storage refuses the write.
let dimatikan = false

export function analitikHidup(): boolean {
  return !dimatikan && baca<unknown>(KUNCI, null) !== 'mati'
}

function boleh(): boolean {
  const peramban = navigator as Navigator & { globalPrivacyControl?: boolean }
  return (
    import.meta.env.PROD &&
    konfigFirebase.appId !== '' &&
    konfigFirebase.measurementId !== '' &&
    analitikHidup() &&
    peramban.doNotTrack !== '1' &&
    peramban.globalPrivacyControl !== true
  )
}

function saatSenggang(kerja: () => void) {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(kerja, { timeout: BATAS_TUNGGU_MS })
  else window.setTimeout(kerja, BATAS_TUNGGU_MS)
}

/**
 * The SDK loads Google's tag with the measurement id in its address, and the tag then sends a page
 * view of its own, with the real address and title, before the SDK's config arrives. Queued ahead
 * of the tag, this default turns that page view off (seen in a production build, 1 January 2027).
 */
function matikanTampilanHalamanOtomatis() {
  const jendela = window as Window & { dataLayer?: unknown[] }
  const lapisan = (jendela.dataLayer ??= [])
  // Google's tag only reads `arguments` objects from the queue, not arrays.
  function gtag(..._perintah: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    lapisan.push(arguments)
  }
  gtag('set', { send_page_view: false, page_location: `${window.location.origin}/`, page_title: NAMA_APLIKASI })
}

async function muat() {
  try {
    if (!boleh()) return
    const [{ initializeApp }, sdk] = await Promise.all([import('firebase/app'), import('firebase/analytics')])
    if (!(await sdk.isSupported())) {
      takBisa = true
      antrean = []
      return
    }
    // The visitor may have switched off while the SDK was on its way.
    if (!boleh()) return
    matikanTampilanHalamanOtomatis()
    const analytics = sdk.initializeAnalytics(initializeApp(konfigFirebase), {
      config: {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        // Without these, Google Analytics attaches the open page's address to every event, which would
        // name the reading or surah behind a save or a play. A page view passes its own.
        page_location: `${window.location.origin}/`,
        page_title: NAMA_APLIKASI,
      },
    })
    aturPengumpulan = (hidup) => sdk.setAnalyticsCollectionEnabled(analytics, hidup)
    // logEvent's overloads are per literal name; widening to string picks the custom-event one.
    kirim = (nama, param) => sdk.logEvent(analytics, nama as string, param)
    for (const kejadian of antrean.splice(0)) kirim(...kejadian)
  } catch {
    takBisa = true
    antrean = []
  } finally {
    dijadwalkan = false
  }
}

/** Safe to call from anywhere: it never throws, and it loads the SDK only after the page is idle. */
export function catat<N extends keyof ParamKejadian>(
  nama: N,
  ...[param]: ParamKejadian[N] extends undefined ? [] : [ParamKejadian[N]]
): void {
  try {
    if (takBisa || !boleh()) return
    const kejadian = [nama, param] as Kejadian
    if (kirim) {
      kirim(...kejadian)
      return
    }
    antrean.push(kejadian)
    if (dijadwalkan) return
    dijadwalkan = true
    saatSenggang(() => void muat())
  } catch {
    // Analytics must never break the feature that reported to it.
  }
}

function terapkan(hidup: boolean) {
  if (!hidup) antrean = []
  try {
    aturPengumpulan?.(hidup)
  } catch {
    // The switch itself already stops the app's own events.
  }
}

export function aturAnalitik(hidup: boolean): void {
  dimatikan = !hidup
  tulis(KUNCI, hidup ? 'hidup' : 'mati')
  terapkan(hidup)
}

// The SDK also records on its own, so a tab that already loaded it must hear about the switch.
window.addEventListener('storage', (e) => {
  if (e.key !== AWALAN + KUNCI) return
  // The other tab's choice is the newer one.
  dimatikan = false
  terapkan(analitikHidup())
})
