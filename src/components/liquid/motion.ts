import type { Side } from '../../types'
import {
  SWEEP_MS,
  brushRadius,
  clamp,
  followFactor,
  quadraticAt,
  sweepRadius,
  type Layout,
  type Point,
} from './math'

/** What the hero is doing, frame by frame. The canvas and the HTML fallback both draw from this. */

const LOOK_TAU = 600 // slow on purpose: a head has weight
const BLOOM_FIRST = 900 // after load, so visitors discover the liquid
const BLOOM_IDLE = 4000 // without input
const BLOOM_GAP = 4000 // at least, between two blooms
const BLOOM_SPREAD = 2500 // up to this much longer, so they never tick like a clock
const BLOOM_MS = 1300
const NEW_STROKE = 150 // ms of silence after which the pointer does not drag a line from afar
const FAST = 1.4 // px/ms at which the brush is at full width
const SPEED_TAU = 70
const PIECES = 6 // capsules per frame at most
const PUSH = 0.28 // share of the pointer speed the liquid takes over
const MAX_PUSH = 900 // px/s
const SWIRL = 0.9 // sideways push, alternating along the path: makes the streak curl
const DROP_SIZE = 1.35 // fallback drop against the brush: it has no trail to make it read
const DROP_GROW = 90
const DROP_MELT = 300

/** A capsule of liquid to add, with the push it gives (px/s). */
export interface Segment {
  ax: number
  ay: number
  bx: number
  by: number
  r: number
  vx: number
  vy: number
}

/** A spill of liquid that starts somewhere at random and runs out in a few directions. */
interface Bloom extends Point {
  start: number
  done: number // 0..1, how far it has spread
  arms: { angle: number; bend: number; reach: number; size: number }[]
}

export interface Frame {
  now: number
  /** The side that shows; the liquid reveals the other one */
  base: Side
  /** Reduced motion, no side chosen yet: a fixed drop hints at the other side */
  still: boolean
  /** The one shape of the HTML fallback, and the fixed drop of reduced motion */
  blob: { x: number; y: number; r: number; vx: number; vy: number }
  /** New liquid since the last frame */
  stroke: Segment[]
  look: Point // -1..1
  sweeps: { to: Side; x: number; y: number; radius: number }[]
}

export class HeroMotion {
  private layout: Layout | null = null
  private base: Side
  private goal: Side
  private sweeps: { to: Side; x: number; y: number; start: number }[] = []
  private blob = { x: 0, y: 0, r: 0, vx: 0, vy: 0 }
  private pointer: Point | null = null
  private queue: Point[] = [] // pointer samples not yet painted
  private raw: Point | null = null // last sample: the control point of the next curve
  private mid: Point | null = null // where the painted curve ends
  private speed = 0 // px/ms
  private travel = 0 // px painted, drives the pulse and the curl
  private painted = -Infinity
  private look = { x: 0, y: 0 }
  private lastInput = -Infinity
  private lastMove = -Infinity
  private lastNow = 0
  private bloomAt = 0
  private bloom: Bloom | null = null

  constructor(
    side: Side,
    private chosen: boolean,
    private reduced: boolean,
    private random: () => number = Math.random,
  ) {
    this.base = this.goal = chosen ? side : 'formal'
  }

  resize(layout: Layout) {
    if (!this.layout || this.reduced) {
      Object.assign(this.blob, { x: layout.rest.x, y: layout.rest.y })
    }
    this.layout = layout
    this.cut()
  }

  /** `origin` is in hero pixels; null means the centre. */
  setSide(side: Side, chosen: boolean, origin: Point | null, now: number) {
    const goal: Side = chosen ? side : 'formal'
    this.chosen = chosen
    if (goal === this.goal) return
    this.goal = goal
    if (this.reduced || !this.layout) {
      this.base = goal
      this.sweeps = []
      return
    }
    const { w, h } = this.layout
    this.sweeps.push({ to: goal, x: origin?.x ?? w / 2, y: origin?.y ?? h / 2, start: now })
    // The shader holds three; an older one is folded into the base
    if (this.sweeps.length > 3) this.base = this.sweeps.shift()!.to
  }

  /** `soft`: over a button or link, where no liquid may cover the label. */
  move(x: number, y: number, now: number, soft = false) {
    if (this.reduced) return
    this.poke(now)
    this.pointer = { x, y }
    if (soft) return this.cut()
    // A new touch or a returning mouse must not streak across from the old spot
    if (!this.raw || now - this.lastMove > NEW_STROKE) this.start({ x, y })
    else this.queue.push({ x, y })
    this.lastMove = now
  }

  /** Any real input: the self-made liquid gives way. */
  poke(now: number) {
    this.lastInput = now
    this.bloom = null
  }

  leave() {
    this.pointer = null
    this.cut()
  }

  step(now: number): Frame {
    const layout = this.layout!
    const { rest, w, h } = layout
    if (!this.lastNow) this.bloomAt = now + BLOOM_FIRST
    const dt = clamp(now - (this.lastNow || now), 0, 64)
    this.lastNow = now

    const stroke = [...this.paint(now, dt, w), ...this.spread(now, dt, layout)]
    if (!this.reduced) this.melt(now, dt, w)

    const lookAt = this.reduced ? null : this.pointer
    const lk = followFactor(dt, LOOK_TAU)
    const lx = lookAt ? clamp((lookAt.x - w / 2) / (w / 2), -1, 1) : 0
    const ly = lookAt ? clamp((lookAt.y - h * 0.3) / (h / 2), -1, 1) : 0
    this.look.x += (lx - this.look.x) * lk
    this.look.y += (ly - this.look.y) * lk

    const sweeps = []
    let done = -1
    for (let i = 0; i < this.sweeps.length; i++) {
      if (now - this.sweeps[i].start >= SWEEP_MS) done = i
    }
    if (done >= 0) {
      this.base = this.sweeps[done].to
      this.sweeps = this.sweeps.slice(done + 1)
    }
    for (const s of this.sweeps) {
      const progress = clamp((now - s.start) / SWEEP_MS, 0, 1)
      sweeps.push({ to: s.to, x: s.x, y: s.y, radius: sweepRadius(progress, s.x, s.y, w, h) })
    }

    return {
      now: this.reduced ? 0 : now, // a still clock keeps the resting shape still
      base: this.base,
      still: this.reduced && !this.chosen,
      blob: { ...this.blob, r: this.reduced ? (this.chosen ? 0 : rest.r) : this.blob.r },
      stroke,
      look: { ...this.look },
      sweeps,
    }
  }

  private start(at: Point) {
    this.raw = this.mid = at
    this.queue = []
  }

  private cut() {
    this.raw = this.mid = null
    this.queue = []
  }

  /** Turns the new samples into a smooth curve (midpoint Béziers), cut into capsules. */
  private paint(now: number, dt: number, w: number): Segment[] {
    if (!dt) return [] // painted with the next frame, so no stretch of the path is skipped
    // A fast mouse can send many samples a frame; a few of them carry the curve
    const every = Math.ceil(this.queue.length / PIECES) || 1
    const points = this.queue.filter((_, i) => (this.queue.length - 1 - i) % every === 0)
    this.queue = []

    const curves: [Point, Point, Point][] = []
    let length = 0
    for (const p of points) {
      const from = this.mid!
      const ctrl = this.raw!
      const to = { x: (ctrl.x + p.x) / 2, y: (ctrl.y + p.y) / 2 }
      curves.push([from, ctrl, to])
      length += Math.hypot(ctrl.x - from.x, ctrl.y - from.y)
      length += Math.hypot(to.x - ctrl.x, to.y - ctrl.y)
      this.raw = p
      this.mid = to
    }
    this.speed += (length / dt - this.speed) * followFactor(dt, SPEED_TAU)
    if (this.sweeps.length || length < 0.5) return []

    const size = brushRadius(w) * Math.sqrt(clamp(this.speed / FAST, 0, 1))
    const push = Math.min(this.speed * 1000 * PUSH, MAX_PUSH)
    const n = Math.max(1, Math.floor(PIECES / curves.length))
    const stroke: Segment[] = []
    for (const [from, ctrl, to] of curves) {
      let a = from
      for (let i = 1; i <= n; i++) {
        const b = quadraticAt(from, ctrl, to, i / n)
        const d = Math.hypot(b.x - a.x, b.y - a.y)
        if (d > 0) {
          this.travel += d
          // The width pulses along the path, so a melting streak breaks into drops
          const r = size * (0.88 + 0.26 * Math.sin(this.travel / 23) * Math.sin(this.travel / 61))
          const side = SWIRL * Math.sin(this.travel / 45)
          const dx = (b.x - a.x) / d
          const dy = (b.y - a.y) / d
          if (r >= 3) {
            const vx = (dx - dy * side) * push
            const vy = (dy + dx * side) * push
            stroke.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, r, vx, vy })
          }
        }
        a = b
      }
    }
    if (stroke.length) this.painted = now
    return stroke
  }

  /** The fallback's drop: follows the stroke, and shrinks where it is once that stops. */
  private melt(now: number, dt: number, w: number) {
    const { bloom } = this
    const to = bloom ?? (now - this.painted < 90 && !this.sweeps.length ? this.mid : null)
    const strength = bloom ? bloom.done * 1.3 : Math.sqrt(clamp(this.speed / FAST, 0, 1))
    const target = to ? brushRadius(w) * DROP_SIZE * strength : 0
    const { blob } = this
    const before = { x: blob.x, y: blob.y }
    const grown = blob.r > 0
    if (to) {
      const k = grown ? followFactor(dt, 70) : 1 // a new drop starts under the pointer
      blob.x += (to.x - blob.x) * k
      blob.y += (to.y - blob.y) * k
    }
    blob.vx = grown && dt ? (blob.x - before.x) / dt : 0
    blob.vy = grown && dt ? (blob.y - before.y) / dt : 0
    blob.r += (target - blob.r) * followFactor(dt, target > blob.r ? DROP_GROW : DROP_MELT)
    if (!to && blob.r < 3) blob.r = 0
  }

  /** With no one at the controls, liquid wells up now and then at a new place near the portrait. */
  private spread(now: number, dt: number, { portrait: p, w, h }: Layout): Segment[] {
    const idle = now - this.lastInput >= BLOOM_IDLE
    if (this.reduced || this.sweeps.length || !idle) {
      this.bloom = null
      return []
    }
    const brush = brushRadius(w)
    const between = (a: number, b: number) => a + (b - a) * this.random()
    if (!this.bloom) {
      if (now < this.bloomAt) return []
      const count = Math.round(between(5, 7))
      const turn = between(0, 2 * Math.PI)
      this.bloom = {
        // clear of the header above and the buttons below
        x: clamp(between(p.x + p.w * 0.1, p.x + p.w * 0.9), brush, w - brush),
        y: between(Math.max(90, h * 0.16), h * 0.68),
        start: now,
        done: 0,
        arms: Array.from({ length: count }, (_, i) => ({
          angle: turn + ((i + between(-0.45, 0.45)) / count) * 2 * Math.PI,
          bend: between(-1.5, 1.5),
          reach: brush * between(1.3, 4.2),
          size: between(0.4, 0.8),
        })),
      }
    }
    if (!dt) return []
    const { bloom } = this
    const t = clamp((now - bloom.start) / BLOOM_MS, 0, 1)
    const from = bloom.done
    const to = 1 - (1 - t) ** 1.7 // quick at first, then it creeps
    bloom.done = to
    const arms = bloom.arms.map(({ angle, bend, reach, size }) => {
      const at = (u: number) => ({
        x: bloom.x + Math.cos(angle + bend * u) * reach * u,
        y: bloom.y + Math.sin(angle + bend * u) * reach * u,
      })
      const a = at(from)
      const b = at(to)
      // swells out of a point, and thins towards the tip of each arm
      const r = brush * size * Math.min(1, t * 5) * (1 - 0.5 * to)
      const push = (PUSH * 1000) / dt
      return { ax: a.x, ay: a.y, bx: b.x, by: b.y, r, vx: (b.x - a.x) * push, vy: (b.y - a.y) * push }
    })
    if (t >= 1) {
      this.bloom = null
      this.bloomAt = now + BLOOM_GAP + this.random() * BLOOM_SPREAD
    }
    // the puddle they run out of: it holds them together until they let go
    const { x, y } = bloom
    const r = brush * 0.95 * Math.min(1, t * 4) * (1 - 0.55 * t)
    const stroke = [{ ax: x, ay: y, bx: x, by: y, r, vx: 0, vy: 0 }, ...arms]
    return stroke.filter((s) => s.r >= 3)
  }
}
