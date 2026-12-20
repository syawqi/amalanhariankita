import kontenJson from '../../data/konten.json'

export type Konten = {
  tanggal: string
  jenis: 'ayat' | 'hadis' | 'doa'
  arab: string
  latin: string
  terjemah: string
  sumber: string
  url?: string
}

// Generated and checked by scripts/build-konten.mjs, sorted ascending by date.
export const semuaKonten = kontenJson as Konten[]

export const AKUN_INSTAGRAM = '@ayatayat_motivasi'

export const LABEL_JENIS: Record<Konten['jenis'], string> = { ayat: 'Ayat', hadis: 'Hadis', doa: 'Doa' }

const POLA_TANGGAL = /^(\d{4})-(\d{2})-(\d{2})$/

/** The latest item dated on or before `hariIni`; items dated later stay hidden. */
export function kontenHariIni(semua: Konten[], hariIni: string): Konten | null {
  for (let i = semua.length - 1; i >= 0; i--) {
    if (semua[i].tanggal <= hariIni) return semua[i]
  }
  return null
}

export function arsip(semua: Konten[], hariIni: string): Konten[] {
  return semua.filter((k) => k.tanggal <= hariIni).reverse()
}

/** The item for one date, or null when there is none or the date is still ahead. */
export function kontenTanggal(semua: Konten[], tanggal: string, hariIni: string): Konten | null {
  if (!POLA_TANGGAL.test(tanggal) || tanggal > hariIni) return null
  return semua.find((k) => k.tanggal === tanggal) ?? null
}

// new Date('YYYY-MM-DD') is midnight UTC, which is the previous day west of Greenwich.
function tanggalSetempat(tanggal: string): Date {
  const [, tahun, bulan, hari] = POLA_TANGGAL.exec(tanggal) ?? []
  return new Date(Number(tahun), Number(bulan) - 1, Number(hari))
}

export function formatTanggal(tanggal: string, denganHari = false): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: denganHari ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(tanggalSetempat(tanggal))
}

export function formatBulan(tanggal: string): string {
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(tanggalSetempat(tanggal))
}

/** Groups items that are already in date order under their month, keeping that order. */
export function kelompokBulan(daftar: Konten[]): { bulan: string; isi: Konten[] }[] {
  const kelompok: { bulan: string; isi: Konten[] }[] = []
  for (const k of daftar) {
    const bulan = formatBulan(k.tanggal)
    const terakhir = kelompok.at(-1)
    if (terakhir?.bulan === bulan) terakhir.isi.push(k)
    else kelompok.push({ bulan, isi: [k] })
  }
  return kelompok
}

/** The start of a translation, cut at a word so an archive row stays one or two lines. */
export function cuplikan(teks: string, batas = 80): string {
  const baris = teks.trim().split('\n')[0]
  if (baris.length <= batas) return baris
  const potong = baris.slice(0, batas)
  const spasi = potong.lastIndexOf(' ')
  return `${(spasi > 0 ? potong.slice(0, spasi) : potong).replace(/[,.;:]$/, '')}…`
}

export function teksBagikan(k: Konten): string {
  return [k.arab, k.terjemah, k.sumber, AKUN_INSTAGRAM].join('\n\n')
}
