import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = () => window.matchMedia?.(QUERY).matches ?? false

const subscribe = (changed: () => void) => {
  const query = window.matchMedia?.(QUERY)
  query?.addEventListener?.('change', changed)
  return () => query?.removeEventListener?.('change', changed)
}

/** Whether the visitor's device asks for less motion; follows the setting while the page is open. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion)
