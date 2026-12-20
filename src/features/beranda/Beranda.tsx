import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHariIni, useSekarang } from '../../lib/tanggal'
import { Ikon } from '../../ui/Ikon'
import { daftarSurah } from '../quran/data'
import { terakhirDibaca } from '../quran/penanda'
import { jadwalHari, NAMA_WAKTU, singkatanZona } from '../salat/hari'
import { formatJam } from '../salat/hitung'
import { useLokasi, type Lokasi } from '../salat/lokasi'
import { AKUN_INSTAGRAM, formatTanggal, kontenHariIni, semuaKonten, URL_INSTAGRAM } from './konten'
import { KontenHarian } from './KontenHarian'
import { KontenLain } from './KontenLain'
import { sisaWaktu } from './sisa'
import './beranda.css'

function SalatBerikutnya({ lokasi }: { lokasi: Lokasi }) {
  const kini = useSekarang()
  const hari = jadwalHari(lokasi, kini)
  if (!hari) {
    return (
      <Link to="/salat" className="dengan-ikon">
        <Ikon nama="jam" ukuran={20} />
        Jadwal salat tidak bisa dihitung untuk lokasi ini
      </Link>
    )
  }
  const { berikut } = hari
  const zona = singkatanZona(lokasi.zona)
  const nama = NAMA_WAKTU[berikut.nama] + (berikut.besok ? ' besok' : '')
  const jam = formatJam(berikut.waktu, lokasi.zona) + (zona ? ` ${zona}` : '')
  return (
    <Link to="/salat" className="dengan-ikon">
      <Ikon nama="jam" ukuran={20} />
      <span>
        Salat berikutnya: {nama} pukul {jam}, {sisaWaktu(berikut.waktu.getTime() - kini.getTime())} lagi
      </span>
    </Link>
  )
}

function Pintasan() {
  const { lokasi } = useLokasi()
  const [terakhir] = useState(terakhirDibaca)
  return (
    <div className="pintasan">
      {lokasi ? (
        <SalatBerikutnya lokasi={lokasi} />
      ) : (
        <Link to="/salat" className="dengan-ikon">
          <Ikon nama="jam" ukuran={20} />
          Atur lokasi untuk jadwal salat
        </Link>
      )}
      {terakhir && (
        <Link to={`/quran/${terakhir.surah}?ayat=${terakhir.ayat}`} className="dengan-ikon">
          <Ikon nama="quran" ukuran={20} />
          Lanjutkan membaca {daftarSurah[terakhir.surah - 1].nama}, ayat {terakhir.ayat}
        </Link>
      )}
      <Link to="/arsip" className="dengan-ikon">
        <Ikon nama="arsip" ukuran={20} />
        Arsip konten
      </Link>
    </div>
  )
}

export function Beranda() {
  const hariIni = useHariIni()
  const konten = kontenHariIni(semuaKonten, hariIni)

  return (
    <div className="beranda">
      {konten === null ? (
        <>
          <h1>Hari ini</h1>
          <p className="beranda-keterangan">{formatTanggal(hariIni, true)}</p>
          <div className="beranda-kosong">
            <p>Belum ada konten harian di aplikasi ini.</p>
            <Link to="/quran" className="dengan-ikon">
              <Ikon nama="quran" ukuran={20} />
              Baca Al-Qur'an
            </Link>
          </div>
        </>
      ) : konten.tanggal === hariIni ? (
        <>
          <h1>Hari ini</h1>
          <p className="beranda-keterangan">{formatTanggal(hariIni, true)}</p>
          <KontenHarian konten={konten} />
          <KontenLain konten={konten} kapan="hari ini" />
        </>
      ) : (
        <>
          <h1>Konten {formatTanggal(konten.tanggal)}</h1>
          <p className="beranda-keterangan">Belum ada konten baru untuk hari ini. Ini konten terakhir.</p>
          <KontenHarian konten={konten} />
          <KontenLain konten={konten} kapan="tanggal ini" />
        </>
      )}
      <Pintasan />
      <p className="beranda-instagram">
        <a href={URL_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
          <Ikon nama="tautan-luar" ukuran={20} />
          Instagram {AKUN_INSTAGRAM}
          <span className="hanya-pembaca-layar"> (membuka tab baru)</span>
        </a>
      </p>
    </div>
  )
}
