import { render, screen } from '@testing-library/react'
import { ProjectCard } from './ProjectCard'
import type { Project } from '../data/projects'

const both = (text: string) => ({ en: text, id: text })

const base: Project = {
  slug: 'demo',
  category: 'business',
  title: 'Demo Project',
  role: both('Developer'),
  year: '2026',
  description: both('A demo description.'),
  image: '/images/projects/demo.webp',
  liveUrl: null,
  note: null,
  caseStudy: null,
}

it('links out safely when a live URL exists', () => {
  render(<ProjectCard project={{ ...base, liveUrl: 'https://example.com' }} />)
  const link = screen.getByRole('link', { name: /Demo Project/ })
  expect(link).toHaveAttribute('href', 'https://example.com')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
})

it('shows a coming-soon note and no link without a live URL', () => {
  render(<ProjectCard project={base} />)
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByText('Live link coming soon')).toBeInTheDocument()
  expect(screen.getByText('Demo Project')).toBeInTheDocument()
  expect(screen.getByText('Developer · 2026')).toBeInTheDocument()
})

it('shows a download button instead of the coming-soon note', () => {
  render(
    <ProjectCard
      project={{ ...base, download: { href: '/downloads/demo.apk', label: both('Download APK') } }}
    />,
  )
  const link = screen.getByRole('link', { name: 'Download APK' })
  expect(link).toHaveAttribute('href', '/downloads/demo.apk')
  expect(link).toHaveAttribute('download')
  expect(screen.queryByText('Live link coming soon')).toBeNull()
})

it('adds the note to the role line', () => {
  render(<ProjectCard project={{ ...base, note: both('Site in Indonesian') }} />)
  expect(screen.getByText('Developer · 2026 · Site in Indonesian')).toBeInTheDocument()
})

it('shows the case study when there is one', () => {
  render(
    <ProjectCard
      project={{ ...base, caseStudy: { problem: both('Slow site.'), built: both('A fast one.'), result: both('1 s.') } }}
    />,
  )
  for (const t of ['Problem', 'What I built', 'Result', 'Slow site.', 'A fast one.', '1 s.']) {
    expect(screen.getByText(t)).toBeInTheDocument()
  }
})
