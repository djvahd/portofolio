import type { Lang } from '../../types'
import { ContactFormal } from './ContactFormal'
import { SkillsFormal } from './SkillsFormal'
import { WorkFormal } from './WorkFormal'

/** What follows the card and the CV on the formal side, for recruiters. */
export default function FormalSide({ lang }: { lang: Lang }) {
  return (
    <>
      <WorkFormal lang={lang} />
      <SkillsFormal lang={lang} />
      <ContactFormal lang={lang} />
    </>
  )
}
