import type { PythonListing } from "@/types/python";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pythons")
    .select("*")
    .order("created_at", { ascending: false });

  const listings: PythonListing[] = (data as PythonListing[] | null) ?? [];
  const initialError = error
    ? `Gagal memuat daftar Ball Python dari Supabase: ${error.message}. Pastikan skrip migrasi 001_initial_schema.sql sudah dijalankan.`
    : null;

  return (
    <AdminDashboard initialListings={listings} initialError={initialError} />
  );
}
