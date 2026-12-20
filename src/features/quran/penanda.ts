import { baca, tulis } from '../../lib/store'
import { daftarSurah } from './data'

type Posisi = { surah: number; ayat: number }

const KUNCI_TERAKHIR = 'quran:terakhir'
const KUNCI_BOOKMARK = 'quran:bookmark'

function posisiSah(x: unknown): x is Posisi {
  if (typeof x !== 'object' || x === null) return false
  const { surah, ayat } = x as Record<string, unknown>
  if (!Number.isInteger(surah) || !Number.isInteger(ayat)) return false
  const meta = daftarSurah[(surah as number) - 1]
  return meta !== undefined && (ayat as number) >= 1 && (ayat as number) <= meta.ayat
}

export function terakhirDibaca(): Posisi | null {
  const nilai = baca<unknown>(KUNCI_TERAKHIR, null)
  return posisiSah(nilai) ? { surah: nilai.surah, ayat: nilai.ayat } : null
}

export function catatTerakhir(surah: number, ayat: number): void {
  tulis<Posisi>(KUNCI_TERAKHIR, { surah, ayat })
}

export function daftarBookmark(): Posisi[] {
  const nilai = baca<unknown>(KUNCI_BOOKMARK, [])
  if (!Array.isArray(nilai)) return []
  const unik = new Map<string, Posisi>()
  for (const p of nilai.filter(posisiSah)) unik.set(`${p.surah}:${p.ayat}`, { surah: p.surah, ayat: p.ayat })
  return [...unik.values()].sort((a, b) => a.surah - b.surah || a.ayat - b.ayat)
}

export function ubahBookmark(surah: number, ayat: number): void {
  const daftar = daftarBookmark()
  const sisa = daftar.filter((p) => p.surah !== surah || p.ayat !== ayat)
  tulis<Posisi[]>(KUNCI_BOOKMARK, sisa.length < daftar.length ? sisa : [...daftar, { surah, ayat }])
}
