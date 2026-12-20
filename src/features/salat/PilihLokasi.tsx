import { useEffect, useState } from 'react'
import type { HasilGps, Lokasi } from './lokasi'
import { PilihKota } from './PilihKota'
import { Ikon } from '../../ui/Ikon'
import './salat.css'

const PESAN_GPS: Record<Exclude<HasilGps, 'ok'>, string> = {
  ditolak: 'Izin lokasi ditolak. Pilih kota di bawah, atau izinkan lokasi di pengaturan peramban lalu coba lagi.',
  'tidak-ada': 'Lokasi perangkat tidak bisa ditemukan. Pilih kota di bawah.',
}

/** The two ways to set a location: the device's GPS or a city from the list. Shared by the prayer times and qibla pages. */
export function PilihLokasi({
  pengantar,
  mintaGps,
  batalkanGps,
  pilih,
  onSelesai,
}: {
  pengantar: string
  mintaGps(): Promise<HasilGps>
  batalkanGps(): void
  pilih(l: Lokasi): void
  onSelesai(): void
}) {
  const [gps, setGps] = useState<'diam' | 'mencari' | HasilGps>('diam')
  const adaGps = typeof navigator !== 'undefined' && 'geolocation' in navigator

  // Leaving the picker (Batal, or a city picked) abandons a search still running.
  useEffect(() => batalkanGps, [batalkanGps])

  async function pakaiGps() {
    setGps('mencari')
    const hasil = await mintaGps()
    if (hasil === 'ok') onSelesai()
    else setGps(hasil)
  }

  return (
    <>
      <p className="pengantar">{pengantar}</p>
      {adaGps ? (
        <div className="gps">
          <button type="button" className="tombol-utama" onClick={pakaiGps} disabled={gps === 'mencari'}>
            <Ikon nama="lokasi" ukuran={20} />
            Gunakan lokasi saya
          </button>
          {gps === 'mencari' && <p role="status">Mencari lokasi…</p>}
          {(gps === 'ditolak' || gps === 'tidak-ada') && <p role="status">{PESAN_GPS[gps]}</p>}
        </div>
      ) : (
        <p role="status">Perangkat ini tidak punya GPS. Pilih kota di bawah.</p>
      )}
      <h2>Pilih kota</h2>
      <PilihKota
        onPilih={(l) => {
          pilih(l)
          onSelesai()
        }}
      />
    </>
  )
}
