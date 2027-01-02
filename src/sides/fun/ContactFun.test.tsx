import { act, render, screen } from '@testing-library/react'
import { contactText } from '../../data/fun'
import { profile } from '../../data/profile'
import { mockMatchMedia } from '../../test/matchMedia'
import { ContactFun } from './ContactFun'

beforeEach(() => mockMatchMedia((q) => q.includes('reduce')))
afterEach(() => vi.unstubAllGlobals())

it('shows the form, email and social links in the chosen language', () => {
  render(<ContactFun lang="id" />)
  expect(screen.getByRole('heading', { level: 2, name: contactText.title.id })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Kirim' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: profile.email! })).toHaveAttribute('href', `mailto:${profile.email}`)
  for (const s of profile.socials) {
    expect(screen.getByRole('link', { name: s.label })).toHaveAttribute('href', s.url)
  }
})

it('shows the pill only between the hero and the form', () => {
  let report!: (entries: { target: Element; isIntersecting: boolean }[]) => void
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof report) {
        report = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  render(<ContactFun lang="en" />)
  const top = Object.assign(document.createElement('div'), { id: 'top' })
  const contact = document.getElementById('contact')!
  const pill = () => screen.queryByRole('link', { name: contactText.pill.en })
  expect(pill()).not.toBeInTheDocument()
  act(() => report([{ target: top, isIntersecting: false }]))
  expect(pill()).toHaveAttribute('href', '#contact')
  act(() => report([{ target: contact, isIntersecting: true }]))
  expect(pill()).not.toBeInTheDocument()
})
