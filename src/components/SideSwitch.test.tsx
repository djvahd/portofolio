import { fireEvent, render, screen } from '@testing-library/react'
import { SideSwitch } from './SideSwitch'

it('is a switch that is on for the fun side, named in the page language', () => {
  const { rerender } = render(<SideSwitch side="formal" lang="en" onSwitch={() => {}} />)
  const desk = screen.getByRole('switch', { name: 'Fun side' })
  expect(desk).toHaveAttribute('aria-checked', 'false')
  rerender(<SideSwitch side="fun" lang="id" onSwitch={() => {}} />)
  expect(screen.getByRole('switch', { name: 'Sisi fun' })).toHaveAttribute('aria-checked', 'true')
})

it('asks for the other side, starting at the click', () => {
  const onSwitch = vi.fn()
  render(<SideSwitch side="formal" lang="en" onSwitch={onSwitch} />)
  fireEvent.click(screen.getByRole('switch'), { detail: 1, clientX: 30, clientY: 12 })
  expect(onSwitch).toHaveBeenCalledWith('fun', { x: 30, y: 12 })
})

it('starts from the centre of the button when pressed with the keyboard', () => {
  const onSwitch = vi.fn()
  render(<SideSwitch side="fun" lang="en" onSwitch={onSwitch} />)
  const desk = screen.getByRole('switch')
  desk.getBoundingClientRect = () => ({ left: 100, top: 10, width: 80, height: 48 }) as DOMRect
  fireEvent.click(desk, { detail: 0 })
  expect(onSwitch).toHaveBeenCalledWith('formal', { x: 140, y: 34 })
})
