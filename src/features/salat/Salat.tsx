import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSekarang } from '../../lib/tanggal'
import { jadwalHari, NAMA_WAKTU, namaHari, singkatanZona, type Berikut } from './hari'
import { formatJam, type Jadwal } from './hitung'
import { CATATAN_SELISIH_JADWAL } from '../../lib/catatan-jadwal'
import { useFokusJudul } from '../../lib/fokus'
import { useLokasi, type Lokasi } from '../../lib/lokasi'
import { Ikon } from '../../ui/Ikon'
import { PilihLokasi } from '../../ui/PilihLokasi'
import './salat.css'

const BARIS = (Object.keys(NAMA_WAKTU) as (keyof Jadwal)[]).map((kunci) => ({ kunci, nama: NAMA_WAKTU[kunci] }))

const JADWAL_TIDAK_TERHITUNG =
  'Waktu salat tidak bisa dihitung untuk lokasi ini hari ini: di dekat kutub matahari bisa tidak terbit atau tidak terbenam. Pilih lokasi lain dengan tombol Ubah.'

const dua = (n: number) => String(n).padStart(2, '0')

function formatSisa(ms: number): string {
  const detik = Math.max(0, Math.floor(ms / 1000))
  return `${dua(Math.floor(detik / 3600))}:${dua(Math.floor((detik % 3600) / 60))}:${dua(detik % 60)}`
}

function WaktuSalat({ lokasi, onUbah }: { lokasi: Lokasi; onUbah(): void }) {
  const kini = useSekarang()
  const hari = jadwalHari(lokasi, kini)
  const zona = singkatanZona(lokasi.zona)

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
      {hari ? (
        <RincianJadwal jadwal={hari.jadwal} berikut={hari.berikut} kini={kini} zona={lokasi.zona} />
      ) : (
        <p className="kosong">{JADWAL_TIDAK_TERHITUNG}</p>
      )}
      <p className="tautan-kiblat">
        <Link to="/kiblat" className="dengan-ikon">
          <Ikon nama="kiblat" ukuran={20} />
          Arah kiblat dari lokasi ini
        </Link>
      </p>
    </>
  )
}

function RincianJadwal({ jadwal, berikut, kini, zona }: { jadwal: Jadwal; berikut: Berikut; kini: Date; zona: string }) {
  const namaBerikut = NAMA_WAKTU[berikut.nama] + (berikut.besok ? ' besok' : '')

  return (
    <>
      <section className="berikut" aria-labelledby="judul-berikut">
        <h2 id="judul-berikut">Salat berikutnya</h2>
        <p className="berikut-nama">{namaBerikut}</p>
        <p className="berikut-jam">{formatJam(berikut.waktu, zona)}</p>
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
              <time className="waktu-jam">{formatJam(jadwal[kunci], zona)}</time>
            </li>
          )
        })}
      </ul>

      <div className="sumber">
        <p>{CATATAN_SELISIH_JADWAL}</p>
        <p>Dihitung di perangkat ini dengan sudut Subuh 20°, Isya 18°, dan ihtiyat 3 menit. Lokasi tidak dikirim ke mana pun.</p>
      </div>
    </>
  )
}

export function Salat() {
  const { lokasi, mintaGps, batalkanGps, pilih } = useLokasi()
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
            batalkanGps={batalkanGps}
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
