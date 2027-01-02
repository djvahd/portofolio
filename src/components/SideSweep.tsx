import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import type { Side } from '../types'

const HALF = 0.45 // seconds to cover the screen, and again to clear it
const EASE = 'power3.inOut' // GSAP's name for the --ease-sweep curve

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * For switching while the hero is out of sight: a circle of the new side's ground grows from
 * the click, the page changes underneath it (onCover), then it fades away (onDone).
 */
export function SideSweep({
  to,
  origin,
  onCover,
  onDone,
}: {
  to: Side
  origin: { x: number; y: number }
  onCover: () => void
  onDone: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onCover, onDone })
  useEffect(() => {
    callbacks.current = { onCover, onDone }
  })
  const reduce = reducedMotion()

  // Layout effect: the circle is at zero size before the layer is ever painted
  useLayoutEffect(() => {
    if (reduce) {
      callbacks.current.onCover()
      callbacks.current.onDone()
      return
    }
    const { x, y } = origin
    // Far enough to reach the corner furthest from the click
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )
    const timeline = gsap
      .timeline()
      .fromTo(
        ref.current,
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: HALF, ease: EASE },
      )
      .add(() => callbacks.current.onCover())
      .to(ref.current, { opacity: 0, duration: HALF, ease: EASE })
      .add(() => callbacks.current.onDone())
    return () => {
      timeline.kill()
    }
  }, [reduce, origin])

  if (reduce) return null
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-side={to}
      data-sweep
      className="pointer-events-none fixed inset-0 z-[70] bg-ground"
    />
  )
}
