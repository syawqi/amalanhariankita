import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { configDefaults, defineConfig } from 'vitest/config'
import paket from './package.json' with { type: 'json' }
import { NAMA_APLIKASI, NAMA_PENDEK_APLIKASI } from './src/lib/nama.ts'
import { POLA_BERKAS_LUAR_APLIKASI } from './src/lib/situs.ts'
import { NAMA_CACHE } from './src/features/quran/versi-data.ts'

// Same value as --warna-latar in src/styles/tokens.css (light).
const WARNA_LATAR = '#f6f3ea'

export default defineConfig({
  base: './',
  define: { __VERSI_APLIKASI__: JSON.stringify(paket.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      // globPatterns already match the icons; the plugin adds manifest.webmanifest itself.
      includeManifestIcons: false,
      manifest: {
        name: NAMA_APLIKASI,
        short_name: NAMA_PENDEK_APLIKASI,
        lang: 'id',
        display: 'standalone',
        start_url: './',
        scope: './',
        theme_color: WARNA_LATAR,
        background_color: WARNA_LATAR,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ttf}', 'fonts/OFL-*.txt'],
        // Files for crawlers and link previews are never needed offline.
        globIgnores: ['quran-kemenag/**', 'og.png', 'robots.txt', 'sitemap.xml'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [POLA_BERKAS_LUAR_APLIKASI],
        runtimeCaching: [
          {
            urlPattern: /\/quran-kemenag\/\d+\.json$/,
            handler: 'CacheFirst',
            options: {
              cacheName: NAMA_CACHE,
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    exclude: [...configDefaults.exclude, 'scripts/**'],
    setupFiles: ['./src/test-setup.ts'],
  },
})
