import { render, screen, waitFor } from '@testing-library/react'
import App from './App'

vi.mock('./features/tentang/Tentang', () => ({
  Tentang: () => {
    throw new Error('gagal menggambar')
  },
}))

it('shows an Indonesian error message with a reload button when a page fails, keeping the navigation', async () => {
  // React, the router and jsdom all report the thrown error; that is expected here, so they are silenced.
  const galat = vi.spyOn(console, 'error').mockImplementation(() => {})
  const diam = (e: ErrorEvent) => e.preventDefault()
  window.addEventListener('error', diam)
  try {
    window.location.hash = '#/tentang'
    render(<App />)
    // React retries a failed render once, so the first error screen it draws is replaced by a second one.
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Halaman ini gagal ditampilkan' })).toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Muat ulang' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navigasi utama' })).toBeInTheDocument()
  } finally {
    window.removeEventListener('error', diam)
    galat.mockRestore()
  }
})
