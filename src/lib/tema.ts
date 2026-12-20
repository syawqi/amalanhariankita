import { useCallback, useEffect, useState } from 'react'
import { baca, tulis } from './store'

export type Tema = 'terang' | 'gelap'

/** Also read by the inline script in index.html, which applies the choice before first paint. */
export const KUNCI_TEMA = 'tema'

const KUERI_GELAP = '(prefers-color-scheme: dark)'

export const lawanTema = (tema: Tema): Tema => (tema === 'terang' ? 'gelap' : 'terang')

/** The theme the owner chose on this device, or null to follow the device. */
export function temaTersimpan(): Tema | null {
  const nilai = baca<unknown>(KUNCI_TEMA, null)
  return nilai === 'terang' || nilai === 'gelap' ? nilai : null
}

function kueriPerangkat(): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(KUERI_GELAP) : null
}

const temaPerangkat = (): Tema => (kueriPerangkat()?.matches ? 'gelap' : 'terang')

function mediaWarnaBilah(untuk: string | undefined, tema: Tema | null): string {
  if (tema === null) return `(prefers-color-scheme: ${untuk === 'gelap' ? 'dark' : 'light'})`
  return untuk === tema ? 'all' : 'not all'
}

/**
 * Sets data-tema on <html> (tokens.css reads it) and points the browser bar at the same theme.
 * The two theme-color tags in index.html keep their colours (data-untuk names each one's theme);
 * only which one applies changes.
 */
export function terapkanTema(tema: Tema | null): void {
  const akar = document.documentElement
  if (tema === null) akar.removeAttribute('data-tema')
  else akar.dataset.tema = tema
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][data-untuk]')) {
    meta.setAttribute('media', mediaWarnaBilah(meta.dataset.untuk, tema))
  }
}

/** The theme shown now, and a switch to the other one that is remembered on this device. */
export function useTema(): { tema: Tema; gantiTema: () => void } {
  const [pilihan, setPilihan] = useState<Tema | null>(temaTersimpan)
  const [perangkat, setPerangkat] = useState<Tema>(temaPerangkat)

  useEffect(() => terapkanTema(pilihan), [pilihan])

  useEffect(() => {
    const kueri = kueriPerangkat()
    if (!kueri) return
    const ikuti = () => setPerangkat(kueri.matches ? 'gelap' : 'terang')
    kueri.addEventListener('change', ikuti)
    return () => kueri.removeEventListener('change', ikuti)
  }, [])

  const tema = pilihan ?? perangkat
  const gantiTema = useCallback(() => {
    const baru = lawanTema(tema)
    tulis(KUNCI_TEMA, baru)
    setPilihan(baru)
  }, [tema])

  return { tema, gantiTema }
}
