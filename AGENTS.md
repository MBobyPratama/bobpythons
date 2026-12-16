# AGENTS.md — BoBPythons.id Web Catalog (v1)

File ini adalah panduan teknis wajib untuk AI coding agent. Baca seluruh aturan di sini bersama `BRAND_GUIDELINES.md`, `PRD.md`, `DATABASE_SCHEMA.md`, dan `TASKS.md` sebelum menulis atau mengubah kode.

## 1. Ringkasan Proyek
**BoBPythons.id** adalah website katalog penjualan Ball Python pribadi (versi 1).
- **Publik:** Menampilkan daftar Ball Python dengan filter status (`Tersedia` / `Terjual`), halaman/modal detail ular, info pengiriman, dan tombol CTA langsung ke WhatsApp admin (`6288213037677`) dengan *pre-chat* otomatis.
- **Admin:** Halaman `/login` untuk autentikasi pemilik dan dashboard `/admin` untuk menambah, mengedit, menghapus, mengunggah foto ular, serta mengubah status ketersediaan dan visibilitas harga.

## 2. Tech Stack Wajib
Jangan mengganti atau menambah *framework* di luar daftar ini tanpa persetujuan eksplisit:
- **Framework:** Next.js (App Router, versi stabil terbaru) + TypeScript (`strict: true`).
- **Styling:** Tailwind CSS (konfigurasi warna dan font wajib mengikuti `BRAND_GUIDELINES.md`).
- **Backend, Auth & Storage:** Supabase (`@supabase/supabase-js` & `@supabase/ssr`).
- **Icons:** `lucide-react` untuk ikon UI standar.
- **Deployment Target:** Vercel.

## 3. Struktur Folder yang Direkomendasikan
```text
src/
├── app/
│   ├── layout.tsx          # Font Fredoka & Nunito, metadata, favicon
│   ├── page.tsx            # Halaman utama katalog publik
│   ├── not-found.tsx       # Halaman 404 dengan mascot-404.png
│   ├── login/page.tsx      # Halaman login admin
│   └── admin/              # Rute terproteksi (dashboard CRUD)
│       ├── layout.tsx      # Validasi sesi auth server-side
│       └── page.tsx        # Manajemen listing ular
├── components/
│   ├── ui/                 # Komponen dasar (Button, Badge, Modal, Toggle)
│   ├── catalog/            # Navbar, Hero, FilterBar, PythonCard, PythonDetailModal, ShippingSection, Footer
│   └── admin/              # PythonForm, AdminTable, ImageUploader
├── lib/
│   ├── supabase/           # client.ts (browser), server.ts (SSR), middleware.ts
│   └── whatsapp.ts         # Helper generator link wa.me + pre-chat
└── types/
    └── python.ts           # Interface TypeScript sesuai DATABASE_SCHEMA.md
public/
└── images/                 # Seluruh aset logo & maskot Dreamsicle
```

## 4. Aturan Arsitektur & Kode
- **Server Components by Default:** Gunakan React Server Components untuk mengambil data awal dari Supabase. Gunakan `'use client'` hanya pada komponen interaktif (filter, modal, form admin, tombol upload).
- **TypeScript Ketat:** Dilarang menggunakan tipe `any`. Definisikan semua tipe data di `src/types/python.ts`.
- **Mobile-First Design:** Mayoritas pengunjung datang dari bio Instagram (`@bobpythons.id`) melalui ponsel. Pastikan grid katalog, filter, tombol WhatsApp, dan form admin nyaman dipakai di layar 375px terlebih dahulu sebelum *desktop*.
- **Bahasa UI:** Seluruh teks antarmuka pengguna (label, tombol, pesan error, *empty state*, dan form admin) menggunakan **Bahasa Indonesia** yang natural, ramah, dan rapi.
- **Optimasi Gambar:** Gunakan komponen `next/image` (konfigurasikan `remotePatterns` untuk domain Supabase Storage di `next.config.ts`).

## 5. Aturan Keamanan & Autentikasi
- **Environment Variables:** Simpan kredensial hanya di `.env.local`:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Dilarang Keras:** Jangan pernah menulis *hardcoded* password, API key, atau `SUPABASE_SERVICE_ROLE_KEY` di sisi klien maupun di dalam kode yang di-*commit*.
- **Proteksi Rute Admin:** Setiap akses ke `/admin` (dan sub-rutenya) wajib diverifikasi sesi Supabase-nya di sisi server (`middleware.ts` dan/atau `admin/layout.tsx`). Jika belum login, arahkan otomatis (*redirect*) ke `/login`.
- **Keamanan Data:** Andalkan *Row Level Security (RLS)* di Supabase—publik hanya boleh `SELECT`, sedangkan `INSERT`, `UPDATE`, dan `DELETE` hanya diizinkan untuk user terautentikasi.

## 6. Batasan Ruang Lingkup (v1 Guardrails)
- **TIDAK ADA** keranjang belanja (*cart*), sistem *checkout*, atau *payment gateway* di versi 1. Seluruh transaksi dilakukan manual via tombol WhatsApp.
- **TIDAK ADA** halaman registrasi publik (`/register` atau `/signup`). Akun admin dibuat langsung melalui dashboard Supabase.
- **TIDAK ADA** gambar stok ular acak dari internet (Unsplash/Pexels). Gunakan hanya aset lokal dari `public/images/` dan foto yang diunggah admin ke Supabase Storage.
- **Harga Bersifat Opsional:** Jangan mewajibkan input harga pada form admin; selalu hormati nilai boolean `show_price` saat merender tampilan publik.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
