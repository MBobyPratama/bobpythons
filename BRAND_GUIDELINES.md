# BRAND_GUIDELINES.md — BoBPythons.id

Panduan identitas visual, warna, tipografi, dan penempatan aset untuk website **BoBPythons.id**. AI agent wajib menerapkan seluruh token di bawah ini secara konsisten.

## 1. Identitas & Kontak Resmi
- **Nama Brand:** BoBPythons.id
- **Deskripsi Singkat:** Breeder rumahan Ball Python asal Indonesia yang berfokus pada pengembangan proyek genetik pilihan (seperti Banana Enchi, Pastel Clown, dan lini resesif Clown) dengan informasi silsilah yang jujur dan ramah bagi pemula maupun kolektor.
- **WhatsApp Admin:** `088213037677` (Format API: `6288213037677`)
- **Instagram:** `@bobpythons.id`
- **Email:** `bobpythons.id@gmail.com`

## 2. Palet Warna Resmi
Konfigurasikan warna berikut ke dalam `tailwind.config.ts` / CSS variables (`globals.css`):

| Peran | Nama Warna | Hex | Penggunaan di Website |
| :--- | :--- | :--- | :--- |
| **Background** | Putih Bersih | `#FFFFFF` | Latar belakang utama halaman, kartu katalog, dan navbar |
| **Primary / Ink** | Ungu Cokelat Tua | `#31152B` | Teks heading, teks utama, garis tepi (*border*) kartu/ikon, footer |
| **Secondary / CTA** | Oranye Dreamsicle | `#F6922E` | Tombol CTA utama ("Tanya / Nego via WA"), aksen aktif filter |
| **Accent 1** | Kuning Emas | `#FFD147` | *Highlight*, tag genetik visual, sorotan kecil |
| **Accent 2** | Persik Lembut | `#F7C5B3` | Latar belakang seksi pendukung (*soft tint*), *badge* lembut, dekorasi |

### Warna Semantik Tambahan (Harmonis dengan Brand)
- **Teks Sekunder / Deskripsi:** `#31152B` dengan opasitas 75% (`#31152B/75`) atau `#5C4357`.
- **Permukaan Lembut (*Subtle Surface*):** `#FFF9F5` (putih hangat sangat tipis untuk kontras kartu atau seksi pengiriman).
- **Status `Tersedia`:** Latar `#E6F7ED`, teks `#157347` (hijau lembut bersih).
- **Status `Terjual`:** Latar `#F3EEF2`, teks `#6E5569` (ungu abu lembut, tidak terlalu mencolok).

## 3. Tipografi (Google Fonts)
Impor melalui `next/font/google` di `src/app/layout.tsx`:
- **Heading (`--font-fredoka`):** **Fredoka** (Weight: `600`)
  - Digunakan untuk judul *hero*, nama morph di kartu/modal, judul seksi, dan angka/label penting.
- **Body & UI (`--font-nunito`):** **Nunito** (Weight: `400`, `600`, `700`)
  - Digunakan untuk deskripsi ular, spesifikasi (DOB, berat, pakan), tombol, input form, dan navigasi.

## 4. Gaya Visual & UI
- **Estetika 2D Datar & Ramah:** Selaraskan UI dengan gaya ilustrasi vektor datar maskot *Dreamsicle*. Gunakan sudut membulat (*rounded-2xl* pada kartu, *rounded-full* pada tombol dan *filter pills*).
- **Kontras Bersih:** Gunakan garis tepi tipis atau sedang berwarna `#31152B/15` (atau `#31152B` tipis pada elemen aksen) dengan bayangan (*shadow*) yang sangat halus.
- **Yang Harus Dihindari:**
  - Jangan gunakan tema gelap (*dark mode*), latar hitam menyeramkan, efek neon, atau efek 3D berat.
  - Jangan mengubah warna, memotong paksa, atau mendistorsi proporsi logo dan maskot.
  - Pastikan foto asli Ball Python selalu menjadi fokus utama di dalam kartu katalog (rasio foto seragam, misal `4:3` atau `1:1`, `object-cover`).

## 5. Peta Aset Lokal (`/public/images/`)
Pastikan seluruh file aset yang sudah disiapkan disimpan di `public/images/` dengan nama persis seperti tabel berikut:

| Nama File | Rasio | Penempatan di Website |
| :--- | :--- | :--- |
| `logo-header.png` | 16:9 (0 padding) | Logo utama di sisi kiri atas *Navbar* |
| `favicon.png` | 1:1 | Ikon tab browser (`src/app/icon.png` atau `public/images/favicon.png`) |
| `mascot-hero.png` | 1:1 | Ilustrasi maskot *periscoping* di sisi kanan *Hero Section* |
| `mascot-peeking.png` | 1:1 | Elemen maskot mengintip di atas tombol CTA WhatsApp melayang atau di atas garis *Footer* |
| `mascot-shipping.png` | 1:1 | Ilustrasi pada seksi **Pengiriman Aman & Garansi D.O.A** |
| `mascot-soldout.png` | 1:1 | Ilustrasi *empty state* saat filter `Tersedia` sedang kosong / semua stok terjual |
| `mascot-404.png` | 1:1 | Ilustrasi halaman `404 Not Found` (`not-found.tsx`) dan saat hasil pencarian kosong |

## 6. Gaya Bahasa (*Tone of Voice*)
- **Ramah & Jujur:** Gunakan bahasa Indonesia yang santai, sopan, dan mudah dipahami penghobi pemula maupun kolektor berpengalaman.
- **Transparan Soal Genetik:** Pisahkan secara jelas keterangan gen **Visual** dan **Het / Pos Het** jika ada.
- **Label Harga Opsional:**
  - Jika `show_price === true` dan `price_idr` terisi: tampilkan format Rupiah rapi (misal `Rp 2.500.000`).
  - Jika `show_price === false` atau harga kosong: tampilkan teks ramah **`Tanya Harga / Nego via WA`**.
- **Format Pre-Chat WhatsApp (`6288213037677`):**
  > `Halo BoBPythons.id, saya tertarik dengan Ball Python [Kode ID] - [Nama Morph] ([Male/Female]). Boleh info harga dan ketersediaannya?`