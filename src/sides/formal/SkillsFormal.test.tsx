import { render, screen } from '@testing-library/react'
import { toolsText } from '../../data/formal'
import { mockMatchMedia } from '../../test/matchMedia'
import { SkillsFormal } from './SkillsFormal'

beforeEach(() => mockMatchMedia((q) => q.includes('reduce')))

it.each(['en', 'id'] as const)('shows every group, filled without motion (%s)', (lang) => {
  const { container } = render(<SkillsFormal lang={lang} />)
  expect(screen.getByRole('heading', { level: 2, name: toolsText.title[lang] })).toBeInTheDocument()
  for (const g of toolsText.groups) {
    expect(screen.getByRole('heading', { level: 3, name: g.title[lang] })).toBeInTheDocument()
    expect(screen.getByText(g.items[lang])).toBeInTheDocument()
  }
  const parts = container.querySelectorAll<HTMLElement>('[data-scrub]')
  expect(parts).toHaveLength(toolsText.groups.length)
  for (const el of parts) expect(el.style.getPropertyValue('--p')).toBe('1')
})
