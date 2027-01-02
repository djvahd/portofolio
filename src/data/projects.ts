import type { Text } from '../types'

export type Category = 'business' | 'product' | 'mobile'

export interface Project {
  slug: string
  category: Category
  title: string
  role: Text
  year: string
  description: Text
  image: string
  liveUrl: string | null
  note: Text | null
  download?: { href: string; label: Text }
  caseStudy: { problem: Text; built: Text; result: Text } | null
}

export const categories: { id: Category; title: Text }[] = [
  { id: 'business', title: { en: 'Websites for business', id: 'Web untuk bisnis' } },
  { id: 'product', title: { en: 'Products', id: 'Produk' } },
  { id: 'mobile', title: { en: 'Mobile apps', id: 'Aplikasi mobile' } },
]

/** Grouped by category; real work always comes before the demos. */
export const projects: Project[] = [
  {
    slug: 'photobooth',
    category: 'business',
    title: 'Photobooth',
    role: {
      en: 'Developer & Designer',
      id: 'Developer & Designer',
    },
    year: '2026',
    description: {
      en: "A browser photobooth for a client's event. Guests take their photos on the spot and every photo uploads automatically.",
      id: 'Photobooth di browser untuk acara klien. Tamu berfoto di tempat dan setiap foto terunggah otomatis.',
    },
    image: '/images/projects/photobooth.webp',
    liveUrl: 'https://photobooth-webapp.pages.dev/',
    note: {
      en: 'Site in Indonesian',
      id: 'Situs berbahasa Indonesia',
    },
    caseStudy: {
      problem: {
        en: 'An event photobooth usually needs dedicated hardware and software, and guests wait to get their photos.',
        id: 'Photobooth di acara biasanya butuh alat dan software khusus, dan tamu harus menunggu fotonya.',
      },
      built: {
        en: 'A photobooth that runs in the browser: a kiosk page with camera, preview and a QR code, plus an admin panel for sessions and the print queue. Photos go to Google Drive through Google Apps Script.',
        id: 'Photobooth yang berjalan di browser: halaman kios dengan kamera, pratinjau, dan kode QR, plus panel admin untuk sesi dan antrean cetak. Foto masuk ke Google Drive lewat Google Apps Script.',
      },
      result: {
        en: "Used at a client's event: every photo uploaded automatically and guests got theirs by scanning a QR code.",
        id: 'Dipakai di acara klien: setiap foto terunggah otomatis dan tamu mengambil fotonya dengan memindai kode QR.',
      },
    },
  },
  {
    slug: 'harmoni-clothing',
    category: 'business',
    title: 'Harmoni Clothing',
    role: {
      en: 'Developer & Designer, demo stage',
      id: 'Developer & Designer, tahap demo',
    },
    year: '2026',
    description: {
      en: 'An online store for custom clothing with no minimum order, for creators, brands and communities.',
      id: 'Toko online pakaian custom tanpa minimum order, untuk kreator, brand, dan komunitas.',
    },
    image: '/images/projects/harmoni-clothing.webp',
    liveUrl: 'https://harmoniclothing.com/',
    note: {
      en: 'Demo stage, site in Indonesian',
      id: 'Tahap demo, situs berbahasa Indonesia',
    },
    caseStudy: {
      problem: {
        en: 'Custom clothing makers usually ask for large minimum orders, which shuts out small creators and communities.',
        id: 'Pembuat pakaian custom biasanya meminta minimum order yang besar, sehingga kreator kecil dan komunitas tidak bisa ikut memesan.',
      },
      built: {
        en: 'A print-on-demand store and design marketplace with no minimum order, online payment (Midtrans) and shipping rates (Biteship), in Indonesian and English. Laravel API with a Next.js front end.',
        id: 'Toko print-on-demand dan marketplace desain tanpa minimum order, dengan pembayaran online (Midtrans) dan ongkos kirim (Biteship), dalam bahasa Indonesia dan Inggris. API Laravel dengan tampilan Next.js.',
      },
      result: {
        en: 'A working demo with checkout, payment and shipping, covered by 232 automated backend tests.',
        id: 'Demo yang berfungsi lengkap dengan checkout, pembayaran, dan pengiriman, dijaga 232 tes backend otomatis.',
      },
    },
  },
  {
    slug: 'demo-physio',
    category: 'business',
    title: 'Brightmove Physio',
    role: {
      en: 'Design & build',
      id: 'Desain & pengembangan',
    },
    year: '2026',
    description: {
      en: 'A booking-first website for a physiotherapy clinic in Perth.',
      id: 'Website klinik fisioterapi di Perth yang mengutamakan pemesanan jadwal.',
    },
    image: '/images/projects/demo-physio.webp',
    liveUrl: '/demos/physio/',
    note: {
      en: 'Demo, fictional clinic',
      id: 'Demo, klinik fiktif',
    },
    caseStudy: {
      problem: {
        en: 'Clinic sites often hide the phone number and make new patients call during work hours to book.',
        id: 'Website klinik sering menyembunyikan nomor telepon, dan pasien baru harus menelepon di jam kerja untuk membuat janji.',
      },
      built: {
        en: 'One page with treatments and prices, health-fund details, the next free times, a one-minute booking request and a call button that stays on screen on phones.',
        id: 'Satu halaman berisi layanan dan harga, info asuransi kesehatan, jadwal kosong berikutnya, permintaan janji dalam satu menit, dan tombol telepon yang selalu terlihat di HP.',
      },
      result: {
        en: 'The whole page is under 5 KB to download, with no images, fonts or libraries to wait for.',
        id: 'Seluruh halaman berukuran di bawah 5 KB, tanpa gambar, font, atau library yang harus ditunggu.',
      },
    },
  },
  {
    slug: 'demo-renovations',
    category: 'business',
    title: 'Tallwood Renovations',
    role: {
      en: 'Design & build',
      id: 'Desain & pengembangan',
    },
    year: '2026',
    description: {
      en: 'A quote-request website for a kitchen and bathroom renovator in Brisbane.',
      id: 'Website permintaan penawaran untuk jasa renovasi dapur dan kamar mandi di Brisbane.',
    },
    image: '/images/projects/demo-renovations.webp',
    liveUrl: '/demos/renovations/',
    note: {
      en: 'Demo, fictional builder',
      id: 'Demo, kontraktor fiktif',
    },
    caseStudy: {
      problem: {
        en: 'Homeowners contact three or four builders and go with the one that looks trustworthy and talks price first.',
        id: 'Pemilik rumah menghubungi tiga atau empat kontraktor, lalu memilih yang terlihat tepercaya dan paling dulu membahas harga.',
      },
      built: {
        en: "Services with 'from' prices, a four-step process, recent jobs, service areas and a quote form that asks for suburb, job type and budget up front.",
        id: "Layanan dengan harga 'mulai dari', proses empat langkah, pekerjaan terbaru, area layanan, dan form penawaran yang langsung menanyakan lokasi, jenis pekerjaan, dan anggaran.",
      },
      result: {
        en: 'Every quote request arrives with what the builder needs to price the job. The page is under 5 KB to download.',
        id: 'Setiap permintaan datang dengan informasi yang dibutuhkan kontraktor untuk menghitung harga. Halamannya di bawah 5 KB.',
      },
    },
  },
  {
    slug: 'demo-cafe',
    category: 'business',
    title: 'Saltbush Cafe',
    role: {
      en: 'Design & build',
      id: 'Desain & pengembangan',
    },
    year: '2026',
    description: {
      en: 'A menu and table-booking website for a neighbourhood cafe in Sydney.',
      id: 'Website menu dan reservasi meja untuk kafe lingkungan di Sydney.',
    },
    image: '/images/projects/demo-cafe.webp',
    liveUrl: '/demos/cafe/',
    note: {
      en: 'Demo, fictional cafe',
      id: 'Demo, kafe fiktif',
    },
    caseStudy: {
      problem: {
        en: 'Cafe menus are often a PDF or an Instagram photo that is hard to read on a phone and invisible to Google.',
        id: 'Menu kafe sering berupa PDF atau foto Instagram yang sulit dibaca di HP dan tidak terbaca Google.',
      },
      built: {
        en: 'The menu as real text with prices and dietary tags, a catering offer, table bookings, and opening hours on the first screen.',
        id: 'Menu berupa teks asli dengan harga dan label diet, penawaran katering, reservasi meja, dan jam buka di layar pertama.',
      },
      result: {
        en: 'Customers can read the menu and book a table in under a minute. The page is under 5 KB to download.',
        id: 'Pelanggan bisa membaca menu dan memesan meja dalam waktu kurang dari satu menit. Halamannya di bawah 5 KB.',
      },
    },
  },
  {
    slug: 'arsipia',
    category: 'product',
    title: 'Arsipia',
    role: {
      en: 'Developer, team of 3',
      id: 'Developer, tim 3 orang',
    },
    year: '2026',
    description: {
      en: 'Automation on top of Google Drive that keeps files tidy and keeps knowledge with the team when people leave. Built for offices, startups and campuses.',
      id: 'Otomasi di atas Google Drive yang menjaga berkas tetap rapi dan pengetahuan tetap di tim saat anggotanya berganti. Untuk kantor, startup, dan kampus.',
    },
    image: '/images/projects/arsipia.webp',
    liveUrl: 'https://arsipia.netlify.app/',
    note: {
      en: 'Site in Indonesian',
      id: 'Situs berbahasa Indonesia',
    },
    caseStudy: {
      problem: {
        en: 'Shared Google Drive folders get messy, and when someone leaves a team their files and know-how often leave with them.',
        id: 'Folder Google Drive bersama gampang berantakan. Saat seseorang keluar dari tim, berkas dan pengetahuannya sering ikut hilang.',
      },
      built: {
        en: 'An automation layer on top of Google Drive that keeps files tidy and keeps knowledge with the team, built with a team of 3.',
        id: 'Lapisan otomasi di atas Google Drive yang merapikan berkas dan menyimpan pengetahuan di dalam tim, dibuat bertiga.',
      },
      result: {
        en: 'A live product site, shaped by our own market and customer-journey research for an entrepreneurship course.',
        id: 'Situs produk yang sudah online, dibentuk dari riset pasar dan perjalanan pelanggan kami sendiri untuk mata kuliah kewirausahaan.',
      },
    },
  },
  {
    slug: 'belajar-aljabar-linear',
    category: 'product',
    title: 'Belajar Aljabar Linear',
    role: {
      en: 'Design & build',
      id: 'Desain & pengembangan',
    },
    year: '2026',
    description: {
      en: 'A game-style website for learning linear algebra in Bahasa Indonesia.',
      id: 'Website bergaya gim untuk belajar aljabar linear dalam bahasa Indonesia.',
    },
    image: '/images/projects/belajar-aljabar-linear.webp',
    liveUrl: 'https://belajar-aljabar-linear.pages.dev',
    note: {
      en: 'Site in Indonesian',
      id: 'Situs berbahasa Indonesia',
    },
    caseStudy: {
      problem: {
        en: 'Linear algebra is a first-year course many students struggle with, and most material is dry slides or English-only textbooks.',
        id: 'Aljabar linear adalah mata kuliah tahun pertama yang terasa sulit bagi banyak mahasiswa, dan materinya kebanyakan berupa slide kering atau buku berbahasa Inggris.',
      },
      built: {
        en: '21 lessons across 7 chapters with quick checks, plus an adventure mode of 66 missions where students help pixel-art villagers by writing row operations and computing matrices, guided by a fox mascot named Vektor. XP, levels and streaks are saved in the browser, so there is no server or account.',
        id: '21 pelajaran dalam 7 bab dengan kuis singkat, plus mode petualangan 66 misi: pemain membantu warga desa pixel-art dengan menulis operasi baris dan menghitung matriks, dipandu rubah bernama Vektor. XP, level, dan streak tersimpan di browser, jadi tidak perlu server atau akun.',
      },
      result: {
        en: 'Page changes slide without a loading pause, the site works on phones with a bottom tab bar, and sound effects and a theme song are generated in code with no audio files. A 60-page PDF of lessons, exercises and answers is built from the same content.',
        id: 'Pindah halaman tanpa jeda memuat, nyaman di HP dengan tab di bawah layar, serta efek suara dan lagu tema yang dibuat dengan kode tanpa berkas audio. PDF 60 halaman berisi materi, latihan, dan jawaban dibuat dari isi yang sama.',
      },
    },
  },
  {
    slug: 'rapi-rapi',
    category: 'mobile',
    title: 'rapi-rapi',
    role: {
      en: 'Design & build',
      id: 'Desain & pengembangan',
    },
    year: '2026',
    description: {
      en: 'An Android app for clearing out a phone gallery of about 36,000 photos, one swipe at a time.',
      id: 'Aplikasi Android untuk merapikan galeri HP berisi sekitar 36.000 foto, satu geseran demi satu geseran.',
    },
    image: '/images/projects/rapi-rapi.webp',
    liveUrl: null,
    note: {
      en: 'Android app',
      id: 'Aplikasi Android',
    },
    download: {
      href: '/downloads/rapi-rapi-v1.0.apk',
      label: {
        en: 'Download APK (v1.0, 3 MB, Android 11+)',
        id: 'Unduh APK (v1.0, 3 MB, Android 11+)',
      },
    },
    caseStudy: {
      problem: {
        en: 'Years of photos pile up on a phone, and going through tens of thousands of them in the stock gallery is slow enough that nobody does it.',
        id: 'Foto bertahun-tahun menumpuk di HP. Memeriksa puluhan ribu foto di galeri bawaan begitu lambat sampai tidak ada yang melakukannya.',
      },
      built: {
        en: 'A Kotlin and Jetpack Compose app where each photo is a card: swipe to keep, queue for deletion or like, and undo the last move. A gallery view adds filters, sorting and date groups.',
        id: 'Aplikasi Kotlin dan Jetpack Compose yang menampilkan tiap foto sebagai kartu: geser untuk menyimpan, mengantrekan untuk dihapus, atau menyukai, dan bisa membatalkan langkah terakhir. Tampilan galeri menambahkan filter, urutan, dan grup tanggal.',
      },
      result: {
        en: 'Nothing is deleted while swiping. Photos only leave the phone after you review the delete queue and confirm it, and that step is permanent.',
        id: 'Tidak ada yang terhapus saat menggeser. Foto baru hilang dari HP setelah antrean hapus diperiksa dan dikonfirmasi, dan langkah itu permanen.',
      },
    },
  },
]
