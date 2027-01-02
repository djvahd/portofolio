import type { Side } from '../../types'
import { Program, createTexture, prepare, type GL } from './gl'
import { FLUID, createMask } from './mask'
import type { Layout, Rect } from './math'
import type { Frame } from './motion'
import { SCENE } from './shaders'
import { LOOKS, drawWord } from './word'

/** The WebGL side of the hero, free of React. Any failure throws, and the HTML stays. */

export type Picture = HTMLImageElement | ImageBitmap

export interface Assets {
  portrait: Record<Side, Picture>
  /** Depth, shared by both portraits, so they move as one */
  relief: HTMLImageElement | null
  /** Blurred silhouettes. R: formal, G: fun */
  shadow: HTMLImageElement | null
}

// Texture unit of each sampler in the scene shader
const UNITS = ['uTrail', 'uImgFormal', 'uImgFun', 'uRelief', 'uShadow', 'uWordFormal', 'uWordFun']

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

function contextOf(canvas: HTMLCanvasElement): GL {
  const options = { alpha: false, antialias: false }
  const gl = canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options)
  if (!gl) throw new Error('WebGL unavailable')
  return gl as GL
}

/** The slow part of starting, done in the background before `new LiquidGL` on the same canvas. */
export const prepareGL = async (canvas: HTMLCanvasElement) =>
  prepare(contextOf(canvas), [SCENE, ...FLUID])

export class LiquidGL {
  private gl: GL
  private scene: Program
  private mask: ReturnType<typeof createMask>
  private textures: WebGLTexture[] = []
  private quad: WebGLBuffer
  private dpr = 1
  private words: Record<Side, Rect> | null = null
  private base: Side | null = null

  constructor(
    private canvas: HTMLCanvasElement,
    assets: Assets,
  ) {
    const gl = contextOf(canvas)
    this.gl = gl
    // every program of this class and of the mask reads the same triangle
    this.quad = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.scene = new Program(gl, SCENE)
    this.mask = createMask(gl)

    for (let unit = 0; unit < UNITS.length; unit++) this.textures.push(createTexture(gl))
    this.upload(1, assets.portrait.formal, true)
    this.upload(2, assets.portrait.fun, true)
    this.upload(3, assets.relief, false)
    this.upload(4, assets.shadow, false, 0)
  }

  resize(layout: Layout, dpr: number, words: Record<Side, string>) {
    const { canvas } = this
    const { w, h } = layout
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    this.dpr = dpr
    this.mask.resize(w, h)
    this.drawWords(layout, words)
  }

  /** Also called when the web font arrives late. */
  drawWords(layout: Layout, words: Record<Side, string>) {
    const formal = drawWord('formal', words.formal, layout.words.formal, this.dpr)
    const fun = drawWord('fun', words.fun, layout.words.fun, this.dpr)
    this.upload(5, formal.canvas, true)
    this.upload(6, fun.canvas, true)
    this.words = { formal: formal.rect, fun: fun.rect }
  }

  clear() {
    this.mask.clear()
  }

  get alive() {
    return this.mask.alive
  }

  render(frame: Frame, dt: number, layout: Layout, settle = 0) {
    if (!this.words) return
    // What is left of the liquid would show the side just left behind
    if (this.base && this.base !== frame.base) this.mask.clear()
    this.base = frame.base
    this.mask.step(frame.stroke, dt, frame.now)
    const { gl } = this
    const { w, h } = layout
    const p = this.scene.use()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    UNITS.forEach((name, unit) =>
      p.sample(name, unit, unit === 0 ? this.mask.texture : this.textures[unit]),
    )
    const rect = (name: string, r: Rect) => gl.uniform4f(p.loc(name), r.x, r.y, r.w, r.h)
    rect('uPortrait', layout.portrait)
    rect('uRectFormal', this.words.formal)
    rect('uRectFun', this.words.fun)
    gl.uniform2f(p.loc('uTrailSize'), this.mask.size.w, this.mask.size.h)
    gl.uniform2f(p.loc('uRes'), w, h)
    gl.uniform1f(p.loc('uDpr'), this.canvas.width / w || this.dpr)
    gl.uniform1f(p.loc('uTime'), frame.now % 1e6)
    gl.uniform3f(p.loc('uGroundFormal'), ...rgb(LOOKS.formal.ground))
    gl.uniform3f(p.loc('uGroundFun'), ...rgb(LOOKS.fun.ground))
    gl.uniform2f(p.loc('uLook'), frame.look.x, frame.look.y)
    gl.uniform1f(p.loc('uSettle'), settle)
    gl.uniform1f(p.loc('uBase'), frame.base === 'fun' ? 1 : 0)
    // Only the fixed drop of reduced motion is a shape; all other liquid is in the mask
    const { x, y, r } = frame.blob
    gl.uniform4f(p.loc('uBlob'), x, y, frame.still ? r : 0, 0)
    const sweeps = new Float32Array(12).fill(-1)
    frame.sweeps.forEach((s, i) => sweeps.set([s.x, s.y, s.radius, s.to === 'fun' ? 1 : 0], i * 4))
    gl.uniform4fv(p.loc('uSweep[0]'), sweeps)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    const { gl } = this
    this.mask.dispose()
    this.textures.forEach((t) => gl.deleteTexture(t))
    gl.deleteBuffer(this.quad)
    this.scene.dispose()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  /** A missing map becomes one flat colour: no depth or no shadow, everything else works. */
  private upload(unit: number, source: TexImageSource | null, premultiply: boolean, flat = 128) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, this.textures[unit])
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply)
    if (source) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    } else {
      const grey = new Uint8Array([flat, flat, flat, 255])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, grey)
    }
  }
}
