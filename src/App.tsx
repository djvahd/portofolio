import { useRef, useState } from 'react'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { LiquidHero } from './components/LiquidHero'
import { heroOnScreen, Nav } from './components/Nav'
import { Projects } from './components/Projects'
import { ScrollProgress } from './components/ScrollProgress'
import { SideSweep } from './components/SideSweep'
import { ui } from './data/ui'
import { useLanguage } from './hooks/useLanguage'
import { useSide } from './hooks/useSide'
import type { Side } from './types'

type Point = { x: number; y: number }

export default function App() {
  const { side, chosen, setSide } = useSide()
  const { lang, setLang } = useLanguage()
  const [origin, setOrigin] = useState<Point | null>(null)
  const [sweep, setSweep] = useState<{ to: Side; origin: Point } | null>(null)
  // A ref, not the state: two clicks can land before React re-renders
  const sweeping = useRef(false)

  function changeSide(to: Side, from: Point) {
    if (sweeping.current) return
    // The hero sweeps itself while it can be seen; otherwise a full-screen sweep covers the change
    if (to === side || heroOnScreen()) {
      setOrigin(from)
      setSide(to)
      return
    }
    sweeping.current = true
    setOrigin(null)
    setSweep({ to, origin: from })
  }

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
      >
        {ui.skip[lang]}
      </a>
      <ScrollProgress />
      <Nav side={side} lang={lang} onLanguage={setLang} onSwitch={changeSide} />
      <main id="main">
        <LiquidHero
          side={side}
          chosen={chosen}
          lang={lang}
          origin={origin}
          onChoose={changeSide}
        />
        {/* Written in English until the next stage translates it */}
        <div lang="en">
          <Projects />
          <About />
          <Contact />
        </div>
      </main>
      {sweep && (
        <SideSweep
          to={sweep.to}
          origin={sweep.origin}
          onCover={() => setSide(sweep.to)}
          onDone={() => {
            sweeping.current = false
            setSweep(null)
          }}
        />
      )}
    </>
  )
}
