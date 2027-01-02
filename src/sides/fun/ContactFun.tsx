import { EnquiryForm } from '../../components/EnquiryForm'
import { contactText } from '../../data/fun'
import { profile } from '../../data/profile'
import type { Lang } from '../../types'
import './contact.css'
import { ContactPill } from './ContactPill'
import { useScrub } from '../../hooks/useScrub'

/** The last screen: a red sheet that opens from the bottom until it fills the window. */
export function ContactFun({ lang }: { lang: Lang }) {
  const ref = useScrub<HTMLElement>(1, 0.25)
  return (
    <section ref={ref} id="contact" aria-labelledby="contact-title" className="contact">
      <div className="contact-sheet" data-scrub>
        <div className="contact-grid">
          <header className="contact-head">
            <h2 id="contact-title">{contactText.title[lang]}</h2>
            <p>{contactText.intro[lang]}</p>
          </header>
          <div className="contact-card">
            <EnquiryForm lang={lang} />
          </div>
          <div className="contact-details">
            {profile.email && (
              <p>
                <span>{contactText.orEmail[lang]}</span>
                <a className="contact-email" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </p>
            )}
            <ul>
              {profile.socials.map(
                (s) =>
                  s.url && (
                    <li key={s.label}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label}
                      </a>
                    </li>
                  ),
              )}
            </ul>
            <p>{contactText.location[lang]}</p>
            <p>
              © {new Date().getFullYear()} {profile.name}
            </p>
          </div>
        </div>
      </div>
      <ContactPill lang={lang} />
    </section>
  )
}
