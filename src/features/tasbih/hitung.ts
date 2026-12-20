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

/** The link's id wins, then the last one used, then the first entry. Only ids that exist in the list count. */
export function pilihZikir(daftar: Zikir[], idUrl: string | null, idTerakhir: string | null): Zikir | null {
  const cari = (id: string | null) => daftar.find((z) => z.id === id)
  return cari(idUrl) ?? cari(idTerakhir) ?? daftar[0] ?? null
}
