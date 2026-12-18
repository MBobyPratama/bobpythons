-- =============================================================================
-- BoBPythons.id v1 — Auto-Generate Kode ID Tahunan 3 Digit (BP-YYNNN)
-- Contoh: BP-26001, BP-26002, ..., BP-26999, BP-261000 (reset tiap tahun: BP-27001)
-- =============================================================================

-- 1. Tabel counter per tahun (tidak pernah memakai ulang nomor yang sudah dihapus)
CREATE TABLE IF NOT EXISTS public.python_code_counters (
  year_suffix TEXT PRIMARY KEY CHECK (year_suffix ~ '^\d{2}$'),
  last_number INTEGER NOT NULL DEFAULT 0 CHECK (last_number >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Aktifkan RLS agar tabel counter tidak bisa dibaca/diubah langsung dari klien publik
ALTER TABLE public.python_code_counters ENABLE ROW LEVEL SECURITY;

-- Pastikan keunikan Kode ID berlaku case-insensitive (misal bp-26001 == BP-26001)
CREATE UNIQUE INDEX IF NOT EXISTS idx_pythons_code_id_upper
  ON public.pythons (upper(btrim(code_id)));

-- 2. Inisialisasi counter dari data public.pythons yang sudah ada (idempoten)
INSERT INTO public.python_code_counters (year_suffix, last_number, updated_at)
SELECT
  substring(upper(btrim(code_id)) FROM '^BP-(\d{2})\d+$') AS year_suffix,
  MAX(substring(upper(btrim(code_id)) FROM '^BP-\d{2}(\d+)$')::INTEGER) AS last_number,
  now()
FROM public.pythons
WHERE upper(btrim(code_id)) ~ '^BP-\d{2}\d{2,}$'
GROUP BY 1
ON CONFLICT (year_suffix) DO UPDATE
SET
  last_number = GREATEST(public.python_code_counters.last_number, EXCLUDED.last_number),
  updated_at = now();

-- 3. Fungsi trigger BEFORE INSERT untuk:
--    a) Mengisi code_id otomatis (BP-YYNNN) jika kosong/NULL secara atomik
--    b) Menyelaraskan counter jika admin mengisi code_id manual berpola BP-YYNNN
--       agar kode otomatis berikutnya tidak pernah bertabrakan
CREATE OR REPLACE FUNCTION public.assign_python_code_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_year TEXT;
  v_next INTEGER;
  v_candidate TEXT;
  v_manual_year TEXT;
  v_manual_num INTEGER;
BEGIN
  -- Jika admin mengisi Kode ID secara manual
  IF NEW.code_id IS NOT NULL AND btrim(NEW.code_id) <> '' THEN
    NEW.code_id := upper(btrim(NEW.code_id));

    -- Jika format manual cocok dengan BP-YYNNN, majukan counter tahun tersebut agar aman
    IF NEW.code_id ~ '^BP-\d{2}\d{3,}$' THEN
      v_manual_year := substring(NEW.code_id FROM '^BP-(\d{2})\d+$');
      v_manual_num := substring(NEW.code_id FROM '^BP-\d{2}(\d+)$')::INTEGER;

      INSERT INTO public.python_code_counters (year_suffix, last_number, updated_at)
      VALUES (v_manual_year, v_manual_num, now())
      ON CONFLICT (year_suffix) DO UPDATE
      SET
        last_number = GREATEST(public.python_code_counters.last_number, EXCLUDED.last_number),
        updated_at = now();
    END IF;

    RETURN NEW;
  END IF;

  -- Mode Otomatis: gunakan zona waktu WIB (Asia/Jakarta) untuk 2 digit tahun
  v_year := to_char(timezone('Asia/Jakarta', now()), 'YY');

  LOOP
    INSERT INTO public.python_code_counters (year_suffix, last_number, updated_at)
    VALUES (v_year, 1, now())
    ON CONFLICT (year_suffix) DO UPDATE
    SET
      last_number = public.python_code_counters.last_number + 1,
      updated_at = now()
    RETURNING last_number INTO v_next;

    -- Format minimal 3 digit (001..999, lalu 1000 dst jika melebihi 999)
    v_candidate := 'BP-' || v_year || lpad(v_next::TEXT, GREATEST(3, length(v_next::TEXT)), '0');

    -- Pastikan 100% belum dipakai (termasuk bila ada kode manual yang sudah eksis)
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.pythons WHERE upper(code_id) = v_candidate
    );
  END LOOP;

  NEW.code_id := v_candidate;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_pythons_assign_code_id ON public.pythons;
CREATE TRIGGER on_pythons_assign_code_id
  BEFORE INSERT ON public.pythons
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_python_code_id();

-- 4. Fungsi RPC opsional untuk melihat estimasi Kode ID berikutnya secara akurat
--    (termasuk nomor yang pernah dihapus) — hanya untuk admin terautentikasi
CREATE OR REPLACE FUNCTION public.get_next_python_code_preview()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_year TEXT;
  v_last INTEGER;
  v_next INTEGER;
  v_candidate TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  v_year := to_char(timezone('Asia/Jakarta', now()), 'YY');

  SELECT COALESCE(last_number, 0)
  INTO v_last
  FROM public.python_code_counters
  WHERE year_suffix = v_year;

  v_next := COALESCE(v_last, 0) + 1;

  LOOP
    v_candidate := 'BP-' || v_year || lpad(v_next::TEXT, GREATEST(3, length(v_next::TEXT)), '0');
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.pythons WHERE upper(code_id) = v_candidate
    );
    v_next := v_next + 1;
  END LOOP;

  RETURN v_candidate;
END;
$$;

REVOKE ALL ON FUNCTION public.get_next_python_code_preview() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_next_python_code_preview() TO authenticated;
