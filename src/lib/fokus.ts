import { useEffect, useRef } from 'react'

/** Moves focus to the page heading when `tampilPilihan` flips, so it is not lost with the screen that disappeared. */
export function useFokusJudul(tampilPilihan: boolean) {
  const judulRef = useRef<HTMLHeadingElement>(null)
  const awal = useRef(true)
  useEffect(() => {
    if (awal.current) {
      awal.current = false
      return
    }
    judulRef.current?.focus()
  }, [tampilPilihan])
  return judulRef
}
