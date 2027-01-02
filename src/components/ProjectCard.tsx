import type { Project } from '../data/projects'
import type { Lang } from '../types'
import { ImageWithFallback } from './ImageWithFallback'

function CardBody({ project, lang }: { project: Project; lang: Lang }) {
  return (
    <>
      <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-line">
        <ImageWithFallback
          src={project.image}
          alt={`${project.title} screenshot`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 className="font-display text-2xl md:text-3xl">{project.title}</h3>
          <p className="mt-1 text-sm text-muted">
            {[project.role[lang], project.year, project.note?.[lang]].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-3 max-w-xl text-muted">{project.description[lang]}</p>
          {project.caseStudy && (
            <dl className="mt-5 max-w-xl space-y-3 text-sm">
              {(
                [
                  ['Problem', project.caseStudy.problem[lang]],
                  ['What I built', project.caseStudy.built[lang]],
                  ['Result', project.caseStudy.result[lang]],
                ] as const
              ).map(([term, text]) => (
                <div key={term}>
                  <dt className="font-medium uppercase tracking-[0.15em] text-accent">{term}</dt>
                  <dd className="mt-1 text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {project.liveUrl ? (
          <span
            aria-hidden="true"
            className="font-display text-3xl text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
          >
            ↗
          </span>
        ) : project.download ? null : (
          <span className="shrink-0 text-sm text-muted">Live link coming soon</span>
        )}
      </div>
    </>
  )
}

export function ProjectCard({ project, lang = 'en' }: { project: Project; lang?: Lang }) {
  return (
    <article className="group">
      {project.liveUrl ? (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <CardBody project={project} lang={lang} />
        </a>
      ) : (
        <div>
          <CardBody project={project} lang={lang} />
        </div>
      )}
      {project.download && (
        <a
          href={project.download.href}
          download
          className="btn mt-5"
        >
          {project.download.label[lang]}
        </a>
      )}
    </article>
  )
}
