import type { PythonSex, PythonStatus } from "@/types/python";

export const PYTHON_IMAGES_BUCKET = "python-images";
export const MAX_IMAGE_COUNT = 4;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00A0/g, " ");
}

export function formatSexLabel(sex: PythonSex): string {
  switch (sex) {
    case "Male":
      return "Male (1.0)";
    case "Female":
      return "Female (0.1)";
    case "Unsexed":
      return "Unsexed";
  }
}

export function formatStatusLabel(status: PythonStatus): string {
  return status === "available" ? "Tersedia" : "Terjual";
}

export function parseCommaSeparatedGenes(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Mengekstrak path objek di dalam bucket Supabase Storage `python-images`
 * dari URL publiknya agar dapat dihapus dengan aman.
 */
export function extractStoragePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${PYTHON_IMAGES_BUCKET}/`;
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) {
    return null;
  }

  const rawPath = url.slice(markerIndex + marker.length).split("?")[0];
  if (!rawPath) {
    return null;
  }

  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

/**
 * Membuat nama folder yang aman untuk path file di Supabase Storage.
 */
export function sanitizeStorageFolder(codeId: string): string {
  const cleaned = codeId
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "draft";
}
