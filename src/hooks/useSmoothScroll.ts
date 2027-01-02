import { useEffect } from 'react'

/** Evens out wheel steps. Touch and keyboards keep the browser's own scrolling. */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== false) return
    let stop = () => {}
    let gone = false
    import('lenis')
      .then(({ default: Lenis }) => {
        if (gone) return
        const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true })
        stop = () => lenis.destroy()
      })
      .catch(() => {}) // plain scrolling works too
    return () => {
      gone = true
      stop()
    }
  }, [])
}
