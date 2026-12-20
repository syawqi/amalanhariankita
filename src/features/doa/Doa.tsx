import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { KolomCari } from '../../ui/KolomCari'
import { KELOMPOK, kelompokAwal, kelompokDikenal, menurutKategori, semuaBacaan, type Bacaan } from './bacaan'
import { cariBacaan, menyaring, perluCari } from './cari-bacaan'
import './doa.css'

function DaftarJudul({ isi, label }: { isi: Bacaan[]; label: string }) {
  return (
    <ul className="daftar-baris doa-daftar" aria-label={label}>
      {isi.map((b) => (
        <li key={b.id}>
          <Link to={`/doa/${b.id}`}>
            <span className="baris-nama">{b.judul}</span>
            {b.quran !== null && <span className="baris-ket">{b.sumber}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** One tab's list. The parent keys it by tab, so the search text starts empty on every tab. */
function DaftarKelompok({ isi, label }: { isi: Bacaan[]; label: string }) {
  const [kata, setKata] = useState('')
  const kolom = useRef<HTMLInputElement>(null)
  const denganCari = perluCari(isi.length)
  const hasil = cariBacaan(isi, kata)

  function hapusPencarian() {
    setKata('')
    kolom.current?.focus()
  }

  if (isi.length === 0) return <p className="kosong">Belum ada bacaan {label.toLowerCase()}.</p>

  return (
    <>
      {denganCari && (
        <>
          <KolomCari ref={kolom} label={`Cari ${label.toLowerCase()}`} nilai={kata} onUbah={setKata} />
          <p role="status" className="hanya-pembaca-layar">
            {menyaring(kata) && hasil.length > 0 && `${hasil.length} bacaan ditemukan`}
          </p>
        </>
      )}
      {hasil.length === 0 ? (
        <>
          <p className="kosong">Tidak ada bacaan yang cocok dengan “{kata.trim()}”.</p>
          <button type="button" className="tombol-garis doa-hapus-cari" onClick={hapusPencarian}>
            Hapus pencarian
          </button>
        </>
      ) : (
        menurutKategori(hasil).map(({ kategori, isi: isiKategori }, i) =>
          kategori === null ? (
            <DaftarJudul key="tanpa-kategori" isi={isiKategori} label={label} />
          ) : (
            <section key={kategori} className="doa-kategori" aria-labelledby={`kategori-${i}`}>
              <h2 id={`kategori-${i}`}>{kategori}</h2>
              <DaftarJudul isi={isiKategori} label={kategori} />
            </section>
          ),
        )
      )}
    </>
  )
}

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
      <DaftarKelompok key={aktif} isi={isi} label={label} />
    </div>
  )
}
