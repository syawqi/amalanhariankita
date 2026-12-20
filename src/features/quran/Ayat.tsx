import { memo } from 'react'
import { Ikon } from '../../ui/Ikon'

type Props = {
  nomor: number
  arab: string
  latin: string | null
  terjemah: string | null
  catatan: string | null
  ditandai: boolean
  diputar: boolean
  bisaPutar: boolean
  onPutar: (nomor: number) => void
  onTandai: (nomor: number) => void
}

// Text arrives with stray spaces from the source; it is trimmed here and never changed in the data.
export const Ayat = memo(function Ayat(p: Props) {
  return (
    <li>
      <article id={`ayat-${p.nomor}`} className="ayat" data-ayat={p.nomor} aria-label={`Ayat ${p.nomor}`} tabIndex={-1}>
        <div className="ayat-kepala">
          <span className="nomor-bulat" aria-hidden="true">
            {p.nomor}
          </span>
          <div className="ayat-aksi">
            {p.bisaPutar && (
              <button
                type="button"
                className="tombol-kecil"
                aria-label={`${p.diputar ? 'Hentikan' : 'Putar'} ayat ${p.nomor}`}
                data-aktif={p.diputar || undefined}
                onClick={() => p.onPutar(p.nomor)}
              >
                <Ikon nama={p.diputar ? 'hentikan' : 'putar'} ukuran={20} />
                {p.diputar ? 'Hentikan' : 'Putar'}
              </button>
            )}
            <button
              type="button"
              className="tombol-kecil"
              aria-label={`Bookmark ayat ${p.nomor}`}
              aria-pressed={p.ditandai}
              onClick={() => p.onTandai(p.nomor)}
            >
              <Ikon nama={p.ditandai ? 'bookmark-terisi' : 'bookmark'} ukuran={20} />
              Bookmark
            </button>
          </div>
        </div>
        <p className="teks-arab ayat-arab" lang="ar" dir="rtl">
          {p.arab.trim()}
        </p>
        {p.latin !== null && <p className="ayat-latin">{p.latin.trim()}</p>}
        {p.terjemah !== null && <p className="ayat-terjemah">{p.terjemah.trim()}</p>}
        {p.catatan !== null && (
          <details className="ayat-catatan">
            <summary>
              <Ikon nama="catatan" ukuran={20} />
              Catatan kaki
            </summary>
            <p>{p.catatan.trim()}</p>
          </details>
        )}
      </article>
    </li>
  )
})
