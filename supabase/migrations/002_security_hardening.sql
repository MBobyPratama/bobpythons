-- =============================================================================
-- BoBPythons.id v1 — Security Hardening Migration (Milestone 1)
-- =============================================================================

-- 1. Amankan fungsi trigger updated_at dengan SET search_path = ''
--    (Memperbaiki peringatan Supabase Security Advisor: Function Search Path Mutable)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Tambahkan constraint panjang teks & batas jumlah array pada public.pythons
--    Menggunakan blok DO agar idempoten jika dijalankan ulang
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_code_id_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_code_id_len
      CHECK (char_length(btrim(code_id)) BETWEEN 1 AND 40);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_morph_name_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_morph_name_len
      CHECK (char_length(btrim(morph_name)) BETWEEN 1 AND 120);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_dob_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_dob_len
      CHECK (char_length(btrim(dob)) BETWEEN 1 AND 60);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_feeding_habit_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_feeding_habit_len
      CHECK (char_length(btrim(feeding_habit)) BETWEEN 1 AND 120);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_pairing_info_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_pairing_info_len
      CHECK (pairing_info IS NULL OR char_length(pairing_info) <= 200);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_notes_len'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_notes_len
      CHECK (notes IS NULL OR char_length(notes) <= 1000);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_images_count'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_images_count
      CHECK (cardinality(images) <= 4);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_pythons_genes_count'
  ) THEN
    ALTER TABLE public.pythons
      ADD CONSTRAINT chk_pythons_genes_count
      CHECK (
        cardinality(visual_genes) <= 15
        AND cardinality(het_genes) <= 15
      );
  END IF;
END $$;

-- 3. Buat View publik yang menyembunyikan price_idr pada level database
--    ketika show_price = false (mencegah kebocoran harga tersembunyi via REST API anon)
CREATE OR REPLACE VIEW public.public_pythons AS
SELECT
  id,
  code_id,
  morph_name,
  visual_genes,
  het_genes,
  sex,
  dob,
  weight_grams,
  feeding_habit,
  pairing_info,
  notes,
  CASE WHEN show_price THEN price_idr ELSE NULL END AS price_idr,
  show_price,
  status,
  images,
  created_at,
  updated_at
FROM public.pythons;

GRANT SELECT ON public.public_pythons TO anon, authenticated;

-- 4. Perketat kebijakan SELECT tabel dasar public.pythons agar pengunjung anon
--    membaca katalog HANYA melalui view public.public_pythons (harga tersembunyi aman di level DB),
--    sedangkan admin terautentikasi tetap memiliki akses penuh ke tabel public.pythons.
DROP POLICY IF EXISTS "Publik dapat melihat semua listing python" ON public.pythons;
DROP POLICY IF EXISTS "Admin dapat melihat semua listing python" ON public.pythons;
CREATE POLICY "Admin dapat melihat semua listing python"
  ON public.pythons
  FOR SELECT
  TO authenticated
  USING (true);

-- =============================================================================
-- Catatan Operasional Supabase Dashboard:
-- 1. Pastikan "Allow new users to sign up" dimatikan di:
--    Authentication -> Providers -> Email (karena akun admin dibuat manual).
-- 2. Jika suatu saat ingin membatasi admin ke email spesifik di RLS, ubah
--    USING (true) / WITH CHECK (true) menjadi:
--    (auth.jwt() ->> 'email') = 'bobpythons.id@gmail.com'
-- =============================================================================
