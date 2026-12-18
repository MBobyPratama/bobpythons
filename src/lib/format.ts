import type { PythonSex, PythonStatus } from "@/types/python";

export const PYTHON_IMAGES_BUCKET = "python-images";
export const MAX_IMAGE_COUNT = 4;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const FEEDING_HABIT_OPTIONS = [
  "Rat - F/T (Frozen-Thawed)",
  "Rat - Pre-killed / Fresh-killed",
  "Rat - F/T & Pre-killed",
  "Rat - Live",
  "Rat - Live & Pre-killed",
  "Mencit - F/T (Frozen-Thawed)",
  "Mencit - Pre-killed / Fresh-killed",
  "Mencit - F/T & Pre-killed",
  "Mencit - Live",
  "Mencit - Live & Pre-killed",
  "Rat & Mencit - F/T (Frozen-Thawed)",
  "Rat & Mencit - Pre-killed",
  "Rat & Mencit - F/T & Pre-killed",
  "Rat & Mencit - Live",
  "Rat & Mencit - Semua Metode (Tidak Rewel)",
  "ASF - F/T (Frozen-Thawed)",
  "ASF - Pre-killed",
  "ASF - Live",
  "Lainnya (Lihat Catatan)",
] as const;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;

export const INDONESIAN_MONTHS_LONG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

const INDONESIAN_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

/**
 * Memformat DOB (`YYYY-MM` atau `YYYY-MM-DD`) menjadi format Bulan & Tahun Indonesia
 * (contoh: "Mar 2026" atau "Maret 2026"). Data teks lama tampil apa adanya.
 */
export function formatDobDisplay(
  rawDob: string,
  style: "short" | "long" = "short",
): string {
  const trimmed = rawDob.trim();
  const match = ISO_DATE_PATTERN.exec(trimmed);
  if (!match) {
    return trimmed;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;

  if (monthIndex < 0 || monthIndex > 11) {
    return trimmed;
  }

  const monthName =
    style === "long"
      ? INDONESIAN_MONTHS_LONG[monthIndex]
      : INDONESIAN_MONTHS_SHORT[monthIndex];

  return `${monthName} ${year}`;
}

/**
 * Mengurai nilai DOB (`YYYY-MM`, `YYYY-MM-DD`, atau teks seperti "Maret 2026")
 * menjadi pasangan `{ month: "01".."12", year: "2026" }` untuk pemilih Bulan & Tahun.
 */
export function parseDobToMonthYear(rawDob: string): {
  month: string;
  year: string;
} {
  const trimmed = rawDob.trim();
  const isoMatch = ISO_DATE_PATTERN.exec(trimmed);
  if (isoMatch) {
    return { year: isoMatch[1], month: isoMatch[2] };
  }

  const normalized = trimmed.toLowerCase();
  const yearMatch = /\b(20\d{2}|19\d{2})\b/.exec(normalized);
  const year = yearMatch ? yearMatch[1] : "";

  let month = "";
  for (let i = 0; i < 12; i++) {
    const longName = INDONESIAN_MONTHS_LONG[i].toLowerCase();
    const shortName = INDONESIAN_MONTHS_SHORT[i].toLowerCase();
    if (normalized.includes(longName) || normalized.includes(shortName)) {
      month = String(i + 1).padStart(2, "0");
      break;
    }
  }

  return { month, year };
}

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
 * Menggabungkan input Sire (Jantan) dan Dam (Betina) menjadi satu string `pairing_info`
 * untuk disimpan di database (contoh: "Banana Enchi x Pastel Clown").
 */
export function formatPairingInfo(sire: string, dam: string): string | null {
  const cleanSire = sire.trim();
  const cleanDam = dam.trim();

  if (cleanSire && cleanDam) {
    return `${cleanSire} x ${cleanDam}`;
  }
  if (cleanSire) {
    return `Sire: ${cleanSire}`;
  }
  if (cleanDam) {
    return `Dam: ${cleanDam}`;
  }
  return null;
}

/**
 * Memisahkan string `pairing_info` menjadi pasangan `{ sire, dam }`.
 * Mendukung format "Sire x Dam", "Sire × Dam", "Sire: ...", dan "Dam: ...".
 */
export function parsePairingInfo(pairingInfo: string | null): {
  sire: string;
  dam: string;
} {
  if (!pairingInfo || !pairingInfo.trim()) {
    return { sire: "", dam: "" };
  }

  const trimmed = pairingInfo.trim();

  if (/^sire\s*:/i.test(trimmed) && !/\s+[x×]\s+/i.test(trimmed)) {
    return { sire: trimmed.replace(/^sire\s*:\s*/i, "").trim(), dam: "" };
  }
  if (/^dame?\s*:/i.test(trimmed) && !/\s+[x×]\s+/i.test(trimmed)) {
    return { sire: "", dam: trimmed.replace(/^dame?\s*:\s*/i, "").trim() };
  }

  const parts = trimmed.split(/\s+[x×]\s+/i);
  if (parts.length >= 2) {
    return {
      sire: parts[0].replace(/^sire\s*:\s*/i, "").trim(),
      dam: parts.slice(1).join(" x ").replace(/^dame?\s*:\s*/i, "").trim(),
    };
  }

  return { sire: trimmed, dam: "" };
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
 * Menghitung estimasi Kode ID berikutnya dengan format 3 digit per tahun (`BP-YYNNN`,
 * contoh: `BP-26001`, `BP-26002`). Digunakan untuk pratinjau awal dan fallback aman.
 */
export function estimateNextCodeId(existingCodeIds: string[]): string {
  const yearSuffix = String(new Date().getFullYear()).slice(-2);
  const pattern = new RegExp(`^BP-${yearSuffix}(\\d+)$`, "i");
  const existingUpper = new Set(
    existingCodeIds.map((id) => id.trim().toUpperCase()),
  );

  let maxNum = 0;
  for (const rawId of existingCodeIds) {
    const match = pattern.exec(rawId.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  let nextNum = maxNum + 1;
  let candidate = `BP-${yearSuffix}${String(nextNum).padStart(3, "0")}`;
  while (existingUpper.has(candidate)) {
    nextNum += 1;
    candidate = `BP-${yearSuffix}${String(nextNum).padStart(3, "0")}`;
  }

  return candidate;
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
