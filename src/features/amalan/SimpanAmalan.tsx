import { useId, useState } from 'react'
import { catat } from '../../lib/analitik'
import { tanggalLokal } from '../../lib/tanggal'
import {
  bacaCentang,
  bacaDaftar,
  kunciButir,
  lepasDariAmalan,
  simpanCentang,
  simpanDaftar,
  tambahButir,
  WAKTU,
  type Amalan,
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
    // Read again at each tap: the list on Beranda, or a tap just before this one, may have changed it.
    const kini = bacaDaftar()
    let baru: Amalan
    if (tersimpan(kini[waktu])) {
      const hasil = lepasDariAmalan(kini, bacaCentang(tanggalLokal(new Date())), waktu, kunci)
      simpanCentang(hasil.centang)
      baru = hasil.daftar
    } else {
      baru = tambahButir(kini, waktu, butir)
      catat('simpan_amalan', { waktu, jenis: butir.jenis })
    }
    setDaftar(baru)
    simpanDaftar(baru)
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
