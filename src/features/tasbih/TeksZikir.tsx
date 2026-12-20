import { useId, useState } from 'react'
import { ARAB_PENDEK } from '../../lib/teks-arab'
import { TautanLuar } from '../../ui/TautanLuar'
import type { Zikir } from './zikir'

export function TeksZikir({ zikir }: { zikir: Zikir }) {
  const idTeks = useId()
  // Longer text starts collapsed, so it does not push the counter below the first screen.
  const panjang = zikir.arab.trim().length > ARAB_PENDEK
  const [terbuka, setTerbuka] = useState(!panjang)

  return (
    <article className="zikir-teks">
      <div id={idTeks}>
        <p className={`teks-arab zikir-arab${terbuka ? '' : ' zikir-arab-ringkas'}`} lang="ar" dir="rtl">
          {zikir.arab.trim()}
        </p>
        {terbuka && (
          <>
            <p className="zikir-latin">{zikir.latin}</p>
            <p className="zikir-arti">{zikir.arti}</p>
          </>
        )}
      </div>
      {panjang && (
        <button
          type="button"
          className="tombol-kecil zikir-buka"
          aria-expanded={terbuka}
          aria-controls={idTeks}
          onClick={() => setTerbuka(!terbuka)}
        >
          {terbuka ? 'Ringkas' : 'Tampilkan seluruhnya'}
        </button>
      )}
    </article>
  )
}

// Placed under the counter by the Tasbih screen, so a long reading does not push the counter down further.
export function SumberZikir({ zikir }: { zikir: Zikir }) {
  return (
    <p className="sumber zikir-sumber">
      Sumber: <TautanLuar href={zikir.url}>{zikir.sumber}</TautanLuar>
    </p>
  )
}
