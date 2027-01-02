import { render } from '@testing-library/react'
import { motionValue } from 'framer-motion'
import { Signature } from './ScrollStage'

it('draws the signature as one decorative stroke', () => {
  const { container } = render(<Signature progress={motionValue(1)} />)
  const svg = container.querySelector('svg')
  expect(svg).toHaveAttribute('aria-hidden', 'true')
  expect(svg?.querySelector('path')).toHaveAttribute('stroke', 'var(--accent)')
})
