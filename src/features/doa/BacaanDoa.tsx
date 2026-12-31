import { useEffect, useRef, useState, type Ref } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { KREDIT_TEKS_KEMENAG } from '../../lib/kredit'
import { Ikon } from '../../ui/Ikon'
import { TautanLuar } from '../../ui/TautanLuar'
import { TidakDitemukan } from '../../ui/TidakDitemukan'
import { asalAmalan } from '../amalan/daftar'
import { SimpanAmalan } from '../amalan/SimpanAmalan'
import { jumlahBagianAwal, KELOMPOK, semuaBacaan, type Bacaan, type Bagian } from './bacaan'
import './doa.css'


/** A reading opened from the daily list ends with the way back to it; any other, with its tab of the Doa page. */
function KembaliKeDaftar({ kelompok }: { kelompok: string }) {
  const asal = asalAmalan(useLocation().state)
  return (
    <Link to={asal ? '/' : `/doa?kelompok=${kelompok}`} state={asal ? { amalan: asal } : undefined} className="dengan-ikon doa-kembali">
      <Ikon nama="kembali" ukuran={20} />
      {asal ? 'Kembali ke amalan saya' : 'Kembali ke daftar'}
    </Link>
  )
}

// Kemenag strings carry stray spaces; they are trimmed here and never changed in the data.
function IsiBagian({ bagian, fokusRef }: { bagian: Bagian; fokusRef?: Ref<HTMLDivElement> }) {
  return (
    <div className="doa-bagian" ref={fokusRef} tabIndex={fokusRef ? -1 : undefined}>
      {bagian.ayat !== undefined && <p className="doa-bagian-ayat">Ayat {bagian.ayat}</p>}
      <p className="teks-arab doa-arab" lang="ar" dir="rtl">
        {bagian.arab.trim()}
      </p>
      {bagian.latin.trim() !== '' && <p className="doa-latin">{bagian.latin.trim()}</p>}
      {bagian.terjemah.trim() !== '' && <p className="doa-terjemah">{bagian.terjemah.trim()}</p>}
      {bagian.catatan !== null && (
        <details className="ayat-catatan">
          <summary>
            <Ikon nama="catatan" ukuran={20} />
            Catatan kaki
          </summary>
          <p>{bagian.catatan.trim()}</p>
        </details>
      )}
    </div>
  )
}

function Sumber({ bacaan }: { bacaan: Bacaan }) {
  if (bacaan.quran !== null) {
    const { surah, ayat } = bacaan.quran
    return (
      <div className="sumber doa-sumber">
        <p>Sumber: {bacaan.sumber}</p>
        <p>{KREDIT_TEKS_KEMENAG}</p>
        <p>
          <Link to={`/quran/${surah}?ayat=${ayat[0]}`} className="dengan-ikon">
            <Ikon nama="quran" ukuran={20} />
            Buka di Al-Qur'an
          </Link>
        </p>
      </div>
    )
  }
  return (
    <div className="sumber doa-sumber">
      <p>
        Sumber: {bacaan.url === null ? bacaan.sumber : <TautanLuar href={bacaan.url}>{bacaan.sumber}</TautanLuar>}
      </p>
      {bacaan.asal !== null && (
        <p>
          {bacaan.asal.label}: {bacaan.asal.teks}
        </p>
      )}
    </div>
  )
}

function IsiBacaan({ bacaan }: { bacaan: Bacaan }) {
  const awal = jumlahBagianAwal(bacaan)
  const [semua, setSemua] = useState(false)
  const bagianLanjut = useRef<HTMLDivElement>(null)
  const tampil = semua ? bacaan.bagian : bacaan.bagian.slice(0, awal)

  useEffect(() => {
    if (semua) bagianLanjut.current?.focus()
  }, [semua])

  return (
    <>
      <div className="doa-isi" id="isi-bacaan">
        {tampil.map((b, i) => (
          <IsiBagian key={i} bagian={b} fokusRef={i === awal && awal < bacaan.bagian.length ? bagianLanjut : undefined} />
        ))}
      </div>
      {!semua && awal < bacaan.bagian.length && (
        <button type="button" className="tombol-garis doa-tampilkan" aria-expanded={false} aria-controls="isi-bacaan" onClick={() => setSemua(true)}>
          Tampilkan seluruhnya
        </button>
      )}
    </>
  )
}

export function BacaanDoa({ daftar = semuaBacaan }: { daftar?: Bacaan[] }) {
  const { id } = useParams()
  const bacaan = daftar.find((b) => b.id === id)

  if (bacaan === undefined) {
    return (
      <TidakDitemukan
        judul="Bacaan tidak ditemukan"
        keterangan="Tidak ada bacaan dengan alamat ini."
        kembaliKe="/doa"
        labelKembali="Kembali ke daftar"
      />
    )
  }

  const kelompok = KELOMPOK.find((k) => k.id === bacaan.kelompok)?.label
  return (
    <div className="doa">
      <p className="doa-jenis">{kelompok}</p>
      <h1>{bacaan.judul}</h1>
      <SimpanAmalan butir={{ jenis: 'bacaan', id: bacaan.id }} />
      {/* Keyed by id so the expanded state does not carry over to another reading. */}
      <IsiBacaan key={bacaan.id} bacaan={bacaan} />
      {bacaan.tasbih && (
        <p className="doa-tasbih">
          <Link to={`/tasbih?bacaan=${bacaan.id}`} className="tombol-garis">
            <Ikon nama="tasbih" ukuran={20} />
            Hitung dengan tasbih
          </Link>
        </p>
      )}
      <Sumber bacaan={bacaan} />
      <KembaliKeDaftar kelompok={bacaan.kelompok} />
    </div>
  )
}
