import { useLayoutEffect, useRef, type FocusEvent } from 'react'
import type { Signal } from '../signal'
import type { Lang } from '../types'
import { cardOf, cardPose, HOLD } from './cardPose'
import { IdCard } from './IdCard'
import { isStacked } from './pose'
import { Swing } from './swing'

// Too faint to see, but painted: the browser prepares it early instead of stuttering on first use
const UNSEEN = 0.002

/** The formal side's opening: the hero shrinks into the photo of an ID card, which then hangs free. */
export function CardScene({ lang, settle }: { lang: Lang; settle: Signal }) {
  const scene = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const swing = useRef<Swing | null>(null)

  useLayoutEffect(() => {
    const el = scene.current!
    const pin = el.parentElement!
    const live = pin.firstElementChild as HTMLElement // the hero, drawn by the liquid
    const root = el.closest<HTMLElement>('.stage')!
    const hero = layer.current!
    const portrait = hero.querySelector('img')!
    const box = card.current!
    let w = 0
    let h = 0
    let drawn = NaN
    let base = 1
    const hanging = new Swing(box, () => cardOf(w, h).top + cardOf(w, h).h / 2)
    swing.current = hanging

    const draw = () => {
      const scrolled = Math.max(0, -root.getBoundingClientRect().top)
      if (scrolled === drawn) return
      const moved = scrolled - (Number.isNaN(drawn) ? scrolled : drawn)
      drawn = scrolled
      const p = cardPose(scrolled / h, w, h)
      const hidden = p.cover >= 1
      settle.set(p.cover)
      live.style.setProperty('--settle', String(p.cover))
      live.style.visibility = hidden ? 'hidden' : ''
      // Swapped, never blended: two portraits on top of each other would look double
      el.style.opacity = String(hidden ? 1 : UNSEEN)
      el.style.pointerEvents = p.free ? 'auto' : 'none'
      hero.style.visibility = p.free ? 'hidden' : ''
      const { x, y, radius } = p.frame
      hero.style.clipPath = `inset(${y}px ${w - x - p.frame.w}px ${h - y - p.frame.h}px ${x}px round ${radius}px)`
      portrait.style.transform = `translate(${p.portrait.x}px, ${p.portrait.y}px) scale(${p.portrait.w / base})`
      box.style.translate = `${p.x}px 0px`
      box.style.opacity = String(Math.max(p.card, UNSEEN))
      if (p.free) hanging.push(moved * 0.26)
      else hanging.rest()
    }
    const resize = () => {
      w = pin.clientWidth || window.innerWidth
      h = pin.clientHeight || window.innerHeight
      base = cardPose(0, w, h).portrait.w
      portrait.style.width = `${base}px`
      const size = cardOf(w, h)
      root.style.setProperty('--card-w', `${size.w}px`)
      root.style.setProperty('--card-top', `${size.top}px`)
      root.style.setProperty('--hold', `${h * (isStacked(w, h) ? HOLD.stacked : HOLD.wide)}px`)
      drawn = NaN
      draw()
    }
    resize()
    window.addEventListener('scroll', draw, { passive: true })
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    sizes?.observe(pin)
    portrait.decode?.().catch(() => {})
    return () => {
      window.removeEventListener('scroll', draw)
      sizes?.disconnect()
      hanging.rest()
      for (const name of ['--card-w', '--card-top', '--hold']) root.style.removeProperty(name)
      live.style.visibility = ''
      live.style.removeProperty('--settle')
      settle.set(0)
    }
  }, [settle])

  /** The Tab key can reach the card while the hero still hides it: go to where it hangs free. */
  const bringIn = (e: FocusEvent) => {
    const root = scene.current!.closest('.stage')!
    const { top } = root.getBoundingClientRect()
    const free = 0.9 * scene.current!.clientHeight
    if (-top < free && e.target.matches(':focus-visible')) {
      window.scrollTo({ top: top + window.scrollY + free, behavior: 'instant' })
    }
  }

  return (
    <div ref={scene} className="cardscene" onFocus={bringIn}>
      <IdCard lang={lang} box={card} swing={swing} />
      <div ref={layer} className="cardscene-hero" aria-hidden="true">
        <img src="/images/hero-formal.webp" alt="" width={1024} height={1296} />
      </div>
    </div>
  )
}
