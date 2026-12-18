import type { PythonListing } from "@/types/python";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDobDisplay } from "@/lib/format";
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  WHATSAPP_NUMBER,
} from "@/lib/whatsapp";
import { Navbar } from "@/components/catalog/Navbar";
import { Hero } from "@/components/catalog/Hero";
import { CatalogSection } from "@/components/catalog/CatalogSection";
import { ShippingSection } from "@/components/catalog/ShippingSection";
import { Footer } from "@/components/catalog/Footer";

export const revalidate = 60;

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://bobpythons.id"
).replace(/\/$/, "");

const PUBLIC_PYTHON_COLUMNS =
  "id, code_id, morph_name, visual_genes, het_genes, sex, dob, weight_grams, feeding_habit, pairing_info, notes, price_idr, show_price, status, images, created_at, updated_at";

function sanitizePublicListings(rows: PythonListing[]): PythonListing[] {
  return rows.map((item) => ({
    ...item,
    // Pastikan nominal harga tidak pernah bocor ke payload publik saat show_price = false
    price_idr: item.show_price ? item.price_idr : null,
  }));
}

async function fetchPublicListings(): Promise<PythonListing[]> {
  const hasSupabaseEnv =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!hasSupabaseEnv) {
    return [];
  }

  try {
    const supabase = createPublicClient();

    // Utamakan view publik (002_security_hardening.sql) yang menyembunyikan harga di level DB
    const viewQuery = await supabase
      .from("public_pythons")
      .select(PUBLIC_PYTHON_COLUMNS)
      .order("created_at", { ascending: false });

    if (!viewQuery.error && viewQuery.data) {
      return sanitizePublicListings(viewQuery.data as PythonListing[]);
    }

    // Fallback aman sebelum migrasi 002_security_hardening.sql dijalankan
    const tableQuery = await supabase
      .from("pythons")
      .select(PUBLIC_PYTHON_COLUMNS)
      .order("created_at", { ascending: false });

    if (tableQuery.error || !tableQuery.data) {
      return [];
    }

    return sanitizePublicListings(tableQuery.data as PythonListing[]);
  } catch {
    return [];
  }
}

function buildStructuredData(listings: PythonListing[]) {
  const availableListings = listings.filter(
    (item) => item.status === "available",
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "BoBPythons.id",
        url: SITE_URL,
        logo: `${SITE_URL}/og-image.png`,
        email: CONTACT_EMAIL,
        sameAs: [INSTAGRAM_URL],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: `+${WHATSAPP_NUMBER}`,
          contactType: "sales",
          areaServed: "ID",
          availableLanguage: ["Indonesian"],
        },
      },
      {
        "@type": "ItemList",
        name: "Katalog Ball Python Tersedia BoBPythons.id",
        numberOfItems: availableListings.length,
        itemListElement: availableListings.slice(0, 24).map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Product",
            sku: item.code_id,
            name: `${item.code_id} — ${item.morph_name}`,
            description: `Ball Python ${item.morph_name} (${item.sex}), DOB ${formatDobDisplay(item.dob, "long")}, bobot ${item.weight_grams}g, pakan ${item.feeding_habit}.`,
            image: item.images[0]
              ? item.images[0].startsWith("http")
                ? item.images[0]
                : `${SITE_URL}${item.images[0]}`
              : `${SITE_URL}/og-image.png`,
            brand: {
              "@type": "Brand",
              name: "BoBPythons.id",
            },
            ...(item.show_price && item.price_idr !== null
              ? {
                  offers: {
                    "@type": "Offer",
                    priceCurrency: "IDR",
                    price: item.price_idr,
                    availability: "https://schema.org/InStock",
                    url: `${SITE_URL}/#katalog`,
                  },
                }
              : {}),
          },
        })),
      },
    ],
  };
}

export default async function HomePage() {
  const listings = await fetchPublicListings();
  const jsonLd = JSON.stringify(buildStructuredData(listings)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <div id="top" className="flex min-h-screen flex-col bg-brand-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <a
        href="#katalog"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Lewati ke katalog utama
      </a>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <CatalogSection initialListings={listings} />
        <ShippingSection />
      </main>
      <Footer />
    </div>
  );
}
