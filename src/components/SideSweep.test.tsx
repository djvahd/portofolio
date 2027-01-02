import { render } from '@testing-library/react'
import { mockMatchMedia } from '../test/matchMedia'
import { SideSweep } from './SideSweep'

const origin = { x: 10, y: 20 }

it('switches at once with no layer when reduced motion is asked for', () => {
  mockMatchMedia((q) => q.includes('reduce'))
  const onCover = vi.fn()
  const onDone = vi.fn()
  const { container } = render(
    <SideSweep to="fun" origin={origin} onCover={onCover} onDone={onDone} />,
  )
  expect(container).toBeEmptyDOMElement()
  expect(onCover).toHaveBeenCalled()
  expect(onDone).toHaveBeenCalled()
})

it('otherwise lays a decorative sheet of the new side over the page before changing it', () => {
  mockMatchMedia(() => false)
  const onCover = vi.fn()
  const { container } = render(
    <SideSweep to="fun" origin={origin} onCover={onCover} onDone={() => {}} />,
  )
  const layer = container.querySelector('[data-sweep]')
  expect(layer).toHaveAttribute('data-side', 'fun')
  expect(layer).toHaveAttribute('aria-hidden', 'true')
  expect(layer?.className).toContain('pointer-events-none')
  expect(onCover).not.toHaveBeenCalled()
})
