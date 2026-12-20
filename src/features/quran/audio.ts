import { useSyncExternalStore } from 'react'
import { QARI } from '../../lib/kredit'

export function alamatAudio(surah: number, ayat: number): string {
  const kode = String(surah).padStart(3, '0') + String(ayat).padStart(3, '0')
  return `${QARI.dasar}${kode}.mp3`
}

const TOLERANSI_SEJAJAR_PX = 2

/**
 * Whether an ayah that playback moved on to must be scrolled: not when it already fits inside the free
 * area between the sticky reading bar and the bottom bar, nor when a taller one already starts at the top bound.
 * Everything else scrolls, so the start of the ayah is never left behind a bar.
 */
export function perluGulir(atasAyat: number, bawahAyat: number, batasAtas: number, batasBawah: number): boolean {
  const termuat = atasAyat >= batasAtas && bawahAyat <= batasBawah
  const sejajarDiAtas = Math.abs(atasAyat - batasAtas) <= TOLERANSI_SEJAJAR_PX
  return !termuat && !sejajarDiAtas
}

/** The ayah that follows in the same surah, or null after the last one (playback never crosses into the next surah). */
export function ayatBerikut(nomor: number, jumlahAyat: number): number | null {
  return Number.isInteger(nomor) && nomor >= 1 && nomor < jumlahAyat ? nomor + 1 : null
}

// One failure hides the play buttons until another surah is opened or the device is back online.
let gagal = false
const pendengar = new Set<() => void>()

function kabari() {
  for (const p of pendengar) p()
}

export function tandaiGagalAudio(): void {
  if (gagal) return
  gagal = true
  kabari()
}

export function lupakanGagalAudio(): void {
  if (!gagal) return
  gagal = false
  kabari()
}

if (typeof window !== 'undefined') window.addEventListener('online', lupakanGagalAudio)

function langgan(p: () => void) {
  pendengar.add(p)
  return () => {
    pendengar.delete(p)
  }
}

export function useAudioGagal(): boolean {
  return useSyncExternalStore(langgan, () => gagal)
}
