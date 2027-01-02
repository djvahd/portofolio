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

/** Name on the left, both switches on the right. Clear over the hero, a bar below it. */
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

  useEffect(() => {
    const update = () => setBar(!!document.getElementById('top') && !heroOnScreen())
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b text-ink transition-colors duration-300 ${
        bar
          ? 'border-line bg-[color-mix(in_srgb,var(--ground)_85%,transparent)] backdrop-blur'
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
