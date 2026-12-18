"use client";

import { Search, X } from "lucide-react";
import type { PythonSex, PythonStatus } from "@/types/python";

export type CatalogStatusFilter = PythonStatus | "all";
export type CatalogSexFilter = PythonSex | "all";

interface FilterBarProps {
  statusFilter: CatalogStatusFilter;
  onStatusFilterChange: (next: CatalogStatusFilter) => void;
  sexFilter: CatalogSexFilter;
  onSexFilterChange: (next: CatalogSexFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (next: string) => void;
  counts: {
    available: number;
    sold: number;
    all: number;
  };
  hasUnsexed: boolean;
}

export function FilterBar({
  statusFilter,
  onStatusFilterChange,
  sexFilter,
  onSexFilterChange,
  searchQuery,
  onSearchQueryChange,
  counts,
  hasUnsexed,
}: FilterBarProps) {
  const statusTabs: {
    value: CatalogStatusFilter;
    label: string;
    count: number;
  }[] = [
    { value: "available", label: "Tersedia", count: counts.available },
    { value: "sold", label: "Terjual", count: counts.sold },
    { value: "all", label: "Semua", count: counts.all },
  ];

  const sexOptions: { value: CatalogSexFilter; label: string }[] = [
    { value: "all", label: "Semua Kelamin" },
    { value: "Male", label: "Male (1.0)" },
    { value: "Female", label: "Female (0.1)" },
    ...(hasUnsexed
      ? [{ value: "Unsexed" as const, label: "Unsexed" }]
      : []),
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-brand-ink/15 bg-brand-surface p-4 shadow-sm sm:p-5">
      {/* Baris 1: Tab Filter Status Utama + Pencarian Cepat */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter status ketersediaan Ball Python"
          className="flex flex-wrap items-center gap-2"
        >
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                id={`tab-${tab.value}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="catalog-results-panel"
                onClick={() => onStatusFilterChange(tab.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-brand-orange text-brand-ink shadow-sm"
                    : "border border-brand-ink/15 bg-brand-bg text-brand-ink hover:bg-brand-peach/30"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-brand-ink/15 text-brand-ink"
                      : "bg-brand-surface text-brand-ink-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pencarian Cepat */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/45" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Cari morph, gen, atau Kode ID..."
            aria-label="Cari morph, gen, atau Kode ID"
            className="w-full rounded-full border border-brand-ink/20 bg-brand-bg py-2.5 pl-10 pr-9 text-sm text-brand-ink placeholder:text-brand-ink/45 transition focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              aria-label="Hapus kata kunci pencarian"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-ink/60 transition hover:bg-brand-surface hover:text-brand-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Baris 2: Filter Jenis Kelamin */}
      <div className="flex flex-wrap items-center gap-2 border-t border-brand-ink/10 pt-3">
        <span className="mr-1 text-xs font-bold text-brand-ink-muted">
          Jenis Kelamin:
        </span>
        {sexOptions.map((option) => {
          const active = sexFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onSexFilterChange(option.value)}
              className={`min-h-[28px] rounded-full px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-brand-ink text-white"
                  : "border border-brand-ink/15 bg-brand-bg text-brand-ink hover:bg-brand-peach/30"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
