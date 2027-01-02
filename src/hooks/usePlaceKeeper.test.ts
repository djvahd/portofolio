import { offsetOf, placeOf } from './usePlaceKeeper'

const fun = [0, 5000, 10000, 11000, 12000]
const formal = [0, 2600, 7000, 8000, 9000]

it('finds the same section on the other side', () => {
  expect(offsetOf(placeOf(7500, fun), formal)).toBe(4800)
  expect(offsetOf(placeOf(0, fun), formal)).toBe(0)
  expect(offsetOf(placeOf(12000, fun), formal)).toBe(9000)
  expect(placeOf(10000, fun)).toEqual({ section: 2, share: 0 })
})
