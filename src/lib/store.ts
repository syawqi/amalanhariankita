import { useCallback, useState } from 'react'

// Exported for the theme script in index.html, which reads its key before the app loads.
export const AWALAN = 'aam:'

// getItem/setItem can throw (blocked storage, quota, private mode), and a
// stored string can be corrupt, so every access falls back instead of failing.
export function baca<T>(kunci: string, bawaan: T): T {
  try {
    const mentah = localStorage.getItem(AWALAN + kunci)
    return mentah === null ? bawaan : (JSON.parse(mentah) as T)
  } catch {
    return bawaan
  }
}

export function tulis<T>(kunci: string, nilai: T): void {
  try {
    localStorage.setItem(AWALAN + kunci, JSON.stringify(nilai))
  } catch {
    // Storage full or blocked: the value lives in memory until the tab closes.
  }
}

export function useTersimpan<T>(kunci: string, bawaan: T): [T, (v: T) => void] {
  const [nilai, setNilai] = useState<T>(() => baca(kunci, bawaan))
  const simpan = useCallback(
    (v: T) => {
      setNilai(v)
      tulis(kunci, v)
    },
    [kunci],
  )
  return [nilai, simpan]
}
