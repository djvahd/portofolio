import type { Lang } from '../../types'
import { ContactFun } from './ContactFun'
import { ProcessFun } from './ProcessFun'

/** What follows the stage on the fun side, for clients. The stories and projects are on it. */
export default function FunSide({ lang }: { lang: Lang }) {
  return (
    <>
      <ProcessFun lang={lang} />
      <ContactFun lang={lang} />
    </>
  )
}
