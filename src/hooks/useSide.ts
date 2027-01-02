import { useCallback, useEffect, useState } from 'react'
import type { Side } from '../types'

function sideFromAddress(): Side | null {
  const value = new URLSearchParams(window.location.search).get('sisi')
  return value === 'fun' || value === 'formal' ? value : null
}

/** Which side is open, and whether the visitor (or their link) actually picked it. */
export function useSide(): { side: Side; chosen: boolean; setSide: (side: Side) => void } {
  const [state, setState] = useState(() => {
    const fromAddress = sideFromAddress()
    return { side: fromAddress ?? ('formal' as Side), chosen: fromAddress !== null }
  })

  useEffect(() => {
    document.documentElement.dataset.side = state.side
  }, [state.side])

  const setSide = useCallback((side: Side) => {
    // The address follows, so the link can be shared; replace, so Back still leaves the site
    const url = new URL(window.location.href)
    url.searchParams.set('sisi', side)
    window.history.replaceState(window.history.state, '', url)
    document.documentElement.dataset.side = side
    setState({ side, chosen: true })
  }, [])

  return { ...state, setSide }
}
