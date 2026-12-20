import { useId, useRef, useState } from 'react'
import { Ikon } from '../../ui/Ikon'
import { bagikanTeks, type HasilBagikan } from './berbagi'

export function Bagikan({ teks }: { teks: string }) {
  const [hasil, setHasil] = useState<HasilBagikan | null>(null)
  const sedang = useRef(false)
  const idKotak = useId()

  async function bagikan() {
    // The share sheet stays open while its promise is pending; a second tap would throw InvalidStateError.
    if (sedang.current) return
    sedang.current = true
    setHasil(null)
    setHasil(await bagikanTeks(teks))
    sedang.current = false
  }

  return (
    <div className="bagikan">
      <button type="button" className="tombol-garis" onClick={bagikan}>
        <Ikon nama="bagikan" ukuran={20} />
        Bagikan
      </button>
      <p role="status" className="bagikan-status">
        {hasil === 'disalin' ? 'Teks sudah disalin. Tempel di aplikasi pesan atau media sosial.' : ''}
      </p>
      {hasil === 'gagal' && (
        <div className="bagikan-manual">
          <label htmlFor={idKotak}>Perangkat ini tidak bisa menyalin otomatis. Salin teks di bawah ini.</label>
          <textarea id={idKotak} readOnly value={teks} rows={8} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </div>
  )
}
