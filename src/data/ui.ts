import type { Side, Text } from '../types'

/** Interface text that is not part of the content itself. Indonesian: "aku" in fun, "saya" in formal. */
export const ui = {
  skip: { en: 'Skip to content', id: 'Langsung ke isi' },
  heroLabel: { en: 'Introduction', id: 'Perkenalan' },
  workWithMe: { en: 'Work with me', id: 'Kerja bareng' },
  hireMe: { en: 'Hire me', id: 'Rekrut saya' },
  language: { en: 'Language', id: 'Bahasa' },
  sideSwitch: { en: 'Fun side', id: 'Sisi fun' },
} satisfies Record<string, Text>

/** On the side that is already open, its hero button leads to the work instead. */
export const seeWork: Record<Side, Text> = {
  fun: { en: 'See my work', id: 'Lihat karyaku' },
  formal: { en: 'See my work', id: 'Lihat karya saya' },
}
