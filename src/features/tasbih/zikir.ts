import zikirJson from '../../data/zikir.json'

export type Zikir = {
  id: string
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
  return [z.id, z.judul, z.arab, z.latin, z.arti, z.sumber, z.url].every(teksTerisi) && targetSah
}

// The file is script-generated; a malformed entry is dropped rather than breaking the page.
export const semuaZikir: Zikir[] = (zikirJson as unknown[]).filter(zikirSah)
