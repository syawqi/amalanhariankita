import { Link } from 'react-router-dom'
import { Ikon } from './Ikon'

/** The page for an address with nothing behind it: an unknown route, surah, reading or archive date. */
export function TidakDitemukan({
  judul = 'Halaman tidak ditemukan',
  keterangan = 'Alamat ini tidak ada di aplikasi.',
  kembaliKe = '/',
  labelKembali = 'Kembali ke Beranda',
}: {
  judul?: string
  keterangan?: string
  kembaliKe?: string
  labelKembali?: string
}) {
  return (
    <div className="tidak-ditemukan" data-tidak-ditemukan>
      <h1>{judul}</h1>
      <p>{keterangan}</p>
      <Link to={kembaliKe} className="dengan-ikon">
        <Ikon nama="kembali" ukuran={20} />
        {labelKembali}
      </Link>
    </div>
  )
}
