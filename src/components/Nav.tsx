import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import type { Lang, Side } from '../types'
import { LanguageSwitch } from './LanguageSwitch'
import { SideSwitch } from './SideSwitch'

/** How much of the hero may still show before it counts as scrolled past: the header's height. */
export const NAV_HEIGHT = 80

export function heroOnScreen() {
  const hero = document.getElementById('top')
  return !!hero && hero.getBoundingClientRect().bottom > NAV_HEIGHT
}

/** The hero is there and nothing has started to cover it: it can show a change of side itself. */
export const heroAtRest = () => heroOnScreen() && window.scrollY < window.innerHeight * 0.05

/** Scrolling this far changes its mind: little to hide, a clear pull back to show. */
const HIDE_AFTER = 12
const SHOW_AFTER = 40
/** A mouse this close to the top edge is looking for it */
const REACH = 28

/**
 * Name on the left, both switches on the right. Clear over the hero, a bar below it.
 * Scrolling down puts it away; scrolling up, the mouse at the top edge or the Tab key bring it back.
 */
export function Nav({
  side,
  lang,
  onLanguage,
  onSwitch,
}: {
  side: Side
  lang: Lang
  onLanguage: (lang: Lang) => void
  onSwitch: (side: Side, origin: { x: number; y: number }) => void
}) {
  const [bar, setBar] = useState(false)
  const [away, setAway] = useState(false)

  useEffect(() => {
    let hidden = false
    let turn = window.scrollY // where the scroll last turned around
    const put = (next: boolean) => {
      hidden = next
      turn = window.scrollY
      setAway(next)
    }
    const update = () => {
      setBar(!!document.getElementById('top') && !heroOnScreen())
      const y = window.scrollY
      turn = hidden ? Math.max(turn, y) : Math.min(turn, y)
      if (y < window.innerHeight * 0.05) put(false)
      else if (!hidden && y - turn > HIDE_AFTER) put(true)
      else if (hidden && turn - y > SHOW_AFTER) put(false)
    }
    const reach = (e: PointerEvent) => {
      if (hidden && e.pointerType === 'mouse' && e.clientY < REACH) put(false)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('pointermove', reach, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('pointermove', reach)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b text-ink transition duration-300 has-[:focus-visible]:translate-y-0 ${
        away ? '-translate-y-full' : ''
      } ${
        bar
          ? side === 'fun'
            ? 'border-transparent bg-[color-mix(in_srgb,#f7f7fa_94%,transparent)]'
            : 'border-line bg-[color-mix(in_srgb,var(--ground)_85%,transparent)] backdrop-blur'
          : 'border-transparent'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2 sm:px-7">
        <a
          href="#top"
          className="flex min-h-[48px] items-center font-display text-base font-extrabold sm:text-xl"
        >
          {profile.name}
        </a>
        <div className="flex items-center gap-1 sm:gap-5">
          <LanguageSwitch lang={lang} onChange={onLanguage} />
          <SideSwitch side={side} lang={lang} onSwitch={onSwitch} />
        </div>
      </div>
    </header>
  )
}
