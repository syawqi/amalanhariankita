import kontenJson from '../../data/konten.json'

export type Konten = {
  tanggal: string
  jenis: 'ayat' | 'hadis' | 'doa'
  arab: string
  latin: string
  terjemah: string
  sumber: string
  url?: string
  /** Kemenag footnotes of a reel item's ayahs, in order. */
  catatan?: string[]
}

// Generated and checked by scripts/build-konten.mjs: ascending by date, a day's cards in their published order.
export const semuaKonten = kontenJson as Konten[]

export const AKUN_INSTAGRAM = '@ayatayat_motivasi'
export const URL_INSTAGRAM = 'https://www.instagram.com/ayatayat_motivasi/'

export const LABEL_JENIS: Record<Konten['jenis'], string> = { ayat: 'Ayat', hadis: 'Hadis', doa: 'Doa' }

const POLA_TANGGAL = /^(\d{4})-(\d{2})-(\d{2})$/

const POLA_URUT = /^[1-9]\d*$/

/** The first item of the latest date on or before `hariIni`; items dated later stay hidden. */
export function kontenHariIni(semua: Konten[], hariIni: string): Konten | null {
  for (let i = semua.length - 1; i >= 0; i--) {
    if (semua[i].tanggal <= hariIni) return semua.find((k) => k.tanggal === semua[i].tanggal) ?? null
  }
  return null
}

/** Newest date first; items of one date stay in their published order. */
export function arsip(semua: Konten[], hariIni: string): Konten[] {
  return semua.filter((k) => k.tanggal <= hariIni).sort((a, b) => b.tanggal.localeCompare(a.tanggal))
}

export function kontenPadaTanggal(semua: Konten[], tanggal: string): Konten[] {
  return semua.filter((k) => k.tanggal === tanggal)
}

/**
 * The item at position `urut` (1-based, from the URL) of a date, or null when there is none or the
 * date is still ahead.
 */
export function kontenTanggal(semua: Konten[], tanggal: string, hariIni: string, urut = '1'): Konten | null {
  if (!POLA_TANGGAL.test(tanggal) || tanggal > hariIni || !POLA_URUT.test(urut)) return null
  return kontenPadaTanggal(semua, tanggal)[Number(urut) - 1] ?? null
}

/** `#/arsip/<tanggal>` for a day's first item, `#/arsip/<tanggal>/<urut>` for the ones after it. */
export function alamatArsip(semua: Konten[], k: Konten): string {
  const urut = kontenPadaTanggal(semua, k.tanggal).indexOf(k) + 1
  return urut > 1 ? `/arsip/${k.tanggal}/${urut}` : `/arsip/${k.tanggal}`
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
