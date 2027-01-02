import { VERTEX } from './shaders'

/** Small WebGL helpers. Any failure throws. */

export type GL = WebGLRenderingContext | WebGL2RenderingContext

/** Programs started by prepare(), waiting for the Program that needs them */
const prepared = new WeakMap<GL, Map<string, WebGLProgram>>()

/** Starts compiling and linking; asking for the result is what makes the page wait. */
function link(gl: GL, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader) // freed with the program
  }
  gl.bindAttribLocation(program, 0, 'aPos')
  gl.linkProgram(program)
  return program
}

const pause = () => new Promise((done) => setTimeout(done, 16))

/** Lets the driver build the programs in the background, or else one at a time between frames. */
export async function prepare(gl: GL, fragments: string[]) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const programs = new Map<string, WebGLProgram>()
  for (const fragment of fragments) {
    const program = link(gl, fragment)
    programs.set(fragment, program)
    if (parallel) continue
    gl.getProgramParameter(program, gl.LINK_STATUS)
    await pause()
  }
  const busy = () =>
    parallel &&
    [...programs.values()].some((p) => !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))
  for (let tries = 0; tries < 200 && busy(); tries++) await pause()
  prepared.set(gl, programs)
}

export class Program {
  private id: WebGLProgram
  private uniforms = new Map<string, WebGLUniformLocation | null>()

  constructor(
    private gl: GL,
    fragment: string,
  ) {
    const program = prepared.get(gl)?.get(fragment) ?? link(gl, fragment)
    prepared.get(gl)?.delete(fragment)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'shader failed')
    }
    this.id = program
  }

  use() {
    this.gl.useProgram(this.id)
    return this
  }

  loc(name: string) {
    if (!this.uniforms.has(name)) {
      this.uniforms.set(name, this.gl.getUniformLocation(this.id, name))
    }
    return this.uniforms.get(name)!
  }

  /** Binds a texture to a unit and points the sampler at it. */
  sample(name: string, unit: number, texture: WebGLTexture) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(this.loc(name), unit)
  }

  dispose() {
    this.gl.deleteProgram(this.id)
  }
}

export function createTexture(gl: GL) {
  const tex = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return tex
}

export interface Format {
  internal: number
  type: number
}

export interface Target {
  tex: WebGLTexture
  fbo: WebGLFramebuffer
  w: number
  h: number
}

export function createTarget(gl: GL, w: number, h: number, format: Format): Target {
  const tex = createTexture(gl)
  gl.texImage2D(gl.TEXTURE_2D, 0, format.internal, w, h, 0, gl.RGBA, format.type, null)
  const fbo = gl.createFramebuffer()!
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  const target = { tex, fbo, w, h }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    freeTarget(gl, target)
    throw new Error('framebuffer incomplete')
  }
  return target
}

export function freeTarget(gl: GL, target: Target) {
  gl.deleteFramebuffer(target.fbo)
  gl.deleteTexture(target.tex)
}

export function drawTo(gl: GL, target: Target) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
  gl.viewport(0, 0, target.w, target.h)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}
