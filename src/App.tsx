import { lazy, Suspense, useRef, useState } from 'react'
import { useMotionValue } from 'framer-motion'
import { LiquidHero } from './components/LiquidHero'
import { heroAtRest, Nav } from './components/Nav'
import { ScrollProgress } from './components/ScrollProgress'
import { SideSweep } from './components/SideSweep'
import { ui } from './data/ui'
import { useLanguage } from './hooks/useLanguage'
import { usePlaceKeeper } from './hooks/usePlaceKeeper'
import { useSide } from './hooks/useSide'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { HeroStage } from './stage/HeroStage'
import type { Side } from './types'

const load = {
  fun: () => import('./sides/fun/FunSide'),
  formal: () => import('./sides/formal/FormalSide'),
}
const Below = { fun: lazy(load.fun), formal: lazy(load.formal) }

type Point = { x: number; y: number }

export default function App() {
  const { side, chosen, setSide } = useSide()
  const { lang, setLang } = useLanguage()
  const [origin, setOrigin] = useState<Point | null>(null)
  const [sweep, setSweep] = useState<{ to: Side; origin: Point } | null>(null)
  // A ref, not the state: two clicks can land before React re-renders
  const sweeping = useRef(false)
  const settle = useMotionValue(0)
  const rememberPlace = usePlaceKeeper(side)
  const Rest = Below[side]
  useSmoothScroll()

  function changeSide(to: Side, from: Point) {
    if (sweeping.current) return
    // The hero sweeps itself while it can be seen; otherwise a full-screen sweep covers the change
    if (to === side || heroAtRest()) {
      setOrigin(from)
      setSide(to)
      return
    }
    sweeping.current = true
    load[to]().catch(() => {}) // ready by the time the circle covers the page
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
        <HeroStage on={side === 'fun'} lang={lang} settle={settle}>
          <LiquidHero
            side={side}
            chosen={chosen}
            lang={lang}
            origin={origin}
            onChoose={changeSide}
            settle={settle}
          />
        </HeroStage>
        {/* The tall placeholder keeps the page from jumping to the top while the side loads */}
        <Suspense fallback={<div className="min-h-[400vh]" />}>
          <Rest lang={lang} />
        </Suspense>
      </main>
      {sweep && (
        <SideSweep
          to={sweep.to}
          origin={sweep.origin}
          onCover={() => {
            rememberPlace()
            setSide(sweep.to)
          }}
          onDone={() => {
            sweeping.current = false
            setSweep(null)
          }}
        />
      )}
    </>
  )
}
