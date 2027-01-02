import { clamp, layoutHero, type Rect } from '../components/liquid/math'
import { isStacked } from './pose'

/** The ID card's shape; card.css lays it out with the same shares of its width. */
export const CARD = { ratio: 0.68, pad: 0.05, photoTop: 0.094, photoHeight: 0.912, face: 1.12, faceTop: 0.07 }

/** One unit of time is a whole screen of scrolling. */
const COVER = [0, 0.14] as const
const SHRINK = [0.14, 0.82] as const
const SLIDE = [0.92, 1.3] as const
/** How long the stage holds before the CV comes in; the .stage-spacer is this tall. */
export const HOLD = { wide: 1.1, stacked: 0.85 }

export interface CardPose {
  /** 0 to 1: the live hero levels out; at 1 the identical still portrait replaces it */
  cover: number
  /** What is left of the hero: it ends as the photo on the card */
  frame: Rect & { radius: number }
  portrait: Rect
  /** 0 to 1: how far the card has appeared around the photo */
  card: number
  x: number
  /** The photo belongs to the card now and may swing with it */
  free: boolean
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (x: number) => x * x * (3 - 2 * x)
const ramp = (t: number, [from, to]: readonly [number, number]) =>
  smooth(clamp((t - from) / (to - from), 0, 1))

/** Size of the card and the length of strap that shows above it */
export function cardOf(w: number, h: number) {
  const tall = isStacked(w, h) ? Math.min(h * 0.6, w * 1.2) : Math.min(h * 0.68, 720)
  return { w: tall * CARD.ratio, h: tall, top: h * (isStacked(w, h) ? 0.2 : 0.19) }
}

export function cardPose(t: number, w: number, h: number): CardPose {
  const k = ramp(t, SHRINK)
  const card = cardOf(w, h)
  const middle = (w - card.w) / 2
  const photo = {
    x: middle + card.w * CARD.pad,
    y: card.top + card.w * CARD.photoTop,
    w: card.w * (1 - 2 * CARD.pad),
    h: card.w * CARD.photoHeight,
  }
  const hero = layoutHero(w, h).portrait
  const width = hero.w * Math.pow((photo.w * CARD.face) / hero.w, k)
  const aside = Math.max(w * 0.05, (w - 1480) / 2) + w * 0.035
  return {
    cover: ramp(t, COVER),
    frame: {
      x: mix(0, photo.x, k),
      y: mix(0, photo.y, k),
      w: mix(w, photo.w, k),
      h: mix(h, photo.h, k),
      radius: 8 * k,
    },
    portrait: {
      x: mix(hero.x + hero.w / 2, photo.x + photo.w / 2, k) - width / 2,
      y: mix(hero.y, photo.y + photo.h * CARD.faceTop, k),
      w: width,
      h: (width * hero.h) / hero.w,
    },
    card: ramp(t, [0.45, 0.82]),
    x: isStacked(w, h) ? middle : mix(middle, aside, ramp(t, SLIDE)),
    free: k >= 1,
  }
}
