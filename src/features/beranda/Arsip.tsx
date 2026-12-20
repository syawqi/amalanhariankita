import { Link, useParams } from 'react-router-dom'
import { useHariIni } from '../../lib/tanggal'
import { Ikon } from '../../ui/Ikon'
import { TidakDitemukan } from '../../ui/TidakDitemukan'
import { alamatArsip, arsip, cuplikan, formatTanggal, kelompokBulan, kontenTanggal, LABEL_JENIS, semuaKonten } from './konten'
import { KontenHarian } from './KontenHarian'
import { KontenLain } from './KontenLain'
import './beranda.css'

function KembaliKeArsip() {
  return (
    <Link to="/arsip" className="dengan-ikon kembali-arsip">
      <Ikon nama="kembali" ukuran={20} />
      Kembali ke arsip
    </Link>
  )
}

export function Arsip() {
  const hariIni = useHariIni()
  const kelompok = kelompokBulan(arsip(semuaKonten, hariIni))

  return (
    <div className="arsip">
      <h1>Arsip</h1>
      {kelompok.length === 0 ? (
        <div className="beranda-kosong">
          <p>Belum ada konten harian di aplikasi ini.</p>
          <Link to="/quran" className="dengan-ikon">
            <Ikon nama="quran" ukuran={20} />
            Baca Al-Qur'an
          </Link>
        </div>
      ) : (
        kelompok.map(({ bulan, isi }) => (
          <section key={bulan} aria-labelledby={`bulan-${isi[0].tanggal}`}>
            <h2 id={`bulan-${isi[0].tanggal}`}>{bulan}</h2>
            <ol className="daftar-baris arsip-daftar" aria-label={bulan}>
              {isi.map((k) => (
                <li key={alamatArsip(semuaKonten, k)}>
                  <Link to={alamatArsip(semuaKonten, k)}>
                    <span className="arsip-ket">
                      <time dateTime={k.tanggal}>{formatTanggal(k.tanggal)}</time> · {LABEL_JENIS[k.jenis]}
                    </span>
                    <span className="arsip-cuplikan">{cuplikan(k.terjemah)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  )
}

/** One archived item. A date still ahead reads as not found, like a date or position without content. */
export function ArsipKonten() {
  const { tanggal = '', urut } = useParams()
  const hariIni = useHariIni()
  const konten = kontenTanggal(semuaKonten, tanggal, hariIni, urut)

  if (!konten) {
    return (
      <TidakDitemukan
        judul="Konten tidak ditemukan"
        keterangan="Tidak ada konten untuk tanggal di alamat ini."
        kembaliKe="/arsip"
        labelKembali="Kembali ke arsip"
      />
    )
  }
  return (
    <div className="arsip">
      <h1>Konten {formatTanggal(konten.tanggal)}</h1>
      <KontenHarian konten={konten} />
      <KontenLain konten={konten} kapan="tanggal ini" />
      <KembaliKeArsip />
    </div>
  )
}
