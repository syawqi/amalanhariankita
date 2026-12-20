import { Ikon } from '../../ui/Ikon'
import type { Zikir } from './zikir'

export function TeksZikir({ zikir }: { zikir: Zikir }) {
  return (
    <article className="zikir-teks">
      <p className="teks-arab" lang="ar" dir="rtl">
        {zikir.arab.trim()}
      </p>
      <p className="zikir-latin">{zikir.latin}</p>
      <p className="zikir-arti">{zikir.arti}</p>
      <p className="sumber">
        Sumber:{' '}
        <a href={zikir.url} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
          <Ikon nama="tautan-luar" ukuran={20} />
          {zikir.sumber}
          <span className="hanya-pembaca-layar"> (membuka tab baru)</span>
        </a>
      </p>
    </article>
  )
}
