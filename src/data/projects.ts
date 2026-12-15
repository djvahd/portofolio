export interface Project {
  slug: string
  title: string
  role: string
  year: string
  description: string
  image: string
  liveUrl: string | null
  note: string | null
  download?: { href: string; label: string }
  caseStudy: { problem: string; built: string; result: string } | null
}

export const projects: Project[] = [
  {
    slug: 'demo-physio',
    title: 'Brightmove Physio',
    role: 'Design & build',
    year: '2026',
    description: 'A booking-first website for a physiotherapy clinic in Perth.',
    image: '/images/projects/demo-physio.webp',
    liveUrl: '/demos/physio/',
    note: 'Demo, fictional clinic',
    caseStudy: {
      problem:
        'Clinic sites often hide the phone number and make new patients call during work hours to book.',
      built:
        'One page with treatments and prices, health-fund details, the next free times, a one-minute booking request and a call button that stays on screen on phones.',
      result:
        'The whole page is under 5 KB to download, with no images, fonts or libraries to wait for.',
    },
  },
  {
    slug: 'demo-renovations',
    title: 'Tallwood Renovations',
    role: 'Design & build',
    year: '2026',
    description: 'A quote-request website for a kitchen and bathroom renovator in Brisbane.',
    image: '/images/projects/demo-renovations.webp',
    liveUrl: '/demos/renovations/',
    note: 'Demo, fictional builder',
    caseStudy: {
      problem:
        'Homeowners contact three or four builders and go with the one that looks trustworthy and talks price first.',
      built:
        "Services with 'from' prices, a four-step process, recent jobs, service areas and a quote form that asks for suburb, job type and budget up front.",
      result:
        'Every quote request arrives with what the builder needs to price the job. The page is under 5 KB to download.',
    },
  },
  {
    slug: 'demo-cafe',
    title: 'Saltbush Cafe',
    role: 'Design & build',
    year: '2026',
    description: 'A menu and table-booking website for a neighbourhood cafe in Sydney.',
    image: '/images/projects/demo-cafe.webp',
    liveUrl: '/demos/cafe/',
    note: 'Demo, fictional cafe',
    caseStudy: {
      problem:
        'Cafe menus are often a PDF or an Instagram photo that is hard to read on a phone and invisible to Google.',
      built:
        'The menu as real text with prices and dietary tags, a catering offer, table bookings, and opening hours on the first screen.',
      result:
        'Customers can read the menu and book a table in under a minute. The page is under 5 KB to download.',
    },
  },
  {
    slug: 'arsipia',
    title: 'Arsipia',
    role: 'Developer, team of 3',
    year: '2026',
    description:
      'Automation on top of Google Drive that keeps files tidy and keeps knowledge with the team when people leave. Built for offices, startups and campuses.',
    image: '/images/projects/arsipia.webp',
    liveUrl: 'https://arsipia.netlify.app/',
    note: 'Site in Indonesian',
    caseStudy: {
      problem:
        'Shared Google Drive folders get messy, and when someone leaves a team their files and know-how often leave with them.',
      built:
        'An automation layer on top of Google Drive that keeps files tidy and keeps knowledge with the team, built with a team of 3.',
      result:
        'A live product site, shaped by our own market and customer-journey research for an entrepreneurship course.',
    },
  },
  {
    slug: 'photobooth',
    title: 'Photobooth',
    role: 'Developer & Designer',
    year: '2026',
    description:
      "A browser photobooth for a client's event. Guests take their photos on the spot and every photo uploads automatically.",
    image: '/images/projects/photobooth.webp',
    liveUrl: 'https://photobooth-webapp.netlify.app/',
    note: 'Site in Indonesian',
    caseStudy: {
      problem:
        'An event photobooth usually needs dedicated hardware and software, and guests wait to get their photos.',
      built:
        'A photobooth that runs in the browser: a kiosk page with camera, preview and a QR code, plus an admin panel for sessions and the print queue. Photos go to Google Drive through Google Apps Script.',
      result:
        "Used at a client's event: every photo uploaded automatically and guests got theirs by scanning a QR code.",
    },
  },
  {
    slug: 'harmoni-clothing',
    title: 'Harmoni Clothing',
    role: 'Developer & Designer, demo stage',
    year: '2026',
    description:
      'An online store for custom clothing with no minimum order, for creators, brands and communities.',
    image: '/images/projects/harmoni-clothing.webp',
    liveUrl: 'https://harmoniclothing.com/',
    note: 'Site in Indonesian',
    caseStudy: {
      problem:
        'Custom clothing makers usually ask for large minimum orders, which shuts out small creators and communities.',
      built:
        'A print-on-demand store and design marketplace with no minimum order, online payment (Midtrans) and shipping rates (Biteship), in Indonesian and English. Laravel API with a Next.js front end.',
      result:
        'A working demo with checkout, payment and shipping, covered by 232 automated backend tests.',
    },
  },
  {
    slug: 'belajar-aljabar-linear',
    title: 'Belajar Aljabar Linear',
    role: 'Design & build',
    year: '2026',
    description: 'A game-style website for learning linear algebra in Bahasa Indonesia.',
    image: '/images/projects/belajar-aljabar-linear.webp',
    liveUrl: 'https://belajar-aljabar-linear.pages.dev',
    note: 'Site in Indonesian',
    caseStudy: {
      problem:
        'Linear algebra is a first-year course many students struggle with, and most material is dry slides or English-only textbooks.',
      built:
        '21 lessons across 7 chapters with quick checks, plus an adventure mode of 66 missions where students help pixel-art villagers by writing row operations and computing matrices, guided by a fox mascot named Vektor. XP, levels and streaks are saved in the browser, so there is no server or account.',
      result:
        'Page changes slide without a loading pause, the site works on phones with a bottom tab bar, and sound effects and a theme song are generated in code with no audio files. A 60-page PDF of lessons, exercises and answers is built from the same content.',
    },
  },
  {
    slug: 'rapi-rapi',
    title: 'rapi-rapi',
    role: 'Design & build',
    year: '2026',
    description:
      'An Android app for clearing out a phone gallery of about 36,000 photos, one swipe at a time.',
    image: '/images/projects/rapi-rapi.webp',
    liveUrl: null,
    note: 'Android app',
    download: {
      href: '/downloads/rapi-rapi-v1.0.apk',
      label: 'Download APK (v1.0, 3 MB, Android 11+)',
    },
    caseStudy: {
      problem:
        'Years of photos pile up on a phone, and going through tens of thousands of them in the stock gallery is slow enough that nobody does it.',
      built:
        'A Kotlin and Jetpack Compose app where each photo is a card: swipe to keep, queue for deletion or like, and undo the last move. A gallery view adds filters, sorting and date groups.',
      result:
        'Nothing is deleted while swiping. Photos only leave the phone after you review the delete queue and confirm it, and that step is permanent.',
    },
  },
]
