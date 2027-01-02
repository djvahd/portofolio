import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { contactText } from '../../data/fun'
import type { Lang } from '../../types'

/** A way to the form from anywhere between the hero and the form itself. */
export function ContactPill({ lang }: { lang: Lang }) {
  const [pastHero, setPastHero] = useState(false)
  const [atContact, setAtContact] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target.id === 'top') setPastHero(!e.isIntersecting)
        else setAtContact(e.isIntersecting)
      }
    })
    for (const id of ['top', 'contact']) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  if (!pastHero || atContact) return null
  // In the body, so no transformed ancestor can unfix it
  return createPortal(
    <a href="#contact" data-side="fun" className="btn contact-pill">
      {contactText.pill[lang]}
    </a>,
    document.body,
  )
}
