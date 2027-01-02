import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { blobPath } from '../hooks/useSmoothMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import type { Signal } from '../signal'
import type { Lang, Side } from '../types'
import { HeroButtons } from './liquid/HeroButtons'
import { LiquidGL, prepareGL, type Assets, type Picture } from './liquid/LiquidGL'
import { layoutHero, type Layout } from './liquid/math'
import { HeroMotion, type Frame } from './liquid/motion'
import { FONT, LINE, LOOKS, fitWords, fontOf, wordWidth } from './liquid/word'

const WORDS: Record<Side, string> = { formal: profile.roles.base, fun: profile.roles.reveal }
// The same badges as in src/stage: change them there and here together
const PICTURES: Record<Side, string> = {
  formal: '/images/hero-formal.webp',
  fun: '/images/hero-fun-badges.webp',
}
const SIDES: Side[] = ['formal', 'fun']
const FONT_WAIT = 1500 // ms; after this the canvas starts with whatever font there is

const MAX_PIXELS = 2.5e6 // on the hero canvas

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Unpacked in the background: the upload would otherwise do it on the main thread in one go. */
async function loadPicture(src: string): Promise<Picture> {
  try {
    // The page already has the file, so this reads it from the browser's cache
    const file = await (await fetch(src, { cache: 'force-cache' })).blob()
    return await createImageBitmap(file, { premultiplyAlpha: 'premultiply' })
  } catch {
    return loadImage(src)
  }
}

async function loadAssets(): Promise<Assets> {
  const map = (name: string) => loadImage(`/images/hero-${name}.webp`).catch(() => null)
  const [formal, fun, relief, shadow] = await Promise.all([
    loadPicture(PICTURES.formal),
    loadPicture(PICTURES.fun),
    map('depth'),
    map('shadow'),
  ])
  return { portrait: { formal, fun }, relief, shadow }
}

const other = (side: Side): Side => (side === 'fun' ? 'formal' : 'fun')

/** The layer on top in the fallback: the side sweeping in, or the one the liquid reveals. */
const topLayer = (frame: Frame): Side =>
  frame.sweeps[frame.sweeps.length - 1]?.to ?? other(frame.base)

/** Clip for the fallback: the circle of a sweep, or the drop. */
function fallbackClip(frame: Frame, side: Side): string {
  if (side !== topLayer(frame)) return 'none'
  const sweep = frame.sweeps[frame.sweeps.length - 1]
  if (sweep) return `circle(${Math.max(0, sweep.radius)}px at ${sweep.x}px ${sweep.y}px)`
  const { x, y, r, vx, vy } = frame.blob
  return r ? blobPath(x, y, r, frame.now, vx * 16, vy * 16) : 'circle(0px)'
}

interface Props {
  side: Side
  chosen: boolean
  lang: Lang
  origin: { x: number; y: number } | null
  onChoose: (side: Side, origin: { x: number; y: number }) => void
  /** 0 to 1: how far the hero has come to rest as a plain picture. At 1 something else shows it */
  settle?: Signal
}

export function LiquidHero({ side, chosen, lang, origin, onChoose, settle }: Props) {
  const section = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const layers = useRef<Record<Side, HTMLDivElement | null>>({ formal: null, fun: null })
  const motionRef = useRef<HeroMotion | null>(null)
  const wakeRef = useRef(() => {})
  const [layout, setLayout] = useState<Layout | null>(null)
  const [glReady, setGlReady] = useState(false)
  const reduced = prefersReducedMotion()

  // Layout effect: the first paint already has the right side in the right place
  useLayoutEffect(() => {
    const el = section.current!
    const holder = host.current!
    const motion = new HeroMotion(side, chosen, reduced)
    motionRef.current = motion

    let current: Layout
    let gl: LiquidGL | null = null
    let canvas: HTMLCanvasElement | null = null
    let raf = 0
    let last = 0
    let visible = true
    let alive = true
    let still = '' // the last frame drawn, to skip identical ones

    const draw = (now: number) => {
      raf = 0
      const dt = Math.min(now - (last || now), 64)
      if (gl && last && now - last > 500) gl.clear() // no stale trail after a pause
      last = now
      const frame = motion.step(now)
      const rest = 1 - (settle?.get() ?? 0)
      frame.look = { x: frame.look.x * rest, y: frame.look.y * rest }
      frame.blob = { ...frame.blob, r: frame.blob.r * rest }
      // With no liquid and a pointer at rest nothing moves: skip the drawing
      const key = JSON.stringify([frame.base, frame.blob.r, frame.look, frame.sweeps], (_, v) =>
        typeof v === 'number' ? Math.round(v * 1000) : v,
      )
      const drop = !gl && !reduced && frame.blob.r > 0
      const moving = frame.stroke.length > 0 || gl?.alive || drop || key !== still
      still = key
      if (moving) {
        if (gl) gl.render(frame, dt, current, 1 - rest)
        else {
          SIDES.forEach((s) => {
            const node = layers.current[s]
            if (!node) return
            node.style.clipPath = fallbackClip(frame, s)
            node.style.zIndex = s === topLayer(frame) ? '1' : '0'
          })
        }
      }
      schedule()
    }
    const schedule = () => {
      if (!raf && alive && visible && (settle?.get() ?? 0) < 1 && !document.hidden)
        raf = requestAnimationFrame(draw)
    }
    wakeRef.current = () => {
      still = ''
      schedule()
    }

    let measured = ''
    const resize = () => {
      const w = el.clientWidth || window.innerWidth
      const h = el.clientHeight || window.innerHeight
      // Called for every font that arrives: only go on when something really changed size
      const size = [w, h, dpr(w, h), !!gl, ...SIDES.map((s) => wordWidth(s, WORDS[s]))].join()
      if (size === measured) return
      measured = size
      current = fitWords(layoutHero(w, h), WORDS)
      motion.resize(current)
      setLayout(current)
      gl?.resize(current, dpr(w, h), WORDS)
      still = ''
      // Draw at once: a resized canvas is blank until the next frame
      if (gl) gl.render(motion.step(performance.now()), 0, current, settle?.get())
      schedule()
    }
    // Capped in total pixels too: a large sharp screen would outrun a built-in graphics chip
    const dpr = (w: number, h: number) =>
      Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 2, Math.sqrt(MAX_PIXELS / (w * h)))

    const toFallback = () => {
      gl = null
      canvas?.remove()
      setGlReady(false)
      wakeRef.current()
    }

    const startGL = async () => {
      if (typeof WebGLRenderingContext === 'undefined') return
      const timeout = new Promise((done) => setTimeout(done, FONT_WAIT))
      const started = document.createElement('canvas')
      const [assets] = await Promise.all([
        loadAssets(),
        prepareGL(started),
        Promise.race([fonts, timeout]),
      ])
      if (!alive)
        return started.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      canvas = started
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
      canvas.addEventListener('webglcontextlost', toFallback)
      gl = new LiquidGL(canvas, assets)
      holder.appendChild(canvas)
      resize()
      setGlReady(true)
    }

    const point = (clientX: number, clientY: number, target: EventTarget | null) => {
      const rect = el.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return motion.leave()
      // No liquid over the buttons, nor over the switches of the header
      const soft = !!(target as Element | null)?.closest?.('[data-lens-ignore], a, button')
      motion.move(x, y, performance.now(), soft)
    }
    // Touch has its own events: pointer events are cancelled as soon as the page scrolls
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') point(e.clientX, e.clientY, e.target)
    }
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) point(t.clientX, t.clientY, e.target)
    }
    const onLeave = () => motion.leave()
    const onInput = () => motion.poke(performance.now())
    const onVisibility = () => schedule()

    resize()
    // Measure and draw again when the font arrives, however late
    const fonts = Promise.all(
      SIDES.map((s) => document.fonts?.load(fontOf(s, 100), WORDS[s])),
    ).catch(() => {})
    const redraw = () => alive && resize()
    fonts.then(redraw)
    // The stylesheet itself can be late: then the line above found no font to wait for
    document.fonts?.addEventListener?.('loadingdone', redraw)
    // Listen on the window: a fixed header overlaps the hero
    window.addEventListener('pointermove', onPointer, { passive: true })
    el.addEventListener('touchstart', onTouch, { passive: true })
    el.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('keydown', onInput)
    window.addEventListener('wheel', onInput, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    sizes?.observe(el)
    const seen = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      schedule()
    })
    seen.observe(el)
    startGL().catch(toFallback)
    const unsettle = settle?.onChange(() => wakeRef.current())

    return () => {
      alive = false
      unsettle?.()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      el.removeEventListener('touchstart', onTouch)
      el.removeEventListener('touchmove', onTouch)
      window.removeEventListener('keydown', onInput)
      window.removeEventListener('wheel', onInput)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.fonts?.removeEventListener?.('loadingdone', redraw)
      document.removeEventListener('visibilitychange', onVisibility)
      sizes?.disconnect()
      seen.disconnect()
      canvas?.removeEventListener('webglcontextlost', toFallback)
      gl?.dispose()
      canvas?.remove()
      setGlReady(false)
    }
    // side and chosen are only the starting state here; changes go through the effect below
  }, [reduced, settle])

  useEffect(() => {
    const rect = section.current!.getBoundingClientRect()
    const from = origin && { x: origin.x - rect.left, y: origin.y - rect.top }
    motionRef.current?.setSide(side, chosen, from, performance.now())
    wakeRef.current()
    // origin only matters at the moment the side changes
  }, [side, chosen])

  // Redo the fallback's clip after it comes back from the canvas
  useEffect(() => wakeRef.current(), [glReady, layout])

  const shown: Side = chosen ? side : 'formal'

  // Fixed at mount: after that the animation loop owns the clip, so a commit never flashes
  const initial = useRef(shown).current

  const layerStyle = (s: Side): CSSProperties => ({
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    background: LOOKS[s].ground,
    clipPath: s === initial ? 'none' : 'circle(0px)',
    zIndex: s === initial ? 0 : 1,
  })

  return (
    <section
      id="top"
      ref={section}
      aria-label={ui.heroLabel[lang]}
      className="relative h-screen min-h-[560px] overflow-hidden supports-[height:100svh]:h-[100svh]"
      style={{ background: LOOKS[shown].ground, touchAction: 'pan-y' }}
    >
      <h1 className="sr-only">
        {profile.name}, {profile.roles.base} &amp; {profile.roles.reveal}
      </h1>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          data-fallback
          className="absolute inset-0 isolate"
          style={{ visibility: glReady ? 'hidden' : 'visible' }}
        >
          {layout &&
            SIDES.map((s) => {
              const word = layout.words[s]
              const p = layout.portrait
              return (
                <div
                  key={s}
                  data-layer={s}
                  ref={(node) => {
                    layers.current[s] = node
                  }}
                  style={layerStyle(s)}
                >
                  <p
                    style={{
                      position: 'absolute',
                      left: word.cx,
                      top: word.top,
                      margin: 0,
                      transform: 'translateX(-50%)',
                      whiteSpace: 'nowrap',
                      fontFamily: FONT,
                      fontSize: word.size,
                      fontWeight: LOOKS[s].weight,
                      fontStretch: LOOKS[s].stretch,
                      lineHeight: LINE,
                      color: LOOKS[s].ink,
                      opacity: 'calc(1 - var(--settle, 0))',
                    }}
                  >
                    {WORDS[s]}
                  </p>
                  <img
                    src={PICTURES[s]}
                    alt=""
                    // Shown at once: index.html has already painted this very picture here
                    decoding={s === shown ? 'sync' : 'async'}
                    {...{ fetchpriority: s === shown ? 'high' : 'low' }}
                    style={{
                      position: 'absolute',
                      left: p.x,
                      top: p.y,
                      width: p.w,
                      height: p.h,
                      maxWidth: 'none',
                    }}
                  />
                </div>
              )
            })}
        </div>
        <div ref={host} className="absolute inset-0" />
      </div>
      <HeroButtons side={side} chosen={chosen} lang={lang} onChoose={onChoose} />
    </section>
  )
}
