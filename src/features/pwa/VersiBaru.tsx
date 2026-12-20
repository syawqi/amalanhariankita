import { useRegisterSW } from 'virtual:pwa-register/react'
import { Ikon } from '../../ui/Ikon'
import './pwa.css'

// The status region stays mounted so screen readers announce the text when it appears.
export function VersiBaru() {
  const {
    needRefresh: [perluMuat, setPerluMuat],
    updateServiceWorker,
  } = useRegisterSW()

  return (
    <div role="status" className="versi-baru-wadah">
      {perluMuat && (
        <div className="versi-baru">
          <p>Versi baru tersedia.</p>
          <button type="button" className="tombol-kecil" onClick={() => updateServiceWorker(true)}>
            Muat versi baru
          </button>
          <button type="button" className="tombol-ikon" aria-label="Tutup pemberitahuan" onClick={() => setPerluMuat(false)}>
            <Ikon nama="tutup" ukuran={20} />
          </button>
        </div>
      )}
    </div>
  )
}
