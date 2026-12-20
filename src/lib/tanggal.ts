import { useEffect, useState } from 'react'

export function tanggalLokal(d: Date): string {
  const bulan = String(d.getMonth() + 1).padStart(2, '0')
  const hari = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${bulan}-${hari}`
}

// Timers are throttled in background tabs, so visibilitychange is what
// catches a day change after the app sat hidden overnight.
export function useHariIni(): string {
  const [hari, setHari] = useState(() => tanggalLokal(new Date()))
  useEffect(() => {
    const perbarui = () => setHari(tanggalLokal(new Date()))
    const timer = setInterval(perbarui, 60_000)
    document.addEventListener('visibilitychange', perbarui)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', perbarui)
    }
  }, [])
  return hari
}
