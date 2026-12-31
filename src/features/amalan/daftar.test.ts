import { afterEach, describe, expect, it } from 'vitest'
import { semuaBacaan } from '../doa/bacaan'
import {
  asalAmalan,
  bacaCentang,
  bacaDaftar,
  kunciButir,
  centangKosong,
  lepasButir,
  lepasCentang,
  lepasDariAmalan,
  pindahButir,
  simpanCentang,
  simpanDaftar,
  tambahButir,
  ubahCentang,
  waktuAwal,
  type Amalan,
  type Butir,
} from './daftar'

const A: Butir = { jenis: 'bacaan', id: semuaBacaan[0].id }
const B: Butir = { jenis: 'surah', nomor: 36 }
const C: Butir = { jenis: 'surah', nomor: 67 }
const KOSONG: Amalan = { pagi: [], petang: [] }

const taruh = (kunci: string, nilai: unknown) => localStorage.setItem(`aam:${kunci}`, JSON.stringify(nilai))

afterEach(() => localStorage.clear())

describe('saved list', () => {
  it('is empty when nothing was saved', () => {
    expect(bacaDaftar()).toEqual(KOSONG)
  })

  it.each([null, 5, 'teks', [], { pagi: 'bukan daftar', petang: 3 }])('reads the foreign value %j as empty', (nilai) => {
    taruh('amalan', nilai)
    expect(bacaDaftar()).toEqual(KOSONG)
  })

  it('reads a corrupt string as empty', () => {
    localStorage.setItem('aam:amalan', '{rusak')
    expect(bacaDaftar()).toEqual(KOSONG)
  })

  it('drops unknown ids, surah numbers out of range and malformed entries, keeping order', () => {
    taruh('amalan', {
      pagi: [
        C,
        { jenis: 'bacaan', id: 'tidak-ada' },
        { jenis: 'surah', nomor: 0 },
        { jenis: 'surah', nomor: 115 },
        { jenis: 'surah', nomor: 1.5 },
        { jenis: 'surah', nomor: '2' },
        { jenis: 'lain' },
        null,
        A,
      ],
    })
    expect(bacaDaftar()).toEqual({ pagi: [C, A], petang: [] })
  })

  it('drops a duplicate within one list and keeps the same item in the other', () => {
    taruh('amalan', { pagi: [A, B, A, B], petang: [A] })
    expect(bacaDaftar()).toEqual({ pagi: [A, B], petang: [A] })
  })

  it('round-trips through storage', () => {
    simpanDaftar({ pagi: [B], petang: [A] })
    expect(bacaDaftar()).toEqual({ pagi: [B], petang: [A] })
  })
})

describe('changing a list', () => {
  it('adds at the end of one list and leaves the other alone', () => {
    expect(tambahButir({ pagi: [A], petang: [C] }, 'pagi', B)).toEqual({ pagi: [A, B], petang: [C] })
  })

  it('takes an item and its tick out of one list together', () => {
    const centang = { tanggal: '2027-01-01', pagi: [kunciButir(A)], petang: [kunciButir(A)] }
    expect(lepasDariAmalan({ pagi: [A, B], petang: [A] }, centang, 'pagi', kunciButir(A))).toEqual({
      daftar: { pagi: [B], petang: [A] },
      centang: { tanggal: '2027-01-01', pagi: [], petang: [kunciButir(A)] },
    })
  })

  it('has one shape for a day without ticks', () => {
    expect(centangKosong('2027-01-01')).toEqual({ tanggal: '2027-01-01', pagi: [], petang: [] })
  })

  it('moves an item one place', () => {
    const daftar = { pagi: [A, B, C], petang: [] }
    expect(pindahButir(daftar, 'pagi', kunciButir(B), -1).pagi).toEqual([B, A, C])
    expect(pindahButir(daftar, 'pagi', kunciButir(B), 1).pagi).toEqual([A, C, B])
  })

  it('does nothing when a move would leave the list', () => {
    const daftar = { pagi: [A, B], petang: [] }
    expect(pindahButir(daftar, 'pagi', kunciButir(A), -1)).toEqual(daftar)
    expect(pindahButir(daftar, 'pagi', kunciButir(B), 1)).toEqual(daftar)
    expect(pindahButir(daftar, 'pagi', 'surah:99', 1)).toEqual(daftar)
  })

  it('removes by key', () => {
    expect(lepasButir({ pagi: [A, B], petang: [B] }, 'pagi', kunciButir(B))).toEqual({ pagi: [A], petang: [B] })
  })
})

describe('ticks', () => {
  const HARI = '2027-01-01'

  it('are kept per list', () => {
    const satu = ubahCentang(bacaCentang(HARI), 'pagi', kunciButir(A))
    expect(satu).toEqual({ tanggal: HARI, pagi: [kunciButir(A)], petang: [] })
    expect(ubahCentang(satu, 'pagi', kunciButir(A)).pagi).toEqual([])
  })

  it('go away with the item that is removed, only in that list', () => {
    const centang = { tanggal: HARI, pagi: ['surah:36', 'surah:67'], petang: ['surah:36'] }
    expect(lepasCentang(centang, 'pagi', 'surah:36')).toEqual({ tanggal: HARI, pagi: ['surah:67'], petang: ['surah:36'] })
  })

  it('are gone on any other date', () => {
    simpanCentang({ tanggal: HARI, pagi: ['surah:36'], petang: [] })
    expect(bacaCentang(HARI).pagi).toEqual(['surah:36'])
    expect(bacaCentang('2027-01-02')).toEqual({ tanggal: '2027-01-02', pagi: [], petang: [] })
  })

  it.each([null, 'x', { tanggal: HARI, pagi: 'x' }])('read the foreign value %j as no ticks', (nilai) => {
    taruh('amalan:centang', nilai)
    expect(bacaCentang(HARI)).toEqual({ tanggal: HARI, pagi: [], petang: [] })
  })

  it('keep only text keys', () => {
    taruh('amalan:centang', { tanggal: HARI, pagi: ['surah:36', 7, null], petang: [] })
    expect(bacaCentang(HARI).pagi).toEqual(['surah:36'])
  })
})

it('opens on Pagi before 15:00 and Petang from 15:00', () => {
  expect(waktuAwal(0)).toBe('pagi')
  expect(waktuAwal(14)).toBe('pagi')
  expect(waktuAwal(15)).toBe('petang')
  expect(waktuAwal(23)).toBe('petang')
})

it('reads the origin from link state only when it is complete', () => {
  expect(asalAmalan({ amalan: { waktu: 'petang', kunci: 'surah:36' } })).toEqual({ waktu: 'petang', kunci: 'surah:36' })
  for (const state of [null, undefined, 'x', {}, { amalan: null }, { amalan: { waktu: 'siang', kunci: 'surah:36' } }, { amalan: { waktu: 'pagi' } }]) {
    expect(asalAmalan(state)).toBeNull()
  }
})
