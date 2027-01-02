import { CARD, cardOf, cardPose, HOLD } from './cardPose'

const SCREENS = [
  [1440, 810],
  [1920, 1080],
  [1280, 640],
  [768, 1024],
  [375, 812],
  [375, 667],
]
const times = Array.from({ length: 300 }, (_, i) => (i / 299) * 1.5)

describe.each(SCREENS)('the card at %i x %i', (w, h) => {
  it('starts as the whole hero, only ever shrinks, and moves without jumps', () => {
    const poses = times.map((t) => cardPose(t, w, h))
    expect(poses[0].frame).toMatchObject({ x: 0, y: 0, w, h })
    for (let i = 1; i < poses.length; i++) {
      expect(poses[i].frame.w).toBeLessThanOrEqual(poses[i - 1].frame.w)
      expect(poses[i].frame.h).toBeLessThanOrEqual(poses[i - 1].frame.h)
      expect(Math.abs(poses[i].portrait.y - poses[i - 1].portrait.y)).toBeLessThan(h * 0.03)
    }
  })

  it('hands the photo over exactly where the card shows it, before the CV comes in', () => {
    const p = times.map((t) => cardPose(t, w, h)).find((pose) => pose.free)!
    const card = cardOf(w, h)
    expect(p.frame.x).toBeCloseTo(p.x + card.w * CARD.pad)
    expect(p.portrait.w).toBeCloseTo(p.frame.w * CARD.face)
    expect(p.card).toBe(1)
    expect(cardPose(Math.min(HOLD.wide, HOLD.stacked), w, h).free).toBe(true)
  })

  it('keeps the card inside the window', () => {
    const card = cardOf(w, h)
    const { x } = cardPose(1.5, w, h)
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x + card.w).toBeLessThanOrEqual(w < 768 || w < h ? w : w / 2)
    expect(card.top + card.h).toBeLessThan(h)
  })
})
