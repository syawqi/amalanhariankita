import { sederhanakan } from '../../lib/cari'
import type { Bacaan } from './bacaan'

/** A tab lists this many readings or fewer without a search field. */
export const AMBANG_CARI = 5

export const perluCari = (jumlah: number) => jumlah > AMBANG_CARI

// Reduced once per reading: the text of a long wirid is searched on every keystroke.
const indeks = new WeakMap<Bacaan, string>()

function teksCari(b: Bacaan): string {
  let teks = indeks.get(b)
  if (teks === undefined) {
    teks = sederhanakan([b.judul, ...b.bagian.flatMap((p) => [p.latin, p.terjemah])].join(' '))
    indeks.set(b, teks)
  }
  return teks
}

/** Whether the search narrows the list at all: Arabic letters and punctuation reduce to nothing. */
export const menyaring = (kata: string) => sederhanakan(kata) !== ''

/** Readings whose title, Latin text or translation contain the search; the Arabic is never searched. */
export function cariBacaan(daftar: Bacaan[], kata: string): Bacaan[] {
  const kunci = sederhanakan(kata)
  if (!kunci) return daftar
  return daftar.filter((b) => teksCari(b).includes(kunci))
}
