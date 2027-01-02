import { useEffect, useRef, useState } from 'react'
import { deskText, type Device } from '../../data/formal'
import { categories, projects, type Category } from '../../data/projects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { Lang } from '../../types'
import { Desk } from './Desk'
import './work.css'

const devices: Record<Category, Device> = { business: 'monitor', product: 'laptop', mobile: 'phone' }
// in the order of the list, so a project's place in it is its slice of the scroll
const list = categories.flatMap((c) => projects.filter((p) => p.category === c.id))
const pictures = list.map((p) => ({ slug: p.slug, device: devices[p.category], image: p.image }))

/** Where the camera looks: x, y, zoom */
const focus: Record<Device | 'all', [number, number, number]> = {
  monitor: [382, 285, 1.32],
  laptop: [680, 395, 1.75],
  phone: [119, 424, 2.3],
  all: [450, 330, 1],
}
const START = 0.1
const SPAN = 0.8
/** Seconds: the camera's easing, the same on any refresh rate */
const TAU = 16 / 60

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ramp = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const view = ([x, y, z]: number[]) => `translate(450 350) scale(${z}) translate(${-x} ${-y})`

/** A screen shows the latest of its projects that has had its turn, before that its first. */
function picture(device: Device, upTo: number) {
  const own = pictures.map((p, i) => ({ ...p, i })).filter((p) => p.device === device)
  return (own.filter((p) => p.i <= upTo).pop() ?? own[0])?.slug
}

/** The projects on a desk: scrolling moves the camera from device to device. */
export function WorkFormal({ lang }: { lang: Lang }) {
  const section = useRef<HTMLElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  // -1 before the first project, list.length after the last
  const [active, setActive] = useState(-1)
  const [near, setNear] = useState(false)

  // The pictures are fetched a few screens ahead, not while the hero is still loading
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setNear(true),
      { rootMargin: '250% 0px' },
    )
    seen.observe(section.current!)
    return () => seen.disconnect()
  }, [])

  // Decoded before the camera reaches them, or the first look at a screen stutters
  useEffect(() => {
    if (!near) return
    for (const p of pictures) {
      const image = new Image()
      image.src = p.image
      image.decode?.().catch(() => {})
    }
  }, [near])

  useEffect(() => {
    if (still) return
    const el = section.current!
    const cam = svg.current!.querySelector<SVGGElement>('[data-cam]')!
    const drops = [...svg.current!.querySelectorAll<SVGGElement>('[data-drop]')]
    const at = [...focus.all]
    let frame = 0
    let last = 0

    const tick = (now: number) => {
      const h = window.innerHeight
      const { top, height } = el.getBoundingClientRect()
      const q = -top / Math.max(1, height - h)
      const enter = (h - top) / h
      drops.forEach((d, i) =>
        d.style.setProperty('--o', ramp(enter, 0.45 + i * 0.07, 0.8 + i * 0.07).toFixed(3)),
      )
      const n =
        q < START ? -1 : q > START + SPAN ? list.length : Math.floor(((q - START) / SPAN) * list.length)
      setActive(n)

      const goal = focus[list[n] ? devices[list[n].category] : 'all']
      const k = 1 - Math.exp(-(last ? Math.min(0.05, (now - last) / 1000) : 1 / 60) / TAU)
      goal.forEach((g, i) => (at[i] += (g - at[i]) * k))
      const settled = goal.every((g, i) => Math.abs(g - at[i]) < (i < 2 ? 0.1 : 0.001))
      if (settled) goal.forEach((g, i) => (at[i] = g))
      cam.setAttribute('transform', view(at))
      // the loop ends here and the next scroll starts it again
      last = settled ? 0 : now
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    wake()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      cam.setAttribute('transform', view(focus.all))
      drops.forEach((d) => d.style.removeProperty('--o'))
      setActive(-1)
    }
  }, [still])

  const goTo = (i: number) => {
    if (still) return
    const { top, height } = section.current!.getBoundingClientRect()
    window.scrollTo({
      top: top + window.scrollY + (height - window.innerHeight) * (START + (SPAN * (i + 0.5)) / list.length),
      behavior: 'smooth',
    })
  }

  const upTo = Math.max(0, Math.min(list.length - 1, active))
  const shown = {
    monitor: picture('monitor', upTo),
    laptop: picture('laptop', upTo),
    phone: picture('phone', upTo),
  }

  return (
    <section ref={section} id="work" aria-labelledby="work-title" className={still ? 'work still' : 'work'}>
      <div className="work-pin">
        <div className="work-desk">
          <Desk ref={svg} pictures={pictures} shown={shown} load={near} />
        </div>
        <div className="work-list">
          <h2 id="work-title">{deskText.title[lang]}</h2>
          {categories.map((c) => (
            <div key={c.id}>
              <h3>{c.title[lang]}</h3>
              {list.map((p, i) => {
                if (p.category !== c.id) return null
                const open = !!still || i === active
                const panel = `work-${p.slug}`
                return (
                  <div key={p.slug} className={open ? 'work-item on' : 'work-item'}>
                    <button
                      type="button"
                      className="work-row"
                      aria-expanded={open}
                      aria-controls={panel}
                      onClick={() => goTo(i)}
                    >
                      {p.title}
                    </button>
                    <div id={panel} className="work-more">
                      <div>
                        <p>{deskText.lines[p.slug][lang]}</p>
                        <p className="work-foot">
                          {p.liveUrl ? (
                            <a
                              href={p.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${deskText.open[lang]}: ${p.title}`}
                            >
                              {deskText.open[lang]}
                            </a>
                          ) : (
                            p.download && (
                              <a href={p.download.href} download>
                                {p.download.label[lang]}
                              </a>
                            )
                          )}
                          {(p.slug.startsWith('demo-') || p.slug === 'harmoni-clothing') && p.note && <span>{p.note[lang]}</span>}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
