import { useLayoutEffect, useRef } from 'react'
import { clamp } from '../../components/liquid/math'
import { cvText, talkText } from '../../data/formal'
import { profile } from '../../data/profile'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cardOf } from '../../stage/cardPose'
import { cvFile } from '../../stage/Cv'
import { IdCard } from '../../stage/IdCard'
import { Swing } from '../../stage/swing'
import type { Lang } from '../../types'
import './contact.css'

/** The last screen: the card from the beginning comes down again beside the ways to reach me. */
export function ContactFormal({ lang }: { lang: Lang }) {
  const still = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const swing = useRef<Swing | null>(null)

  useLayoutEffect(() => {
    const root = section.current!
    const box = card.current!
    let drawn = NaN
    const size = () => cardOf(window.innerWidth, window.innerHeight)
    const hanging = new Swing(box, () => size().top + size().h / 2)
    swing.current = still ? null : hanging
    const draw = () => {
      const h = window.innerHeight
      const top = root.getBoundingClientRect().top
      if (still || top === drawn) return
      const moved = Number.isNaN(drawn) ? 0 : drawn - top
      drawn = top
      const k = clamp((1 - top / h - 0.45) / 0.95, 0, 1)
      box.style.translate = `0px ${(k * k * (3 - 2 * k) - 1) * h * 1.1}px`
      if (k > 0) hanging.push(moved * 0.26)
      else hanging.rest()
    }
    const resize = () => {
      root.style.setProperty('--card-w', `${size().w}px`)
      root.style.setProperty('--card-top', `${size().top}px`)
      drawn = NaN
      draw()
    }
    resize()
    window.addEventListener('scroll', draw, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('scroll', draw)
      window.removeEventListener('resize', resize)
      hanging.rest()
    }
  }, [still])

  return (
    <section
      ref={section}
      id="contact"
      aria-labelledby="contact-title"
      className={still ? 'talk talk-still' : 'talk'}
    >
      <div className="talk-screen">
        <IdCard lang={lang} box={card} swing={swing} repeat />
        <h2 id="contact-title">{talkText.title[lang]}</h2>
        <p>{talkText.text[lang]}</p>
        <div className="talk-links">
          <a className="btn" href={cvFile(lang)} download>
            {cvText.download[lang]}
          </a>
          {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
          {['LinkedIn', 'GitHub'].map((label) => {
            const url = profile.socials.find((s) => s.label === label)?.url
            return (
              url && (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              )
            )
          })}
        </div>
        <small>
          © {new Date().getFullYear()} {profile.name}
        </small>
      </div>
    </section>
  )
}
