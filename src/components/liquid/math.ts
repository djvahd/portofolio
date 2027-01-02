import type { Side } from '../../types'

/** Pure numbers behind the liquid hero: layout, timing and shapes. No DOM here. */

export const PORTRAIT_RATIO = 768 / 972
export const SWEEP_MS = 900
export const SWEEP_WAVE = 30 // px the sweep edge waves in and out

export type Point = { x: number; y: number }

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface WordBox {
  cx: number
  top: number
  size: number
}

export interface Layout {
  w: number
  h: number
  portrait: Rect
  words: Record<Side, WordBox>
  rest: { x: number; y: number; r: number }
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** One function for the HTML fallback and the canvas, so nothing jumps when one replaces the other. */
export function layoutHero(w: number, h: number): Layout {
  const phone = w < 640
  // On phones the shoulders may be cropped, and the head stays clear of the header and word
  const ph = phone
    ? Math.min(h * 0.88, h - 130, (w * 1.38) / PORTRAIT_RATIO)
    : h * 0.88
  const pw = ph * PORTRAIT_RATIO
  const formal = Math.min(w * 0.186, 228, h * 0.3)
  const fun = Math.min(w * 0.14, 172, h * 0.23)
  // Below the header (about 72px); on tall phones it comes down to sit just behind the head
  const top = phone ? Math.max(76, h - ph - formal * 0.55) : 76
  return {
    w,
    h,
    portrait: { x: (w - pw) / 2, y: h - ph, w: pw, h: ph },
    words: {
      formal: { cx: w / 2, top, size: formal },
      // the smaller word sits lower so both share a middle line
      fun: { cx: w / 2, top: top + (formal - fun) * 0.6, size: fun },
    },
    rest: { x: w * 0.45, y: h * 0.54, r: Math.min(165, Math.max(115, w * 0.2)) },
  }
}

/** Share of the remaining distance to cover in `dt` ms, the same at any frame rate. */
export const followFactor = (dt: number, tau: number) => 1 - Math.exp(-dt / tau)

/** CSS cubic-bezier(x1, y1, x2, y2) as a function of time 0..1. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, u: number) =>
    3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u
  return (t: number) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (at(x1, x2, mid) < t) lo = mid
      else hi = mid
    }
    return at(y1, y2, (lo + hi) / 2)
  }
}

export const sweepEase = cubicBezier(0.76, 0, 0.24, 1)

/** Radius of the sweep at time progress 0..1: starts hidden, ends past the farthest corner. */
export function sweepRadius(progress: number, x: number, y: number, w: number, h: number) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y))
  return sweepEase(progress) * (far + 2 * SWEEP_WAVE) - SWEEP_WAVE
}

/** How much a stored trail value fades in `dt` ms. Linear, so 8-bit values really reach zero. */
export const trailFade = (dt: number, lifeMs: number) => dt / lifeMs

/** Widest brush for a hero `w` px wide. */
export const brushRadius = (w: number) =>
  w < 640 ? clamp(w * 0.125, 45, 55) : clamp(55 + (w - 1280) / 32, 55, 75)

/** Texture size in the hero's shape, with its short or long side at `size` texels. */
export function gridSize(w: number, h: number, size: number, side: 'short' | 'long') {
  const scale = size / (side === 'short' ? Math.min(w, h) : Math.max(w, h))
  return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) }
}

export const quadraticAt = (a: Point, c: Point, b: Point, t: number): Point => ({
  x: (1 - t) * (1 - t) * a.x + 2 * t * (1 - t) * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * t * (1 - t) * c.y + t * t * b.y,
})
