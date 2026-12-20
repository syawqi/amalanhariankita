import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { alamatAudio, ayatBerikut, tandaiGagalAudio } from './audio'

function bolehGerak(): boolean {
  return !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/**
 * Plays ayahs of one surah through a single audio element, moving on to the next ayah by itself.
 * Nothing is stored: the next ayah is only fetched ahead by a second element, which the browser manages.
 */
export function usePemutarAyat(surah: number, jumlahAyat: number) {
  const audio = useRef<HTMLAudioElement>(null)
  const berikutnya = useRef<HTMLAudioElement | null>(null)
  const [diputar, setDiputarState] = useState<number | null>(null)
  const diputarRef = useRef<number | null>(null)

  const setDiputar = useCallback((nomor: number | null) => {
    diputarRef.current = nomor
    setDiputarState(nomor)
  }, [])

  const mulai = useCallback(
    (nomor: number) => {
      const el = audio.current
      if (!el) return
      el.src = alamatAudio(surah, nomor)
      // A failed source also fires "error" on the element, which is where failure is handled.
      el.play()?.catch(() => {})
      setDiputar(nomor)
      const lanjut = ayatBerikut(nomor, jumlahAyat)
      if (lanjut !== null) {
        berikutnya.current ??= new Audio()
        berikutnya.current.preload = 'auto'
        berikutnya.current.src = alamatAudio(surah, lanjut)
      }
    },
    [surah, jumlahAyat, setDiputar],
  )

  const putar = useCallback(
    (nomor: number) => {
      if (diputarRef.current === nomor) {
        audio.current?.pause()
        setDiputar(null)
        return
      }
      mulai(nomor)
    },
    [mulai, setDiputar],
  )

  useEffect(() => {
    const el = audio.current
    const siap = berikutnya
    return () => {
      el?.pause()
      el?.removeAttribute('src')
      if (siap.current) siap.current.removeAttribute('src')
    }
  }, [])

  function selesai() {
    const sekarang = diputarRef.current
    if (sekarang === null) return
    const lanjut = ayatBerikut(sekarang, jumlahAyat)
    if (lanjut === null) {
      setDiputar(null)
      return
    }
    mulai(lanjut)
    document
      .getElementById(`ayat-${lanjut}`)
      ?.scrollIntoView?.({ block: 'nearest', behavior: bolehGerak() ? 'smooth' : 'auto' })
  }

  const propsAudio = {
    ref: audio,
    preload: 'none' as const,
    onEnded: selesai,
    // Browsers fire "pause" just before "ended"; that one must not stop the sequence.
    onPause: (e: SyntheticEvent<HTMLAudioElement>) => {
      if (e.currentTarget.paused && !e.currentTarget.ended) setDiputar(null)
    },
    onError: () => {
      setDiputar(null)
      tandaiGagalAudio()
    },
  }

  return { diputar, putar, propsAudio }
}
