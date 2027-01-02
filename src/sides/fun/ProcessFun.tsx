import { skillsText } from '../../data/fun'
import type { Lang } from '../../types'
import { useScrub } from '../../hooks/useScrub'
import './process.css'

/** Four large words that fill with ink as they pass, then what can be ordered. */
export function ProcessFun({ lang }: { lang: Lang }) {
  const ref = useScrub<HTMLElement>(0.92, 0.5)
  return (
    <section ref={ref} id="skills" aria-labelledby="skills-title" className="process">
      <h2 id="skills-title">{skillsText.title[lang]}</h2>
      <ol>
        {skillsText.steps.map((s) => (
          <li key={s.id} data-scrub>
            <h3>{s.title[lang]}</h3>
            <p>{s.text[lang]}</p>
          </li>
        ))}
      </ol>
      <div className="process-services">
        <h3>{skillsText.servicesTitle[lang]}</h3>
        <ul>
          {skillsText.services.map((s) => (
            <li key={s.en}>{s[lang]}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
