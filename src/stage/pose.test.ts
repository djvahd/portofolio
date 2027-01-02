import { END, frameOf, poseAt, SPOTS } from './pose'

const SCREENS = [
  [1440, 810],
  [1920, 1080],
  [1024, 768],
  [768, 1024],
  [375, 812],
  [360, 640],
]
const times = Array.from({ length: 400 }, (_, i) => (i / 399) * END)

describe.each(SCREENS)('the stage at %i x %i', (w, h) => {
  it('starts as the full screen and never grows again', () => {
    const areas = times.map((t) => poseAt(t, w, h).frame).map((f) => f.w * f.h)
    expect(areas[0]).toBeCloseTo(w * h)
    areas.slice(1).forEach((a, i) => expect(a).toBeLessThanOrEqual(areas[i] + 0.01))
    expect(areas.at(-1)).toBeCloseTo(frameOf(w, h).w * frameOf(w, h).h)
  })

  it('moves without jumps', () => {
    for (let i = 1; i < times.length; i++) {
      const a = poseAt(times[i - 1], w, h)
      const b = poseAt(times[i], w, h)
      expect(Math.abs(b.frame.x - a.frame.x)).toBeLessThan(w * 0.03)
      expect(Math.abs(Math.log(b.photo.w / a.photo.w))).toBeLessThan(0.06)
    }
  })

  it('never shows the cut lower edge of the portrait', () => {
    for (const t of times) {
      const { photo, frame } = poseAt(t, w, h)
      expect(photo.y + photo.h).toBeGreaterThanOrEqual(frame.y + frame.h - 0.01)
    }
  })

  it('stops with each sticker in the frame while its story is readable', () => {
    SPOTS.forEach((s, i) => {
      const stop = times.map((t) => poseAt(t, w, h)).filter((p) => p.chapters[i] > 0.99)
      expect(stop.length).toBeGreaterThan(0)
      const { photo, frame } = stop[Math.floor(stop.length / 2)]
      const x = photo.x + s.u * photo.w
      const y = photo.y + s.v * photo.h
      const half = (s.size * photo.w) / 2
      expect(x - half).toBeGreaterThan(frame.x)
      expect(x + half).toBeLessThan(frame.x + frame.w)
      expect(y - half).toBeGreaterThan(frame.y)
      expect(y + half).toBeLessThan(frame.y + frame.h)
    })
  })
})

it('shows one story at a time, then only the whole picture beside the projects', () => {
  for (const t of times) {
    expect(poseAt(t, 1440, 810).chapters.filter((c) => c > 0.01).length).toBeLessThanOrEqual(1)
  }
  const end = poseAt(END, 1440, 810)
  expect(Math.max(...end.chapters)).toBe(0)
  expect(end.row).toBe(1)
  expect(end.photo.w).toBeLessThan(end.frame.w)
})
