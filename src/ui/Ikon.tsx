import { IKON, type NamaIkon } from './ikon-data'

export type { NamaIkon }

// Icons sit next to a visible label or inside a control that has its own accessible name, so they are hidden from assistive tech.
export function Ikon({ nama, ukuran = 24 }: { nama: NamaIkon; ukuran?: number }) {
  return (
    <svg
      className="ikon"
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {IKON[nama].map((g, i) =>
        typeof g === 'string' ? (
          <path key={i} d={g} />
        ) : (
          <path key={i} d={g.d} fill="currentColor" fillOpacity={g.isi === 'lembut' ? 0.3 : undefined} />
        ),
      )}
    </svg>
  )
}
