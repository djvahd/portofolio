import { useEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion'

/**
 * Sets --p on every [data-scrub] inside the element, from 0 when its top edge reaches `from`
 * of the window's height to 1 at `to`. Without motion it is 1 from the start.
 */
export function useScrub<T extends HTMLElement>(from: number, to: number) {
  const ref = useRef<T>(null)
  const still = useReducedMotion()
  useEffect(() => {
    const parts = [...ref.current!.querySelectorAll<HTMLElement>('[data-scrub]')]
    if (still) {
      parts.forEach((el) => el.style.setProperty('--p', '1'))
      return
    }
    const update = () => {
      const h = window.innerHeight
      const at = parts.map((el) => el.getBoundingClientRect().top / h)
      parts.forEach((el, i) => {
        const p = Math.min(1, Math.max(0, (from - at[i]) / (from - to)))
        el.style.setProperty('--p', p.toFixed(4))
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [from, to, still])
  return ref
}
