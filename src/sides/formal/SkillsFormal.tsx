import { toolsText } from '../../data/formal'
import { useScrub } from '../../hooks/useScrub'
import type { Lang } from '../../types'
import './skills.css'

/** The tools, in large lines that fill with ink as they pass. */
export function SkillsFormal({ lang }: { lang: Lang }) {
  const ref = useScrub<HTMLElement>(0.92, 0.58)
  return (
    <section ref={ref} id="skills" aria-labelledby="skills-title" className="tools">
      <h2 id="skills-title">{toolsText.title[lang]}</h2>
      {toolsText.groups.map((g) => (
        <div key={g.id} data-scrub>
          <h3>{g.title[lang]}</h3>
          <p>{g.items[lang]}</p>
        </div>
      ))}
    </section>
  )
}
