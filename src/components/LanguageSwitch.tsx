import { ui } from '../data/ui'
import type { Lang } from '../types'

const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Bahasa Indonesia' },
]

export function LanguageSwitch({ lang, onChange }: { lang: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div className="lang" role="group" aria-label={ui.language[lang]}>
      {LANGS.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={name}
          aria-pressed={code === lang}
          onClick={() => onChange(code)}
        >
          <span>{code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  )
}
