import { render } from '@testing-library/react'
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
