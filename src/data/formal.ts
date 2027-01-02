import type { Text } from '../types'

const same = (s: string): Text => ({ en: s, id: s })

/** Copy of the formal side, for recruiters. English: "I". Indonesian: "saya". Facts as in the CV. */
export const cardText = {
  label: { en: 'ID card. Press to turn it over', id: 'Kartu ID. Tekan untuk membaliknya' },
  photo: { en: 'Adriel in a black suit', id: 'Adriel memakai jas hitam' },
  roles: [
    { en: 'Computer science student', id: 'Mahasiswa Ilmu Komputer' },
    { en: 'Full-stack web developer', id: 'Full-stack web developer' },
  ] as Text[],
  back: [
    { name: { en: 'Based in', id: 'Domisili' }, value: same('Jatinangor, Indonesia (GMT+7)') },
    { name: { en: 'Studies at', id: 'Kuliah di' }, value: same('Universitas Padjadjaran') },
    {
      name: { en: 'Speaks', id: 'Bahasa' },
      value: { en: 'Indonesian, English (C2, EF SET 85/100)', id: 'Indonesia, Inggris (C2, EF SET 85/100)' },
    },
  ] as { name: Text; value: Text }[],
}

export interface CvItem {
  when?: Text
  name: Text
  text?: Text
}

export const cvText: {
  title: Text
  statement: Text
  download: Text
  parts: { id: string; title: Text; items: CvItem[] }[]
} = {
  title: { en: 'About Adriel', id: 'Tentang Adriel' },
  statement: {
    en: 'I build products and lead the teams behind them.',
    id: 'Saya membangun produk dan memimpin tim di baliknya.',
  },
  download: { en: 'Download CV', id: 'Unduh CV' },
  parts: [
    {
      id: 'education',
      title: { en: 'Education', id: 'Pendidikan' },
      items: [
        {
          when: { en: '2025 – now', id: '2025 – kini' },
          name: same('Universitas Padjadjaran'),
          text: { en: 'Bachelor of Computer Science, GPA 3.59/4.00', id: 'S1 Ilmu Komputer, IPK 3,59/4,00' },
        },
        { when: same('2022 – 2025'), name: same('SMAN 5 Magelang') },
      ],
    },
    {
      id: 'experience',
      title: { en: 'Experience', id: 'Pengalaman' },
      items: [
        {
          when: { en: 'Jan 2026 – now', id: 'Jan 2026 – kini' },
          name: { en: 'Freelance full-stack web developer', id: 'Full-stack web developer freelance' },
          text: {
            en: 'Photobooth, a client site built and launched end to end. Harmoni Clothing, an online store in its demo stage.',
            id: 'Photobooth, situs klien yang saya buat sampai rilis. Harmoni Clothing, toko online yang masih tahap demo.',
          },
        },
      ],
    },
    {
      id: 'leadership',
      title: { en: 'Leadership', id: 'Kepemimpinan' },
      items: [
        {
          when: { en: 'Aug – Oct 2026', id: 'Agu – Okt 2026' },
          name: same('Project Supervisor, IFEST 2026'),
          text: {
            en: 'Four divisions: event management, IT competition, technopreneur and national seminar.',
            id: 'Empat divisi: manajemen acara, kompetisi IT, technopreneur, dan seminar nasional.',
          },
        },
        {
          when: { en: 'Oct 2024 – Nov 2025', id: 'Okt 2024 – Nov 2025' },
          name: { en: 'Student Council President, SMAN 5 Magelang', id: 'Ketua OSIS, SMAN 5 Magelang' },
          text: { en: '45 members, 14 work programs.', id: '45 anggota, 14 program kerja.' },
        },
        {
          name: { en: 'General Chairperson, FKO Kota Magelang', id: 'Ketua Umum, FKO Kota Magelang' },
          text: { en: '40 members, 18 work programs.', id: '40 anggota, 18 program kerja.' },
        },
        {
          when: same('2026'),
          name: {
            en: 'Head of Events, Kebaktian Pengucapan Syukur',
            id: 'Ketua Divisi Acara, Kebaktian Pengucapan Syukur',
          },
          text: { en: 'About 1,100 participants.', id: 'Sekitar 1.100 peserta.' },
        },
      ],
    },
    {
      id: 'achievements',
      title: { en: 'Achievements', id: 'Prestasi' },
      items: [
        {
          when: same('2026'),
          name: {
            en: 'Finalist, International Canvas Bizplan Competition',
            id: 'Finalis, International Canvas Bizplan Competition',
          },
        },
        {
          when: same('2026'),
          name: { en: 'GEMASTIK (Data Mining) and PKM-K', id: 'GEMASTIK (Data Mining) dan PKM-K' },
          text: {
            en: 'Passed the internal selection of Universitas Padjadjaran for both.',
            id: 'Lolos seleksi internal Universitas Padjadjaran untuk keduanya.',
          },
        },
      ],
    },
  ],
}

export type Device = 'monitor' | 'laptop' | 'phone'

export const deskText: {
  title: Text
  open: Text
  /** One short line per project, by slug */
  lines: Record<string, Text>
} = {
  title: { en: 'On my desk', id: 'Di meja saya' },
  open: { en: 'Open the site', id: 'Buka situsnya' },
  lines: {
    photobooth: { en: "A browser photobooth for a client's event.", id: 'Photobooth di browser untuk acara klien.' },
    'harmoni-clothing': { en: 'An online store for custom clothing.', id: 'Toko online pakaian custom.' },
    'demo-physio': { en: 'A booking-first site for a clinic.', id: 'Situs klinik yang mengutamakan pemesanan jadwal.' },
    'demo-renovations': { en: 'A quote-request site for a renovator.', id: 'Situs permintaan penawaran jasa renovasi.' },
    'demo-cafe': { en: 'Menu and table booking for a cafe.', id: 'Menu dan reservasi meja sebuah kafe.' },
    arsipia: { en: 'Keeps files and knowledge with the team.', id: 'Menjaga berkas dan pengetahuan tetap di tim.' },
    'belajar-aljabar-linear': {
      en: 'A game-style way to learn linear algebra.',
      id: 'Belajar aljabar linear dengan gaya gim.',
    },
    'rapi-rapi': {
      en: 'Clears out a phone gallery, one swipe at a time.',
      id: 'Merapikan galeri HP, satu geseran demi satu geseran.',
    },
  },
}

export const toolsText: { title: Text; groups: { id: string; title: Text; items: Text }[] } = {
  title: { en: 'What I work with', id: 'Yang saya kuasai' },
  groups: [
    {
      id: 'web',
      title: same('Web'),
      items: same('React, Laravel, PHP, Node.js, Tailwind CSS, MySQL, WordPress'),
    },
    {
      id: 'data',
      title: { en: 'Programming and data', id: 'Pemrograman dan data' },
      items: same('C++, Python, SQL, Excel, Looker Studio'),
    },
    { id: 'design', title: { en: 'Design', id: 'Desain' }, items: same('Figma, Canva') },
    {
      id: 'languages',
      title: { en: 'Languages', id: 'Bahasa' },
      items: { en: 'Indonesian, English C2', id: 'Indonesia, Inggris C2' },
    },
  ],
}

export const talkText = {
  title: { en: 'Let’s talk', id: 'Mari bicara' },
  text: { en: 'I reply by email. Based in Indonesia, GMT+7.', id: 'Saya balas lewat email. Di Indonesia, WIB (GMT+7).' },
}
