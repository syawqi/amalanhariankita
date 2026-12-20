import { Ikon } from './Ikon'

/** Shown by the router when a page throws while rendering, instead of its English default screen. */
export function GalatHalaman() {
  return (
    <div className="galat-halaman">
      <h1>Halaman ini gagal ditampilkan</h1>
      <p>Ada kesalahan saat menampilkan halaman ini. Muat ulang aplikasi untuk mencoba lagi.</p>
      <button type="button" className="tombol-utama" onClick={() => window.location.reload()}>
        <Ikon nama="ulang" ukuran={20} />
        Muat ulang
      </button>
    </div>
  )
}
