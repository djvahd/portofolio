import { act, fireEvent, render, screen } from '@testing-library/react'
import { Nav } from './Nav'

const props = { side: 'formal', lang: 'en', onLanguage: () => {}, onSwitch: () => {} } as const

describe('Nav', () => {
  let heroBottom = 800

  beforeEach(() => {
    heroBottom = 800
    const hero = document.body.appendChild(document.createElement('section'))
    hero.id = 'top'
    hero.getBoundingClientRect = () => ({ bottom: heroBottom }) as DOMRect
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the name, the language choice and the side switch', () => {
    const onLanguage = vi.fn()
    const onSwitch = vi.fn()
    render(<Nav {...props} onLanguage={onLanguage} onSwitch={onSwitch} />)
    expect(screen.getByRole('link', { name: 'Adriel' })).toHaveAttribute('href', '#top')
    fireEvent.click(screen.getByRole('button', { name: 'Bahasa Indonesia' }))
    expect(onLanguage).toHaveBeenCalledWith('id')
    fireEvent.click(screen.getByRole('switch'), { detail: 1, clientX: 5, clientY: 6 })
    expect(onSwitch).toHaveBeenCalledWith('fun', { x: 5, y: 6 })
  })

  it('is clear over the hero and a bar once the page is past it', () => {
    const { container } = render(<Nav {...props} />)
    const header = container.querySelector('header')
    expect(header?.className).not.toContain('backdrop-blur')
    heroBottom = 20
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header?.className).toContain('backdrop-blur')
    expect(header?.className).toContain('border-line')
  })

  it('goes away on the way down and comes back on the way up or for the mouse', () => {
    const { container } = render(<Nav {...props} />)
    const away = () => container.querySelector('header')!.classList.contains('-translate-y-full')
    const scroll = (y: number) =>
      act(() => {
        Object.assign(window, { scrollY: y })
        window.dispatchEvent(new Event('scroll'))
      })
    scroll(600)
    expect(away()).toBe(true)
    scroll(580) // a small wobble is not a wish to go back
    expect(away()).toBe(true)
    scroll(540)
    expect(away()).toBe(false)
    scroll(700)
    act(() => {
      window.dispatchEvent(Object.assign(new Event('pointermove'), { pointerType: 'mouse', clientY: 5 }))
    })
    expect(away()).toBe(false)
    scroll(0)
    expect(away()).toBe(false)
  })
})
