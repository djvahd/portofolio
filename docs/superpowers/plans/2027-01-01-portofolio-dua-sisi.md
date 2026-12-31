# Rencana: Portofolio Dua Sisi

Tanggal: 1 Januari 2027 · Pemilik: Adriel · Repo: https://github.com/djvahd/portofolio
Status: **rencana, belum ada kode yang diubah**

## Cara melanjutkan di laptop lain

```
git clone https://github.com/djvahd/portofolio
cd portofolio
git switch fitur/dua-sisi
npm ci
npm run dev
```

Butuh Git dan Node 20 (lihat `.node-version`). Tes: `npm test`. Build: `npm run build`.

Lalu buka Claude Code di folder itu dan kirim:

> Baca docs/superpowers/plans/2027-01-01-portofolio-dua-sisi.md, lalu kerjakan Tahap 1 saja. Tunjukkan hasilnya ke aku sebelum lanjut ke tahap berikutnya.

Kerjakan di branch `fitur/dua-sisi`, bukan `master`, supaya web yang online tidak ikut berubah.

---

## 1. Konsep

**Satu halaman, dua sisi dari orang yang sama.**

- **Sisi fun → klien.** Pertanyaannya: "Bisa bikin web keren buat bisnisku?"
- **Sisi formal → recruiter.** Pertanyaannya: "Orang ini cocok untuk posisi ini?"

Alurnya:

1. Hero terbelah dua: kiri foto berjas, kanan karakter ilustrasi. Sisi yang ditunjuk kursor melebar (laptop), atau garis batasnya digeser dengan jari (HP).
2. Klik satu sisi, sisi itu menyapu layar, lalu isi halaman di bawahnya mengikuti sisi itu.
3. Kalau langsung scroll tanpa memilih, otomatis masuk ke sisi fun.
4. Tombol kecil di pojok (setengah jas, setengah karakter) membalik sisi kapan saja. Pengunjung tetap di bagian yang sama.
5. Link langsung untuk recruiter: `/?sisi=formal`. Untuk klien: `/?sisi=fun`.

Yang berganti adalah **isi dan gaya**, bukan cuma warna.

## 2. Status keputusan

| Hal | Status |
|---|---|
| Fun untuk klien, formal untuk recruiter | Diputuskan Adriel |
| Semua alat gratis | Diputuskan Adriel |
| Isi tiap bagian mengikuti referensi | Diputuskan Adriel |
| Satu halaman dua sisi, bukan dua alamat | Ide Adriel, detailnya usulan Claude |
| Scroll tanpa memilih = masuk fun | Usulan |
| Versi 2D dulu, Three.js menyusul khusus di hero | Usulan, belum dijawab |
| Karakter ilustrasi garis hitam-putih | Usulan, belum dijawab (pilihan lain: kartun 3D, foto santai + stiker) |
| Warna neon untuk sisi fun | Belum dipilih |
| Tombol dark/light dihapus, diganti tombol sisi | Usulan, belum dibahas |

Yang belum dijawab tidak menghalangi Tahap 1. Pakai usulannya, lalu minta Adriel menilai dari hasil yang terlihat.

## 3. Referensi

| Referensi | Yang diambil |
|---|---|
| https://landonorris.com | Efek mask di hero, transisi halaman, tanda tangan yang tergambar saat scroll |
| https://youtu.be/HzL65tTeANs (Syntax) | Penjelasan teknik Lando: depth map, mask, Lenis, animasi hanya lewat `transform` |
| https://cv-monecruz.vercel.app (Naufal, dari reel DhUZBe8BoKv) | Karakter ilustrasi, kata raksasa di belakangnya, kolase foto, galeri geser, daftar isi proyek, satu warna neon |
| https://kenzakarly.com (dari reel Dgeh96SvxqI) | Seluruh rasa sisi formal: grid blok, kartu ID, CV rapi, meja kerja yang bisa diklik, "let's talk" |
| Reel DhcHaC1zo5- (ux_by_ayush) | Kata raksasa di belakang foto yang berganti huruf demi huruf. **Harus ada.** Videonya rusak saat dibuka, jadi baru terlihat cover dan caption |
| https://about.senbuzy.com | Kamera zoom ke karakter, tiap stiker adalah satu bab |
| https://codeofsagar.in | Satu karakter menyambungkan semua adegan, layanan dan proses kerja |
| Reel DVd4x-XDW15 | Membuat mask Lando di Framer. Idenya dipakai, Framer-nya tidak |
| https://www.avivashishta.com/blog/github-profile-readme-animated-svg-cards | Kartu SVG animasi untuk README GitHub (Tahap 5) |
| Reel Dhemq3aP_N3 | Promosi skill LinkedIn, tidak dipakai di web |

**Aturan:** ambil ide dan susunannya saja. Gambar, kalimat, dan warna dibuat sendiri supaya tidak jadi tiruan.

## 4. Isi halaman

Urutan bagian sama di kedua sisi supaya tombol balik berfungsi.

| Bagian (`id`) | Sisi fun | Sisi formal |
|---|---|---|
| Hero (`top`) | Karakter di depan kata raksasa DEVELOPER → DESIGNER, lalu kolase foto kegiatan | Foto berjas, nama, grid blok tenang |
| Tentang (`about`) | Zoom ke karakter, tiap stiker membuka satu bab | Kartu ID yang bisa diayun dan dibalik, profil, pendidikan |
| Perjalanan (`journey`) | Galeri foto OSIS, FKO, dan event yang bergeser ke samping | Daftar pengalaman, kepemimpinan, dan prestasi |
| Proyek (`work`) | Daftar isi per kategori, tiap proyek punya adegan kecil | Meja kerja yang bendanya bisa diklik + tombol "lihat semua" |
| Keahlian (`skills`) | Layanan dan proses: dengar, rancang, bangun, rilis | Ikon keahlian per kelompok: web, pemrograman & data, desain, multimedia |
| Kontak (`contact`) | Kalimat santai buatan sendiri + form, karakter melambai | "Let's talk", Download CV, email, LinkedIn |

### Sketsa

Sketsa ini menunjukkan **susunan dan ide**, bukan desain akhir. Karakter, font, dan warna kuning masih sementara. Link di bawah tiap sketsa menunjukkan contoh aslinya.

**Hero**

![Tiga adegan hero: terbelah dua, sisi yang ditunjuk melebar, lalu satu sisi memenuhi layar](../assets/dua-sisi/1-hero.svg)

Lihat aslinya: [landonorris.com](https://landonorris.com), gerakkan kursor di wajahnya. [Naufal](https://cv-monecruz.vercel.app), kata raksasa di belakang karakter dan kolase foto saat mulai scroll. [Reel ux_by_ayush](https://www.instagram.com/reel/DhcHaC1zo5-/), kata yang berganti.

**Tentang**

![Tentang: zoom ke wajah dengan stiker di sisi fun, kartu ID dan profil di sisi formal](../assets/dua-sisi/2-tentang.svg)

Lihat aslinya: [Senbuzy](https://about.senbuzy.com), scroll pelan dari awal. [Kenza](https://kenzakarly.com), bagian 01 about, tarik dan klik kartunya.

**Perjalanan**

![Perjalanan: galeri foto yang bergeser di sisi fun, daftar pengalaman di sisi formal](../assets/dua-sisi/3-perjalanan.svg)

Lihat aslinya: [Naufal](https://cv-monecruz.vercel.app), galeri prestasi tepat setelah hero. [Kenza](https://kenzakarly.com), kolom Experience.

**Proyek**

![Proyek: daftar isi dan adegan swipe di sisi fun, meja kerja di sisi formal](../assets/dua-sisi/4-proyek.svg)

Lihat aslinya: [Naufal](https://cv-monecruz.vercel.app), Table of Contents lalu Mobile Apps. [Kenza](https://kenzakarly.com/#work), arahkan kursor ke benda di meja.

**Keahlian**

![Keahlian: empat langkah kerja di sisi fun, daftar keahlian per kelompok di sisi formal](../assets/dua-sisi/5-keahlian.svg)

Lihat aslinya: [Code of Sagar](https://codeofsagar.in), bagian layanan dan cara kerja. [Kenza](https://kenzakarly.com), ikon software di bawah profil.

**Kontak**

![Kontak: karakter melambai dan form di sisi fun, tombol CV di sisi formal](../assets/dua-sisi/6-kontak.svg)

Lihat aslinya: [Naufal](https://cv-monecruz.vercel.app), bagian Thank You paling bawah. [Kenza](https://kenzakarly.com), bagian 03 contact.

### Bahan isi yang sudah ada

Sumber: `src/data/profile.ts`, `src/data/projects.ts`, dan CV di `public/cv/`.

- **Pendidikan:** Universitas Padjadjaran, S1 Ilmu Komputer, IPK 3,59 (2025–sekarang). SMAN 5 Magelang (2022–2025).
- **Pengalaman:** Full-stack web developer freelance (Jan 2026–sekarang).
- **Kepemimpinan:** Project Supervisor IFEST 2026 (4 divisi). Ketua OSIS SMAN 5 Magelang (45 anggota, 14 program kerja). Ketua Umum FKO Kota Magelang (40 anggota, 18 program kerja). Ketua Divisi Acara Kebaktian Pengucapan Syukur 2026 (sekitar 1.100 peserta).
- **Prestasi:** Finalis ICBC 2026. Lolos seleksi internal Unpad untuk GEMASTIK 2026 (Data Mining) dan PKM-K 2026.
- **Bahasa:** Indonesia, Inggris (C2, EF SET 85/100).

### Kategori proyek (sama di kedua sisi)

- **Web untuk bisnis:** Photobooth, Harmoni Clothing, lalu Brightmove Physio, Tallwood Renovations, Saltbush Cafe
- **Produk:** Arsipia, Belajar Aljabar Linear
- **Aplikasi mobile:** rapi-rapi

Karya asli selalu di atas demo. Tiga demo tetap diberi label "Demo, fictional ...".

### Aturan isi

- Jangan mengarang testimoni, angka, atau klien. Bagian testimoni ditunda sampai ada ulasan asli. Klien Photobooth bisa dimintai lebih dulu.
- Di sisi fun, tombol kontak selalu terlihat, supaya klien yang asyik bermain tetap tahu cara menghubungi.
- Bahasa web tetap Inggris seperti sekarang, kecuali Adriel meminta lain.
- Kejutan kecil: Vektor si rubah dari Belajar Aljabar Linear mengintip kalau pengunjung diam agak lama.

## 5. Teknis

### Kondisi sekarang

React 18, TypeScript, Vite, Tailwind 3, Framer Motion 11, Vitest. Di-host di Cloudflare Pages (`wrangler.jsonc`). Alamat: `adrielharjanto.is-a.dev` dan `adriel-portofolio.pages.dev`.

### Alat

- **Tambah:** GSAP + ScrollTrigger untuk adegan yang terikat scroll.
- **Pertahankan:** Framer Motion selama komponen lama masih memakainya. Jangan sampai dua library menggerakkan elemen yang sama.
- **Nanti, opsional:** Lenis untuk scroll halus, Three.js khusus di hero (Tahap 4).

### Yang dipakai ulang

| File | Pemakaian |
|---|---|
| `src/hooks/useSmoothMouse.ts` | Bentuk cair (`blobD`, `ribbonD`) dan cara melacak kursor |
| `src/hooks/useInteractive.ts` | Cek kursor presisi dan reduced motion |
| `src/components/ScrollStage.tsx` | `Signature` yang tergambar saat scroll; `SIGNATURE_PATH` masih coretan sementara |
| `src/components/EnquiryForm.tsx` | Form kontak, dipakai apa adanya |
| `src/data/*` | Semua teks |

### Struktur baru

```
src/
  hooks/useSide.ts            membaca dan menyimpan sisi: 'fun' | 'formal'
  components/SplitHero.tsx    hero terbelah
  components/SideToggle.tsx   tombol balik di pojok
  sides/fun/                  AboutFun, JourneyFun, WorkFun, SkillsFun, ContactFun
  sides/formal/               AboutFormal, JourneyFormal, WorkFormal, SkillsFormal, ContactFormal
  data/journey.ts             pengalaman, kepemimpinan, prestasi
  data/services.ts            layanan dan proses kerja
```

- `useSide`: nilai awal dari `?sisi=`. Kalau tidak ada atau nilainya salah, hero terbelah tampil dan isi di bawahnya fun. Saat sisi berganti, perbarui alamat dengan `history.replaceState`.
- Kalau `?sisi=` ada, lewati hero terbelah dan langsung tampilkan hero sisi itu.
- Tiap sisi dimuat dengan `React.lazy`, jadi pengunjung tidak mengunduh sisi yang tidak dilihat.
- Warna per sisi memakai `data-side="fun|formal"` di `<html>`, dengan token di `tokens.css`. Awal: formal memakai krem `#f6f4ef`, tinta `#161616`, aksen terakota `#c2562b` yang sudah ada.
- Tambah kolom `category: 'business' | 'product' | 'mobile'` di `Project`.
- Saat sisi dibalik: catat bagian yang sedang dilihat, ganti isi, lalu scroll ke `id` yang sama.

### Hero terbelah

- Dua lapisan dengan ukuran dan posisi yang persis sama. Lapisan atas dipotong dengan `clip-path` mengikuti posisi batas.
- Foto: `public/images/hero-cutout.webp`, rasio 900 × 1137. **Karakter harus memakai kanvas yang sama**, dengan mata, dagu, dan bahu di posisi yang sama. Kalau meleset, ilusinya rusak.
- Laptop: sisi yang ditunjuk kursor melebar, jadi batas bergerak **berlawanan** arah kursor. Kursor ke kanan, sisi fun membesar. Gerakannya halus dengan easing.
- HP: batas mengikuti jari dan digeser dengan jari secara horizontal; scroll vertikal harus tetap jalan (`touch-action: pan-y`).
- Keyboard: dua sisi berupa link atau tombol sungguhan dengan label jelas.
- Reduced motion: batas diam di tengah, pergantian sisi tanpa sapuan.
- Efek geser hanya di hero. Bagian lain cukup berganti dengan sapuan singkat.

### Performa

- Animasikan `transform`, `opacity`, dan `clip-path` saja. Hindari blur dan bayangan besar yang bergerak.
- Gambar berupa WebP. Foto galeri dimuat saat mendekati layar.
- Target Lighthouse di HP: Performance minimal 85, Accessibility minimal 95.

### Tes yang akan ikut berubah

- `src/data/data.test.ts`: mengunci urutan proyek; ubah ke urutan baru.
- `src/seo.test.ts`: mengharuskan gambar preload dipakai di `Hero.tsx`; arahkan ke `SplitHero.tsx`.
- `Hero*.test.tsx`, `Nav.test.tsx`, `ThemeToggle.test.tsx`, `App.test.tsx`: sesuaikan dengan komponen yang diganti.
- Tes baru: `useSide` (dari URL, nilai salah, saat dibalik), dan semua proyek muncul tepat satu kali di tiap sisi.

## 6. Tahapan

### Tahap 0: perbaikan kecil
- [ ] Ganti link Photobooth yang mati (404) dari `photobooth-webapp.netlify.app` ke `photobooth-webapp.pages.dev` di `src/data/projects.ts`.
- [ ] Ganti link yang sama di README profil GitHub (`djvahd/djvahd`) dan di kedua CV (`public/cv/`, versi Inggris dan Indonesia).

### Tahap 1: prototipe hero (mulai dari sini)
- [ ] `SplitHero` dengan foto asli dan **karakter sementara** di kanvas yang sama.
- [ ] Sisi yang ditunjuk kursor melebar; di HP batas digeser dengan jari.
- [ ] Klik sisi → sapuan → `useSide` dan alamat berubah.
- [ ] Kata raksasa DEVELOPER → DESIGNER di belakang karakter.
- [ ] Di bawahnya, tiap sisi cukup berisi satu bagian contoh dengan warnanya.

**Selesai jika:** jalan di laptop dan HP asli, `npm test` dan `npm run build` lolos, dan Adriel sudah melihatnya serta memutuskan gaya karakter dan warna neon.

### Tahap 2: sisi fun
- [ ] Karakter final menggantikan yang sementara.
- [ ] Tentang, Perjalanan, Proyek, Keahlian, Kontak sesuai tabel di bagian 4.
- [ ] Zoom stiker memakai gambar 2D besar.

**Selesai jika:** klien bisa sampai ke form dari bagian mana pun dengan satu klik, dan form terkirim.

### Tahap 3: sisi formal
- [ ] Bagian yang sama versi formal, meja kerja sebagai ilustrasi 2D SVG.
- [ ] `SideToggle` membalik sisi tanpa kehilangan posisi.

**Selesai jika:** `/?sisi=formal` langsung terbuka di sisi formal dan CV bisa diunduh dalam satu klik.

### Tahap 4: poles
- [ ] Tanda tangan asli menggantikan `SIGNATURE_PATH`.
- [ ] Putuskan apakah hero dinaikkan ke Three.js (depth map dan mask cair). HP lemah tetap mendapat versi 2D.
- [ ] Perbarui judul, deskripsi, gambar Open Graph, dan alamat canonical. Canonical sekarang masih `adriel-portofolio.pages.dev`.
- [ ] Cek Lighthouse, keyboard, dan reduced motion.

### Tahap 5: README GitHub
- [ ] Kartu SVG animasi dengan gaya yang sama, digambar ulang tiap hari oleh GitHub Action.

## 7. Bahan dari Adriel

| Bahan | Dibutuhkan di |
|---|---|
| Pilihan gaya karakter dan warna neon | Akhir Tahap 1 |
| Foto santai menghadap depan, sudut dan jarak sama seperti foto berjas | Tahap 2, acuan karakter |
| Foto kegiatan: OSIS, FKO, IFEST, event Photobooth. Minta izin orang yang terlihat jelas | Tahap 2 |
| Tanda tangan di kertas putih | Tahap 4 |
| Ulasan asli dari klien, kalau ada | Kapan saja |

## 8. Risiko

- **Karakter tidak pas dengan foto.** Karena itu hero diuji lebih dulu, sebelum bagian lain dibuat.
- **Pekerjaan jadi dua kali lipat.** Tiap bagian punya dua versi. Selesaikan fun dulu, baru formal.
- **Berat di HP.** Muat per sisi, dan tes di HP asli pada setiap tahap.
- **Google hanya melihat satu judul** untuk dua audiens. Recruiter diarahkan lewat link `/?sisi=formal` di CV dan LinkedIn.
