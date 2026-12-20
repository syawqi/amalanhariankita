import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TombolTema } from './TombolTema'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-tema')
})

it('names the theme shown and the one a press switches to', async () => {
  render(<TombolTema />)
  const tombol = screen.getByRole('button', { name: 'Tema: terang. Ganti ke gelap.' })
  expect(tombol).toHaveTextContent(/^Tema$/)
  await userEvent.click(tombol)
  expect(screen.getByRole('button', { name: 'Tema: gelap. Ganti ke terang.' })).toBe(tombol)
  expect(document.documentElement.dataset.tema).toBe('gelap')
})
