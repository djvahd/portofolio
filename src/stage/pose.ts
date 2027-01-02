import { clamp, layoutHero, PORTRAIT_RATIO, type Rect } from '../components/liquid/math'

/** Where each sticker sits on the portrait: centre and width as shares of the picture.
    public/images/hero-fun-badges.webp has the same badges painted in at these places. */
export const SPOTS = [
  { id: 'laptop', u: 0.325, v: 0.57, size: 0.15 },
  { id: 'megaphone', u: 0.715, v: 0.565, size: 0.145 },
  { id: 'camera', u: 0.33, v: 0.745, size: 0.145 },
  { id: 'book', u: 0.69, v: 0.75, size: 0.14 },
] as const

/** The scene runs from 0 to END; one unit of time is UNIT of a screen of scrolling. */
const COVER = [0, 0.2] as const
const SHRINK = [0.2, 1.05] as const
const SIGN = [0.95, 1.55] as const
const LEAVE = [1.7, 2] as const
const SLIDE = [1.75, 2.3] as const
const FIRST = 2.75
const STEP = 1
const MOVE = 0.5
const LAST = FIRST + STEP * (SPOTS.length - 1)
/** After the last story the picture pulls back and becomes the first card of the row */
const PULL = [LAST + 0.45, LAST + 1.05] as const
export const END = PULL[1]
export const UNIT = 0.8

export interface Pose {
  /** 0 to 1: the live hero levels out; at 1 the still portrait, by then identical, replaces it */
  cover: number
  frame: Rect & { radius: number }
  /** The whole portrait, in stage pixels */
  photo: Rect
  /** Left shift of the moving line, in screen widths */
  line: { shift: number; opacity: number }
  sign: { draw: number; opacity: number }
  chapters: number[]
  /** 0 to 1: how far the row of projects has come in beside the frame */
  row: number
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (x: number) => x * x * (3 - 2 * x)
const ramp = (t: number, [from, to]: readonly [number, number]) =>
  smooth(clamp((t - from) / (to - from), 0, 1))

export const isStacked = (w: number, h: number) => w < 768 || w < h

/** The window the hero shrinks into. It keeps this size for the rest of the scene.
    rowY: where it stands as the first card, with the title of the projects above it. */
export function frameOf(w: number, h: number) {
  if (isStacked(w, h)) {
    const fw = Math.min(w - 40, 560)
    const fh = h * 0.45
    return { w: fw, h: fh, x: (w - fw) / 2, y: 84, from: { x: (w - fw) / 2, y: (h - fh) / 2 }, rowY: (h - fh) / 2 }
  }
  const fh = Math.min(h * 0.7, 820)
  const fw = Math.min(w * 0.44, fh * 1.2)
  const y = (h - fh) / 2 + 16
  return { w: fw, h: fh, x: Math.max(w * 0.05, (w - 1480) / 2), y, from: { x: (w - fw) / 2, y }, rowY: y + h * 0.04 }
}

/** Everything on the stage at time `t`, for a window of w by h. Pure, so it can be tested. */
export function poseAt(t: number, w: number, h: number): Pose {
  const shrink = ramp(t, SHRINK)
  const slide = ramp(t, SLIDE)
  const pull = ramp(t, PULL)
  const f = frameOf(w, h)
  const frame = {
    x: mix(0, mix(f.from.x, f.x, slide), shrink),
    y: mix(0, mix(mix(f.from.y, f.y, slide), f.rowY, pull), shrink),
    w: mix(w, f.w, shrink),
    h: mix(h, f.h, shrink),
    radius: 12 * shrink,
  }

  // The camera: the point of the portrait in the middle of the frame, and the portrait's width
  const hero = layoutHero(w, h).portrait
  const wide = Math.max(f.w * 0.95, f.h * PORTRAIT_RATIO * 1.05)
  const views = [
    { u: 0.5, v: (f.h * PORTRAIT_RATIO) / wide / 2, width: wide },
    ...SPOTS.map((s) => ({ u: s.u, v: s.v, width: (Math.min(f.w, f.h) * 0.46) / s.size })),
  ]
  let i = 0
  while (i < SPOTS.length - 1 && t > FIRST + STEP * i) i++
  const k = ramp(t, [FIRST + STEP * i - MOVE, FIRST + STEP * i])
  const a = views[i]
  const b = views[i + 1]
  // Pulls back a little on the way from one sticker to the next
  const back = i > 0 ? 1 - 0.3 * Math.sin(Math.PI * k) : 1
  const near = a.width * Math.pow(b.width / a.width, k) * back
  const zoom = near * Math.pow(wide / near, pull)
  const width = hero.w * Math.pow(zoom / hero.w, shrink)
  const height = width / PORTRAIT_RATIO
  const u = mix((w / 2 - hero.x) / hero.w, mix(mix(a.u, b.u, k), views[0].u, pull), shrink)
  // Never show the cut edge at the bottom of the portrait
  const v = Math.min(
    mix((h / 2 - hero.y) / hero.h, mix(mix(a.v, b.v, k), views[0].v, pull), shrink),
    1 - frame.h / 2 / height,
  )

  const leave = 1 - ramp(t, LEAVE)
  return {
    cover: ramp(t, COVER),
    frame,
    photo: {
      x: frame.x + frame.w / 2 - u * width,
      y: frame.y + frame.h / 2 - v * height,
      w: width,
      h: height,
    },
    line: { shift: t * 0.55, opacity: leave },
    sign: { draw: ramp(t, SIGN), opacity: leave },
    chapters: SPOTS.map((_, n) => {
      const at = FIRST + STEP * n
      const out = ramp(t, [at + 0.42, at + 0.62])
      return ramp(t, [at - 0.2, at]) * (1 - out)
    }),
    row: ramp(t, [LAST + 0.55, END]),
  }
}
