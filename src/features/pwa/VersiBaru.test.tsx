import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VersiBaru } from './VersiBaru'

const daftar = vi.hoisted(() => ({
  perluMuat: false,
  setPerluMuat: vi.fn(),
  perbarui: vi.fn(),
}))

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [daftar.perluMuat, daftar.setPerluMuat],
    offlineReady: [true, vi.fn()],
    updateServiceWorker: daftar.perbarui,
  }),
}))

afterEach(() => {
  daftar.perluMuat = false
  vi.clearAllMocks()
})

it('shows nothing, not even an offline-ready toast, while there is no new version', () => {
  render(<VersiBaru />)
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('offers the new version and reloads through updateServiceWorker(true)', async () => {
  daftar.perluMuat = true
  render(<VersiBaru />)
  expect(screen.getByRole('status')).toHaveTextContent('Versi baru tersedia.')
  await userEvent.click(screen.getByRole('button', { name: 'Muat versi baru' }))
  expect(daftar.perbarui).toHaveBeenCalledWith(true)
})

it('can be dismissed', async () => {
  daftar.perluMuat = true
  render(<VersiBaru />)
  await userEvent.click(screen.getByRole('button', { name: 'Tutup pemberitahuan' }))
  expect(daftar.setPerluMuat).toHaveBeenCalledWith(false)
})
