export type Side = 'fun' | 'formal'
export type Lang = 'en' | 'id'

/** Every visible text exists in both languages; TypeScript rejects a missing one. */
export type Text = Record<Lang, string>
