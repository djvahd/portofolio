import { fireEvent, render, screen } from '@testing-library/react'
import { deskText } from '../../data/formal'
import { projects } from '../../data/projects'
import { mockMatchMedia } from '../../test/matchMedia'
import { WorkFormal } from './WorkFormal'

// framer-motion reads the preference once per file; this lets each test set it
vi.mock('framer-motion', () => ({
  useReducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}))

const row = (title: string) => screen.getByRole('button', { name: title })

beforeEach(() => mockMatchMedia(() => false))

it.each(['en', 'id'] as const)('lists every project once with its link and demo note (%s)', (lang) => {
  const { container } = render(<WorkFormal lang={lang} />)
  expect(screen.getByRole('heading', { level: 2, name: deskText.title[lang] })).toBeInTheDocument()
  expect(screen.getAllByRole('button')).toHaveLength(projects.length)
  for (const p of projects) {
    const button = row(p.title)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    const panel = container.querySelector(`#${button.getAttribute('aria-controls')}`)!
    expect(panel).toHaveTextContent(deskText.lines[p.slug][lang])
    const link = panel.querySelector('a')!
    if (p.liveUrl) {
      expect(link).toHaveAttribute('href', p.liveUrl)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link).toHaveAttribute('aria-label', `${deskText.open[lang]}: ${p.title}`)
    } else {
      expect(link).toHaveAttribute('href', p.download!.href)
      expect(link).toHaveTextContent(p.download!.label[lang])
    }
    if (p.slug.startsWith('demo-')) expect(panel).toHaveTextContent(p.note![lang])
  }
})

it('opens every panel and shows the screens without motion', () => {
  mockMatchMedia((q) => q.includes('reduce'))
  const add = vi.spyOn(window, 'addEventListener')
  const { container } = render(<WorkFormal lang="en" />)
  for (const p of projects) expect(row(p.title)).toHaveAttribute('aria-expanded', 'true')
  expect(container.querySelectorAll('image.on')).toHaveLength(3)
  expect(add.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(0)
  add.mockRestore()
})

it('scrolls to a project when its row is clicked', () => {
  const scrollTo = vi.fn()
  window.scrollTo = scrollTo
  render(<WorkFormal lang="en" />)
  fireEvent.click(row('Arsipia'))
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }))
})
