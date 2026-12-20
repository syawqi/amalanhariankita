import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { jadwalHari, namaHari, singkatanZona } from './hari'
import { formatJam, type Jadwal } from './hitung'
import { useLokasi, type Lokasi } from './lokasi'
import { useFokusJudul } from './fokus'
import { PilihLokasi } from './PilihLokasi'
import { Ikon } from '../../ui/Ikon'
import './salat.css'

const BARIS: { kunci: keyof Jadwal; nama: string }[] = [
  { kunci: 'imsak', nama: 'Imsak' },
  { kunci: 'subuh', nama: 'Subuh' },
  { kunci: 'terbit', nama: 'Terbit' },
  { kunci: 'zuhur', nama: 'Zuhur' },
  { kunci: 'asar', nama: 'Asar' },
  { kunci: 'magrib', nama: 'Magrib' },
  { kunci: 'isya', nama: 'Isya' },
]
const NAMA_SALAT: Record<string, string> = Object.fromEntries(BARIS.map((b) => [b.kunci, b.nama]))

// A hidden tab throttles timers, so visibilitychange is what catches midnight after the app sat in the background.
function useSekarang(): Date {
  const [kini, setKini] = useState(() => new Date())
  useEffect(() => {
    const perbarui = () => setKini(new Date())
    const timer = setInterval(perbarui, 1000)
    document.addEventListener('visibilitychange', perbarui)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', perbarui)
    }
  }, [])
  return kini
}

const dua = (n: number) => String(n).padStart(2, '0')

function formatSisa(ms: number): string {
  const detik = Math.max(0, Math.floor(ms / 1000))
  return `${dua(Math.floor(detik / 3600))}:${dua(Math.floor((detik % 3600) / 60))}:${dua(detik % 60)}`
}

function WaktuSalat({ lokasi, onUbah }: { lokasi: Lokasi; onUbah(): void }) {
  const kini = useSekarang()
  const { jadwal, berikut } = jadwalHari(lokasi, kini)
  const zona = singkatanZona(lokasi.zona)
  const namaBerikut = NAMA_SALAT[berikut.nama] + (berikut.besok ? ' besok' : '')

  return (
    <>
      <div className="lokasi-baris">
        <p className="lokasi-nama">{lokasi.nama}</p>
        <button type="button" className="tombol-kecil" onClick={onUbah}>
          Ubah
        </button>
      </div>
      <p className="lokasi-hari">
        <time>{namaHari(kini, lokasi.zona)}</time>
        {zona && <span> · {zona}</span>}
      </p>

      <section className="berikut" aria-labelledby="judul-berikut">
        <h2 id="judul-berikut">Salat berikutnya</h2>
        <p className="berikut-nama">{namaBerikut}</p>
        <p className="berikut-jam">{formatJam(berikut.waktu, lokasi.zona)}</p>
        <p className="berikut-sisa">
          dalam <span className="hitung">{formatSisa(berikut.waktu.getTime() - kini.getTime())}</span>
        </p>
      </section>

      <ul className="waktu-salat" aria-label="Waktu salat hari ini">
        {BARIS.map(({ kunci, nama }) => {
          const giliran = !berikut.besok && berikut.nama === kunci
          return (
            <li key={kunci} aria-current={giliran ? 'time' : undefined}>
              <span className="waktu-nama">{nama}</span>
              {giliran && <span className="waktu-tanda">berikutnya</span>}
              <time className="waktu-jam">{formatJam(jadwal[kunci], lokasi.zona)}</time>
            </li>
          )
        })}
      </ul>

      <div className="sumber">
        <p>Jadwal ini hasil hitung dan bisa selisih 1–2 menit dari jadwal resmi setempat.</p>
        <p>Dihitung di perangkat ini dengan sudut Subuh 20°, Isya 18°, dan ihtiyat 3 menit. Lokasi tidak dikirim ke mana pun.</p>
      </div>
      <p className="tautan-kiblat">
        <Link to="/kiblat" className="dengan-ikon">
          <Ikon nama="kiblat" ukuran={20} />
          Arah kiblat dari lokasi ini
        </Link>
      </p>
    </>
  )
}

export function Salat() {
  const { lokasi, mintaGps, pilih } = useLokasi()
  const [mengubah, setMengubah] = useState(false)
  const tampilPilihan = lokasi === null || mengubah
  const judulRef = useFokusJudul(tampilPilihan)

  return (
    <div className="salat">
      <h1 ref={judulRef} tabIndex={-1}>
        Jadwal salat
      </h1>
      {tampilPilihan ? (
        <>
          {lokasi && (
            <button type="button" className="tombol-garis batal" onClick={() => setMengubah(false)}>
              Batal
            </button>
          )}
          <PilihLokasi
            pengantar="Waktu salat dihitung untuk lokasi yang dipilih. Lokasi hanya disimpan di perangkat ini."
            mintaGps={mintaGps}
            pilih={pilih}
            onSelesai={() => setMengubah(false)}
          />
        </>
      ) : (
        <WaktuSalat lokasi={lokasi} onUbah={() => setMengubah(true)} />
      )}
    </div>
  )
}
