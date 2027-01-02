import type { Text } from '../types'

export type StickerId = 'laptop' | 'camera' | 'megaphone' | 'book'

interface Chapter {
  title: Text
  text: Text
  /** What the sticker stands for: real work, with the facts as the CV gives them */
  proof: { name: Text; detail: Text }[]
}

const same = (s: string): Text => ({ en: s, id: s })

/** Moves behind the picture. It stays English in both languages. */
export const MOVING_LINE = 'I Build The System'

export const story: { title: Text; portraitAlt: Text; chapters: Record<StickerId, Chapter> } = {
  title: { en: 'About Adriel', id: 'Tentang Adriel' },
  portraitAlt: {
    en: 'Adriel in a red jacket with headphones around the neck and four stickers on the jacket',
    id: 'Adriel memakai jaket merah dengan headphone di leher dan empat stiker di jaketnya',
  },
  chapters: {
    laptop: {
      title: { en: 'I build websites', id: 'Aku bikin website' },
      text: {
        en: 'For small businesses that want to be found and contacted easily. Freelancing since January 2026.',
        id: 'Untuk usaha kecil yang mau gampang ditemukan dan dihubungi. Freelance sejak Januari 2026.',
      },
      proof: [
        {
          name: same('Photobooth'),
          detail: { en: 'Built, launched, looked after', id: 'Dibuat, diluncurkan, dirawat' },
        },
        {
          name: same('Harmoni Clothing'),
          detail: { en: 'Online store, in its demo stage', id: 'Toko online, masih tahap demo' },
        },
      ],
    },
    megaphone: {
      title: { en: 'I run events', id: 'Aku mengurus acara' },
      text: {
        en: 'Deadlines, many people, and everyone kept up to date. Your project gets the same treatment.',
        id: 'Ada tenggat, banyak orang, dan semuanya harus dapat kabar. Proyekmu kuurus dengan cara yang sama.',
      },
      proof: [
        {
          name: same('Kebaktian Pengucapan Syukur 2026'),
          detail: { en: 'Head of events, about 1,100 people', id: 'Ketua acara, sekitar 1.100 peserta' },
        },
        {
          name: same('IFEST 2026'),
          detail: { en: 'Project supervisor, 4 divisions', id: 'Project supervisor, 4 divisi' },
        },
      ],
    },
    camera: {
      title: { en: 'I design too', id: 'Aku juga desain' },
      text: {
        en: 'So how your site looks gets as much care as how it works.',
        id: 'Jadi tampilan webmu kuperhatikan sama seriusnya dengan cara kerjanya.',
      },
      proof: [
        {
          name: { en: 'Graphic design', id: 'Desain grafis' },
          detail: same('Figma, Photoshop, Illustrator'),
        },
        {
          name: { en: 'Photo and video', id: 'Foto dan video' },
          detail: { en: 'Photography, video, short films', id: 'Fotografi, video, film pendek' },
        },
      ],
    },
    book: {
      title: { en: 'I lead and learn', id: 'Aku memimpin sambil belajar' },
      text: {
        en: 'I study computer science at Universitas Padjadjaran.',
        id: 'Aku kuliah Ilmu Komputer di Universitas Padjadjaran.',
      },
      proof: [
        {
          name: { en: 'Student council, SMAN 5 Magelang', id: 'OSIS SMAN 5 Magelang' },
          detail: { en: 'President, 45 members', id: 'Ketua, 45 anggota' },
        },
        {
          name: same('FKO Kota Magelang'),
          detail: { en: 'Chairperson, 40 members', id: 'Ketua umum, 40 anggota' },
        },
      ],
    },
  },
}
