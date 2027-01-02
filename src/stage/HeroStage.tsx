import { useEffect, useLayoutEffect, useRef, type FocusEvent, type ReactNode } from 'react'
import { MOVING_LINE, story } from '../data/story'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { Signal } from '../signal'
import type { Lang } from '../types'
import { END, frameOf, isStacked, poseAt, SPOTS, UNIT } from './pose'
import { CardScene } from './CardScene'
import { Cv } from './Cv'
import { WorkStrip } from './WorkStrip'
import './stage.css'

// The scribble of the earlier portfolio, drawn in one go
const SIGNATURE =
  'M20 625C150 650 330 610 560 520C760 440 930 330 1040 215C1090 150 1060 90 990 100C900 112 790 190 700 280L880 8M880 8L395 760M395 760L520 725C640 690 800 640 920 560C960 530 1000 520 1030 540C1060 560 1000 600 960 610L1160 505'

// Too faint to see, but painted: the browser prepares it early instead of stuttering on first use
const UNSEEN = 0.002

interface Props {
  /** On the fun side; otherwise the formal one */
  on: boolean
  lang: Lang
  /** Tells the live hero how far to level out before the still portrait takes its place */
  settle: Signal
  children: ReactNode
}

function Portrait({ alt }: { alt: string }) {
  return (
    <>
      <img
        src="/images/hero-fun.webp"
        alt={alt}
        width={1024}
        height={1296}
        {...{ fetchpriority: 'low' }} // the hero itself comes first
      />
      {SPOTS.map((s) => (
        // Embroidered, lit and folded to match the jacket at exactly this place and size
        <img
          key={s.id}
          className="stage-badge"
          src={`/images/badge-${s.id}.webp`}
          alt=""
          width={614}
          height={614}
          {...{ fetchpriority: 'low' }}
          style={{ left: `${s.u * 100}%`, top: `${s.v * 100}%` }}
        />
      ))}
    </>
  )
}

function Chapters({ lang }: { lang: Lang }) {
  return (
    <ol className="stage-chapters">
      {SPOTS.map(({ id }) => {
        const c = story.chapters[id]
        return (
          <li key={id} data-chapter={id}>
            <h3>{c.title[lang]}</h3>
            <p>{c.text[lang]}</p>
            <dl>
              {c.proof.map((p) => (
                <div key={p.name.en}>
                  <dt>{p.name[lang]}</dt>
                  <dd>{p.detail[lang]}</dd>
                </div>
              ))}
            </dl>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * Holds the hero in place while the page scrolls. On the fun side the hero shrinks into a frame,
 * the frame moves aside, the picture inside it zooms from badge to badge, and the same frame
 * ends up as the first card of the projects, which pass sideways. On the formal side it becomes
 * the photo of an ID card (CardScene), and the CV passes beside it.
 */
export function HeroStage({ on, lang, settle, children }: Props) {
  const reduced = useReducedMotion()
  const moving = on && !reduced
  const track = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLDivElement>(null)
  const showCard = useRef((_card: HTMLElement) => {})

  useLayoutEffect(() => {
    if (!moving) return
    const root = track.current!
    const box = pin.current!
    const find = <T extends Element>(q: string) => box.querySelector<T>(q)!
    const scene = find<HTMLElement>('.stage-scene')
    const frame = find<HTMLElement>('.stage-frame')
    const photo = find<HTMLElement>('.stage-photo')
    const line = find<HTMLElement>('.stage-line')
    const sign = find<SVGElement>('.stage-sign')
    const strokes = [...box.querySelectorAll<SVGPathElement>('.stage-sign path')]
    const work = find<HTMLElement>('.stage-work')
    const row = find<HTMLElement>('.stage-row')
    const title = find<HTMLElement>('.stage-work h2')
    const chapters = [...box.querySelectorAll<HTMLElement>('.stage-chapters > li')]
    const live = hero.current!
    let w = 0
    let h = 0
    let drawn = NaN
    let rowStart = 0 // where the row begins: right of the frame
    let rowLength = 0 // how far it has to travel

    const draw = () => {
      const scrolled = Math.max(0, -root.getBoundingClientRect().top)
      if (scrolled === drawn) return
      drawn = scrolled
      const t = Math.min(END, scrolled / (h * UNIT))
      const gone = Math.min(rowLength, Math.max(0, scrolled - END * UNIT * h))
      const p = poseAt(t, w, h)
      const { y, radius } = p.frame
      const x = p.frame.x - gone
      const right = w - x - p.frame.w
      const bottom = h - y - p.frame.h
      const hidden = p.cover >= 1
      settle.set(p.cover)
      live.style.setProperty('--settle', String(p.cover))
      live.style.visibility = hidden ? 'hidden' : ''
      // Swapped, never blended: two portraits on top of each other would look double
      scene.style.opacity = String(hidden ? 1 : UNSEEN)
      scene.style.pointerEvents = hidden ? 'auto' : 'none'
      frame.style.clipPath = `inset(${y}px ${right}px ${bottom}px ${x}px round ${radius}px)`
      // Laid out once at the hero's size; from there only the transform changes
      photo.style.transform = `translate(${p.photo.x - gone}px, ${p.photo.y}px) scale(${p.photo.w / base})`
      frame.style.visibility = x + p.frame.w < 0 ? 'hidden' : ''
      row.style.transform = `translateX(${rowStart - gone + (1 - p.row) * w * 0.4}px)`
      work.style.opacity = String(Math.max(p.row, UNSEEN))
      // Last, once the frame has made room for it
      title.style.opacity = String(Math.max(0, p.row * 5 - 4))
      // Faint rather than hidden: the Tab key must be able to reach the cards from above
      row.style.pointerEvents = p.row > 0.5 ? 'auto' : 'none'
      line.style.transform = `translate(${-p.line.shift * w}px, var(--line-up))`
      line.style.opacity = String(p.line.opacity)
      sign.style.opacity = String(p.sign.draw > 0.001 ? Math.max(p.sign.opacity, UNSEEN) : UNSEEN)
      strokes.forEach((s) => (s.style.strokeDashoffset = String(1 - p.sign.draw)))
      chapters.forEach((li, i) => {
        li.style.opacity = String(p.chapters[i])
        li.style.transform = `translateY(${(1 - p.chapters[i]) * 24}px)`
      })
    }
    let base = 1
    const resize = () => {
      w = box.clientWidth || window.innerWidth
      h = box.clientHeight || window.innerHeight
      base = poseAt(0, w, h).photo.w
      photo.style.width = `${base}px`
      const stop = frameOf(w, h)
      const stacked = isStacked(w, h)
      box.style.setProperty('--text-x', `${stacked ? stop.x : stop.x + stop.w + w * 0.06}px`)
      box.style.setProperty('--text-y', `${stacked ? stop.y + stop.h + 24 : stop.y}px`)
      box.style.setProperty('--text-h', `${stacked ? 0 : stop.h}px`)
      box.style.setProperty('--middle', `${stop.from.y + stop.h / 2}px`)
      // A phone's frame is as wide as the screen and would hide the line: it runs above instead
      box.style.setProperty('--line-y', stacked ? `${stop.from.y}px` : 'var(--middle)')
      box.style.setProperty('--line-up', stacked ? '-98%' : '-50%')
      box.style.setProperty('--card-w', `${Math.min(stop.w, w * 0.8)}px`)
      const gap = Math.max(20, w * 0.028)
      box.style.setProperty('--gap', `${gap}px`)
      box.style.setProperty('--card-x', `${stop.x}px`)
      box.style.setProperty('--card-y', `${stop.rowY}px`)
      rowStart = stop.x + stop.w + gap
      rowLength = Math.max(0, rowStart + row.offsetWidth + stop.x - w)
      root.style.height = `${h * (1 + END * UNIT) + rowLength}px`
      anchor.current!.style.top = `${END * UNIT * h + Math.min(rowLength, stop.w + gap)}px`
      drawn = NaN
      draw()
    }
    showCard.current = (card) => {
      const along = rowStart + card.offsetLeft - (w - card.offsetWidth) / 2
      const start = root.getBoundingClientRect().top + window.scrollY + END * UNIT * h
      window.scrollTo({
        top: start + Math.min(rowLength, Math.max(0, along)),
        behavior: 'instant',
      })
    }
    resize()
    window.addEventListener('scroll', draw, { passive: true })
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    sizes?.observe(box)
    sizes?.observe(row) // its length depends on the font and the language
    return () => {
      window.removeEventListener('scroll', draw)
      sizes?.disconnect()
      root.style.height = ''
      live.style.visibility = ''
      live.style.removeProperty('--settle')
      settle.set(0)
    }
  }, [moving, settle])

  // The large picture is decoded before the first scroll needs it
  useEffect(() => {
    if (moving)
      pin.current
        ?.querySelector<HTMLImageElement>('.stage-photo img')
        ?.decode?.()
        .catch(() => {})
  }, [moving])

  /** Tabbing to a card outside the window scrolls the page to where the row shows it. */
  const bringIn = (e: FocusEvent) => {
    const card = e.target.closest<HTMLElement>('[data-card]')
    // Only for the keyboard: a click must not move the card away from the pointer
    if (moving && card && e.target.matches(':focus-visible')) showCard.current(card)
  }

  return (
    <div ref={track} className="stage" data-side={on ? 'fun' : 'formal'}>
      <div className={on ? 'stage-hold' : 'stage-hold stage-hold-card'}>
        <div ref={pin} className={reduced ? undefined : 'stage-pin'}>
          <div ref={hero}>{children}</div>
          {on && (
            <section
              id="about"
              aria-labelledby="about-title"
              className={moving ? 'stage-scene' : 'stage-still'}
            >
              <h2 id="about-title" className="sr-only">
                {story.title[lang]}
              </h2>
              {moving && (
                <p aria-hidden="true" className="stage-line">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i}>{MOVING_LINE}</span>
                  ))}
                </p>
              )}
              <div className="stage-frame">
                <div className="stage-photo">
                  <Portrait alt={story.portraitAlt[lang]} />
                </div>
              </div>
              {moving && (
                <svg aria-hidden="true" viewBox="0 0 1180 775" className="stage-sign">
                  <path d={SIGNATURE} pathLength={1} className="stage-sign-edge" />
                  <path d={SIGNATURE} pathLength={1} />
                </svg>
              )}
              <Chapters lang={lang} />
              {moving && (
                <div onFocus={bringIn}>
                  <WorkStrip lang={lang} />
                </div>
              )}
            </section>
          )}
          {!on && !reduced && <CardScene lang={lang} settle={settle} />}
        </div>
        {!on && !reduced && <div className="stage-spacer" />}
      </div>
      {!on && <Cv lang={lang} still={!!reduced} />}
      {/* The row has no place of its own in the page: links to the work land here */}
      {moving && <div ref={anchor} id="work" className="stage-anchor" />}
      {on && !moving && <WorkStrip lang={lang} id="work" />}
    </div>
  )
}
