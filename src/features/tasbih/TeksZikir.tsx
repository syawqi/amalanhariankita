import { useId, useState } from 'react'
import { Ikon } from '../../ui/Ikon'
import type { Zikir } from './zikir'

// About three lines of Arabic at 360px. Anything longer would push the counter below the first screen.
const ARAB_PENDEK = 120

export function TeksZikir({ zikir }: { zikir: Zikir }) {
  const idTeks = useId()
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
      Sumber:{' '}
      <a href={zikir.url} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
        <Ikon nama="tautan-luar" ukuran={20} />
        {zikir.sumber}
        <span className="hanya-pembaca-layar"> (membuka tab baru)</span>
      </a>
    </p>
  )
}
