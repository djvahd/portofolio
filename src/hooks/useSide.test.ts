import { act, renderHook } from '@testing-library/react'
import { useSide } from './useSide'

const at = (url: string) => window.history.replaceState(null, '', url)

afterEach(() => at('/'))

it('opens the side named in the address, as a choice already made', () => {
  at('/?sisi=fun')
  const { result } = renderHook(() => useSide())
  expect(result.current).toMatchObject({ side: 'fun', chosen: true })
  expect(document.documentElement.dataset.side).toBe('fun')
})

it.each(['/', '/?sisi=dark'])('falls back to formal, not chosen, at %s', (url) => {
  at(url)
  const { result } = renderHook(() => useSide())
  expect(result.current).toMatchObject({ side: 'formal', chosen: false })
})

it('writes a change to the address, keeping the rest of it', () => {
  at('/?bahasa=id#work')
  const entries = window.history.length
  const { result } = renderHook(() => useSide())
  act(() => result.current.setSide('fun'))
  expect(result.current).toMatchObject({ side: 'fun', chosen: true })
  expect(window.location.search).toBe('?bahasa=id&sisi=fun')
  expect(window.location.hash).toBe('#work')
  expect(window.history.length).toBe(entries)
  expect(document.documentElement.dataset.side).toBe('fun')
})
