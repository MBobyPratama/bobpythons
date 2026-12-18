<p align="center">
  <img src="./public/images/logo-header.avif" alt="BoBPythons.id Logo" width="320" />
</p>

# BoBPythons.id — Web Catalog (v1)

Website katalog pribadi (*mobile-first*) untuk menampilkan koleksi Ball Python milik **BoBPythons.id** dengan informasi genetik transparan, catatan makan yang jelas, serta tombol negosiasi langsung ke WhatsApp admin.

## Fitur Utama

### Katalog Publik (`/`)
- **Filter & Pencarian Cepat:** Tab status (`Tersedia`, `Terjual`, `Semua`), filter jenis kelamin (`Male 1.0`, `Female 0.1`), dan pencarian berdasarkan morph, gen, atau Kode ID.
- **Kartu & Modal Detail Ular:** Foto rasio `1:1` yang dapat digeser (*hold & drag*), tampilan layar penuh (*fullscreen lightbox*), pemisahan gen Visual & Het, silsilah **Sire & Dam**, catatan pakan, serta tampilan harga opsional (`Rp ...` atau *"Tanya Harga / Nego via WA"*).
- **Integrasi WhatsApp Pre-Chat:** Setiap tombol CTA langsung mengarah ke WhatsApp dengan pesan otomatis berisi Kode ID, nama morph, dan jenis kelamin ular.
- **Info Pengiriman & Garansi D.O.A 100%** serta performa cepat berbasis ISR & aset AVIF transparan.

### Dashboard Admin (`/login` & `/admin`)
- **Autentikasi Terproteksi:** Login khusus pemilik via Supabase Auth (tanpa registrasi publik) dengan proteksi server-side.
- **Manajemen Listing (CRUD):** Kartu statistik (*Total Koleksi*, *Tersedia*, *Terjual*), aksi cepat 1-klik ubah status (`Tersedia` ↔ `Terjual`) dan visibilitas harga (`On` ↔ `Off`).
- **Form Ramah Mobile:** Kode ID otomatis 3 digit per tahun (`BP-26001`, dapat diedit manual dengan validasi unik), pemilih DOB Bulan & Tahun, dropdown *searchable* Kebiasaan Makan, pemisahan indukan **Sire & Dam**, serta pengatur posisi & zoom foto rasio tetap `1:1` yang langsung diunggah ke Supabase Storage.

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + Google Fonts (`Fredoka` & `Nunito`)
- **Backend, Auth & Storage:** Supabase (`@supabase/supabase-js` & `@supabase/ssr`)
- **Icons:** `lucide-react`
- **Deployment:** Vercel

## Menjalankan di Lokal

1. **Instal dependensi:**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables:**
   Salin `.env.local.example` menjadi `.env.local`, lalu isi kredensial proyek Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. **Jalankan Migrasi Database di Supabase SQL Editor (berurutan):**
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_security_hardening.sql`
   - `supabase/migrations/003_auto_code_id.sql`

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000 untuk katalog publik dan http://localhost:3000/login untuk dashboard admin.

## Kontak Resmi
- **Instagram:** [@bobpythons.id](https://instagram.com/bobpythons.id)
- **WhatsApp:** `088213037677`
- **Email:** `bobpythons.id@gmail.com`
