import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import type { Lang, Text } from '../types'

export const NEEDS = ['A new website', 'A redesign of my current site', 'Help with an existing site', 'Not sure yet']

const NEED_LABELS: Record<string, Text> = {
  'A new website': { en: 'A new website', id: 'Website baru' },
  'A redesign of my current site': { en: 'A redesign of my current site', id: 'Desain ulang website-ku' },
  'Help with an existing site': { en: 'Help with an existing site', id: 'Bantuan untuk website yang sudah ada' },
  'Not sure yet': { en: 'Not sure yet', id: 'Belum yakin' },
}

const T = {
  name: { en: 'Your name', id: 'Nama kamu' },
  email: { en: 'Email', id: 'Email' },
  business: { en: 'Business name', id: 'Nama usaha' },
  website: { en: 'Current website', id: 'Website sekarang' },
  websiteHint: { en: 'yourbusiness.com.au, or none yet', id: 'usahamu.com, atau belum ada' },
  need: { en: 'What do you need?', id: 'Kamu butuh apa?' },
  choose: { en: 'Choose one', id: 'Pilih satu' },
  message: { en: 'Anything else? (optional)', id: 'Ada cerita lain? (boleh kosong)' },
  messageHint: {
    en: 'What should the site help with? More bookings, more quote requests...',
    id: 'Websitenya mau bantu apa? Lebih banyak booking, lebih banyak yang tanya harga...',
  },
  send: { en: 'Send enquiry', id: 'Kirim' },
  sending: { en: 'Sending...', id: 'Lagi dikirim...' },
  sent: {
    en: "Thanks, your enquiry is on its way. I'll reply by email.",
    id: 'Makasih, pesanmu sudah meluncur. Nanti kubalas lewat email.',
  },
  mailto: {
    en: "Your email app should open with the details filled in. If it didn't, email me at",
    id: 'Aplikasi emailmu harusnya terbuka dengan isian tadi. Kalau tidak, kirim email ke',
  },
  error: {
    en: "Sorry, that didn't send. Please email me at",
    id: 'Maaf, pesannya gagal terkirim. Kirim email saja ke',
  },
} satisfies Record<string, Text>

const FIELDS: [name: string, label: string][] = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['business', 'Business'],
  ['website', 'Website'],
  ['need', 'Needs'],
  ['message', 'Message'],
]

/** A prefilled email, for when no form endpoint is set (or it fails). */
export function mailtoFor(data: FormData, to: string) {
  const subject = `Website enquiry: ${data.get('business') || data.get('name')}`
  const body = FIELDS.map(([key, label]) => `${label}: ${data.get(key) || '-'}`).join('\n')
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

const input =
  'mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-fg placeholder:text-muted focus:border-fg'

export function EnquiryForm({
  endpoint = profile.formEndpoint,
  lang = 'en',
}: {
  endpoint?: string | null
  lang?: Lang
}) {
  const [status, setStatus] = useState<Status>('idle')
  const email = profile.email ?? ''

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    if (data.get('_gotcha')) return // a bot filled the hidden field
    if (!endpoint) {
      setStatus('mailto')
      window.location.href = mailtoFor(data, email)
      return
    }
    setStatus('sending')
    try {
      // URL-encoded, not multipart: Google Apps Script only parses this into e.parameter
      const body = new URLSearchParams([...data.entries()].map(([k, v]) => [k, String(v)]))
      const res = await fetch(endpoint, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <p role="status" className="rounded-2xl border border-line p-6 text-lg">
        {T.sent[lang]}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2">
      <label className="block">
        <span className="text-sm text-muted">{T.name[lang]}</span>
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="block">
        <span className="text-sm text-muted">{T.email[lang]}</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block">
        <span className="text-sm text-muted">{T.business[lang]}</span>
        <input name="business" required autoComplete="organization" className={input} />
      </label>
      <label className="block">
        <span className="text-sm text-muted">{T.website[lang]}</span>
        <input
          name="website"
          inputMode="url"
          autoComplete="url"
          placeholder={T.websiteHint[lang]}
          className={input}
        />
      </label>
      <label className="block md:col-span-2">
        <span className="text-sm text-muted">{T.need[lang]}</span>
        <select name="need" required defaultValue="" className={input}>
          <option value="" disabled>
            {T.choose[lang]}
          </option>
          {NEEDS.map((n) => (
            <option key={n} value={n}>
              {NEED_LABELS[n][lang]}
            </option>
          ))}
        </select>
      </label>
      <label className="block md:col-span-2">
        <span className="text-sm text-muted">{T.message[lang]}</span>
        <textarea
          name="message"
          rows={4}
          placeholder={T.messageHint[lang]}
          className={input}
        />
      </label>
      {/* Honeypot: hidden from people, bots tend to fill it */}
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="btn"
        >
          {status === 'sending' ? T.sending[lang] : T.send[lang]}
        </button>
        {status === 'mailto' && (
          <p role="status" className="mt-4 text-muted">
            {T.mailto[lang]}{' '}
            <a href={`mailto:${email}`} className="underline">
              {email}
            </a>
            .
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="mt-4 text-muted">
            {T.error[lang]}{' '}
            <a href={`mailto:${email}`} className="underline">
              {email}
            </a>
            .
          </p>
        )}
      </div>
    </form>
  )
}
