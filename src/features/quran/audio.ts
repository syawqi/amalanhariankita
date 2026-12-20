import { useSyncExternalStore } from 'react'

export function alamatAudio(surah: number, ayat: number): string {
  const kode = String(surah).padStart(3, '0') + String(ayat).padStart(3, '0')
  return `https://verses.quran.com/Alafasy/mp3/${kode}.mp3`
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
