import { useEffect, useRef, useState } from 'react'
import { useFokusJudul } from '../../lib/fokus'
import { useLokasi, type Lokasi } from '../../lib/lokasi'
import { Ikon } from '../../ui/Ikon'
import { PilihLokasi } from '../../ui/PilihLokasi'
import { useKompas } from './kompas'
import { Piringan } from './Piringan'
import { arahMataAngin, selisihKeKiblat, sudutKiblat } from './sudut'
import './kiblat.css'

const JEDA_PEMBARUAN_TEKS_MS = 2000
const TOLERANSI_LURUS = 5

function petunjukArah(selisih: number): string {
  const derajat = Math.round(Math.abs(selisih))
  if (derajat <= TOLERANSI_LURUS) return 'Ponsel sudah menghadap kiblat.'
  return `Putar ke ${selisih > 0 ? 'kanan' : 'kiri'} sekitar ${derajat}°.`
}

/** Refreshed every couple of seconds from the latest reading: the dial is the live view, and a screen reader should not hear every sensor event. */
function Petunjuk({ kiblat, arah }: { kiblat: number; arah: number }) {
  const [teks, setTeks] = useState(() => petunjukArah(selisihKeKiblat(kiblat, arah)))
  const terbaru = useRef(arah)

  useEffect(() => {
    terbaru.current = arah
  }, [arah])

  useEffect(() => {
    const timer = setInterval(() => setTeks(petunjukArah(selisihKeKiblat(kiblat, terbaru.current))), JEDA_PEMBARUAN_TEKS_MS)
    return () => clearInterval(timer)
  }, [kiblat])

  return (
    <p role="status" className="petunjuk">
      {teks}
    </p>
  )
}

function Kompas({ kiblat }: { kiblat: number }) {
  const { status, arah, mintaIzin } = useKompas()
  const hidup = status === 'aktif' && arah !== null

  return (
    <section className="kompas" aria-labelledby="judul-kompas">
      <h2 id="judul-kompas">Piringan kiblat</h2>
      <Piringan kiblat={kiblat} arah={hidup ? arah : null} />
      {hidup ? (
        <Petunjuk kiblat={kiblat} arah={arah} />
      ) : (
        <p className="keterangan-gambar">Gambar tetap, bukan kompas. Utara di atas. Jarum menunjuk arah kiblat dari utara.</p>
      )}
      {status === 'perlu-izin' && (
        <>
          <p>Supaya piringan berputar mengikuti ponsel, kompas memakai sensor arah. Peramban akan meminta izin dulu.</p>
          <button type="button" className="tombol-utama" onClick={mintaIzin}>
            <Ikon nama="kiblat" ukuran={20} />
            Aktifkan kompas
          </button>
        </>
      )}
      {status === 'menunggu' && <p role="status">Menunggu arah dari sensor ponsel…</p>}
      {status === 'ditolak' && <p>Izin sensor arah ditolak, jadi piringan tidak bisa berputar mengikuti ponsel. Pakai sudut di atas dengan kompas lain.</p>}
      {status === 'tidak-ada' && <p>Perangkat ini tidak punya sensor arah, jadi piringan tidak bisa berputar. Pakai sudut di atas dengan kompas lain.</p>}
    </section>
  )
}

function ArahKiblat({ lokasi, onUbah }: { lokasi: Lokasi; onUbah(): void }) {
  const kiblat = sudutKiblat(lokasi.lat, lokasi.lon)

  return (
    <>
      <div className="lokasi-baris">
        <p className="lokasi-nama">{lokasi.nama}</p>
        <button type="button" className="tombol-kecil" onClick={onUbah}>
          Ubah
        </button>
      </div>

      <section className="sudut-kiblat" aria-labelledby="judul-sudut">
        <h2 id="judul-sudut">Arah kiblat</h2>
        <p className="sudut-angka">{Math.round(kiblat)}° dari utara</p>
        <p className="sudut-mata-angin">ke arah {arahMataAngin(kiblat)}</p>
        <p>Hadapkan kompas fisik atau kompas ponsel ke angka ini, dihitung searah jarum jam dari utara.</p>
      </section>

      <Kompas kiblat={kiblat} />

      <p className="catatan-kalibrasi">
        Kompas ponsel bisa meleset di dekat logam atau magnet. Kalau arahnya terasa janggal, gerakkan ponsel membentuk angka delapan beberapa kali.
      </p>
      <p className="catatan-kalibrasi">Dihitung di perangkat ini dari lokasi yang dipilih. Lokasi tidak dikirim ke mana pun.</p>
    </>
  )
}

export function Kiblat() {
  const { lokasi, mintaGps, batalkanGps, pilih } = useLokasi()
  const [mengubah, setMengubah] = useState(false)
  const tampilPilihan = lokasi === null || mengubah
  const judulRef = useFokusJudul(tampilPilihan)

  return (
    <div className="kiblat">
      <h1 ref={judulRef} tabIndex={-1}>
        Arah kiblat
      </h1>
      {tampilPilihan ? (
        <>
          {lokasi && (
            <button type="button" className="tombol-garis batal" onClick={() => setMengubah(false)}>
              Batal
            </button>
          )}
          <PilihLokasi
            pengantar="Arah kiblat dihitung dari lokasi yang dipilih. Lokasi hanya disimpan di perangkat ini."
            mintaGps={mintaGps}
            batalkanGps={batalkanGps}
            pilih={pilih}
            onSelesai={() => setMengubah(false)}
          />
        </>
      ) : (
        <ArahKiblat lokasi={lokasi} onUbah={() => setMengubah(true)} />
      )}
    </div>
  )
}
