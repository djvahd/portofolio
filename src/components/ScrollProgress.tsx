import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** The thin line at the very top: how much of the page has passed. */
export function ScrollProgress() {
  const still = useReducedMotion()
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (still) return
    const update = () => {
      const length = document.documentElement.scrollHeight - window.innerHeight
      const passed = length > 0 ? Math.min(1, window.scrollY / length) : 0
      bar.current!.style.transform = `scaleX(${passed})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [still])

  if (still) return null
  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-accent"
      style={{ transform: 'scaleX(0)' }}
    />
  )
}
