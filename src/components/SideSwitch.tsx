import type { CSSProperties, MouseEvent } from 'react'
import { ui } from '../data/ui'
import type { Lang, Side } from '../types'

/** CSS custom properties, which React's style type does not know about. */
const vars = (v: Record<string, string | number>) => v as CSSProperties

export function SideSwitch({
  side,
  lang,
  onSwitch,
}: {
  side: Side
  lang: Lang
  onSwitch: (side: Side, origin: { x: number; y: number }) => void
}) {
  function onClick(e: MouseEvent<HTMLButtonElement>) {
    // A keyboard "click" has no pointer position, so the sweep starts at the button itself
    const rect = e.currentTarget.getBoundingClientRect()
    const origin =
      e.detail === 0
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: e.clientX, y: e.clientY }
    onSwitch(side === 'fun' ? 'formal' : 'fun', origin)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={side === 'fun'}
      aria-label={ui.sideSwitch[lang]}
      title="Formal / Fun"
      onClick={onClick}
      className="desk"
    >
      <svg viewBox="0 0 176 64" aria-hidden="true">
        <g className="sheet s1" style={vars({ '--d': 0 })}>
          <rect x="-10" y="-12" width="20" height="24" />
          <path className="doodle" stroke="#a81c2a" d="M-5 3C-5-7 5-7 5 3M-5 3H5" />
        </g>
        <g className="sheet s2" style={vars({ '--d': 1 })}>
          <rect x="-10" y="-12" width="20" height="24" />
          <path className="doodle" stroke="#3f5580" d="M-6 2q3-8 6 0t6 0" />
        </g>
        <g className="sheet s3" style={vars({ '--d': 2 })}>
          <rect x="-10" y="-12" width="20" height="24" />
          <circle className="doodle" stroke="#a81c2a" r="4.500" />
        </g>
        <g className="pen p2" style={vars({ '--r': '-20deg', '--d': 3 })}>
          <path d="M-2 0V-19L0-24 2-19V0z" fill="#a81c2a" />
        </g>
        <g className="pen p3" style={vars({ '--r': '20deg', '--d': 5 })}>
          <path d="M-2 0V-19L0-24 2-19V0z" fill="#3f5580" />
        </g>
        <g className="pen p1" style={vars({ '--r': '2deg', '--d': 4 })}>
          <path d="M-2 0V-19L0-24 2-19V0z" fill="#7a7581" />
        </g>
        <rect className="cup" x="141" y="34" width="16" height="17" rx="2" />
        <rect x="66" y="21" width="44" height="29" rx="3" fill="#5e5963" />
        <circle className="logo" cx="88" cy="36" r="3" fill="#e4e3e8" />
        <g transform="translate(75 30)">
          <g className="stick" style={vars({ '--r': '-12deg', '--d': 3 })}>
            <circle r="5" fill="#a81c2a" />
          </g>
        </g>
        <g transform="translate(88 29)">
          <g className="stick" style={vars({ '--r': '8deg', '--d': 5 })}>
            <rect x="-7" y="-4" width="14" height="8" rx="4" fill="#c3c9ec" />
          </g>
        </g>
        <g transform="translate(82 42)">
          <g className="stick" style={vars({ '--r': '10deg', '--d': 6 })}>
            <path d="M0-5.500L1.600-1.800 5.500-1.500 2.500 1.200 3.400 5 0 3-3.400 5-2.500 1.200-5.500-1.500-1.600-1.800z" fill="#fbeadd" />
          </g>
        </g>
        <g className="phones" style={vars({ '--d': 4 })}>
          <path d="M99 30V26a10 10 0 0 1 20 0v4" fill="none" stroke="#1d181c" strokeWidth="3" />
          <rect x="95.500" y="27" width="7" height="12" rx="3" fill="#1d181c" />
          <rect x="115.500" y="27" width="7" height="12" rx="3" fill="#1d181c" />
        </g>
        <rect className="top" y="50" width="176" height="14" />
      </svg>
    </button>
  )
}
