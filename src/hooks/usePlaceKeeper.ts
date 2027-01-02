import { useCallback, useEffect, useRef } from 'react'
import type { Side } from '../types'

/** Both sides have these sections in this order; everything above the work counts as one. */
const SECTIONS = ['work', 'skills', 'contact']

const starts = () => {
  const found = SECTIONS.map((id) => document.getElementById(id))
  if (found.some((el) => !el)) return null
  const end = document.documentElement.scrollHeight - window.innerHeight
  return [0, ...found.map((el) => Math.min(end, el!.getBoundingClientRect().top + window.scrollY)), end]
}

/** The place in the page as a section and how far into it, and back. */
export function placeOf(y: number, edges: number[]) {
  let i = edges.length - 2
  while (i > 0 && y < edges[i]) i--
  const length = edges[i + 1] - edges[i]
  return { section: i, share: length > 0 ? Math.min(1, (y - edges[i]) / length) : 0 }
}
export const offsetOf = ({ section, share }: ReturnType<typeof placeOf>, edges: number[]) =>
  edges[section] + share * (edges[section + 1] - edges[section])

/** Changing sides keeps the visitor in the section they were reading. */
export function usePlaceKeeper(side: Side) {
  const place = useRef<ReturnType<typeof placeOf> | null>(null)
  const remember = useCallback(() => {
    const edges = starts()
    place.current = edges && placeOf(window.scrollY, edges)
  }, [])

  useEffect(() => {
    if (!place.current) return
    let frame = 0
    let tries = 0
    const go = () => {
      const edges = starts()
      // The new side may still be loading
      if (!edges && tries++ < 120) return void (frame = requestAnimationFrame(go))
      if (edges && place.current) window.scrollTo({ top: offsetOf(place.current, edges), behavior: 'instant' })
      place.current = null
    }
    go()
    return () => cancelAnimationFrame(frame)
  }, [side])

  return remember
}
