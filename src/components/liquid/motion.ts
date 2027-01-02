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
const WEAVE_FIRST = 900 // after load, so visitors discover the liquid
const WEAVE_IDLE = 2000 // without input
const WEAVE_REST = 1500 // between two weaves
const WEAVE_MS = 2500
const WEAVE_TURNS = 2 // there and back across the hero
const WEAVE_WIDTH = 0.85 // its brush is at least this wide, also where it turns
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

/** With no one at the controls, the liquid weaves across the hero: down, then up again. */
interface Weave {
  start: number
  down: boolean
  side: 1 | -1 // where it sets off
  reach: number // share of the width
  lean: number // shifts the turns up or down, so no two weaves cover the same spots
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
  private weaveAt = 0
  private weave: Weave | null = null
  private down = true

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
    if (this.weave) this.cut()
  }

  leave() {
    this.pointer = null
    this.cut()
  }

  step(now: number): Frame {
    const layout = this.layout!
    const { rest, w, h } = layout
    if (!this.lastNow) this.weaveAt = now + WEAVE_FIRST
    const dt = clamp(now - (this.lastNow || now), 0, 64)
    this.lastNow = now

    this.wander(now, dt, layout)
    const stroke = this.paint(now, dt, w)
    if (this.weave && now - this.weave.start >= WEAVE_MS) this.cut()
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
    if (this.weave) {
      this.weave = null
      this.weaveAt = this.lastNow + WEAVE_REST
    }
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

    const size = brushRadius(w) * this.strength()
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
    const to = now - this.painted < 90 && !this.sweeps.length ? this.mid : null
    const target = to ? brushRadius(w) * DROP_SIZE * this.strength() : 0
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

  /** 0..1, how wide the brush is at this speed. */
  private strength() {
    const strength = Math.sqrt(clamp(this.speed / FAST, 0, 1))
    return this.weave ? Math.max(strength, WEAVE_WIDTH) : strength
  }

  /** Idle: an unseen pointer draws the weave, through the same brush as a real one. */
  private wander(now: number, dt: number, { w, h }: Layout) {
    if (this.reduced || this.sweeps.length) {
      if (this.weave) this.cut()
      return
    }
    if (!this.weave) {
      if (now < this.weaveAt || now - this.lastInput < WEAVE_IDLE) return
      const between = (a: number, b: number) => a + (b - a) * this.random()
      this.weave = {
        start: now,
        down: this.down,
        side: this.random() < 0.5 ? 1 : -1,
        reach: between(0.62, 0.8),
        lean: between(-0.06, 0.06),
      }
      this.down = !this.down
    }
    const { start, down, side, reach, lean } = this.weave
    const at = (time: number) => {
      const t = clamp((time - start) / WEAVE_MS, 0, 1)
      const eased = t * t * (3 - 2 * t)
      const swing = Math.cos(eased * WEAVE_TURNS * 2 * Math.PI) * side
      const depth = down ? t : 1 - t
      return { x: w * (0.5 + (swing * reach) / 2), y: h * (0.24 + 0.5 * depth + lean * swing) }
    }
    if (!this.raw) return this.start(at(now))
    this.queue.push(at(now - dt / 2), at(now))
  }
}
