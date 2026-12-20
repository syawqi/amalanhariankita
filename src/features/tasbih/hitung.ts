import type { Zikir } from './zikir'

export type Hitungan = { zikir: string; jumlah: number; tanggal: string }

/** One count per zikir id, each valid for the day in `tanggal`. */
export type PetaHitungan = Record<string, Hitungan>

export function tambah(h: Hitungan, hariIni: string): Hitungan {
  const awal = h.tanggal === hariIni ? h.jumlah : 0
  return { zikir: h.zikir, jumlah: awal + 1, tanggal: hariIni }
}

export function ulang(h: Hitungan, hariIni: string): Hitungan {
  return { zikir: h.zikir, jumlah: 0, tanggal: hariIni }
}

function adalahHitungan(nilai: unknown): nilai is Hitungan {
  if (typeof nilai !== 'object' || nilai === null) return false
  const { zikir, jumlah, tanggal } = nilai as Record<string, unknown>
  return typeof zikir === 'string' && typeof tanggal === 'string' && Number.isInteger(jumlah) && (jumlah as number) >= 0
}

/** Whatever localStorage held: anything but a map of well-formed entries counts as empty. */
export function petaDariTersimpan(mentah: unknown): PetaHitungan {
  if (typeof mentah !== 'object' || mentah === null || Array.isArray(mentah)) return {}
  const peta: PetaHitungan = {}
  for (const [id, nilai] of Object.entries(mentah)) {
    if (adalahHitungan(nilai) && nilai.zikir === id) peta[id] = nilai
  }
  return peta
}

export function hitunganHariIni(peta: PetaHitungan, id: string, hariIni: string): Hitungan {
  const tersimpan = peta[id]
  return tersimpan && tersimpan.tanggal === hariIni ? tersimpan : { zikir: id, jumlah: 0, tanggal: hariIni }
}

export function idTersimpan(mentah: unknown): string | null {
  return typeof mentah === 'string' ? mentah : null
}

/**
 * Counts built into the app rather than read from data: a name and a target only, with no text and
 * no source. Their ids start with a colon, which data ids never have, so no reading shares their count.
 */
type HitunganBawaan = { id: string; judul: string; target: number | null }

export const HITUNG_BEBAS: HitunganBawaan = { id: ':bebas', judul: 'Hitung bebas', target: null }

const HITUNGAN_BAWAAN: HitunganBawaan[] = [
  { id: ':tasbih', judul: 'Tasbih', target: 33 },
  { id: ':tahmid', judul: 'Tahmid', target: 33 },
  { id: ':takbir', judul: 'Takbir', target: 33 },
  { id: ':tahlil', judul: 'Tahlil', target: 100 },
  { id: ':istighfar', judul: 'Istighfar', target: 100 },
]

export type PilihanTasbih = Zikir | HitunganBawaan

export const adalahZikir = (p: PilihanTasbih): p is Zikir => 'arab' in p

/** What the picker offers: free counting, the readings of the zikir group, then the built-in counts. */
export function daftarPilihan(daftar: Zikir[]): PilihanTasbih[] {
  return [HITUNG_BEBAS, ...daftar.filter((z) => z.kelompok === 'zikir'), ...HITUNGAN_BAWAAN]
}

/**
 * The link's id wins (any reading, so a sholawat page can open the counter), then the last one used
 * if the picker still offers it, then the first zikir reading, then free counting.
 */
export function pilihZikir(daftar: Zikir[], idUrl: string | null, idTerakhir: string | null): PilihanTasbih {
  const pilihan = daftarPilihan(daftar)
  return (
    [...pilihan, ...daftar].find((p) => p.id === idUrl) ??
    pilihan.find((p) => p.id === idTerakhir) ??
    daftar.find((z) => z.kelompok === 'zikir') ??
    HITUNG_BEBAS
  )
}
