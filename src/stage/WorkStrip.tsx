import { workText } from '../data/fun'
import { projects } from '../data/projects'
import { ImageWithFallback } from '../components/ImageWithFallback'
import type { Lang } from '../types'

/** Every project as a card: in one row on the stage, in a grid when motion is reduced. */
export function WorkStrip({ lang, id }: { lang: Lang; id?: string }) {
  return (
    <section id={id} aria-labelledby="work-title" className="stage-work">
      <h2 id="work-title">{workText.title[lang]}</h2>
      <div className="stage-row">
        {projects.map((p) => (
          <article key={p.slug} data-card={p.slug}>
            <ImageWithFallback src={p.image} alt="" className="stage-shot" />
            <h3>{p.title}</h3>
            <p>{p.description[lang]}</p>
            {p.note && <p className="stage-note">{p.note[lang]}</p>}
            {p.liveUrl ? (
              <a
                href={p.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${workText.open[lang]}: ${p.title}`}
              >
                {workText.open[lang]}
              </a>
            ) : (
              p.download && (
                <a href={p.download.href} download>
                  {p.download.label[lang]}
                </a>
              )
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
