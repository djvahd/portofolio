import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '../types'

const KEY = 'bahasa'

const valid = (value: string | null): value is Lang => value === 'en' || value === 'id'

/** The address wins, then the saved choice, then the device. */
function initialLang(): Lang {
  const fromAddress = new URLSearchParams(window.location.search).get(KEY)
  if (valid(fromAddress)) return fromAddress
  try {
    const saved = localStorage.getItem(KEY)
    if (valid(saved)) return saved
  } catch {
    // storage unavailable: fall through to the device language
  }
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en'
}

export function useLanguage(): { lang: Lang; setLang: (lang: Lang) => void } {
  const [lang, setState] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // the choice still holds for this visit
    }
    const url = new URL(window.location.href)
    // Only correct an address that already names a language, so a reload doesn't undo the choice
    if (url.searchParams.has(KEY)) {
      url.searchParams.set(KEY, next)
      window.history.replaceState(window.history.state, '', url)
    }
    setState(next)
  }, [])

  return { lang, setLang }
}
