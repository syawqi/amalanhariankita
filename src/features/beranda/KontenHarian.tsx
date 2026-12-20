import { Ikon } from '../../ui/Ikon'
import { Bagikan } from './Bagikan'
import { LABEL_JENIS, teksBagikan, type Konten } from './konten'
import './beranda.css'

// Up to about three lines at 360px; a short text gets the larger size the account's cards give it.
const ARAB_PENDEK = 120

// Items made from a reel carry no address: their text comes from the Kemenag data in this app.
function Sumber({ konten }: { konten: Konten }) {
  if (!konten.url) {
    return (
      <div className="sumber konten-sumber">
        <p>Sumber: {konten.sumber}</p>
        <p>Teks dan terjemahan: Qur'an Kemenag (LPMQ)</p>
      </div>
    )
  }
  return (
    <p className="sumber konten-sumber">
      Sumber:{' '}
      <a href={konten.url} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
        <Ikon nama="tautan-luar" ukuran={20} />
        {konten.sumber}
        <span className="hanya-pembaca-layar"> (membuka tab baru)</span>
      </a>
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
      <Sumber konten={konten} />
      <Bagikan teks={teksBagikan(konten)} />
    </article>
  )
}
