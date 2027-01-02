import type { Side } from '../../types'
import type { Layout, WordBox } from './math'

/** The giant word behind the portrait, shared by the HTML fallback and the canvas texture. */

export const FONT = "Anybody, 'Arial Black', sans-serif"
export const LINE = 0.86

export const LOOKS = {
  formal: { ground: '#e4e3e8', ink: '#1d181c', weight: 600, stretch: 'condensed' },
  fun: { ground: '#c3c9ec', ink: '#a81c2a', weight: 900, stretch: 'expanded' },
} as const

export const fontOf = (side: Side, size: number) =>
  `${LOOKS[side].stretch} ${LOOKS[side].weight} ${size}px ${FONT}`

/** Changes when the web font replaces the fallback. */
export function wordWidth(side: Side, word: string) {
  if (typeof CanvasRenderingContext2D === 'undefined') return 0 // tests
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return 0
  ctx.font = fontOf(side, 100)
  return ctx.measureText(word).width
}

/** Shrinks a word that would not fit the screen (a wider fallback font, for one). */
export function fitWords(layout: Layout, words: Record<Side, string>): Layout {
  if (typeof CanvasRenderingContext2D === 'undefined') return layout // tests
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return layout
  const fit = (side: Side): WordBox => {
    const box = layout.words[side]
    ctx.font = fontOf(side, box.size)
    const width = ctx.measureText(words[side]).width
    const room = layout.w - 24
    return width > room ? { ...box, size: (box.size * room) / width } : box
  }
  return { ...layout, words: { formal: fit('formal'), fun: fit('fun') } }
}

/** Draws the word exactly where CSS would put it (line-height LINE, centred on cx). */
export function drawWord(side: Side, text: string, box: WordBox, dpr: number) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = fontOf(side, box.size)
  const m = ctx.measureText(text)
  const pad = box.size * 0.25
  const w = m.width + pad * 2
  const h = box.size * LINE + pad * 2
  canvas.width = Math.ceil(w * dpr)
  canvas.height = Math.ceil(h * dpr)
  ctx.scale(canvas.width / w, canvas.height / h)
  ctx.font = fontOf(side, box.size)
  ctx.fillStyle = LOOKS[side].ink
  const ascent = m.fontBoundingBoxAscent ?? box.size * 0.8
  const descent = m.fontBoundingBoxDescent ?? box.size * 0.2
  ctx.fillText(text, pad, pad + (box.size * LINE + ascent - descent) / 2)
  return { canvas, rect: { x: box.cx - w / 2, y: box.top - pad, w, h } }
}
