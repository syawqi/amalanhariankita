import { render, screen } from '@testing-library/react'
import { Piringan } from './Piringan'

it('turns the ring against the heading and sets the qibla mark at its bearing on the ring', () => {
  const { container } = render(<Piringan kiblat={295} arah={255} />)
  const cincin = container.querySelector<SVGGElement>('.piringan-cincin')!
  expect(cincin.style.transform).toBe('rotate(-255deg)')
  expect(container.querySelector('.piringan-kiblat')).toHaveAttribute('transform', 'rotate(295 100 100)')
})

it('takes the short way round when the heading crosses north', () => {
  const { container, rerender } = render(<Piringan kiblat={295} arah={350} />)
  rerender(<Piringan kiblat={295} arah={10} />)
  expect(container.querySelector<SVGGElement>('.piringan-cincin')!.style.transform).toBe('rotate(-370deg)')
})

it('stays still with north up when there is no heading, and says in words that it is a fixed picture', () => {
  const { container } = render(<Piringan kiblat={295} arah={null} />)
  expect(container.querySelector<SVGGElement>('.piringan-cincin')!.style.transform).toBe('rotate(0deg)')
  expect(container.querySelector('.piringan-kiblat')).toHaveAttribute('transform', 'rotate(295 100 100)')
  expect(screen.getByRole('img', { name: 'Gambar tetap dengan utara di atas. Jarum menunjuk kiblat 295° dari utara, ke arah barat laut.' })).toBeInTheDocument()
})

it('describes the live dial with the qibla angle too', () => {
  render(<Piringan kiblat={295} arah={255} />)
  expect(screen.getByRole('img', { name: 'Piringan kompas yang berputar mengikuti arah ponsel. Kiblat 295° dari utara, ke arah barat laut.' })).toBeInTheDocument()
})
