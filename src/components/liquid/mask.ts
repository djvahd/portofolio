import { Program, createTarget, drawTo, freeTarget, type Format, type GL, type Target } from './gl'
import { gridSize, trailFade } from './math'
import type { Segment } from './motion'
import {
  ADVECT_DYE,
  ADVECT_VELOCITY,
  CURL,
  DIVERGENCE,
  GRADIENT,
  MAX_SEGMENTS,
  PRESSURE,
  TRAIL,
  VORTICITY,
} from './shaders'

/** The texture that says where the liquid is: a small fluid simulation, or a plain trail. */

const STEP = 15 // ms; never steps more often, so 120 Hz looks like 60 Hz
const MAX_STEP = 40 // ms; a slow frame slows the liquid instead of tearing it
const LIFE = 2400 // ms after the last paint when nothing visible is left
const ITERATIONS = 12 // pressure
const TRAIL_LIFE = 1900 // ms from full to empty; the visible edge is gone after about half
const TRAIL_FLOW = 40 // drift of the trail, px per second

type Pair = [Target, Target] // read, write

abstract class Mask {
  private pending = 0 // ms not yet stepped
  private queue: Segment[] = []
  private left = 0 // ms of life
  protected res = { w: 1, h: 1 }
  private segments = new Float32Array(MAX_SEGMENTS * 4)
  private paint = new Float32Array(MAX_SEGMENTS * 4)

  constructor(protected gl: GL) {}

  abstract readonly texture: WebGLTexture
  abstract readonly size: { w: number; h: number }
  protected abstract advance(ms: number, now: number): void
  protected abstract targets(): Target[]
  abstract resize(w: number, h: number): void
  abstract dispose(): void

  /** Is there any liquid left to animate? */
  get alive() {
    return this.left > 0
  }

  step(stroke: Segment[], dt: number, now: number) {
    this.queue.push(...stroke)
    if (stroke.length) this.left = LIFE
    if (!this.left) return
    this.pending += dt
    if (this.pending < STEP) return
    const ms = Math.min(this.pending, MAX_STEP)
    this.pending = 0
    this.segments.fill(0)
    this.paint.fill(0)
    this.queue.slice(-MAX_SEGMENTS).forEach((s, i) => {
      this.segments.set([s.ax, s.ay, s.bx, s.by], i * 4)
      this.paint.set([s.vx, s.vy, s.r, 0], i * 4)
    })
    this.queue = []
    this.advance(ms, now)
    this.left = Math.max(0, this.left - ms)
    if (!this.left) this.clear()
  }

  protected brush(program: Program) {
    this.gl.uniform4fv(program.loc('uSegment[0]'), this.segments)
    this.gl.uniform4fv(program.loc('uPaint[0]'), this.paint)
  }

  clear() {
    const { gl } = this
    gl.clearColor(0, 0, 0, 0)
    for (const t of this.targets()) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    this.queue = []
    this.left = 0
    this.pending = 0
  }
}

/** Stable fluids: the dye rides a velocity field that the pointer pushes. */
export class Fluid extends Mask {
  private programs
  private all: Target[] = []
  private velocity!: Pair
  private pressure!: Pair
  private dye!: Pair
  private curl!: Target
  private divergence!: Target

  constructor(
    gl: GL,
    private format: Format,
  ) {
    super(gl)
    freeTarget(gl, createTarget(gl, 4, 4, format)) // throws here, before anything relies on it
    this.programs = {
      velocity: new Program(gl, ADVECT_VELOCITY),
      curl: new Program(gl, CURL),
      vorticity: new Program(gl, VORTICITY),
      divergence: new Program(gl, DIVERGENCE),
      pressure: new Program(gl, PRESSURE),
      gradient: new Program(gl, GRADIENT),
      dye: new Program(gl, ADVECT_DYE),
    }
  }

  get texture() {
    return this.dye[0].tex
  }

  get size() {
    return this.dye[0]
  }

  resize(w: number, h: number) {
    this.free()
    const phone = w < 640
    const grid = gridSize(w, h, phone ? 96 : 128, 'short')
    const ink = gridSize(w, h, phone ? 288 : 512, 'long')
    const make = (size: { w: number; h: number }) => {
      const target = createTarget(this.gl, size.w, size.h, this.format)
      this.all.push(target)
      return target
    }
    this.res = { w, h }
    this.velocity = [make(grid), make(grid)]
    this.pressure = [make(grid), make(grid)]
    this.dye = [make(ink), make(ink)]
    this.curl = make(grid)
    this.divergence = make(grid)
    this.clear()
  }

  protected targets() {
    return this.all
  }

  protected advance(ms: number) {
    const { gl, velocity, pressure, dye, curl, divergence } = this
    const grid = velocity[0]
    const use = (name: keyof Fluid['programs'], target: Target) => {
      const p = this.programs[name].use()
      gl.uniform2f(p.loc('uSize'), target.w, target.h)
      gl.uniform2f(p.loc('uRes'), this.res.w, this.res.h)
      gl.uniform2f(p.loc('uTexel'), 1 / grid.w, 1 / grid.h)
      gl.uniform1f(p.loc('uDt'), ms / 1000)
      return p
    }

    let p = use('velocity', grid)
    p.sample('uVelocity', 0, velocity[0].tex)
    this.brush(p)
    drawTo(gl, velocity[1])
    velocity.reverse()

    p = use('curl', grid)
    p.sample('uVelocity', 0, velocity[0].tex)
    drawTo(gl, curl)

    p = use('vorticity', grid)
    p.sample('uVelocity', 0, velocity[0].tex)
    p.sample('uCurl', 1, curl.tex)
    drawTo(gl, velocity[1])
    velocity.reverse()

    p = use('divergence', grid)
    p.sample('uVelocity', 0, velocity[0].tex)
    drawTo(gl, divergence)

    p = use('pressure', grid)
    p.sample('uDivergence', 1, divergence.tex)
    for (let i = 0; i < ITERATIONS; i++) {
      gl.uniform1f(p.loc('uKeep'), i ? 1 : 0.8)
      p.sample('uPressure', 0, pressure[0].tex)
      drawTo(gl, pressure[1])
      pressure.reverse()
    }

    p = use('gradient', grid)
    p.sample('uPressure', 0, pressure[0].tex)
    p.sample('uVelocity', 1, velocity[0].tex)
    drawTo(gl, velocity[1])
    velocity.reverse()

    p = use('dye', dye[0])
    p.sample('uVelocity', 0, velocity[0].tex)
    p.sample('uDye', 1, dye[0].tex)
    this.brush(p)
    drawTo(gl, dye[1])
    dye.reverse()
  }

  private free() {
    this.all.forEach((t) => freeTarget(this.gl, t))
    this.all = []
  }

  dispose() {
    this.free()
    Object.values(this.programs).forEach((p) => p.dispose())
  }
}

/** For GPUs that cannot draw into half floats: an 8-bit trail that drifts and fades. */
export class Trail extends Mask {
  private program: Program
  private buffers: Pair | null = null

  constructor(gl: GL) {
    super(gl)
    this.program = new Program(gl, TRAIL)
  }

  get texture() {
    return this.buffers![0].tex
  }

  get size() {
    return this.buffers![0]
  }

  resize(w: number, h: number) {
    this.free()
    const { gl } = this
    const size = gridSize(w, h, w < 640 ? 256 : 512, 'long')
    const format = { internal: gl.RGBA, type: gl.UNSIGNED_BYTE }
    const make = () => createTarget(gl, size.w, size.h, format)
    this.res = { w, h }
    this.buffers = [make(), make()]
    this.clear()
  }

  protected targets() {
    return this.buffers ?? []
  }

  protected advance(ms: number, now: number) {
    const { gl } = this
    const [read, write] = this.buffers!
    const p = this.program.use()
    p.sample('uPrev', 0, read.tex)
    gl.uniform2f(p.loc('uSize'), read.w, read.h)
    gl.uniform2f(p.loc('uRes'), this.res.w, this.res.h)
    gl.uniform1f(p.loc('uFade'), trailFade(ms, TRAIL_LIFE))
    gl.uniform1f(p.loc('uFlow'), (TRAIL_FLOW * ms) / 1000)
    gl.uniform1f(p.loc('uTime'), now % 1e6)
    this.brush(p)
    drawTo(gl, write)
    this.buffers = [write, read]
  }

  private free() {
    this.buffers?.forEach((t) => freeTarget(this.gl, t))
    this.buffers = null
  }

  dispose() {
    this.free()
    this.program.dispose()
  }
}

/** The half-float format this context can draw into and filter, if any. */
function halfFloat(gl: GL): Format | null {
  if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
    const ok =
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    return ok ? { internal: gl.RGBA16F, type: gl.HALF_FLOAT } : null
  }
  const half = gl.getExtension('OES_texture_half_float')
  if (!half || !gl.getExtension('OES_texture_half_float_linear')) return null
  gl.getExtension('EXT_color_buffer_half_float')
  return { internal: gl.RGBA, type: half.HALF_FLOAT_OES }
}

/** Every shader of the simulation, to compile ahead */
export const FLUID = [ADVECT_VELOCITY, CURL, VORTICITY, DIVERGENCE, PRESSURE, GRADIENT, ADVECT_DYE]

export function createMask(gl: GL): Fluid | Trail {
  const format = halfFloat(gl)
  if (format) {
    try {
      return new Fluid(gl, format)
    } catch {
      // no half-float targets after all
    }
  }
  return new Trail(gl)
}
