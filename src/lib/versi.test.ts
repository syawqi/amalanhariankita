import paket from '../../package.json'
import { VERSI_APLIKASI } from './versi'

it('is the version in package.json', () => {
  expect(VERSI_APLIKASI).toBe(paket.version)
  expect(VERSI_APLIKASI).toMatch(/^\d+\.\d+\.\d+$/)
})
