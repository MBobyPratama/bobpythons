import type { PythonListing } from "@/types/python";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/catalog/Navbar";
import { Hero } from "@/components/catalog/Hero";
import { CatalogSection } from "@/components/catalog/CatalogSection";
import { ShippingSection } from "@/components/catalog/ShippingSection";
import { Footer } from "@/components/catalog/Footer";

export const dynamic = "force-dynamic";

async function fetchPublicListings(): Promise<PythonListing[]> {
  const hasSupabaseEnv =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!hasSupabaseEnv) {
    return [];
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("pythons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as PythonListing[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const listings = await fetchPublicListings();
  const availableCount = listings.filter(
    (item) => item.status === "available",
  ).length;

  return (
    <div id="top" className="flex min-h-screen flex-col bg-brand-bg">
      <Navbar />
      <main className="flex-1">
        <Hero availableCount={availableCount} />
        <CatalogSection initialListings={listings} />
        <ShippingSection />
      </main>
      <Footer />
    </div>
  );
}
