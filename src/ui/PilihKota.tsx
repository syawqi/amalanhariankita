import { useEffect, useMemo, useState } from 'react'
import { sederhanakan } from '../lib/cari'
import type { Lokasi } from '../lib/lokasi'
import { KolomCari } from './KolomCari'

type Kota = Lokasi & { provinsi: string }
type Muatan = { tahap: 'memuat' } | { tahap: 'gagal' } | { tahap: 'siap'; daftar: Kota[] }

export function PilihKota({ onPilih }: { onPilih(l: Lokasi): void }) {
  const [muatan, setMuatan] = useState<Muatan>({ tahap: 'memuat' })
  const [percobaan, setPercobaan] = useState(0)
  const [cari, setCari] = useState('')

  // Loaded on demand: the 55 kB list is not needed until someone opens the picker.
  useEffect(() => {
    let batal = false
    import('../data/kota.json').then(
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

  function cobaLagi() {
    setMuatan({ tahap: 'memuat' })
    setPercobaan((n) => n + 1)
  }

  return (
    <div>
      <KolomCari label="Cari kota atau kabupaten" nilai={cari} onUbah={setCari} bantuan="Nama kota, kabupaten, atau provinsi" />
      {muatan.tahap === 'memuat' && <p role="status">Memuat daftar kota…</p>}
      {muatan.tahap === 'gagal' && (
        <div>
          <p role="alert">Daftar kota gagal dimuat.</p>
          <button type="button" className="tombol-garis" onClick={cobaLagi}>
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
