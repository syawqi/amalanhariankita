import type { RouteObject } from 'react-router-dom'
import { asalAmalan } from './features/amalan/daftar'
import { Arsip, ArsipKonten } from './features/beranda/Arsip'
import { Beranda } from './features/beranda/Beranda'
import { semuaBacaan, type Bacaan } from './features/doa/bacaan'
import { BacaanDoa } from './features/doa/BacaanDoa'
import { Doa } from './features/doa/Doa'
import { Kiblat } from './features/kiblat/Kiblat'
import { DaftarSurah } from './features/quran/DaftarSurah'
import { Surah } from './features/quran/Surah'
import { Privasi } from './features/privasi/Privasi'
import { Salat } from './features/salat/Salat'
import { Tasbih } from './features/tasbih/Tasbih'
import { Tentang } from './features/tentang/Tentang'
import { TidakDitemukan } from './ui/TidakDitemukan'

export const pageRoutes: RouteObject[] = [
  { index: true, element: <Beranda /> },
  { path: 'quran', element: <DaftarSurah /> },
  { path: 'quran/:id', element: <Surah /> },
  { path: 'salat', element: <Salat /> },
  { path: 'kiblat', element: <Kiblat /> },
  { path: 'tasbih', element: <Tasbih /> },
  { path: 'doa', element: <Doa /> },
  { path: 'doa/:id', element: <BacaanDoa /> },
  { path: 'arsip', element: <Arsip /> },
  { path: 'arsip/:tanggal', element: <ArsipKonten /> },
  { path: 'arsip/:tanggal/:urut', element: <ArsipKonten /> },
  { path: 'tentang', element: <Tentang /> },
  { path: 'privasi', element: <Privasi /> },
  { path: '*', element: <TidakDitemukan /> },
]

/** Where the header's back control goes: the page's logical parent, so a deep link never throws the visitor out of the app. */
const INDUK_TETAP: Record<string, string | null> = {
  '/': null,
  '/quran': null,
  '/salat': null,
  '/tasbih': null,
  '/doa': null,
  '/arsip': '/',
  '/kiblat': '/salat',
  '/tentang': '/',
  '/privasi': '/tentang',
}

/** Null on the five bottom-navigation pages, which have nothing above them. `state` is the router's link state. */
export function indukRute(pathname: string, daftarDoa: Bacaan[] = semuaBacaan, state?: unknown): string | null {
  const jalur = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (jalur in INDUK_TETAP) return INDUK_TETAP[jalur]

  const [, bagian, ...sisa] = jalur.split('/')
  // A reading opened from the daily list on Beranda goes back to that list.
  if (sisa.length === 1 && (bagian === 'quran' || bagian === 'doa') && asalAmalan(state)) return '/'
  if (sisa.length === 1 && bagian === 'quran') return '/quran'
  if (sisa.length === 1 && bagian === 'doa') {
    const bacaan = daftarDoa.find((b) => b.id === sisa[0])
    return bacaan ? `/doa?kelompok=${bacaan.kelompok}` : '/doa'
  }
  if ((sisa.length === 1 || sisa.length === 2) && bagian === 'arsip') return '/arsip'
  return '/'
}
