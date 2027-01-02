import { render, screen } from '@testing-library/react'
import { skillsText } from '../../data/fun'
import { mockMatchMedia } from '../../test/matchMedia'
import FunSide from './FunSide'

beforeEach(() => mockMatchMedia((q) => q.includes('reduce')))

it('follows the stage with the process and the contact form', () => {
  const { container } = render(<FunSide lang="en" />)
  expect([...container.querySelectorAll('section[id]')].map((s) => s.id)).toEqual(['skills', 'contact'])
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
})

it('tells the four steps and every service, all readable without motion', () => {
  const { container } = render(<FunSide lang="id" />)
  for (const s of skillsText.steps) {
    expect(screen.getByRole('heading', { level: 3, name: s.title.id })).toBeInTheDocument()
    expect(screen.getByText(s.text.id)).toBeInTheDocument()
  }
  for (const s of skillsText.services) expect(screen.getByText(s.id, { selector: 'li' })).toBeInTheDocument()
  for (const el of container.querySelectorAll<HTMLElement>('[data-scrub]')) {
    expect(el.style.getPropertyValue('--p')).toBe('1')
  }
})
