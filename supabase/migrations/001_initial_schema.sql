-- =============================================================================
-- BoBPythons.id v1 — Initial Database Schema & Storage Bucket Policies
-- Referensi: DATABASE_SCHEMA.md
-- =============================================================================

-- 1. Buat tabel utama public.pythons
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

-- 4. Aktifkan Row Level Security (RLS) pada tabel public.pythons
ALTER TABLE public.pythons ENABLE ROW LEVEL SECURITY;

-- Kebijakan Baca: Semua pengunjung (publik/anon) bisa melihat listing
DROP POLICY IF EXISTS "Publik dapat melihat semua listing python" ON public.pythons;
CREATE POLICY "Publik dapat melihat semua listing python"
  ON public.pythons
  FOR SELECT
  TO public
  USING (true);

-- Kebijakan Tambah: Hanya admin yang sudah login (authenticated)
DROP POLICY IF EXISTS "Admin dapat menambah listing python" ON public.pythons;
CREATE POLICY "Admin dapat menambah listing python"
  ON public.pythons
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Kebijakan Ubah: Hanya admin yang sudah login (authenticated)
DROP POLICY IF EXISTS "Admin dapat mengubah listing python" ON public.pythons;
CREATE POLICY "Admin dapat mengubah listing python"
  ON public.pythons
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Kebijakan Hapus: Hanya admin yang sudah login (authenticated)
DROP POLICY IF EXISTS "Admin dapat menghapus listing python" ON public.pythons;
CREATE POLICY "Admin dapat menghapus listing python"
  ON public.pythons
  FOR DELETE
  TO authenticated
  USING (true);

-- =============================================================================
-- 5. Konfigurasi Supabase Storage Bucket: python-images
-- =============================================================================

-- Buat bucket publik python-images jika belum ada (maks 5MB, JPG/PNG/WebP)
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
DROP POLICY IF EXISTS "Publik dapat melihat foto python" ON storage.objects;
CREATE POLICY "Publik dapat melihat foto python"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'python-images');

-- Admin terautentikasi dapat mengunggah foto
DROP POLICY IF EXISTS "Admin dapat mengunggah foto python" ON storage.objects;
CREATE POLICY "Admin dapat mengunggah foto python"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'python-images');

-- Admin terautentikasi dapat memperbarui foto
DROP POLICY IF EXISTS "Admin dapat memperbarui foto python" ON storage.objects;
CREATE POLICY "Admin dapat memperbarui foto python"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'python-images')
  WITH CHECK (bucket_id = 'python-images');

-- Admin terautentikasi dapat menghapus foto
DROP POLICY IF EXISTS "Admin dapat menghapus foto python" ON storage.objects;
CREATE POLICY "Admin dapat menghapus foto python"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'python-images');
