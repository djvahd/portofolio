import { act, renderHook } from '@testing-library/react'
import { useLanguage } from './useLanguage'

const at = (url: string) => window.history.replaceState(null, '', url)
const device = (language: string) =>
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(language)
const current = () => renderHook(() => useLanguage()).result

beforeEach(() => localStorage.clear())
afterEach(() => {
  at('/')
  vi.restoreAllMocks()
})

it('takes the address first, over the saved choice and the device', () => {
  at('/?bahasa=id')
  localStorage.setItem('bahasa', 'en')
  device('en-US')
  expect(current().current.lang).toBe('id')
  expect(document.documentElement.lang).toBe('id')
})

it('ignores a bad value in the address and follows the device', () => {
  at('/?bahasa=fr')
  device('id-ID')
  expect(current().current.lang).toBe('id')
})

it('uses the saved choice before the device, and English for other devices', () => {
  device('fr-FR')
  expect(current().current.lang).toBe('en')
  localStorage.setItem('bahasa', 'id')
  expect(current().current.lang).toBe('id')
})

it('saves a change and leaves an address without a language alone', () => {
  at('/?sisi=fun')
  device('en-US')
  const result = current()
  act(() => result.current.setLang('id'))
  expect(result.current.lang).toBe('id')
  expect(localStorage.getItem('bahasa')).toBe('id')
  expect(window.location.search).toBe('?sisi=fun')
  expect(document.documentElement.lang).toBe('id')
})

it('updates a language already in the address', () => {
  at('/?bahasa=id&sisi=fun#work')
  const result = current()
  act(() => result.current.setLang('en'))
  expect(window.location.search).toBe('?bahasa=en&sisi=fun')
  expect(window.location.hash).toBe('#work')
})
