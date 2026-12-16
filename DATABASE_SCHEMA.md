# DATABASE_SCHEMA.md — Supabase Schema & Storage (BoBPythons.id v1)

Dokumen ini mendefinisikan struktur database PostgreSQL, kebijakan keamanan *Row Level Security (RLS)*, *Storage Bucket* foto ular, serta tipe data TypeScript untuk proyek **BoBPythons.id**.

---

## 1. Struktur Tabel Utama: `public.pythons`

| Nama Kolom | Tipe Data SQL | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | ID unik internal database |
| `code_id` | `text` | `NOT NULL UNIQUE` | Kode identitas ular di farm (misal: `BP-2601`) |
| `morph_name` | `text` | `NOT NULL` | Nama lengkap morph (misal: `Banana Enchi Het Clown`) |
| `visual_genes` | `text[]` | `NOT NULL DEFAULT '{}'` | Array gen visual (misal: `['Banana', 'Enchi']`) |
| `het_genes` | `text[]` | `NOT NULL DEFAULT '{}'` | Array gen het/pos het (misal: `['100% Het Clown']`) |
| `sex` | `text` | `NOT NULL CHECK (sex IN ('Male', 'Female', 'Unsexed'))` | Jenis kelamin ular |
| `dob` | `text` | `NOT NULL` | Tanggal/bulan menetas (misal: `Maret 2026`) |
| `weight_grams` | `integer` | `NOT NULL CHECK (weight_grams > 0)` | Bobot terkini dalam satuan gram |
| `feeding_habit` | `text` | `NOT NULL` | Jenis & status pakan (misal: `Rat Pre-killed (Lancar)`) |
| `pairing_info` | `text` | `NULL` | Silsilah indukan Sire x Dam (opsional) |
| `notes` | `text` | `NULL` | Catatan karakter, shedding, atau proven status (opsional) |
| `price_idr` | `bigint` | `NULL CHECK (price_idr >= 0)` | Harga dalam Rupiah tanpa titik/koma (opsional) |
| `show_price` | `boolean` | `NOT NULL DEFAULT false` | Saklar visibilitas harga di katalog publik |
| `status` | `text` | `NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold'))` | Status ketersediaan listing |
| `images` | `text[]` | `NOT NULL DEFAULT '{}'` | Array URL publik foto ular dari Supabase Storage (1–4 foto) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Waktu pembuatan data |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Waktu pembaruan terakhir (diperbarui otomatis via trigger) |

---

## 2. Skrip Migrasi SQL (Siap Jalankan di Supabase SQL Editor)

AI agent dapat menyimpan skrip ini ke `supabase/migrations/001_initial_schema.sql` dan menggunakannya sebagai acuan struktur database:

```sql
-- 1. Buat tabel pythons
CREATE TABLE IF NOT EXISTS public.pythons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code_id TEXT NOT NULL UNIQUE,
  morph_name TEXT NOT NULL,
  visual_genes TEXT[] NOT NULL DEFAULT '{}',
  het_genes TEXT[] NOT NULL DEFAULT '{}',
  sex TEXT NOT NULL CHECK (sex IN ('Male', 'Female', 'Unsexed')),
  dob TEXT NOT NULL,
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  feeding_habit TEXT NOT NULL,
  pairing_info TEXT,
  notes TEXT,
  price_idr BIGINT CHECK (price_idr >= 0),
  show_price BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Buat index untuk mempercepat filter status & pengurutan katalog
CREATE INDEX IF NOT EXISTS idx_pythons_status_created
  ON public.pythons (status, created_at DESC);

-- 3. Trigger otomatis untuk memperbarui kolom updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_pythons_updated ON public.pythons;
CREATE TRIGGER on_pythons_updated
  BEFORE UPDATE ON public.pythons
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 4. Aktifkan Row Level Security (RLS)
ALTER TABLE public.pythons ENABLE ROW LEVEL SECURITY;

-- Kebijakan Baca: Semua pengunjung (publik/anon) bisa melihat listing
CREATE POLICY "Publik dapat melihat semua listing python"
  ON public.pythons
  FOR SELECT
  TO public
  USING (true);

-- Kebijakan Tambah: Hanya admin yang sudah login (authenticated)
CREATE POLICY "Admin dapat menambah listing python"
  ON public.pythons
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Kebijakan Ubah: Hanya admin yang sudah login (authenticated)
CREATE POLICY "Admin dapat mengubah listing python"
  ON public.pythons
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Kebijakan Hapus: Hanya admin yang sudah login (authenticated)
CREATE POLICY "Admin dapat menghapus listing python"
  ON public.pythons
  FOR DELETE
  TO authenticated
  USING (true);
```

---

## 3. Konfigurasi Supabase Storage (`python-images`)

Seluruh foto asli Ball Python disimpan pada bucket publik bernama **`python-images`**.

* **Nama Bucket:** `python-images`
* **Status Bucket:** `Public` (`true`) agar foto dapat langsung dimuat cepat oleh `next/image` tanpa *signed URL*.
* **Batas Ukuran File:** Maksimal `5 MB` per foto.
* **Format yang Diizinkan:** `image/jpeg`, `image/png`, `image/webp`.
* **Struktur Penamaan File saat Upload:**
  `{code_id}/{timestamp}-{random}.{ext}` (contoh: `BP-2601/1739801234-a8f2.webp`) agar tidak terjadi tabrakan nama file.

### Skrip Kebijakan Storage (RLS)

```sql
-- Buat bucket publik python-images jika belum ada
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'python-images',
  'python-images',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Publik dapat melihat foto di bucket python-images
CREATE POLICY "Publik dapat melihat foto python"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'python-images');

-- Admin terautentikasi dapat mengunggah foto
CREATE POLICY "Admin dapat mengunggah foto python"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'python-images');

-- Admin terautentikasi dapat memperbarui/menghapus foto
CREATE POLICY "Admin dapat menghapus foto python"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'python-images');
```

---

## 4. Definisi Tipe TypeScript (`src/types/python.ts`)

AI agent wajib menggunakan tipe data berikut di seluruh komponen klien maupun server:

```typescript
export type PythonSex = 'Male' | 'Female' | 'Unsexed';
export type PythonStatus = 'available' | 'sold';

export interface PythonListing {
  id: string;
  code_id: string;
  morph_name: string;
  visual_genes: string[];
  het_genes: string[];
  sex: PythonSex;
  dob: string;
  weight_grams: number;
  feeding_habit: string;
  pairing_info: string | null;
  notes: string | null;
  price_idr: number | null;
  show_price: boolean;
  status: PythonStatus;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface PythonFormInput {
  code_id: string;
  morph_name: string;
  visual_genes: string[];
  het_genes: string[];
  sex: PythonSex;
  dob: string;
  weight_grams: number;
  feeding_habit: string;
  pairing_info?: string | null;
  notes?: string | null;
  price_idr?: number | null;
  show_price: boolean;
  status: PythonStatus;
  images: string[];
}
```

---

## 5. Contoh Data Dummy Awal (Opsional untuk Pengujian UI)

Dapat digunakan oleh AI agent saat menguji tampilan katalog sebelum data asli diinput lewat `/admin`:

```sql
INSERT INTO public.pythons (
  code_id, morph_name, visual_genes, het_genes, sex, dob,
  weight_grams, feeding_habit, pairing_info, notes,
  price_idr, show_price, status, images
) VALUES
(
  'BP-2601',
  'Banana Enchi Het Clown',
  ARRAY['Banana', 'Enchi'],
  ARRAY['100% Het Clown'],
  'Male',
  'Maret 2026',
  185,
  'Rat Pre-killed (Lancar)',
  'Banana Enchi x Pastel Clown',
  'Karakter sangat tenang, warna cerah, shedding mulus.',
  NULL,
  false,
  'available',
  ARRAY['/images/mascot-hero.png']
),
(
  'BP-2602',
  'Pastel Clown',
  ARRAY['Pastel', 'Clown'],
  ARRAY[]::TEXT[],
  'Female',
  'Januari 2025',
  1355,
  'Rat Pre-killed (Lancar)',
  'Pastel Het Clown x Clown',
  'Proven breeder, siap masuk proyek musim ini.',
  4500000,
  true,
  'sold',
  ARRAY['/images/mascot-hero.png']
);
```