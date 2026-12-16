import type { PythonListing } from "@/types/python";

export const WHATSAPP_NUMBER = "6288213037677";
export const WHATSAPP_DISPLAY = "088213037677";
export const INSTAGRAM_HANDLE = "@bobpythons.id";
export const INSTAGRAM_URL = "https://instagram.com/bobpythons.id";
export const CONTACT_EMAIL = "bobpythons.id@gmail.com";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getGeneralWhatsAppUrl(): string {
  return buildWhatsAppUrl(
    "Halo BoBPythons.id, saya ingin bertanya tentang koleksi Ball Python yang tersedia.",
  );
}

export function getPythonWhatsAppUrl(
  python: Pick<PythonListing, "code_id" | "morph_name" | "sex" | "status">,
): string {
  if (python.status === "sold") {
    return buildWhatsAppUrl(
      `Halo BoBPythons.id, saya melihat arsip Ball Python ${python.code_id} - ${python.morph_name} (${python.sex}) yang sudah terjual. Boleh info jika ada project serupa?`,
    );
  }

  return buildWhatsAppUrl(
    `Halo BoBPythons.id, saya tertarik dengan Ball Python ${python.code_id} - ${python.morph_name} (${python.sex}). Boleh info harga dan ketersediaannya?`,
  );
}
