export type KondisiIos = 'safari' | 'dalam-aplikasi'

// Browsers that embed web pages (Instagram, Facebook, Line, TikTok...) have no "Add to Home Screen".
const PERAMBAN_DALAM_APLIKASI = /Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|TikTok|Twitter|Snapchat/

/** iPadOS 13+ reports itself as a Mac, so a Mac with a touch screen is an iPad. */
export function perangkatIos(): boolean {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua)) return true
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1
}

export function sudahTerpasang(): boolean {
  const mandiri = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches
  return mandiri || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

/** Null when this is not an iOS device that can still add the app to its home screen. */
export function kondisiIos(): KondisiIos | null {
  if (!perangkatIos() || sudahTerpasang()) return null
  const ua = navigator.userAgent
  // A WebView user agent carries no "Safari/" token; real Safari and Chrome on iOS do.
  return PERAMBAN_DALAM_APLIKASI.test(ua) || !/Safari\//.test(ua) ? 'dalam-aplikasi' : 'safari'
}
