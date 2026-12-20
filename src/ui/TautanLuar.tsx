import type { ReactNode } from 'react'
import { Ikon } from './Ikon'

/** A link to another site: opens in a new tab, with the icon before the label and the new tab announced. */
export function TautanLuar({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
      <Ikon nama="tautan-luar" ukuran={20} />
      {/* No space before the note: a visible trailing space would be underlined before the next punctuation. */}
      <span>
        {children}
        <span className="hanya-pembaca-layar">, membuka tab baru</span>
      </span>
    </a>
  )
}
