import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { catat } from '../../lib/analitik'
import { pageRoutes } from '../../routes'
import { tanggalLokal } from '../../lib/tanggal'
import { semuaBacaan } from '../doa/bacaan'
import { ambilSurah, type SurahFile } from '../quran/data'
import surah1 from '../../../public/quran-kemenag/1.json'
import { bacaCentang, bacaDaftar, simpanCentang, simpanDaftar } from './daftar'

vi.mock('../../lib/analitik', () => ({ catat: vi.fn() }))

vi.mock('../quran/data', async (asli) => ({
  ...(await asli<typeof import('../quran/data')>()),
  ambilSurah: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(catat).mockClear()
  vi.mocked(ambilSurah).mockReset().mockResolvedValue(surah1 as SurahFile)
})

afterEach(() => localStorage.clear())

function tampil(alamat: string) {
  return render(<RouterProvider router={createMemoryRouter(pageRoutes, { initialEntries: [alamat] })} />)
}

const tombol = (nama: 'Pagi' | 'Petang') =>
  within(screen.getByRole('group', { name: 'Simpan ke amalan' })).getByRole('button', { name: nama })

const ID = semuaBacaan[0].id

it.each([
  [`/doa/${ID}`, { jenis: 'bacaan', id: ID }],
  ['/quran/1', { jenis: 'surah', nomor: 1 }],
] as const)('saves and removes from %s, one list at a time', async (alamat, butir) => {
  tampil(alamat)
  expect(tombol('Pagi')).toHaveAttribute('aria-pressed', 'false')
  expect(tombol('Petang')).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(tombol('Pagi'))
  expect(tombol('Pagi')).toHaveAttribute('aria-pressed', 'true')
  expect(tombol('Petang')).toHaveAttribute('aria-pressed', 'false')
  expect(bacaDaftar()).toEqual({ pagi: [butir], petang: [] })
  await userEvent.click(tombol('Petang'))
  expect(bacaDaftar()).toEqual({ pagi: [butir], petang: [butir] })
  await userEvent.click(tombol('Pagi'))
  expect(tombol('Pagi')).toHaveAttribute('aria-pressed', 'false')
  expect(bacaDaftar()).toEqual({ pagi: [], petang: [butir] })
})

it('shows what was saved before', () => {
  simpanDaftar({ pagi: [], petang: [{ jenis: 'bacaan', id: ID }] })
  tampil(`/doa/${ID}`)
  expect(tombol('Petang')).toHaveAttribute('aria-pressed', 'true')
  expect(tombol('Pagi')).toHaveAttribute('aria-pressed', 'false')
})

it('drops the tick of the list an item is removed from', async () => {
  const butir = { jenis: 'bacaan', id: ID } as const
  const hariIni = tanggalLokal(new Date())
  simpanDaftar({ pagi: [butir], petang: [butir] })
  simpanCentang({ tanggal: hariIni, pagi: [`bacaan:${ID}`], petang: [`bacaan:${ID}`] })
  tampil(`/doa/${ID}`)
  await userEvent.click(tombol('Pagi'))
  expect(bacaCentang(hariIni)).toEqual({ tanggal: hariIni, pagi: [], petang: [`bacaan:${ID}`] })
})

it('keeps both lists when Pagi and Petang are tapped before the screen redraws', () => {
  tampil(`/doa/${ID}`)
  const [pagi, petang] = [tombol('Pagi'), tombol('Petang')]
  fireEvent.click(pagi)
  fireEvent.click(petang)
  const butir = { jenis: 'bacaan', id: ID }
  expect(bacaDaftar()).toEqual({ pagi: [butir], petang: [butir] })
})

it.each([
  ['bacaan', `/doa/${ID}`, 'Pagi', 'pagi'],
  ['surah', '/quran/1', 'Petang', 'petang'],
] as const)('reports a %s added to a list, without its id, and says nothing on removal', async (jenis, alamat, label, waktu) => {
  tampil(alamat)
  await userEvent.click(tombol(label))
  expect(vi.mocked(catat).mock.calls).toEqual([['simpan_amalan', { waktu, jenis }]])
  await userEvent.click(tombol(label))
  expect(catat).toHaveBeenCalledOnce()
})
