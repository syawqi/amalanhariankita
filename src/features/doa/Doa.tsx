import { Link, useSearchParams } from 'react-router-dom'
import { KELOMPOK, kelompokAwal, kelompokDikenal, semuaBacaan, type Bacaan } from './bacaan'
import './doa.css'

export function Doa({ daftar = semuaBacaan }: { daftar?: Bacaan[] }) {
  const [parameter] = useSearchParams()
  const diminta = parameter.get('kelompok')
  const aktif = kelompokDikenal(diminta) ? diminta : kelompokAwal(daftar)
  const label = KELOMPOK.find((k) => k.id === aktif)?.label ?? ''
  const isi = daftar.filter((b) => b.kelompok === aktif)

  return (
    <div className="doa">
      <h1>Doa</h1>
      <nav aria-label="Kelompok bacaan">
        <ul className="doa-kelompok">
          {KELOMPOK.map((k) => (
            <li key={k.id}>
              <Link to={`/doa?kelompok=${k.id}`} aria-current={k.id === aktif ? 'page' : undefined}>
                {k.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {isi.length === 0 ? (
        <p className="kosong">Belum ada bacaan {label.toLowerCase()}.</p>
      ) : (
        <ul className="doa-daftar" aria-label={label}>
          {isi.map((b) => (
            <li key={b.id}>
              <Link to={`/doa/${b.id}`}>
                <span className="doa-daftar-judul">{b.judul}</span>
                {b.quran !== null && <span className="doa-daftar-ket">{b.sumber}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
