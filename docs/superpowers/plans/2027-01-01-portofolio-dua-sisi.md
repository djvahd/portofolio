# Rencana: Portofolio Dua Sisi

Tanggal: 1 Januari 2027 · Pemilik: Adriel · Repo: https://github.com/djvahd/portofolio
Status: **sistem desain disetujui, hero belum dibuat** (diperbarui 1 Januari 2027)

Sistem desain: https://claude.ai/artifact/3uWPWZ4GTghGmiFERuu5vF (privat, buka dengan akun Claude Adriel). Kalau rencana ini dan sistem desain berbeda, sistem desain yang diikuti.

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

1. Hero satu layar penuh. **Developer berjas tampil dulu**, dengan kata raksasa "Developer" di belakangnya.
2. Bentuk cair mengikuti kursor dan membuka **Designer berjaket merah** di posisi yang sama. Di HP bentuknya bergerak sendiri dan mengikuti sentuhan.
3. **"Work with me"** (tombol utama, merah, kanan) masuk ke fun. **"Hire me"** (tombol kedua, kiri) masuk ke formal. Sisi yang dipilih menyapu layar dengan bentuk cair yang sama.
4. Kalau langsung scroll tanpa memilih, pengunjung masuk ke formal.
5. Tombol meja kerja di pojok atas membalik sisi kapan saja. Pengunjung tetap di bagian yang sama. Di sebelahnya ada pilihan bahasa EN / ID.
6. Link langsung: `/?sisi=fun` untuk klien, `/?sisi=formal` untuk recruiter. Bahasa bisa ditambahkan: `/?sisi=fun&bahasa=id`.

Yang berganti adalah **isi dan gaya**, bukan cuma warna.

## 2. Status keputusan

| Hal | Status |
|---|---|
| Fun untuk klien, formal untuk recruiter | Diputuskan Adriel |
| Semua alat gratis | Diputuskan Adriel |
| Isi tiap bagian mengikuti referensi | Diputuskan Adriel |
| Satu halaman dua sisi, bukan dua alamat | Diputuskan Adriel |
| Hero: Developer berjas dulu, bentuk cair membuka Designer berjaket merah | Diputuskan Adriel |
| "Work with me" jadi tombol utama | Diputuskan Adriel |
| Scroll tanpa memilih = masuk formal | Usulan Claude, sudah disampaikan |
| Warna: fun biru dan krem, formal abu, merah jaket di keduanya | Disetujui Adriel |
| Huruf: Anybody untuk judul, Instrument Sans untuk teks | Disetujui untuk sekarang, boleh diganti kalau ada yang lebih cocok |
| Tombol gelap/terang diganti tombol pindah sisi berupa meja kerja. Tidak ada mode gelap | Diputuskan Adriel |
| Proyek: kartu besar di fun, baris ringkas di formal, seperti referensi | Disetujui Adriel |
| Web dua bahasa, Inggris dan Indonesia | Diputuskan Adriel |
| Efek hero semirip mungkin dengan landonorris.com | Diputuskan Adriel |
| Caranya: WebGL dengan shader buatan sendiri, hanya di hero. Library Three.js tidak perlu karena tidak ada model 3D | Usulan Claude, sudah disampaikan |
| Urutan: hero, lalu sisi fun. Sisi formal sementara memakai isi web sekarang | Usulan Claude, sudah disampaikan |

## 3. Referensi

| Referensi | Yang diambil |
|---|---|
| https://landonorris.com | Efek mask di hero, transisi halaman, tanda tangan yang tergambar saat scroll |
| https://youtu.be/HzL65tTeANs (Syntax) | Penjelasan teknik Lando: depth map, mask, Lenis, animasi hanya lewat `transform` |
| https://youtu.be/3QQPXgkLV40 (Codegrid) | Cara kerja jejak cair: gambar jejak disimpan, dipudarkan tiap frame, lalu dipakai sebagai mask antara dua gambar. Shader-nya kita tulis sendiri |
| https://youtu.be/Jdc4AKQhP80 (Life of Gaurz) | Gambar kedalaman membuat wajah terasa 3D. Caranya tidak ditiru: file web Lando disalin, dan bekas bayangan wajahnya ikut terbawa |
| https://cv-monecruz.vercel.app (Naufal, dari reel DhUZBe8BoKv) | Karakter ilustrasi, kata raksasa di belakangnya, kolase foto, galeri geser, daftar isi proyek, satu warna neon |
| https://kenzakarly.com (dari reel Dgeh96SvxqI) | Seluruh rasa sisi formal: grid blok, kartu ID, CV rapi, meja kerja yang bisa diklik, "let's talk" |
| Reel DhcHaC1zo5- (ux_by_ayush) | Kata raksasa di belakang foto yang berganti huruf demi huruf. **Harus ada.** Videonya rusak saat dibuka, jadi baru terlihat cover dan caption |
| https://about.senbuzy.com | Kamera zoom ke karakter, tiap stiker adalah satu bab |
| https://codeofsagar.in | Satu karakter menyambungkan semua adegan, layanan dan proses kerja |
| Reel DVd4x-XDW15 | Membuat mask Lando di Framer. Idenya dipakai, Framer-nya tidak |
| Reel DexTHhNTeh0 (echo__builds) | Deretan gambar yang melengkung seperti pita saat digeser. Disetujui Adriel: dipakai di galeri foto Perjalanan sisi fun (Tahap 2). Opsional: kata besar yang samar di belakang daftar pengalaman |
| https://www.avivashishta.com/blog/github-profile-readme-animated-svg-cards | Kartu SVG animasi untuk README GitHub (Tahap 5) |
| Reel Dhemq3aP_N3 | Promosi skill LinkedIn, tidak dipakai di web |

**Aturan:** ambil ide dan susunannya saja. Gambar, kalimat, dan warna dibuat sendiri supaya tidak jadi tiruan.

## 4. Isi halaman

Urutan bagian sama di kedua sisi supaya tombol balik berfungsi.

| Bagian (`id`) | Sisi fun | Sisi formal |
|---|---|---|
| Hero (`top`) | Karakter jaket merah di depan kata "Designer", lalu kolase foto kegiatan | Foto berjas di depan kata "Developer", lalu grid blok tenang |
| Tentang (`about`) | Zoom ke karakter, tiap stiker membuka satu bab | Kartu ID yang bisa diayun dan dibalik, profil, pendidikan |
| Perjalanan (`journey`) | Galeri foto OSIS, FKO, dan event yang bergeser ke samping dan melengkung seperti pita | Daftar pengalaman, kepemimpinan, dan prestasi |
| Proyek (`work`) | Daftar isi per kategori, tiap proyek punya adegan kecil | Meja kerja yang bendanya bisa diklik + tombol "lihat semua" |
| Keahlian (`skills`) | Layanan dan proses: dengar, rancang, bangun, rilis | Ikon keahlian per kelompok: web, pemrograman & data, desain, multimedia |
| Kontak (`contact`) | Kalimat santai buatan sendiri + form, karakter melambai | "Let's talk", Download CV, email, LinkedIn |

### Sketsa

Sketsa ini menunjukkan **susunan dan ide**, bukan desain akhir. Orang di sketsa hanya penanda posisi, dan hurufnya bukan huruf asli. Tampilan yang benar ada di sistem desain. Link di bawah tiap sketsa menunjukkan contoh aslinya.

**Hero**

![Tiga adegan hero: Developer berjas tampil dulu, bentuk cair membuka Designer berjaket merah, lalu sisi yang dipilih menyapu layar](../assets/dua-sisi/1-hero.svg)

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
- Semua teks ada dalam bahasa Inggris dan Indonesia, ditulis ulang per bahasa, bukan diterjemahkan kata per kata. Teks Indonesia dikoreksi Adriel dulu.
- Bahasa Inggris memakai "I". Bahasa Indonesia memakai "aku" di fun dan "saya" di formal.
- Tidak diterjemahkan: Developer, Designer, Formal, Fun, dan nama proyek. "Work with me" jadi "Kerja bareng", "Hire me" jadi "Rekrut saya".
- Tombol unduh CV mengikuti bahasa.
- Kejutan kecil: Vektor si rubah dari Belajar Aljabar Linear mengintip kalau pengunjung diam agak lama.

## 5. Teknis

### Kondisi sekarang

React 18, TypeScript, Vite, Tailwind 3, Framer Motion 11, Vitest. Di-host di Cloudflare Pages (`wrangler.jsonc`). Alamat: `adrielharjanto.is-a.dev` dan `adriel-portofolio.pages.dev`.

### Alat

- **Sudah dipasang:** GSAP (dengan ScrollTrigger) untuk adegan yang terikat scroll dan sapuan pindah sisi.
- **Pertahankan:** Framer Motion selama komponen lama masih memakainya. Jangan sampai dua library menggerakkan elemen yang sama.
- **Nanti, opsional:** Lenis untuk scroll halus.
- **Hero:** WebGL langsung, dengan shader buatan sendiri. Three.js baru dipasang kalau nanti ada model 3D asli.

### Catatan skill dan alat

Dicek 1 Januari 2027. **Belum ada yang dipasang dari daftar ini.** Baca isi skill dulu sebelum memasang, karena skill adalah instruksi yang akan diikuti Claude.

**Sudah ada di Claude Code Adriel:** `gsap-skills` (resmi dari GSAP), `frontend-design`, `superpowers`, dan skill `design` untuk aksesibilitas dan teks.

| Kapan | Alat | Untuk apa | Catatan |
|---|---|---|---|
| Tahap 1 | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills), skill `shader-glsl` saja | Shader jejak cair dan transisi dua gambar | MIT |
| Tahap 1 | [Depth Anything V2](https://github.com/DepthAnything/Depth-Anything-V2), model **Small** | Gambar kedalaman dari kedua potret | Small berlisensi Apache-2.0. Base, Large, dan Giant hanya untuk nonkomersial, jadi jangan dipakai |
| Tahap 1 sampai 4 | [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Mengukur kelancaran animasi dan simulasi HP lambat | Dari tim Chrome DevTools. Tetap perlu tes di HP asli |
| Tahap 4 | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Lighthouse, aksesibilitas, SEO | MIT |
| Kalau butuh ide gerak | [tsogjavklann/awwwards-3d](https://github.com/tsogjavklann/awwwards-3d) | Bagian shader, transisi, dan kesalahan umum | MIT. Template-nya berisi benda 3D, jangan dipakai mentah |

**Hanya kalau nanti ada model 3D asli** (misalnya karakter jaket merah yang bisa berputar):

| Alat | Untuk apa | Catatan |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js), [react-three-fiber](https://github.com/pmndrs/react-three-fiber), [drei](https://github.com/pmndrs/drei) | Menampilkan model di web | MIT. Cek versi yang cocok dengan React 18 |
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | Panduan Three.js untuk Claude | MIT |
| [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | Satu gambar jadi model 3D | MIT. Butuh VRAM 24 GB, laptop ini punya 4 GB. Harus lewat layanan online, jadi gambar diunggah |
| [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) (dulu `blender-mcp`) | Merapikan model di Blender | GPL-3.0. Blender belum terpasang |

**Tidak dipakai:** unity-mcp, godot-mcp, build123d (keduanya), claude-skills (game), threejs-architecture-effects, spark, claude-image-generation, blender-skills, clay, image-to-3d-pipeline, dan Three.js-Claude-Skill-Package: untuk game, CAD, bangunan, atau kebutuhan yang sudah tertutup alat di atas. Hunyuan3D-2.1: lisensinya tidak berlaku di Uni Eropa, Inggris, dan Korea Selatan, dan butuh VRAM 10 sampai 29 GB.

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
  hooks/useSide.ts               sisi aktif: 'fun' | 'formal'
  hooks/useLanguage.ts           bahasa aktif: 'en' | 'id'
  components/LiquidHero.tsx      hero dengan bentuk cair
  components/SideSwitch.tsx      tombol meja kerja
  components/LanguageSwitch.tsx  pilihan EN / ID
  sides/fun/                     AboutFun, JourneyFun, WorkFun, SkillsFun, ContactFun
  sides/formal/                  AboutFormal, JourneyFormal, WorkFormal, SkillsFormal, ContactFormal
  data/journey.ts                pengalaman, kepemimpinan, prestasi
  data/services.ts               layanan dan proses kerja
```

- `useSide`: nilai awal dari `?sisi=`. Kalau tidak ada atau nilainya salah, hero tampil dengan formal di depan dan isi di bawahnya formal. Saat sisi berganti, perbarui alamat dengan `history.replaceState`.
- Kalau `?sisi=` ada, langsung tampilkan hero sisi itu tanpa bentuk cair.
- `useLanguage`: urutannya `?bahasa=`, lalu pilihan yang tersimpan, lalu bahasa perangkat (Indonesia kalau `id`, selain itu Inggris). Perbarui `<html lang>`. Ganti bahasa tidak mengubah sisi atau posisi scroll.
- Teks di `src/data/*` disimpan berpasangan `{ en, id }`, dan TypeScript menolak kalau salah satunya kosong.
- Tiap sisi dimuat dengan `React.lazy`, jadi pengunjung tidak mengunduh sisi yang tidak dilihat.
- Warna per sisi memakai `data-side="fun|formal"` di `<html>`, dengan token di `tokens.css`:

  | Token | Fun | Formal |
  |---|---|---|
  | `ground` (latar) | `#c3c9ec` | `#e4e3e8` |
  | `surface` (kartu) | `#fbeadd` | `#fafafb` |
  | `ink` (teks) | `#1d181c` | `#1d181c` |
  | `muted` | `#4a4452` | `#5e5963` |
  | `accent` (merah) | `#a81c2a` | `#a81c2a` |
  | `accent-deep` | `#7e0f1c` | `#7e0f1c` |
  | `support` | `#3f5580` | `#1d181c` |
  | `line` | `#1d181c` | `#7a7581` |

- Anybody: lebar 125% dan tebal 900 di fun, lebar 75% dan tebal 600 di formal. Ukuran, jarak, dan waktu gerak ada di `tokens.json` sistem desain.
- Tambah kolom `category: 'business' | 'product' | 'mobile'` di `Project`.
- Saat sisi dibalik: catat bagian yang sedang dilihat, ganti isi, lalu scroll ke `id` yang sama.

### Hero cair

- Dua lapisan dengan kanvas yang sama, 768 × 972: `formal.png` di bawah, `fun.png` di atas. Mata, dagu, dan bahu sudah sejajar. Keduanya ada di sistem desain, grup Potret. Ubah ke WebP saat masuk ke `public/images/`.
- Gambar utama memakai WebGL: satu bidang penuh, dua potret, dua gambar kedalaman, dan satu gambar jejak. Kode dan aset Lando tidak disalin.
- **Gambar kedalaman** dibuat sekali dari tiap potret dengan model gratis yang dijalankan di laptop (misalnya Depth Anything), jadi foto tidak diunggah. Simpan sebagai WebP kecil.
- Kata raksasa digambar di kanvas yang sama supaya ikut terbuka oleh jejak. Teks asli tetap ada di HTML untuk pembaca layar dan Google.
- **Cadangan:** kalau WebGL tidak ada atau gagal, pakai versi `clip-path: path(...)` dengan `blobD` dari `useSmoothMouse.ts`, seperti contoh di komponen LiquidReveal. Gambar Developer harus tampil lebih dulu sebelum WebGL siap.
- Posisi awal bentuk cair ada di dada, supaya kata "Developer" tetap terbaca.
- HP: bentuknya bergerak sendiri dan mengikuti sentuhan. Scroll vertikal harus tetap jalan (`touch-action: pan-y`).
- Klik tombol: bentuk cair membesar sampai menutup layar selama 900ms, lalu sisi berganti.
- Ilustrasi di "Work with me" (pensil) dan "Hire me" (kertas) bergerak saat disentuh kursor atau fokus keyboard. Di HP main sekali saat tombol muncul dan sekali saat ditekan.
- Reduced motion: tanpa cairan, pergantian sisi tanpa sapuan, meja kerja langsung berganti.
- Bentuk cair hanya dipakai di hero dan saat pindah sisi.
- **Jejak kursor (revisi Adriel, 2 Januari):** simulasi cairan sungguhan, kuasnya kecil (55-75px di laptop, 45-55px di HP). Tidak ada bentuk yang menetap dan tidak kembali ke tengah: cairan menghilang saat kursor berhenti atau masuk ke tombol. Kalau pengunjung diam 2 detik, cairan meliuk sendiri kiri-kanan selebar hero selama 2,5 detik, jeda 1,5 detik, lalu meliuk balik ke atas, terus berulang (ritme landonorris.com, dengan variasi acak).
- **Header (revisi Adriel, 2 Januari):** nama di ujung kiri, bahasa dan tombol meja di ujung kanan. Tombol meja 110×40 tanpa tulisan Formal/Fun.
- **Kedalaman (revisi kedua 2 Januari, hasil riset web Lando):** kedua potret jadi satu permukaan timbul yang kaku (`hero-depth.webp`), miring tipis dan pelan ke arah kursor. Cahaya diam: terang gelapnya sudah ada di foto. Bayangan di dinding tipis (`hero-shadow.webp`). Latar di dalam cairan 65% mengikuti warna sisi yang sedang dibuka. Mati di reduced motion.
- **Wajah (keputusan Adriel, 2 Januari):** satu wajah foto untuk kedua sisi. Foto jaket merah final dari Adriel sudah dipasang; kepalanya memakai piksel yang sama dengan foto jas, merah jaketnya didekatkan ke merah desain.
- **Kedua potret sejajar:** kepala di kedua gambar harus tepat bertumpuk. Kalau salah satu foto diganti, cek dan sejajarkan lagi.
- **Cairan di kedua sisi (2 Januari):** di `?sisi=fun` cairan memperlihatkan formal, dan sebaliknya.

### Performa

- Animasikan `transform`, `opacity`, dan `clip-path` saja, di luar kanvas WebGL hero. Hindari blur dan bayangan besar yang bergerak.
- Kanvas hero: resolusi maksimal 2x, gambar jejak kecil (sekitar 256 px di HP), dan berhenti menggambar saat hero tidak terlihat atau tab disembunyikan.
- Gambar berupa WebP. Foto galeri dimuat saat mendekati layar.
- Target Lighthouse di HP: Performance minimal 85, Accessibility minimal 95.

### Tes yang akan ikut berubah

- `src/data/data.test.ts`: mengunci urutan proyek; ubah ke urutan baru.
- `src/seo.test.ts`: mengharuskan gambar preload dipakai di `Hero.tsx`; arahkan ke `LiquidHero.tsx`.
- `Hero*.test.tsx`, `Nav.test.tsx`, `ThemeToggle.test.tsx`, `App.test.tsx`: sesuaikan dengan komponen yang diganti.
- Tes baru: `useSide` dan `useLanguage` (dari URL, nilai salah, saat diganti), dan semua proyek muncul tepat satu kali di tiap sisi.

## 6. Tahapan

### Tahap 0: perbaikan kecil
- [x] Ganti link Photobooth yang mati (404) dari `photobooth-webapp.netlify.app` ke `photobooth-webapp.pages.dev` di `src/data/projects.ts`.
- [x] Ganti link yang sama di README profil GitHub (`djvahd/djvahd`) dan di kedua CV (`public/cv/`, versi Inggris dan Indonesia).

### Tahap 0,5: sistem desain dan alat
- [x] Sistem desain dibuat dan disetujui.
- [x] GSAP dipasang. Sebelum perubahan apa pun, 73 tes dan build lolos.

### Tahap 1: hero
- [x] Token warna dan huruf kedua sisi di `tokens.css`, dan font baru di `index.html`.
- [x] `useSide` dan `useLanguage` beserta tesnya.
- [x] Gambar kedalaman untuk kedua potret.
- [x] `LiquidHero` versi WebGL: jejak cair, kedalaman, dan gerak otomatis di HP, lengkap dengan cadangan `clip-path`.
- [x] Klik tombol → sapuan → sisi dan alamat berubah.
- [x] `SideSwitch` (meja kerja) dan `LanguageSwitch`, menggantikan `ThemeToggle`.
- [x] Di bawah hero, kedua sisi sementara memakai isi web sekarang dengan warna masing-masing.
- [x] Hero disetujui Adriel (2 Januari 2027). Belum dicoba di HP asli.

**Selesai jika:** jalan di laptop dan HP asli, `npm test` dan `npm run build` lolos, dan Adriel sudah melihat serta menyetujuinya.

### Tahap 2: sisi fun (sedang dikerjakan)
- [x] Tentang, Perjalanan, Proyek, Keahlian, Kontak sesuai tabel di bagian 4, dalam dua bahasa.
- [x] Zoom stiker memakai gambar 2D besar.
- [x] Galeri melengkung di Perjalanan. Di HP tetap bisa digeser dengan jari, dan saat reduced motion jadi galeri datar.

- [ ] Adriel mengoreksi teks Indonesia di `src/data/fun.ts`, `story.ts`, dan `projects.ts`.
- [ ] Foto kegiatan belum punya tempat di alur baru. Usul: di samping cerita stiker (`src/data/story.ts`).
- [ ] Dicoba di HP asli dan disetujui Adriel.

**Perubahan arah (2 Januari 2027, permintaan Adriel):** sisi fun jadi clean dan minimalis, dan semua perpindahan mengikuti scroll sebagai satu adegan. Ini mengganti susunan Tahap 2 di atas.

- [x] Scroll dihaluskan (Lenis). Hero mengecil sekali jadi bingkai dan tidak membesar lagi, satu kalimat raksasa "Build the system." di belakangnya, lalu paraf lama (oranye, tanpa garis tepi) tergambar (`src/stage/`).
- [x] Badge bordir sudah ada di jaket sejak hero. Foto di dalam bingkai zoom ke tiap stiker, ceritanya di samping (`src/data/story.ts`). Ini mengganti Tentang dan Perjalanan.
- [x] Adriel mencoba dan menyetujui dua poin di atas.
- [x] Proyek bergeser ke samping mengikuti scroll, dengan bingkai foto sebagai kartu pertama.
- [x] Cara kerja muncul baris demi baris, lalu Kontak terbuka dari bawah.
- [x] Hapus yang tidak dipakai lagi: `AboutFun`, `JourneyFun`, `ribbon`, `ScrollStage`, mainan kecil proyek.

**Selesai jika:** klien bisa sampai ke form dari bagian mana pun dengan satu klik, dan form terkirim.

### Tahap 3: sisi formal
- [x] Bagian yang sama versi formal, meja kerja sebagai ilustrasi 2D SVG.
- [x] `SideSwitch` membalik sisi tanpa kehilangan posisi.

**Selesai jika:** `/?sisi=formal` langsung terbuka di sisi formal dan CV bisa diunduh dalam satu klik.

### Tahap 4: poles
- [x] Tanda tangan: paraf lama tetap dipakai (pilihan Adriel, 2 Januari), satu warna merah.
- [x] Judul, deskripsi, gambar Open Graph, dan alamat canonical (`adrielharjanto.is-a.dev`).
- [x] Cek Lighthouse, keyboard, dan reduced motion.
- [x] Splash: paraf tergambar, tampil 5 detik (permintaan Adriel, 2 Januari).
- [ ] Sisi formal lebih lengkap dan lebih dekat ke gaya Kenza. Bahan di `docs/catatan-referensi-formal.md`, belum dibangun.

### Tahap 5: README GitHub
- [ ] Kartu SVG animasi dengan gaya yang sama, digambar ulang tiap hari oleh GitHub Action.

## 7. Bahan dari Adriel

| Bahan | Dibutuhkan di |
|---|---|
| Koreksi teks bahasa Indonesia | Tahap 1 dan 2 |
| Foto kegiatan, 6 sampai 10 foto: OSIS, FKO, IFEST, event Photobooth. Minta izin orang yang terlihat jelas | Tahap 2 |
| Tanda tangan di kertas putih | Tahap 4 |
| Ulasan asli dari klien, kalau ada | Kapan saja |

## 8. Risiko

- **Klien mendarat di formal** kalau membuka alamat biasa lalu scroll. Karena itu "Work with me" paling mencolok, dan klien dikirimi link `/?sisi=fun`.
- **Teks jadi empat versi** (dua sisi, dua bahasa). Data berpasangan mencegah terjemahan yang tertinggal.
- **Pekerjaan jadi dua kali lipat.** Tiap bagian punya dua versi. Selesaikan fun dulu, baru formal.
- **Berat di HP.** Muat per sisi, dan tes di HP asli pada setiap tahap.
- **Google hanya melihat satu judul** untuk dua audiens. Recruiter diarahkan lewat link `/?sisi=formal` di CV dan LinkedIn.
