import { baca, tulis } from '../../lib/store'
import { semuaBacaan } from '../doa/bacaan'
import { daftarSurah } from '../quran/data'

export const WAKTU = [
  { id: 'pagi', label: 'Pagi' },
  { id: 'petang', label: 'Petang' },
] as const

export type Waktu = (typeof WAKTU)[number]['id']
export type Butir = { jenis: 'bacaan'; id: string } | { jenis: 'surah'; nomor: number }
export type Amalan = Record<Waktu, Butir[]>
export type Centang = { tanggal: string } & Record<Waktu, string[]>
/** Carried in router link state by a row of the list, so the way back can return to it. */
export type Asal = { waktu: Waktu; kunci: string }

const KUNCI_DAFTAR = 'amalan'
const KUNCI_CENTANG = 'amalan:centang'
const JAM_PETANG = 15

const judulBacaan = new Map(semuaBacaan.map((b) => [b.id, b.judul]))

const objek = (x: unknown): Record<string, unknown> => (typeof x === 'object' && x !== null ? (x as Record<string, unknown>) : {})
const larik = (x: unknown): unknown[] => (Array.isArray(x) ? x : [])

export function kunciButir(butir: Butir): string {
  return butir.jenis === 'bacaan' ? `bacaan:${butir.id}` : `surah:${butir.nomor}`
}

export function judulButir(butir: Butir): string {
  return butir.jenis === 'bacaan' ? (judulBacaan.get(butir.id) ?? '') : `Surah ${daftarSurah[butir.nomor - 1].nama}`
}

export function alamatButir(butir: Butir): string {
  return butir.jenis === 'bacaan' ? `/doa/${butir.id}` : `/quran/${butir.nomor}`
}

function butirSah(x: unknown): Butir | null {
  const { jenis, id, nomor } = objek(x)
  if (jenis === 'bacaan' && typeof id === 'string' && judulBacaan.has(id)) return { jenis, id }
  if (jenis === 'surah' && typeof nomor === 'number' && daftarSurah[nomor - 1] !== undefined) return { jenis, nomor }
  return null
}

function daftarSah(x: unknown): Butir[] {
  const unik = new Map<string, Butir>()
  for (const butir of larik(x).map(butirSah)) if (butir) unik.set(kunciButir(butir), butir)
  return [...unik.values()]
}

export function bacaDaftar(): Amalan {
  const { pagi, petang } = objek(baca<unknown>(KUNCI_DAFTAR, null))
  return { pagi: daftarSah(pagi), petang: daftarSah(petang) }
}

export function simpanDaftar(daftar: Amalan): void {
  tulis<Amalan>(KUNCI_DAFTAR, daftar)
}

export function lepasButir(daftar: Amalan, waktu: Waktu, kunci: string): Amalan {
  return { ...daftar, [waktu]: daftar[waktu].filter((b) => kunciButir(b) !== kunci) }
}

export function tambahButir(daftar: Amalan, waktu: Waktu, butir: Butir): Amalan {
  return { ...daftar, [waktu]: [...daftar[waktu], butir] }
}

export function pindahButir(daftar: Amalan, waktu: Waktu, kunci: string, arah: -1 | 1): Amalan {
  const isi = [...daftar[waktu]]
  const asal = isi.findIndex((b) => kunciButir(b) === kunci)
  const tujuan = asal + arah
  if (asal < 0 || tujuan < 0 || tujuan >= isi.length) return daftar
  ;[isi[asal], isi[tujuan]] = [isi[tujuan], isi[asal]]
  return { ...daftar, [waktu]: isi }
}

export function centangKosong(hariIni: string): Centang {
  return { tanggal: hariIni, pagi: [], petang: [] }
}

/** Ticks of any other date read as none, so the list starts clean each day. */
export function bacaCentang(hariIni: string): Centang {
  const { tanggal, pagi, petang } = objek(baca<unknown>(KUNCI_CENTANG, null))
  const teks = (x: unknown) => larik(x).filter((k): k is string => typeof k === 'string')
  if (tanggal !== hariIni) return centangKosong(hariIni)
  return { tanggal: hariIni, pagi: teks(pagi), petang: teks(petang) }
}

export function simpanCentang(centang: Centang): void {
  tulis<Centang>(KUNCI_CENTANG, centang)
}

export function lepasCentang(centang: Centang, waktu: Waktu, kunci: string): Centang {
  return { ...centang, [waktu]: centang[waktu].filter((k) => k !== kunci) }
}

export function ubahCentang(centang: Centang, waktu: Waktu, kunci: string): Centang {
  if (centang[waktu].includes(kunci)) return lepasCentang(centang, waktu, kunci)
  return { ...centang, [waktu]: [...centang[waktu], kunci] }
}

/** An item leaves a list together with its tick there. */
export function lepasDariAmalan(daftar: Amalan, centang: Centang, waktu: Waktu, kunci: string): { daftar: Amalan; centang: Centang } {
  return { daftar: lepasButir(daftar, waktu, kunci), centang: lepasCentang(centang, waktu, kunci) }
}

export function waktuAwal(jam: number): Waktu {
  return jam < JAM_PETANG ? 'pagi' : 'petang'
}

export function asalAmalan(state: unknown): Asal | null {
  const { waktu, kunci } = objek(objek(state).amalan)
  const dikenal = WAKTU.find((w) => w.id === waktu)
  return dikenal && typeof kunci === 'string' ? { waktu: dikenal.id, kunci } : null
}
