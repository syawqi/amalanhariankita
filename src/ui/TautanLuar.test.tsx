import { render, screen } from '@testing-library/react'
import { TautanLuar } from './TautanLuar'

it('opens in a new tab safely, icon first, and says so to screen readers', () => {
  render(<TautanLuar href="https://contoh.test/">Contoh</TautanLuar>)
  const tautan = screen.getByRole('link', { name: 'Contoh (membuka tab baru)' })
  expect(tautan).toHaveAttribute('href', 'https://contoh.test/')
  expect(tautan).toHaveAttribute('target', '_blank')
  expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
  expect(tautan.firstElementChild?.tagName.toLowerCase()).toBe('svg')
})
