import { render, screen } from '@testing-library/react'
import { motionValue } from 'framer-motion'
import { projects } from '../data/projects'
import { mockMatchMedia } from '../test/matchMedia'
import { HeroStage } from './HeroStage'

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

it('leaves the formal side with the hero alone', () => {
  const { container } = show(false)
  expect(screen.getByText('the hero')).toBeInTheDocument()
  expect(container.querySelector('#about')).toBeNull()
})
