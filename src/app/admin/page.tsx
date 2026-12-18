import type { PythonListing } from "@/types/python";
import { createClient } from "@/lib/supabase/server";
import { mapDatabaseErrorMessage } from "@/lib/validation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pythons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[AdminPage] Gagal memuat daftar pythons:", error.code);
  }

  const listings: PythonListing[] = (data as PythonListing[] | null) ?? [];
  const initialError = error
    ? mapDatabaseErrorMessage(
        error,
        "Gagal memuat daftar Ball Python. Pastikan koneksi dan migrasi database Supabase sudah siap.",
      )
    : null;

  return (
    <AdminDashboard initialListings={listings} initialError={initialError} />
  );
}
