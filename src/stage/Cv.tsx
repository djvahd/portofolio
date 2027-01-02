import type { CSSProperties } from 'react'
import { cvText } from '../data/formal'
import { profile } from '../data/profile'
import { useScrub } from '../hooks/useScrub'
import type { Lang } from '../types'
import { IdCard } from './IdCard'
import './cv.css'

export const cvFile = (lang: Lang) => profile.cv[lang === 'id' ? 1 : 0].url

/** The CV: it passes beside the card, each entry inking in as it arrives. */
export function Cv({ lang, still }: { lang: Lang; still: boolean }) {
  const words = cvText.statement[lang].split(' ')
  const say = useScrub<HTMLDivElement>(0.9, 0.45)
  const list = useScrub<HTMLDivElement>(0.94, 0.62)
  return (
    <section id="about" aria-labelledby="about-title" className={still ? 'cv cv-still' : 'cv'}>
      <h2 id="about-title" className="sr-only">
        {cvText.title[lang]}
      </h2>
      {still && <IdCard lang={lang} />}
      <div className="cv-text">
        <div ref={say} className="cv-intro">
          <p data-scrub style={{ '--n': words.length } as CSSProperties}>
            {words.map((word, i) => (
              <span key={i} style={{ '--i': i } as CSSProperties}>
                {word}{' '}
              </span>
            ))}
          </p>
          <a className="btn" href={cvFile(lang)} download>
            {cvText.download[lang]}
          </a>
        </div>
        <div ref={list}>
          {cvText.parts.map((part) => (
            <div key={part.id} className="cv-part">
              <h3>{part.title[lang]}</h3>
              <ul>
                {part.items.map((item) => (
                  <li key={item.name.en} data-scrub>
                    <span className="cv-when">{item.when?.[lang]}</span>
                    <div>
                      <h4>{item.name[lang]}</h4>
                      {item.text && <p>{item.text[lang]}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
