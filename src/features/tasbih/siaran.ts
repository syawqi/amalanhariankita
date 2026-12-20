import { useEffect, useState } from 'react'

/**
 * Text for an aria-live region that changes at most once per `jedaMs`, so quick taps do not make a screen reader
 * read every number. A change flagged `segera` goes through at once; the rest wait and show the latest value.
 */
export function useSiaranTenang(pesan: string, segera: boolean, jedaMs = 1000): string {
  const [teks, setTeks] = useState(pesan)
  const [terakhir, setTerakhir] = useState(0)

  useEffect(() => {
    if (pesan === teks) return
    const sisa = jedaMs - (Date.now() - terakhir)
    const umumkan = () => {
      setTeks(pesan)
      setTerakhir(Date.now())
    }
    if (segera || sisa <= 0) {
      umumkan()
      return
    }
    const timer = setTimeout(umumkan, sisa)
    return () => clearTimeout(timer)
  }, [pesan, segera, jedaMs, teks, terakhir])

  return teks
}
