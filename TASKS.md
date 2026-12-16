# TASKS.md — Rencana Eksekusi Bertahap (BoBPythons.id v1)

Dokumen ini membagi pembangunan website **BoBPythons.id** menjadi 5 sprint kecil yang terurut. AI coding agent wajib mengerjakan sprint secara berurutan dan memastikan aplikasi berjalan tanpa error TypeScript/build sebelum lanjut ke sprint berikutnya.

---

## Sprint 1: Inisialisasi Proyek & Identitas Visual
- [ ] Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS) dan instal dependensi `@supabase/supabase-js`, `@supabase/ssr`, dan `lucide-react`.
- [ ] Konfigurasikan token warna resmi dari `BRAND_GUIDELINES.md` (`#FFFFFF`, `#31152B`, `#F6922E`, `#FFD147`, `#F7C5B3`, `#FFF9F5`) di `tailwind.config.ts` / `globals.css`.
- [ ] Impor Google Fonts **Fredoka** (`600`) dan **Nunito** (`400`, `600`, `700`) di `src/app/layout.tsx`, serta atur metadata SEO & favicon (`public/images/favicon.png`).
- [ ] Buat file `src/types/python.ts` sesuai definisi tipe data di `DATABASE_SCHEMA.md`.
- [ ] Siapkan `next.config.ts` agar mendukung `images.remotePatterns` untuk domain Supabase Storage (`*.supabase.co`).

---

## Sprint 2: Koneksi Supabase, Autentikasi `/login` & Proteksi `/admin`
- [ ] Buat helper Supabase untuk client (`src/lib/supabase/client.ts`), server (`src/lib/supabase/server.ts`), dan middleware (`src/lib/supabase/middleware.ts`).
- [ ] Simpan skrip SQL migrasi ke `supabase/migrations/001_initial_schema.sql` sesuai `DATABASE_SCHEMA.md`.
- [ ] Bangun halaman `/login` (`src/app/login/page.tsx`) dengan form Email & Password, penanganan error dalam Bahasa Indonesia, serta *redirect* otomatis ke `/admin` jika sesi sudah aktif.
- [ ] Bangun proteksi server-side di `src/middleware.ts` dan `src/app/admin/layout.tsx` agar pengguna yang belum login otomatis diarahkan ke `/login` saat membuka `/admin`.
- [ ] Tambahkan tombol **Logout** yang menghapus sesi Supabase dan mengarahkan kembali ke `/login`.

---

## Sprint 3: Dashboard Admin (`/admin`) — CRUD & Upload Foto
- [ ] Bangun header dashboard admin dengan logo, tombol **"Lihat Website Publik"** (tab baru), tombol **"Logout"**, serta 3 kartu statistik (**Total Koleksi**, **Tersedia**, **Terjual**).
- [ ] Bangun komponen `ImageUploader` untuk mengunggah 1–4 foto (JPG/PNG/WebP, maks 5MB) ke bucket `python-images` di Supabase Storage dengan pratinjau gambar dan opsi hapus foto.
- [ ] Bangun komponen `PythonForm` untuk Tambah & Edit listing (memisahkan **Informasi Utama Wajib** dan **Detail Genetik & Harga Opsional** beserta saklar `show_price` yang default `false`).
- [ ] Bangun daftar manajemen listing (`AdminTable` / kartu mobile) dengan filter status (`Semua`, `Tersedia`, `Terjual`), tombol **Edit**, tombol **Hapus** (dengan dialog konfirmasi & pembersihan file foto di Storage), serta aksi cepat 1-klik untuk:
  - Toggle status `Tersedia` $\leftrightarrow$ `Terjual`.
  - Toggle visibilitas harga `On` $\leftrightarrow$ `Off`.

---

## Sprint 4: Halaman Katalog Publik & Modal Detail Ular
- [ ] Bangun `Navbar` (dengan `logo-header.png` 16:9 di kiri, link Instagram `@bobpythons.id` dan tombol pintas WhatsApp di kanan).
- [ ] Bangun `Hero` section dengan judul ramah, subjudul, tombol *"Lihat Koleksi Tersedia"*, dan ilustrasi `mascot-hero.png`.
- [ ] Bangun `FilterBar` dengan tab utama **`Tersedia`** (default aktif), **`Terjual`**, dan **`Semua`**, ditambah filter **Jenis Kelamin** (`Semua`, `Male`, `Female`) dan kolom **Pencarian Cepat** (morph/gen/Kode ID).
- [ ] Bangun kartu katalog `PythonCard` (grid 1 kolom mobile, 2 kolom tablet, 3 kolom desktop) yang menampilkan foto utama, badge status & sex, Kode ID, nama morph (Fredoka), pill tag gen Visual (`#FFD147`) vs Het (`#F7C5B3/50`), ringkasan DOB/bobot/pakan, serta tampilan harga kondisional (`Rp ...` jika `show_price = true`, atau `"Tanya Harga / Nego via WA"` jika `false`).
- [ ] Bangun `PythonDetailModal` dengan galeri foto interaktif (1–4 foto), seluruh detail spesifikasi (termasuk `pairing_info` dan `notes`), dan tombol CTA WhatsApp.

---

## Sprint 5: Integrasi WhatsApp, Seksi Garansi, Empty States & Poles Akhir
- [ ] Buat helper `src/lib/whatsapp.ts` untuk menghasilkan URL `https://wa.me/6288213037677?text=...` dengan format pesan ter-encode otomatis:
  `Halo BoBPythons.id, saya tertarik dengan Ball Python [Kode ID] - [Nama Morph] ([Male/Female]). Boleh info harga dan ketersediaannya?`
- [ ] Bangun `ShippingSection` menggunakan `mascot-shipping.png` di atas latar lembut `#FFF9F5` (info pengiriman aman, packing berventilasi, dan garansi D.O.A 100% dengan syarat video unboxing).
- [ ] Bangun `Footer` lengkap dengan `mascot-peeking.png` yang mengintip di atas garis batas footer, serta kontak resmi (`@bobpythons.id`, `bobpythons.id@gmail.com`, `088213037677`).
- [ ] Implementasikan *empty states* (`mascot-soldout.png` saat stok tersedia kosong, `mascot-404.png` saat filter/pencarian tidak ditemukan) dan halaman `src/app/not-found.tsx`.
- [ ] Uji responsivitas di viewport mobile (`375px`) dan desktop (`1280px`), serta verifikasi `npm run build` berjalan bersih tanpa error.