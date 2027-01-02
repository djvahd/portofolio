import {
  SWEEP_WAVE,
  brushRadius,
  followFactor,
  gridSize,
  layoutHero,
  quadraticAt,
  sweepEase,
  sweepRadius,
  trailFade,
} from './math'
import { HeroMotion } from './motion'

it('keeps the portrait centred on the bottom edge, 88% high on a laptop', () => {
  const { portrait, rest } = layoutHero(1280, 800)
  expect(portrait.h).toBeCloseTo(704)
  expect(portrait.y + portrait.h).toBeCloseTo(800)
  expect(portrait.x + portrait.w / 2).toBeCloseTo(640)
  expect(rest).toEqual({ x: 576, y: 432, r: 165 })
})

it('leaves room above the head on narrow phones', () => {
  const { portrait, rest } = layoutHero(320, 640)
  expect(portrait.y).toBeGreaterThanOrEqual(130)
  expect(rest.r).toBe(115)
})

it('follows and fades the same at 60 and 120 Hz', () => {
  const once = followFactor(16, 100)
  const twice = 1 - (1 - followFactor(8, 100)) ** 2
  expect(twice).toBeCloseTo(once)
  expect(trailFade(8, 1000) * 2).toBeCloseTo(trailFade(16, 1000))
})

it('eases the sweep from hidden to past the farthest corner', () => {
  expect(sweepEase(0)).toBe(0)
  expect(sweepEase(0.5)).toBeCloseTo(0.5, 3)
  expect(sweepEase(1)).toBe(1)
  expect(sweepRadius(0, 0, 0, 300, 400)).toBe(-SWEEP_WAVE)
  expect(sweepRadius(1, 0, 0, 300, 400)).toBeCloseTo(500 + SWEEP_WAVE)
})

it('sizes the brush for the screen and the grids in its shape', () => {
  expect(brushRadius(390)).toBeCloseTo(48.75)
  expect(brushRadius(1280)).toBe(55)
  expect(brushRadius(1920)).toBe(75)
  expect(gridSize(1280, 800, 128, 'short')).toEqual({ w: 205, h: 128 })
  expect(gridSize(1280, 800, 512, 'long')).toEqual({ w: 512, h: 320 })
})

it('bends curves from end to end', () => {
  const [a, b, c] = [
    { x: 0, y: 0 },
    { x: 10, y: 20 },
    { x: 20, y: 0 },
  ]
  expect(quadraticAt(a, b, c, 0.5)).toEqual({ x: 10, y: 10 })
})

const start = (chosen: boolean, reduced = false, random = () => 0) => {
  const motion = new HeroMotion('formal', chosen, reduced, random)
  motion.resize(layoutHero(1000, 800))
  motion.step(1000)
  return motion
}

/** Steps at 60 Hz from `from` to `to`, returning every frame. */
const run = (motion: HeroMotion, from: number, to: number, input?: (now: number) => void) => {
  const frames = []
  for (let now = from; now <= to; now += 16) {
    input?.(now)
    frames.push(motion.step(now))
  }
  return frames
}
const drag = (motion: HeroMotion, speed: number) => (now: number) =>
  motion.move(100 + (now - 1016) * speed, 300, now)
const dragged = (speed: number) => {
  const motion = start(false)
  return run(motion, 1016, 1400, drag(motion, speed)).flatMap((f) => f.stroke)
}
const widest = (speed: number) => Math.max(0, ...dragged(speed).map((s) => s.r))

it('paints a joined stroke that grows with speed', () => {
  expect(widest(0)).toBe(0)
  expect(widest(0.15)).toBeLessThan(25)
  expect(widest(2)).toBeGreaterThan(45)
  expect(widest(2)).toBeLessThan(70)
  const stroke = dragged(2)
  stroke.slice(1).forEach((s, i) => {
    expect(s.ax).toBeCloseTo(stroke[i].bx)
    expect(s.ay).toBeCloseTo(stroke[i].by)
  })
})

it('melts where it is when the pointer stops, without going home', () => {
  const motion = start(false)
  const moving = run(motion, 1016, 1300, drag(motion, 1)).at(-1)!
  expect(moving.blob.r).toBeGreaterThan(30)
  const after = run(motion, 1316, 3200)
  expect(after.slice(6).flatMap((f) => f.stroke)).toEqual([])
  expect(after.at(-1)!.blob).toMatchObject({ r: 0, y: 300 })
  expect(Math.abs(after.at(-1)!.blob.x - moving.blob.x)).toBeLessThan(60)
})

it('stops painting over a button and does not drag a line away from it', () => {
  const motion = start(false)
  run(motion, 1016, 1300, drag(motion, 1))
  const over = run(motion, 1316, 1500, (now) => motion.move(now - 1016, 750, now, true))
  expect(over.flatMap((f) => f.stroke)).toEqual([])
  motion.move(600, 300, 1516)
  expect(motion.step(1516).stroke).toEqual([])
})

const spilled = (frames: ReturnType<typeof run>) => frames.some((f) => f.stroke.length > 0)

it('spills by itself shortly after load, then again after a pause', () => {
  const motion = start(false)
  expect(spilled(run(motion, 1016, 1890))).toBe(false)
  expect(spilled(run(motion, 1900, 3100))).toBe(true)
  run(motion, 3116, 3300)
  expect(spilled(run(motion, 3316, 7000))).toBe(false)
  expect(spilled(run(motion, 7016, 8400))).toBe(true)
})

it('gives way to real input and waits four seconds after it', () => {
  const motion = start(false)
  run(motion, 1016, 2400)
  motion.poke(2400)
  expect(spilled(run(motion, 2416, 6390))).toBe(false)
  expect(spilled(run(motion, 6406, 7600))).toBe(true)
})

it('spills on a chosen side too, but never with reduced motion', () => {
  expect(spilled(run(start(true), 1016, 9000))).toBe(true)
  expect(spilled(run(start(false, true), 1016, 9000))).toBe(false)
})

it('sweeps to the chosen side and then stays there', () => {
  const motion = start(false)
  motion.setSide('fun', true, null, 1000)
  expect(motion.step(1400).sweeps).toMatchObject([{ to: 'fun', x: 500, y: 400 }])
  expect(motion.step(1900)).toMatchObject({ base: 'fun', sweeps: [] })
})

it('ends on the last side when switched back during a sweep', () => {
  const motion = start(true)
  motion.setSide('fun', true, null, 1000)
  motion.step(1300)
  motion.setSide('formal', true, null, 1300)
  expect(motion.step(1500).sweeps.map((s) => s.to)).toEqual(['fun', 'formal'])
  expect(motion.step(2300)).toMatchObject({ base: 'formal', sweeps: [] })
})

it('changes side at once and ignores the pointer with reduced motion', () => {
  const motion = start(false, true)
  motion.move(900, 100, 1010)
  expect(motion.step(1100)).toMatchObject({ stroke: [], still: true, blob: { r: 165 } })
  motion.setSide('fun', true, null, 1100)
  expect(motion.step(1116)).toMatchObject({ base: 'fun', sweeps: [], look: { x: 0, y: 0 } })
})

it('survives a resize or a leaving pointer in the middle of its own spill', () => {
  for (const interrupt of ['resize', 'leave'] as const) {
    const motion = start(false)
    run(motion, 1016, 2200) // the first spill is under way
    if (interrupt === 'resize') motion.resize(layoutHero(900, 700))
    else motion.leave()
    expect(() => run(motion, 2216, 3000)).not.toThrow()
  }
})

it('spills at a new place each time, and outwards in several directions', () => {
  const centres = [0.1, 0.5, 0.9].map((value) => {
    const frames = run(start(false, false, () => value), 1016, 3100).filter((f) => f.stroke.length)
    const [puddle, ...arms] = frames[3].stroke
    expect(arms.length).toBeGreaterThanOrEqual(4)
    // the pushes point all ways, so together they nearly cancel out
    const sum = Math.hypot(...[0, 1].map((i) => arms.reduce((t, a) => t + (i ? a.vy : a.vx), 0)))
    const total = arms.reduce((t, a) => t + Math.hypot(a.vx, a.vy), 0)
    expect(sum / total).toBeLessThan(0.5)
    return puddle.ax
  })
  expect(new Set(centres.map(Math.round)).size).toBe(3)
})
