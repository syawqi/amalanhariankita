import { KREDIT_TEKS_KEMENAG } from '../../lib/kredit'
import { ARAB_PENDEK } from '../../lib/teks-arab'
import { Ikon } from '../../ui/Ikon'
import { TautanLuar } from '../../ui/TautanLuar'
import { Bagikan } from './Bagikan'
import { LABEL_JENIS, teksBagikan, type Konten } from './konten'
import './beranda.css'

// Items made from a reel carry no address: their text comes from the Kemenag data in this app.
function Sumber({ konten }: { konten: Konten }) {
  if (!konten.url) {
    return (
      <div className="sumber konten-sumber">
        <p>Sumber: {konten.sumber}</p>
        <p>{KREDIT_TEKS_KEMENAG}</p>
      </div>
    )
  }
  return (
    <p className="sumber konten-sumber">
      Sumber: <TautanLuar href={konten.url}>{konten.sumber}</TautanLuar>
    </p>
  )
}

export function KontenHarian({ konten }: { konten: Konten }) {
  return (
    <article className="konten">
      <p className="konten-jenis">{LABEL_JENIS[konten.jenis]}</p>
      <p className={`teks-arab konten-arab${konten.arab.length <= ARAB_PENDEK ? ' konten-arab-pendek' : ''}`} lang="ar" dir="rtl">
        {konten.arab.trim()}
      </p>
      <p className="konten-latin">{konten.latin}</p>
      <p className="konten-terjemah">{konten.terjemah}</p>
      {konten.catatan && konten.catatan.length > 0 && (
        <details className="ayat-catatan">
          <summary>
            <Ikon nama="catatan" ukuran={20} />
            Catatan kaki
          </summary>
          {konten.catatan.map((c, i) => (
            <p key={i}>{c}</p>
          ))}
        </details>
      )}
      <Sumber konten={konten} />
      {/* Keyed by the text so a status from the previous item does not carry over. */}
      <Bagikan key={teksBagikan(konten)} teks={teksBagikan(konten)} />
    </article>
  )
}
