import { useRef, useState, type PointerEvent, type RefObject } from 'react'
import { cardText } from '../data/formal'
import { profile } from '../data/profile'
import type { Lang } from '../types'
import type { Swing } from './swing'
import './card.css'

/** The ID card on its strap. Dragging swings it, a press turns it over. */
export function IdCard({
  lang,
  box,
  swing,
  repeat = false,
}: {
  lang: Lang
  box?: RefObject<HTMLDivElement>
  swing?: RefObject<Swing | null>
  /** The second one on the page: only the picture, nothing new to read out */
  repeat?: boolean
}) {
  const [turned, setTurned] = useState(false)
  const start = useRef(0)
  const dragged = useRef(false)

  const onDown = (e: PointerEvent) => {
    start.current = e.clientX
    dragged.current = false
    if (!swing?.current) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    swing.current.grab(e.clientX)
  }
  const onMove = (e: PointerEvent) => {
    if (Math.abs(e.clientX - start.current) > 6 && e.buttons) dragged.current = true
    swing?.current?.move(e.clientX)
  }
  const onEnd = () => swing?.current?.release()
  const onClick = () => {
    if (!dragged.current) setTurned(!turned)
    dragged.current = false
  }

  return (
    <div ref={box} className="idcard" aria-hidden={repeat || undefined}>
      <svg className="idcard-strap" viewBox="0 0 74 600" preserveAspectRatio="none" aria-hidden="true">
        <path d="M8 0 30 600h14L66 0H48L37 430 26 0z" />
      </svg>
      <div className={turned ? 'idcard-body turned' : 'idcard-body'}>
        <div className="idcard-face" aria-hidden={turned}>
          <i className="idcard-slot" />
          <div className="idcard-photo">
            <img src="/images/hero-formal.webp" alt={cardText.photo[lang]} width={1024} height={1296} />
          </div>
          <div className="idcard-who">
            <b>{profile.fullName}</b>
            {cardText.roles.map((r) => (
              <span key={r.en}>{r[lang]}</span>
            ))}
          </div>
        </div>
        <dl className="idcard-face idcard-back" aria-hidden={!turned}>
          {cardText.back.map((b) => (
            <div key={b.name.en}>
              <dt>{b.name[lang]}</dt>
              <dd>{b.value[lang]}</dd>
            </div>
          ))}
          <div>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
          </div>
        </dl>
      </div>
      <button
        type="button"
        className="idcard-press"
        aria-label={cardText.label[lang]}
        aria-pressed={turned}
        tabIndex={repeat ? -1 : undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onLostPointerCapture={onEnd}
        onClick={onClick}
      />
    </div>
  )
}
