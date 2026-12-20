import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ikon } from '../../ui/Ikon'
import { daftarSurah } from './data'
import { terakhirDibaca } from './penanda'

/** A link back to the last-read ayah, or nothing when none is saved. Read once, when the page opens. */
export function LanjutkanMembaca({ className }: { className?: string }) {
  const [terakhir] = useState(terakhirDibaca)
  if (!terakhir) return null
  return (
    <Link to={`/quran/${terakhir.surah}?ayat=${terakhir.ayat}`} className={className ? `dengan-ikon ${className}` : 'dengan-ikon'}>
      <Ikon nama="quran" ukuran={20} />
      Lanjutkan membaca {daftarSurah[terakhir.surah - 1].nama}, ayat {terakhir.ayat}
    </Link>
  )
}
