import { sisaWaktu } from './sisa'

it.each([
  [30_000, '1 menit'],
  [12 * 60_000, '12 menit'],
  [60 * 60_000, '1 jam'],
  [(2 * 60 + 5) * 60_000 - 10_000, '2 jam 5 menit'],
])('%i ms reads as %s', (ms, teks) => {
  expect(sisaWaktu(ms)).toBe(teks)
})
