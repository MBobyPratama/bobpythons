import { PYTHON_IMAGES_BUCKET } from "@/lib/format";

export const INPUT_LIMITS = {
  codeId: 40,
  morphName: 120,
  dob: 60,
  feedingHabit: 120,
  pairingInfo: 200,
  notes: 1000,
  maxGenes: 15,
  maxGeneLength: 40,
} as const;

/**
 * Memastikan URL gambar yang disimpan hanya berasal dari bucket Supabase Storage
 * milik proyek ini (atau aset lokal `/images/` yang valid tanpa path traversal).
 */
export function isAllowedPythonImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Izinkan aset lokal internal (misal fallback/seed) tanpa path traversal
  if (trimmed.startsWith("/images/")) {
    return (
      !trimmed.includes("..") &&
      !trimmed.includes("//") &&
      /^\/images\/[a-zA-Z0-9._-]+$/.test(trimmed)
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return false;

  try {
    const parsedUrl = new URL(trimmed);
    const parsedSupabase = new URL(supabaseUrl);

    if (parsedUrl.protocol !== "https:") return false;
    if (parsedUrl.origin !== parsedSupabase.origin) return false;

    const expectedPrefix = `/storage/v1/object/public/${PYTHON_IMAGES_BUCKET}/`;
    if (!parsedUrl.pathname.startsWith(expectedPrefix)) return false;

    const objectPath = parsedUrl.pathname.slice(expectedPrefix.length);
    return objectPath.length > 0 && !objectPath.includes("..");
  } catch {
    return false;
  }
}

interface SupabaseLikeError {
  code?: string;
  message?: string;
}

/**
 * Memetakan error database Supabase/PostgreSQL ke pesan Bahasa Indonesia
 * yang ramah tanpa membocorkan detail skema internal ke antarmuka.
 */
export function mapDatabaseErrorMessage(
  error: SupabaseLikeError | null | undefined,
  fallbackMessage: string,
  context?: { codeId?: string },
): string {
  const code = error?.code ?? "";
  const message = (error?.message ?? "").toLowerCase();

  if (code === "23505" || message.includes("duplicate key")) {
    return context?.codeId
      ? `Kode ID "${context.codeId}" sudah digunakan oleh listing lain. Gunakan Kode ID yang berbeda.`
      : "Data dengan Kode ID tersebut sudah terdaftar. Gunakan Kode ID yang berbeda.";
  }
  if (code === "23514" || message.includes("check constraint")) {
    return "Format atau panjang data belum sesuai ketentuan. Periksa kembali kolom isian Anda.";
  }
  if (
    code === "42501" ||
    code === "PGRST301" ||
    message.includes("row-level security") ||
    message.includes("jwt") ||
    message.includes("not authorized")
  ) {
    return "Sesi login Anda telah berakhir atau akses ditolak. Silakan login ulang.";
  }
  if (message.includes("fetch") || message.includes("network")) {
    return "Gagal terhubung ke server database. Periksa koneksi internet Anda lalu coba lagi.";
  }

  return fallbackMessage;
}

/**
 * Memetakan error Supabase Storage ke pesan Bahasa Indonesia yang aman.
 */
export function mapStorageErrorMessage(
  error: SupabaseLikeError | null | undefined,
): string {
  const message = (error?.message ?? "").toLowerCase();

  if (message.includes("payload too large") || message.includes("size")) {
    return "Ukuran foto melebihi batas maksimal 5 MB. Kompres foto terlebih dahulu.";
  }
  if (message.includes("mime") || message.includes("content-type")) {
    return "Format foto tidak didukung. Gunakan file JPG, PNG, atau WebP.";
  }
  if (
    message.includes("row-level security") ||
    message.includes("unauthorized") ||
    message.includes("jwt")
  ) {
    return "Sesi admin tidak valid untuk mengunggah foto. Silakan login ulang.";
  }
  if (message.includes("bucket") && message.includes("not found")) {
    return "Bucket penyimpanan foto belum tersedia. Pastikan migrasi Supabase sudah dijalankan.";
  }

  return "Gagal mengunggah foto ke penyimpanan. Silakan coba kembali beberapa saat lagi.";
}
