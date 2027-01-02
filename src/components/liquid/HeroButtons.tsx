import { useEffect, useState, type MouseEvent } from 'react'
import { seeWork, ui } from '../../data/ui'
import type { Lang, Side } from '../../types'

const ICONS: Record<Side, JSX.Element> = {
  formal: (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <g className="paper">
        <path d="M7 3h10l5 5v17H7z" />
        <path d="M11 10h4" />
        <path className="draw" pathLength="1" d="M11 17.500l2.500 2.500 5-6" />
      </g>
    </svg>
  ),
  fun: (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path className="draw" pathLength="1" d="M3 24c3-4 5 2 7-1s4 1 6-1" />
      <g className="pencil">
        <path d="M0 0l1.500-5.500L11-15l4 4L5.500-1.500z" />
        <path d="M8.500-12.500l4 4" />
      </g>
    </svg>
  ),
}

// The icon's hover pose, for screens that cannot hover
const PLAYING =
  'is-hover [&_.draw]:![stroke-dashoffset:0] [&_.paper]:![transform:none] [&_.pencil]:![transform:translate(15px,22px)]'

interface Props {
  side: Side
  chosen: boolean
  lang: Lang
  onChoose: (side: Side, origin: { x: number; y: number }) => void
}

export function HeroButtons({ side, chosen, lang, onChoose }: Props) {
  // Touch screens have no hover: each icon plays its drawing on appearing and on press
  const touch = window.matchMedia?.('(hover: none)').matches ?? false
  const [playing, setPlaying] = useState<Side[]>([])

  useEffect(() => {
    if (!touch) return
    const on = setTimeout(() => setPlaying(['formal', 'fun']), 400)
    const off = setTimeout(() => setPlaying([]), 1700)
    return () => {
      clearTimeout(on)
      clearTimeout(off)
    }
  }, [touch])

  const press = (which: Side) => {
    if (!touch) return
    setPlaying([which])
    setTimeout(() => setPlaying([]), 900)
  }

  const choose = (which: Side) => (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    // detail 0 = keyboard: there is no click point, so use the button's centre
    const origin = e.detail
      ? { x: e.clientX, y: e.clientY }
      : { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    onChoose(which, origin)
  }

  const button = (which: Side) => {
    const classes = ['btn', which === 'formal' && 'second', playing.includes(which) && PLAYING]
      .filter(Boolean)
      .join(' ')
    const open = chosen && side === which
    return (
      <div data-side={which} data-lens-ignore onPointerDown={() => press(which)}>
        {open ? (
          <a className={classes} href="#work">
            {ICONS[which]}
            {seeWork[which][lang]}
          </a>
        ) : (
          <button type="button" className={classes} onClick={choose(which)}>
            {ICONS[which]}
            {(which === 'formal' ? ui.hireMe : ui.workWithMe)[lang]}
          </button>
        )}
      </div>
    )
  }

  return (
    // wraps rather than overlaps when two long labels meet on a very narrow screen
    <div
      style={{ opacity: 'calc(1 - var(--settle, 0))' }}
      className="pointer-events-none absolute inset-x-4 bottom-5 z-[2] flex flex-wrap-reverse items-end justify-between gap-2 sm:inset-x-7 sm:bottom-7 [&>*]:pointer-events-auto">
      {button('formal')}
      {button('fun')}
    </div>
  )
}
