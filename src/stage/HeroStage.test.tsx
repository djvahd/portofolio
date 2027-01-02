import { fireEvent, render, screen } from '@testing-library/react'
import { motionValue } from 'framer-motion'
import { cardText, cvText } from '../data/formal'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { mockMatchMedia } from '../test/matchMedia'
import { HeroStage } from './HeroStage'

// framer-motion reads the preference once per file; this lets each test set it
vi.mock('framer-motion', async (original) => ({
  ...(await original<typeof import('framer-motion')>()),
  useReducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}))

const show = (on: boolean, lang: 'en' | 'id' = 'en') =>
  render(
    <HeroStage on={on} lang={lang} settle={motionValue(0)}>
      <p>the hero</p>
    </HeroStage>,
  )

beforeEach(() => mockMatchMedia(() => false))

it('tells what each sticker stands for, in both languages', () => {
  const { unmount } = show(true)
  expect(screen.getByText('the hero')).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 3, hidden: true })).toHaveLength(4 + projects.length)
  expect(screen.getByText('Head of events, about 1,100 people')).toBeInTheDocument()
  unmount()
  show(true, 'id')
  expect(screen.getByText('Ketua acara, sekitar 1.100 peserta')).toBeInTheDocument()
})

it('shows every project once, each with its link', () => {
  show(true, 'id')
  for (const p of projects) {
    expect(screen.getAllByText(p.title, { selector: 'h3' })).toHaveLength(1)
    const link = document.querySelector(`[data-card="${p.slug}"] a`)
    expect(link).toHaveAttribute('href', p.liveUrl ?? p.download!.href)
    if (p.liveUrl) expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    if (p.slug.startsWith('demo-')) expect(screen.getByText(p.note!.id)).toBeInTheDocument()
  }
  expect(document.querySelectorAll('#work')).toHaveLength(1)
})

it('turns into the ID card with the CV on the formal side', () => {
  const { container } = show(false, 'id')
  expect(screen.getByText('the hero')).toBeInTheDocument()
  expect(container.querySelector('.stage-chapters')).toBeNull()
  for (const part of cvText.parts) {
    for (const item of part.items) expect(screen.getByText(item.name.id, { selector: 'h4' })).toBeInTheDocument()
  }
  expect(screen.getByRole('link', { name: 'Unduh CV' })).toHaveAttribute('href', profile.cv[1].url)
  const card = screen.getByRole('button', { name: cardText.label.id })
  expect(card).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(card)
  expect(card).toHaveAttribute('aria-pressed', 'true')
})

it('shows one card and no stage when motion is reduced', () => {
  mockMatchMedia((q) => q.includes('reduce'))
  const { container } = show(false)
  expect(container.querySelectorAll('.idcard')).toHaveLength(1)
  expect(container.querySelector('.stage-pin')).toBeNull()
  expect(screen.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', profile.cv[0].url)
})
