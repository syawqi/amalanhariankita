import { useCallback, useEffect, useState } from 'react'

export type StatusKompas = 'perlu-izin' | 'aktif' | 'ditolak' | 'tidak-ada'

const BATAS_TANPA_DATA_MS = 3000

type PeristiwaArah = Event & { webkitCompassHeading?: number; alpha?: number | null; absolute?: boolean }
type PeristiwaDenganIzin = { requestPermission?: () => Promise<'granted' | 'denied'> }

const adaSensor = () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
const izinIos = () =>
  adaSensor() ? (window.DeviceOrientationEvent as unknown as PeristiwaDenganIzin).requestPermission : undefined

/** Heading in degrees clockwise from north, or null when this event cannot tell. */
function bacaArah(e: PeristiwaArah): number | null {
  if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) return e.webkitCompassHeading
  // Plain `deviceorientation` alpha is relative to wherever the phone started, so only absolute readings count.
  if (e.absolute === true && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) return (360 - e.alpha + 360) % 360
  return null
}

function statusAwal(): StatusKompas {
  if (!adaSensor()) return 'tidak-ada'
  return izinIos() ? 'perlu-izin' : 'tidak-ada'
}

/**
 * iOS needs a tap before it sends any heading, so it starts at 'perlu-izin'. Elsewhere listening starts at once and the status
 * stays 'tidak-ada' until the first reading arrives, which is also where it returns to if readings stop coming.
 */
export function useKompas(): { status: StatusKompas; arah: number | null; mintaIzin(): Promise<void> } {
  const [status, setStatus] = useState<StatusKompas>(statusAwal)
  const [arah, setArah] = useState<number | null>(null)
  const [mendengar, setMendengar] = useState(() => adaSensor() && !izinIos())

  useEffect(() => {
    if (!mendengar) return
    const nama = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
    const penjaga = setTimeout(() => setStatus('tidak-ada'), BATAS_TANPA_DATA_MS)
    const terima = (e: Event) => {
      const nilai = bacaArah(e as PeristiwaArah)
      if (nilai === null) return
      clearTimeout(penjaga)
      setArah(nilai)
      setStatus('aktif')
    }
    window.addEventListener(nama, terima)
    return () => {
      clearTimeout(penjaga)
      window.removeEventListener(nama, terima)
    }
  }, [mendengar])

  const mintaIzin = useCallback(async () => {
    const minta = izinIos()
    if (!minta) return
    try {
      const jawaban = await minta.call(window.DeviceOrientationEvent)
      if (jawaban === 'granted') {
        setStatus('tidak-ada')
        setMendengar(true)
      } else setStatus('ditolak')
    } catch {
      setStatus('ditolak')
    }
  }, [])

  return { status, arah, mintaIzin }
}
