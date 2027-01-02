import type { Text } from '../types'

/** Copy of the fun side, for clients. English: "I". Indonesian: "aku". */
export const workText = {
  title: { en: 'Things I made', id: 'Yang sudah kubuat' },
  open: { en: 'Open the site', id: 'Buka situsnya' },
}

export const skillsText = {
  title: { en: 'How we get there', id: 'Cara kita kerja' },
  steps: [
    {
      id: 'listen',
      title: { en: 'Listen', id: 'Dengar' },
      text: {
        en: 'You tell me about the business and what the site should help with.',
        id: 'Kamu cerita soal usahamu dan apa yang harus dibantu websitenya.',
      },
    },
    {
      id: 'design',
      title: { en: 'Design', id: 'Rancang' },
      text: {
        en: 'You see how it looks on a phone and a laptop before I build it.',
        id: 'Kamu lihat tampilannya di HP dan laptop sebelum kubangun.',
      },
    },
    {
      id: 'build',
      title: { en: 'Build', id: 'Bangun' },
      text: {
        en: 'I build it and send you a link, so you can try it while it grows.',
        id: 'Kubangun dan kukirim linknya, jadi kamu bisa mencoba sambil jalan.',
      },
    },
    {
      id: 'launch',
      title: { en: 'Launch', id: 'Rilis' },
      text: {
        en: 'It goes live. I can also take care of hosting, the domain and later updates.',
        id: 'Websitenya online. Hosting, domain, dan pembaruan setelahnya juga bisa kuurus.',
      },
    },
  ] satisfies { id: 'listen' | 'design' | 'build' | 'launch'; title: Text; text: Text }[],
  servicesTitle: { en: 'What you can ask me for', id: 'Yang bisa kamu minta' },
  services: [
    { en: 'A new website', id: 'Website baru' },
    { en: 'A redesign', id: 'Desain ulang website lama' },
    { en: 'An online store', id: 'Toko online' },
    { en: 'A web app for an event or a team', id: 'Aplikasi web untuk acara atau tim' },
    { en: 'Hosting, domain and updates', id: 'Hosting, domain, dan pembaruan' },
  ] satisfies Text[],
}

export const contactText = {
  title: { en: "Let's make yours", id: 'Yuk, bikin punyamu' },
  intro: {
    en: "Tell me a little about it. I'll reply by email.",
    id: 'Ceritakan sedikit. Nanti kubalas lewat email.',
  },
  pill: { en: 'Tell me your idea', id: 'Ceritakan idemu' },
  orEmail: { en: 'Or email me', id: 'Atau kirim email' },
  location: {
    en: 'Based in Indonesia, GMT+7: 1 hour behind Perth and Singapore.',
    id: 'Di Indonesia, WIB (GMT+7).',
  },
}
