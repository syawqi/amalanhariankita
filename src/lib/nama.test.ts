import html from '../../index.html?raw'
import konfigurasiVite from '../../vite.config.ts?raw'
import { NAMA_APLIKASI, NAMA_PENDEK_APLIKASI } from './nama'

it('names the app', () => {
  expect(NAMA_APLIKASI).toBe('Amalan Harian Kita')
  expect(NAMA_PENDEK_APLIKASI).toBe('Amalan Harian')
})

// index.html cannot import the constant, so these copies are pinned here.
it('index.html repeats the name in the title and the iOS home screen title', () => {
  expect(html).toContain(`<title>${NAMA_APLIKASI}</title>`)
  expect(html).toContain(`<meta name="apple-mobile-web-app-title" content="${NAMA_PENDEK_APLIKASI}" />`)
})

it('the web manifest takes its name and short name from the constants', () => {
  expect(konfigurasiVite).toContain("from './src/lib/nama.ts'")
  expect(konfigurasiVite).toMatch(/\bname: NAMA_APLIKASI,/)
  expect(konfigurasiVite).toMatch(/\bshort_name: NAMA_PENDEK_APLIKASI,/)
})
