import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Jalankan validasi sesi Supabase hanya pada rute admin & login
  // agar halaman katalog publik (/) tidak terkena latensi auth network call
  matcher: ["/admin/:path*", "/login"],
};
