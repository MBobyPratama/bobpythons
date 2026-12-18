"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

/**
 * Memicu pembaruan cache ISR halaman katalog publik (/) secara instan
 * setelah admin menambah, mengubah, atau menghapus listing.
 */
export async function revalidateCatalogAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  revalidatePath("/");
}
