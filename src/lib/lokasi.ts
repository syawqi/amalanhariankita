import { useCallback, useMemo, useRef } from 'react'
import { useTersimpan } from './store'

export type Lokasi = { nama: string; lat: number; lon: number; zona: string }
export type HasilGps = 'ok' | 'ditolak' | 'tidak-ada'

const BATAS_GPS_MS = 10_000
// The browser's own timeout only starts once permission is granted, so an ignored prompt needs this one.
const BATAS_PERMINTAAN_MS = 30_000

function zonaDikenal(zona: string): boolean {
  try {
    new Intl.DateTimeFormat('id-ID', { timeZone: zona })
    return true
  } catch {
    return false
  }
}

const dalamRentang = (n: unknown, min: number, maks: number): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= min && n <= maks

/** localStorage can hold anything, so a stored location is only used if every field checks out. */
export function lokasiValid(nilai: unknown): Lokasi | null {
  if (typeof nilai !== 'object' || nilai === null) return null
  const { nama, lat, lon, zona } = nilai as Record<string, unknown>
  if (typeof nama !== 'string' || nama.trim() === '') return null
  if (!dalamRentang(lat, -90, 90) || !dalamRentang(lon, -180, 180)) return null
  if (typeof zona !== 'string' || zona === '' || !zonaDikenal(zona)) return null
  return { nama, lat, lon, zona }
}

const bulat = (n: number) => Math.round(n * 1e4) / 1e4

export function useLokasi(): {
  lokasi: Lokasi | null
  mintaGps(): Promise<HasilGps>
  batalkanGps(): void
  pilih(l: Lokasi): void
} {
  const [mentah, simpan] = useTersimpan<unknown>('lokasi', null)
  const lokasi = useMemo(() => lokasiValid(mentah), [mentah])
  // Only the latest GPS request may store its answer: a city picked or a request abandoned meanwhile wins.
  const permintaan = useRef(0)

  const batalkanGps = useCallback(() => {
    permintaan.current += 1
  }, [])

  const pilih = useCallback(
    (l: Lokasi) => {
      batalkanGps()
      simpan(l)
    },
    [simpan, batalkanGps],
  )

  const mintaGps = useCallback(
    () =>
      new Promise<HasilGps>((selesai) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          selesai('tidak-ada')
          return
        }
        const id = ++permintaan.current
        const penjaga = setTimeout(() => {
          // A request abandoned earlier must not cancel the newer one that replaced it.
          if (id === permintaan.current) batalkanGps()
          selesai('tidak-ada')
        }, BATAS_PERMINTAAN_MS)
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            clearTimeout(penjaga)
            if (id !== permintaan.current) return
            simpan({
              nama: 'Lokasi saya',
              lat: bulat(coords.latitude),
              lon: bulat(coords.longitude),
              zona: Intl.DateTimeFormat().resolvedOptions().timeZone,
            })
            selesai('ok')
          },
          (galat) => {
            clearTimeout(penjaga)
            selesai(galat.code === 1 ? 'ditolak' : 'tidak-ada')
          },
          { timeout: BATAS_GPS_MS, maximumAge: 60_000 },
        )
      }),
    [simpan, batalkanGps],
  )

  return { lokasi, mintaGps, batalkanGps, pilih }
}
