/**
 * Version of the files in public/quran-kemenag/ (their `v`). Raise it together with the data: the
 * cache name follows it, so the service worker and the app stop reading the old files, and caches
 * of older versions are deleted when the app starts. Imported by vite.config.ts too.
 */
export const VERSI_DATA = 1
export const AWALAN_CACHE = 'quran-kemenag-'
export const NAMA_CACHE = `${AWALAN_CACHE}v${VERSI_DATA}`
