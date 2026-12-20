import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

it('shows the five main navigation links', () => {
  render(<App />)
  const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
  expect(within(nav).getAllByRole('link').map(a => a.textContent)).toEqual(['Beranda', "Qur'an", 'Salat', 'Tasbih', 'Doa'])
})

it('marks the current section', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
  expect(screen.getByRole('link', { name: 'Tasbih' })).toHaveAttribute('aria-current', 'page')
})

it('skip link moves focus to the main content without changing the route', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Tasbih' }))
  await userEvent.click(screen.getByRole('link', { name: 'Lewati ke isi' }))
  expect(screen.getByRole('main')).toHaveFocus()
  expect(screen.getByRole('link', { name: 'Tasbih' })).toHaveAttribute('aria-current', 'page')
})
