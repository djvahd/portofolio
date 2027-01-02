import { fireEvent, render, screen } from '@testing-library/react'
import { LiquidHero } from './LiquidHero'
import { mockMatchMedia } from '../test/matchMedia'
import type { Lang, Side } from '../types'

const setup = (props: { side?: Side; chosen?: boolean; lang?: Lang } = {}) => {
  const onChoose = vi.fn()
  const view = render(
    <LiquidHero
      side="formal"
      chosen={false}
      lang="en"
      origin={null}
      onChoose={onChoose}
      {...props}
    />,
  )
  const layer = (side: Side) => view.container.querySelector<HTMLElement>(`[data-layer=${side}]`)!
  return { ...view, onChoose, layer }
}

beforeEach(() => mockMatchMedia(() => false))

it('renders the heading and the HTML fallback with decoration hidden', () => {
  const { container, layer } = setup()
  expect(
    screen.getByRole('heading', { level: 1, name: 'Adriel, Developer & Designer' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Introduction' })).toHaveAttribute('id', 'top')
  expect(layer('formal')).toHaveTextContent('Developer')
  expect(layer('fun')).toHaveTextContent('Designer')
  expect(layer('formal').querySelector('img')).toHaveAttribute('fetchpriority', 'high')
  expect(container.querySelector('[data-fallback]')!.closest('[aria-hidden=true]')).not.toBeNull()
})

it('offers both sides in English and passes the click point on', () => {
  const { onChoose } = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Hire me' }), {
    detail: 1,
    clientX: 40,
    clientY: 700,
  })
  fireEvent.click(screen.getByRole('button', { name: 'Work with me' }))
  expect(onChoose).toHaveBeenNthCalledWith(1, 'formal', { x: 40, y: 700 })
  expect(onChoose).toHaveBeenNthCalledWith(2, 'fun', { x: 0, y: 0 }) // keyboard: button centre
})

it('offers both sides in Indonesian', () => {
  setup({ lang: 'id' })
  expect(screen.getByRole('button', { name: 'Rekrut saya' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Kerja bareng' })).toBeInTheDocument()
})

it('shows a chosen side at once and links to the work', () => {
  const { layer, onChoose } = setup({ side: 'fun', chosen: true })
  expect(layer('fun').style.clipPath).toBe('none')
  expect(screen.getByRole('link', { name: 'See my work' })).toHaveAttribute('href', '#work')
  expect(screen.queryByRole('button', { name: 'Work with me' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Hire me' }))
  expect(onChoose).toHaveBeenCalledWith('formal', expect.anything())
})

it('changes side instantly with reduced motion', async () => {
  mockMatchMedia((query) => query.includes('reduced-motion'))
  const { rerender, layer } = setup({ side: 'formal', chosen: true })
  rerender(<LiquidHero side="fun" chosen lang="en" origin={null} onChoose={() => {}} />)
  await new Promise((done) => setTimeout(done, 60)) // a few frames, far less than a sweep
  expect(layer('fun').style.clipPath).toBe('none')
})

it('keeps the liquid on a chosen side, where it reveals the other one', async () => {
  const { layer } = setup({ side: 'fun', chosen: true })
  const hero = screen.getByRole('region', { name: 'Introduction' })
  hero.getBoundingClientRect = () => new DOMRect(0, 0, 1024, 768)
  for (let x = 100; x < 700; x += 40) {
    fireEvent(window, new MouseEvent('pointermove', { clientX: x, clientY: 200, bubbles: true }))
    await new Promise((done) => setTimeout(done, 16))
  }
  expect(layer('formal').style.clipPath).toContain('path(')
  expect(layer('formal').style.zIndex).toBe('1')
  expect(layer('fun').style.clipPath).toBe('none')
})
