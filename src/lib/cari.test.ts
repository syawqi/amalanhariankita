import { sederhanakan } from './cari'

it.each([
  ['Al-Baqarah', 'albaqarah'],
  ['al baqarah', 'albaqarah'],
  ['Kota  Makassar', 'kotamakassar'],
  ['Āli ‘Imrān', 'aliimran'],
])('reduces %s to %s', (masuk, keluar) => {
  expect(sederhanakan(masuk)).toBe(keluar)
})
