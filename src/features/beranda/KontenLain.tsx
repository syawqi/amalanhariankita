import { Link } from 'react-router-dom'
import { alamatArsip, kontenPadaTanggal, semuaKonten, type Konten } from './konten'

/** Links to the other items published on the same date as `konten`, if any. */
export function KontenLain({ konten, kapan }: { konten: Konten; kapan: string }) {
  const lain = kontenPadaTanggal(semuaKonten, konten.tanggal).filter((k) => k !== konten)
  if (lain.length === 0) return null
  return (
    <ul className="konten-lain">
      {lain.map((k) => (
        <li key={alamatArsip(semuaKonten, k)}>
          <Link to={alamatArsip(semuaKonten, k)}>
            {lain.length === 1 ? 'Ada satu lagi' : 'Juga'} untuk {kapan}: {k.sumber}
          </Link>
        </li>
      ))}
    </ul>
  )
}
