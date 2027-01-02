import { Swing } from './swing'

afterEach(() => vi.useRealTimers())

it('swings when pushed, then comes to rest and stops asking for frames', () => {
  vi.useFakeTimers({ toFake: ['performance', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  const box = document.createElement('div')
  const swing = new Swing(box, () => 300)
  swing.push(10)
  vi.advanceTimersByTime(200)
  expect(Math.abs(parseFloat(box.style.rotate))).toBeGreaterThan(0.1)
  vi.advanceTimersByTime(20000)
  expect(parseFloat(box.style.rotate)).toBe(0)
  expect(vi.getTimerCount()).toBe(0)
})

it('follows the hand, within limits', () => {
  const box = document.createElement('div')
  const swing = new Swing(box, () => 300)
  swing.grab(100)
  swing.move(150)
  expect(parseFloat(box.style.rotate)).toBeLessThan(0)
  swing.move(5000)
  expect(parseFloat(box.style.rotate)).toBe(-24)
  swing.rest()
})
