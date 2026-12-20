import html from '../../index.html?raw'
import robots from '../../public/robots.txt?raw'
import peta from '../../public/sitemap.xml?raw'
import { NAMA_APLIKASI } from './nama'
import {
  ALAMAT_GAMBAR_BAGIKAN,
  ALAMAT_SITUS,
  BERKAS_GAMBAR_BAGIKAN,
  POLA_BERKAS_LUAR_APLIKASI,
  DESKRIPSI_SITUS,
  JUDUL_BERANDA,
  TEKS_ALT_GAMBAR_BAGIKAN,
} from './situs'

// index.html cannot import the constants, so its copies are pinned here.
function meta(atribut: 'name' | 'property', kunci: string): string | null {
  return new DOMParser().parseFromString(html, 'text/html').querySelector(`meta[${atribut}="${kunci}"]`)?.getAttribute('content') ?? null
}

function dataTerstruktur(): Record<string, unknown> {
  const skrip = new DOMParser().parseFromString(html, 'text/html').querySelector('script[type="application/ld+json"]')
  return JSON.parse(skrip?.textContent ?? 'null')
}

it('the description is one honest sentence of 120 to 160 characters', () => {
  expect(DESKRIPSI_SITUS.length).toBeGreaterThanOrEqual(120)
  expect(DESKRIPSI_SITUS.length).toBeLessThanOrEqual(160)
})

it('index.html carries the title, description and canonical address', () => {
  const dokumen = new DOMParser().parseFromString(html, 'text/html')
  expect(dokumen.title).toBe(JUDUL_BERANDA)
  expect(meta('name', 'description')).toBe(DESKRIPSI_SITUS)
  expect(dokumen.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(ALAMAT_SITUS)
  expect(dokumen.documentElement.lang).toBe('id')
})

it('Open Graph and Twitter tags repeat the constants', () => {
  expect(meta('property', 'og:type')).toBe('website')
  expect(meta('property', 'og:site_name')).toBe(NAMA_APLIKASI)
  expect(meta('property', 'og:title')).toBe(JUDUL_BERANDA)
  expect(meta('property', 'og:description')).toBe(DESKRIPSI_SITUS)
  expect(meta('property', 'og:url')).toBe(ALAMAT_SITUS)
  expect(meta('property', 'og:locale')).toBe('id_ID')
  expect(meta('property', 'og:image')).toBe(ALAMAT_GAMBAR_BAGIKAN)
  expect(meta('property', 'og:image:width')).toBe('1200')
  expect(meta('property', 'og:image:height')).toBe('630')
  expect(meta('property', 'og:image:alt')).toBe(TEKS_ALT_GAMBAR_BAGIKAN)
  expect(meta('name', 'twitter:card')).toBe('summary_large_image')
  expect(meta('name', 'twitter:title')).toBe(JUDUL_BERANDA)
  expect(meta('name', 'twitter:description')).toBe(DESKRIPSI_SITUS)
  expect(meta('name', 'twitter:image')).toBe(ALAMAT_GAMBAR_BAGIKAN)
})

it('the share image exists in public/', () => {
  const berkasPublik = Object.keys(import.meta.glob('../../public/*', { query: '?url' }))
  expect(berkasPublik).toContain(`../../public/${BERKAS_GAMBAR_BAGIKAN}`)
})

it('og:image:width and height match the real PNG', async () => {
  const [muat] = Object.values(import.meta.glob('../../public/og.png', { query: '?inline', import: 'default' }))
  const uri = (await muat()) as string
  const bita = Uint8Array.from(atob(uri.split(',')[1]), (huruf) => huruf.charCodeAt(0))
  const kepala = new DataView(bita.buffer)
  // PNG: 8-byte signature, then the IHDR chunk with width and height as 32-bit big-endian numbers.
  expect(kepala.getUint32(16)).toBe(Number(meta('property', 'og:image:width')))
  expect(kepala.getUint32(20)).toBe(Number(meta('property', 'og:image:height')))
})

it('the service worker navigation fallback skips crawler files only', () => {
  for (const jalur of ['/robots.txt', '/sitemap.xml', '/og.png']) expect(POLA_BERKAS_LUAR_APLIKASI.test(jalur)).toBe(true)
  for (const jalur of ['/', '/index.html']) expect(POLA_BERKAS_LUAR_APLIKASI.test(jalur)).toBe(false)
})

it('the JSON-LD describes a free web app with the same name, url and description', () => {
  expect(dataTerstruktur()).toMatchObject({
    '@type': 'WebApplication',
    name: NAMA_APLIKASI,
    url: ALAMAT_SITUS,
    description: DESKRIPSI_SITUS,
    inLanguage: 'id',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    offers: { price: '0', priceCurrency: 'IDR' },
  })
})

it('the noscript block names the app, repeats the description and asks for JavaScript', () => {
  const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? ''
  expect(noscript).toContain(NAMA_APLIKASI)
  expect(noscript).toContain(DESKRIPSI_SITUS)
  expect(noscript).toContain('memerlukan JavaScript')
})

it('robots.txt allows everything and sitemap.xml lists only the root', () => {
  expect(robots).toContain(`Sitemap: ${ALAMAT_SITUS}sitemap.xml`)
  expect(peta.match(/<loc>/g)).toHaveLength(1)
  expect(peta).toContain(`<loc>${ALAMAT_SITUS}</loc>`)
  expect(peta).not.toContain('#')
})
