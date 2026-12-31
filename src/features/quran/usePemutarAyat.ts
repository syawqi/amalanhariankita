import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { catat } from '../../lib/analitik'
import { alamatAudio, ayatBerikut, perluGulir, tandaiGagalAudio } from './audio'

function bolehGerak(): boolean {
  return !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
}

// The free area is what the ayah's own scroll margins leave: the sticky reading bar above, the bottom bar below.
function gulirKeAyat(nomor: number) {
  const el = document.getElementById(`ayat-${nomor}`)
  if (!el) return
  const gaya = getComputedStyle(el)
  const batasAtas = Number.parseFloat(gaya.scrollMarginTop) || 0
  const batasBawah = window.innerHeight - (Number.parseFloat(gaya.scrollMarginBottom) || 0)
  const kotak = el.getBoundingClientRect()
  if (!perluGulir(kotak.top, kotak.bottom, batasAtas, batasBawah)) return
  el.scrollIntoView?.({ block: 'start', behavior: bolehGerak() ? 'smooth' : 'auto' })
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
      el.play()?.catch((e: unknown) => {
        // Changing src rejects the previous play with AbortError. Any other refusal (no gesture on
        // auto-advance, lock screen) fires no event, so the state must be cleared here.
        if (e instanceof DOMException && e.name === 'AbortError') return
        if (diputarRef.current === nomor) setDiputar(null)
      })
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
      catat('putar_ayat')
    },
    [mulai, setDiputar],
  )

  useEffect(() => {
    const el = audio.current
    const siap = berikutnya
    return () => {
      el?.pause()
      // load() after dropping src also cancels a download still in flight.
      for (const e of [el, siap.current]) {
        e?.removeAttribute('src')
        e?.load()
      }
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
    gulirKeAyat(lanjut)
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
