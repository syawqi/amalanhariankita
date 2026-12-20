import { useId, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTersimpan } from '../../lib/store'
import { useHariIni } from '../../lib/tanggal'
import {
  adalahZikir,
  daftarPilihan,
  hitunganHariIni,
  type Hitungan,
  idTersimpan,
  petaDariTersimpan,
  pilihZikir,
  tambah,
  ulang,
  type PetaHitungan,
} from './hitung'
import { Penghitung } from './Penghitung'
import { SumberZikir, TeksZikir } from './TeksZikir'
import { semuaZikir, type Zikir } from './zikir'
import './tasbih.css'

const GETAR_TARGET_MS = 60

function getarSekali() {
  // iOS Safari has no vibrate.
  if (typeof navigator.vibrate === 'function') navigator.vibrate(GETAR_TARGET_MS)
}

export function Tasbih({ daftar = semuaZikir }: { daftar?: Zikir[] }) {
  const idPilihan = useId()
  const hariIni = useHariIni()
  const [parameter, setParameter] = useSearchParams()
  const [mentahPeta, simpanPeta] = useTersimpan<unknown>('tasbih', {})
  const [mentahTerakhir, simpanTerakhir] = useTersimpan<unknown>('tasbih-terakhir', null)
  const peta = useMemo(() => petaDariTersimpan(mentahPeta), [mentahPeta])

  const zikir = pilihZikir(daftar, parameter.get('bacaan'), idTersimpan(mentahTerakhir))
  const pilihan = daftarPilihan(daftar)
  // A reading opened from its own page (a sholawat) is not offered here; a hidden option keeps it
  // showing as the current choice, and picking anything else leaves it.
  const diLuarDaftar = !pilihan.includes(zikir)

  const hitungan = hitunganHariIni(peta, zikir.id, hariIni)

  function simpanHitungan(baru: Hitungan) {
    const petaBaru: PetaHitungan = { ...peta, [baru.zikir]: baru }
    simpanPeta(petaBaru)
  }

  const onTambah = () => {
    const baru = tambah(hitungan, hariIni)
    simpanHitungan(baru)
    simpanTerakhir(baru.zikir)
    if (zikir.target !== null && baru.jumlah === zikir.target) getarSekali()
  }

  // The link's id would otherwise keep overriding the choice made here.
  function ganti(id: string) {
    simpanTerakhir(id)
    if (parameter.has('bacaan')) setParameter({}, { replace: true })
  }

  return (
    <div className="tasbih">
      <h1>Tasbih</h1>
      <label htmlFor={idPilihan} className="pilihan-label">
        Bacaan
      </label>
      <select id={idPilihan} className="pilihan" value={zikir.id} onChange={(e) => ganti(e.target.value)}>
        {diLuarDaftar && (
          <option value={zikir.id} hidden>
            {zikir.judul}
          </option>
        )}
        {pilihan.map((z) => (
          <option key={z.id} value={z.id}>
            {z.judul}
          </option>
        ))}
      </select>
      {adalahZikir(zikir) && <TeksZikir key={`teks-${zikir.id}`} zikir={zikir} />}
      <Penghitung
        key={`hitung-${zikir.id}`}
        zikir={zikir}
        jumlah={hitungan.jumlah}
        onTambah={onTambah}
        onUlang={() => simpanHitungan(ulang(hitungan, hariIni))}
      />
      {adalahZikir(zikir) && <SumberZikir zikir={zikir} />}
    </div>
  )
}
