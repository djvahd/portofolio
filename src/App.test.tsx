import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { mockMatchMedia } from './test/matchMedia'

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  mockMatchMedia((q) => q.includes('reduce'))
})

it('renders every section in order', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  const h2s = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
  expect(h2s).toEqual(['Selected work', 'About', 'Contact'])
  expect(screen.getAllByRole('article')).toHaveLength(8)
})

it('offers a skip link in the chosen language', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#work')
  fireEvent.click(screen.getByRole('button', { name: 'Bahasa Indonesia' }))
  expect(screen.getByRole('link', { name: 'Langsung ke isi' })).toHaveAttribute('href', '#work')
})

it('switches the whole page to the other side', () => {
  render(<App />)
  expect(document.documentElement.dataset.side).toBe('formal')
  fireEvent.click(screen.getByRole('switch'))
  expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  expect(document.documentElement.dataset.side).toBe('fun')
  expect(window.location.search).toBe('?sisi=fun')
})
