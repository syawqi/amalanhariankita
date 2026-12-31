import { useId, useState } from 'react'
import { tanggalLokal } from '../../lib/tanggal'
import {
  bacaCentang,
  bacaDaftar,
  kunciButir,
  lepasCentang,
  simpanCentang,
  simpanDaftar,
  ubahButir,
  WAKTU,
  type Butir,
  type Waktu,
} from './daftar'
import './amalan.css'

export function SimpanAmalan({ butir }: { butir: Butir }) {
  const [daftar, setDaftar] = useState(bacaDaftar)
  const judul = useId()
  const kunci = kunciButir(butir)
  const tersimpan = (isi: Butir[]) => isi.some((b) => kunciButir(b) === kunci)

  function ubah(waktu: Waktu) {
    const baru = ubahButir(daftar, waktu, butir)
    setDaftar(baru)
    simpanDaftar(baru)
    if (!tersimpan(baru[waktu])) simpanCentang(lepasCentang(bacaCentang(tanggalLokal(new Date())), waktu, kunci))
  }

  return (
    <div className="simpan-amalan" role="group" aria-labelledby={judul}>
      <span id={judul}>Simpan ke amalan</span>
      {WAKTU.map((w) => (
        <button key={w.id} type="button" className="tombol-kecil" aria-pressed={tersimpan(daftar[w.id])} onClick={() => ubah(w.id)}>
          {w.label}
        </button>
      ))}
    </div>
  )
}
