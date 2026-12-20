import zikirJson from '../../data/zikir.json'

const KELOMPOK = ['doa', 'zikir', 'sholawat', 'ayat'] as const

/** A reading counted with the tasbih. Only the 'zikir' group is offered in the picker; the rest open from their own page. */
export type Zikir = {
  id: string
  kelompok: (typeof KELOMPOK)[number]
  judul: string
  arab: string
  latin: string
  arti: string
  sumber: string
  url: string
  target: number | null
}

function teksTerisi(nilai: unknown): nilai is string {
  return typeof nilai === 'string' && nilai.trim() !== ''
}

export function zikirSah(nilai: unknown): nilai is Zikir {
  if (typeof nilai !== 'object' || nilai === null) return false
  const z = nilai as Record<string, unknown>
  const targetSah = z.target === null || (Number.isInteger(z.target) && (z.target as number) > 0)
  const kelompokSah = KELOMPOK.some((k) => k === z.kelompok)
  return [z.id, z.judul, z.arab, z.latin, z.arti, z.sumber, z.url].every(teksTerisi) && targetSah && kelompokSah
}

// The file is script-generated; a malformed entry is dropped rather than breaking the page.
export const semuaZikir: Zikir[] = (zikirJson as unknown[]).filter(zikirSah)
