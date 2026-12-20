import type { ReactNode } from 'react'
import { Ikon } from '../../ui/Ikon'

export function TautanLuar({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="dengan-ikon">
      {children}
      <Ikon nama="tautan-luar" ukuran={20} />
    </a>
  )
}
