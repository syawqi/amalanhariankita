import { useEffect, useId, useMemo, useState } from 'react'
import type { Lokasi } from './lokasi'

type Kota = Lokasi & { provinsi: string }
type Muatan = { tahap: 'memuat' } | { tahap: 'gagal' } | { tahap: 'siap'; daftar: Kota[] }

// "Kota Makassar", "kota  makassar" and "Makassar" all reduce to a string containing "makassar".
function sederhanakan(teks: string): string {
  return teks
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function PilihKota({ onPilih }: { onPilih(l: Lokasi): void }) {
  const [muatan, setMuatan] = useState<Muatan>({ tahap: 'memuat' })
  const [percobaan, setPercobaan] = useState(0)
  const [cari, setCari] = useState('')
  const idCari = useId()

  // Loaded on demand: the 55 kB list is not needed until someone opens the picker.
  useEffect(() => {
    let batal = false
    import('../../data/kota.json').then(
      (modul) => !batal && setMuatan({ tahap: 'siap', daftar: modul.default as Kota[] }),
      () => !batal && setMuatan({ tahap: 'gagal' }),
    )
    return () => {
      batal = true
    }
  }, [percobaan])

  const indeks = useMemo(
    () => (muatan.tahap === 'siap' ? muatan.daftar.map((k) => sederhanakan(`${k.nama} ${k.provinsi}`)) : []),
    [muatan],
  )
  const hasil = useMemo(() => {
    if (muatan.tahap !== 'siap') return []
    const kunci = sederhanakan(cari)
    if (!kunci) return muatan.daftar
    return muatan.daftar.filter((_, i) => indeks[i].includes(kunci))
  }, [muatan, indeks, cari])

  return (
    <div className="pilih-kota">
      <label htmlFor={idCari}>Cari kota atau kabupaten</label>
      <input
        id={idCari}
        type="search"
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${idCari}-bantu`}
      />
      <p id={`${idCari}-bantu`} className="bantuan">
        Nama kota, kabupaten, atau provinsi
      </p>
      {muatan.tahap === 'memuat' && <p role="status">Memuat daftar kota…</p>}
      {muatan.tahap === 'gagal' && (
        <div>
          <p role="alert">Daftar kota gagal dimuat.</p>
          <button type="button" className="tombol-garis" onClick={() => {
              setMuatan({ tahap: 'memuat' })
              setPercobaan((n) => n + 1)
            }}>
            Coba lagi
          </button>
        </div>
      )}
      {muatan.tahap === 'siap' &&
        (hasil.length === 0 ? (
          <p className="kosong">Tidak ada kota atau kabupaten yang cocok dengan “{cari.trim()}”.</p>
        ) : (
          <ul className="daftar-baris baris-kota" aria-label="Daftar kota">
            {hasil.map((k) => (
              <li key={k.nama}>
                <button type="button" onClick={() => onPilih({ nama: k.nama, lat: k.lat, lon: k.lon, zona: k.zona })}>
                  <span className="baris-nama">{k.nama}</span>{' '}
                  <span className="baris-ket">{k.provinsi}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}
    </div>
  )
}
