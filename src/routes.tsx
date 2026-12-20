import type { RouteObject } from 'react-router-dom'
import { Arsip, ArsipKonten } from './features/beranda/Arsip'
import { Beranda } from './features/beranda/Beranda'
import { BacaanDoa } from './features/doa/BacaanDoa'
import { Doa } from './features/doa/Doa'
import { Kiblat } from './features/kiblat/Kiblat'
import { DaftarSurah } from './features/quran/DaftarSurah'
import { Surah } from './features/quran/Surah'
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
  { path: '*', element: <TidakDitemukan /> },
]
