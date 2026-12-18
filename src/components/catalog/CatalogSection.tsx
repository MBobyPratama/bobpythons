"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import type { PythonListing } from "@/types/python";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/whatsapp";
import {
  FilterBar,
  type CatalogSexFilter,
  type CatalogStatusFilter,
} from "@/components/catalog/FilterBar";
import { PythonCard } from "@/components/catalog/PythonCard";

const PythonDetailModal = dynamic(
  () =>
    import("@/components/catalog/PythonDetailModal").then(
      (mod) => mod.PythonDetailModal,
    ),
  { ssr: false },
);

interface CatalogSectionProps {
  initialListings: PythonListing[];
}

export function CatalogSection({ initialListings }: CatalogSectionProps) {
  const [statusFilter, setStatusFilter] =
    useState<CatalogStatusFilter>("available");
  const [sexFilter, setSexFilter] = useState<CatalogSexFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPython, setSelectedPython] = useState<PythonListing | null>(
    null,
  );

  const counts = useMemo(() => {
    const all = initialListings.length;
    const available = initialListings.filter(
      (item) => item.status === "available",
    ).length;
    const sold = all - available;
    return { available, sold, all };
  }, [initialListings]);

  const hasUnsexed = useMemo(
    () => initialListings.some((item) => item.sex === "Unsexed"),
    [initialListings],
  );

  const filteredListings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return initialListings.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (sexFilter !== "all" && item.sex !== sexFilter) {
        return false;
      }
      if (!normalizedQuery) return true;

      const searchableText = [
        item.code_id,
        item.morph_name,
        ...item.visual_genes,
        ...item.het_genes,
        item.pairing_info ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [initialListings, statusFilter, sexFilter, searchQuery]);

  const hasActiveSubFilters =
    sexFilter !== "all" || searchQuery.trim().length > 0;
  const isSoldOutState =
    statusFilter === "available" &&
    counts.available === 0 &&
    !hasActiveSubFilters;

  function handleResetFilters() {
    setSexFilter("all");
    setSearchQuery("");
    if (counts.available > 0) {
      setStatusFilter("available");
    } else {
      setStatusFilter("all");
    }
  }

  return (
    <section
      id="katalog"
      className="scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Heading Katalog */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-brand-ink sm:text-3xl">
              Katalog Ball Python
            </h2>
            <p className="mt-1 text-sm text-brand-ink-muted">
              Tahan &amp; geser foto untuk melihat sudut lain, atau klik foto
              dan nama morph untuk membuka detail lengkap.
            </p>
          </div>
          <p className="text-xs font-bold text-brand-ink-muted">
            Menampilkan{" "}
            <span className="text-brand-ink">{filteredListings.length}</span>{" "}
            ular
          </p>
        </div>

        {/* Filter Bar */}
        <FilterBar
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sexFilter={sexFilter}
          onSexFilterChange={setSexFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          counts={counts}
          hasUnsexed={hasUnsexed}
        />

        {/* Grid Katalog atau Empty State */}
        <div
          id="catalog-results-panel"
          role="tabpanel"
          aria-labelledby={`tab-${statusFilter}`}
        >
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {filteredListings.map((python) => (
              <PythonCard
                key={python.id}
                python={python}
                onSelect={setSelectedPython}
              />
            ))}
          </div>
        ) : isSoldOutState ? (
          /* Empty State: Stok Tersedia Kosong / Semua Terjual */
          <div className="flex flex-col items-center justify-center rounded-3xl border border-brand-ink/15 bg-brand-surface px-6 py-12 text-center sm:py-16">
            <div className="mb-5 h-44 w-44 sm:h-52 sm:w-52">
              <Image
                src="/images/mascot-soldout.avif"
                alt="Semua koleksi sedang istirahat (Sold Out)"
                width={416}
                height={416}
                className="h-full w-full object-contain"
              />
            </div>

            <h3 className="font-heading text-xl font-semibold text-brand-ink sm:text-2xl">
              Koleksi Tersedia Sedang Istirahat
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-ink-muted sm:text-base">
              Semua koleksi saat ini sedang istirahat (Sold Out). Pantau terus
              Instagram{" "}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-orange-text hover:underline"
              >
                {INSTAGRAM_HANDLE}
              </a>{" "}
              untuk update clutch berikutnya!
            </p>

            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>Pantau {INSTAGRAM_HANDLE}</span>
              </a>

              {counts.sold > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("sold")}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-ink/20 bg-brand-bg px-5 py-2.5 text-sm font-bold text-brand-ink transition hover:bg-brand-peach/30"
                >
                  <span>Lihat Arsip Terjual ({counts.sold})</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Empty State: Hasil Pencarian / Filter Tidak Ditemukan */
          <div className="flex flex-col items-center justify-center rounded-3xl border border-brand-ink/15 bg-brand-surface px-6 py-12 text-center sm:py-16">
            <div className="mb-5 h-40 w-40 sm:h-48 sm:w-48">
              <Image
                src="/images/mascot-404.avif"
                alt="Hasil pencarian tidak ditemukan"
                width={384}
                height={384}
                className="h-full w-full object-contain"
              />
            </div>

            <h3 className="font-heading text-xl font-semibold text-brand-ink sm:text-2xl">
              Ball Python Tidak Ditemukan
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-ink-muted sm:text-base">
              Belum ada koleksi yang cocok dengan filter atau kata kunci{" "}
              {searchQuery.trim() ? (
                <strong className="text-brand-ink">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </strong>
              ) : (
                "yang dipilih"
              )}
              . Coba reset filter untuk melihat koleksi lainnya.
            </p>

            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Filter</span>
            </button>
          </div>
        )}
        </div>
      </div>

      {/* Modal Detail Ular (di-load secara dinamis saat dibutuhkan) */}
      {selectedPython && (
        <PythonDetailModal
          python={selectedPython}
          onClose={() => setSelectedPython(null)}
        />
      )}
    </section>
  );
}
