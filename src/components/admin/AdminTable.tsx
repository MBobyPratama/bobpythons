"use client";

import Image from "next/image";
import {
  ArrowLeftRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { PythonListing, PythonStatus } from "@/types/python";
import {
  formatDobDisplay,
  formatRupiah,
  formatSexLabel,
  formatStatusLabel,
} from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";

export type AdminStatusFilter = "all" | PythonStatus;

interface AdminTableProps {
  listings: PythonListing[];
  totalCount: number;
  availableCount: number;
  soldCount: number;
  statusFilter: AdminStatusFilter;
  onStatusFilterChange: (filter: AdminStatusFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  busyIds: Record<string, boolean>;
  onToggleStatus: (listing: PythonListing) => void;
  onToggleShowPrice: (listing: PythonListing) => void;
  onEdit: (listing: PythonListing) => void;
  onRequestDelete: (listing: PythonListing) => void;
  onCreateNew: () => void;
}

export function AdminTable({
  listings,
  totalCount,
  availableCount,
  soldCount,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  busyIds,
  onToggleStatus,
  onToggleShowPrice,
  onEdit,
  onRequestDelete,
  onCreateNew,
}: AdminTableProps) {
  const filterTabs: { value: AdminStatusFilter; label: string; count: number }[] =
    [
      { value: "all", label: "Semua", count: totalCount },
      { value: "available", label: "Tersedia", count: availableCount },
      { value: "sold", label: "Terjual", count: soldCount },
    ];

  return (
    <section className="rounded-2xl border border-brand-ink/15 bg-brand-bg shadow-sm">
      {/* Bar Filter & Pencarian */}
      <div className="flex flex-col gap-3 border-b border-brand-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusFilterChange(tab.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-brand-orange text-brand-ink shadow-sm"
                    : "border border-brand-ink/15 bg-brand-surface text-brand-ink hover:bg-brand-peach/30"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active
                      ? "bg-brand-ink/15 text-brand-ink"
                      : "bg-brand-bg text-brand-ink-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/45" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Cari Kode ID atau Morph..."
            aria-label="Cari listing berdasarkan Kode ID atau Morph"
            className="w-full rounded-full border border-brand-ink/20 bg-brand-surface py-2 pl-9 pr-8 text-sm text-brand-ink placeholder:text-brand-ink/45 focus:border-brand-orange focus:bg-brand-bg focus:outline-none focus:ring-2 focus:ring-brand-orange/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-ink/60 hover:text-brand-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Empty States */}
      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-4 h-28 w-28">
            <Image
              src="/images/mascot-hero.avif"
              alt="Belum ada koleksi Ball Python"
              width={224}
              height={224}
              className="h-full w-full object-contain"
            />
          </div>
          <h3 className="font-heading text-lg font-semibold text-brand-ink">
            Belum Ada Listing Ball Python
          </h3>
          <p className="mt-1 max-w-sm text-sm text-brand-ink-muted">
            Mulai tambahkan Ball Python pertama Anda agar langsung muncul di
            katalog publik BoBPythons.id.
          </p>
          <Button
            variant="primary"
            className="mt-5"
            onClick={onCreateNew}
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Ball Python Pertama</span>
          </Button>
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-4 h-24 w-24">
            <Image
              src="/images/mascot-404.avif"
              alt="Listing tidak ditemukan"
              width={192}
              height={192}
              className="h-full w-full object-contain"
            />
          </div>
          <h3 className="font-heading text-lg font-semibold text-brand-ink">
            Tidak Ada Listing yang Cocok
          </h3>
          <p className="mt-1 text-sm text-brand-ink-muted">
            Coba ubah tab status atau kata kunci pencarian Anda.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              onStatusFilterChange("all");
              onSearchQueryChange("");
            }}
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <>
          {/* Tampilan Kartu Mobile-First (< lg) */}
          <div className="divide-y divide-brand-ink/10 lg:hidden">
            {listings.map((item) => {
              const isBusy = Boolean(busyIds[item.id]);
              const thumbUrl = item.images[0] ?? "/images/mascot-hero.avif";

              return (
                <article key={item.id} className="space-y-3.5 p-4">
                  <div className="flex gap-3">
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-ink/10 bg-brand-surface">
                      <Image
                        src={thumbUrl}
                        alt={item.morph_name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-brand-ink-muted">
                          {item.code_id}
                        </span>
                        <Badge
                          variant={
                            item.status === "available" ? "available" : "sold"
                          }
                        >
                          {formatStatusLabel(item.status)}
                        </Badge>
                      </div>

                      <h3 className="mt-1 truncate font-heading text-base font-semibold text-brand-ink">
                        {item.morph_name}
                      </h3>

                      <p className="mt-0.5 text-xs text-brand-ink-muted">
                        {formatSexLabel(item.sex)} •{" "}
                        {formatDobDisplay(item.dob, "short")} •{" "}
                        {item.weight_grams}g
                      </p>

                      <p className="mt-1 text-xs font-bold text-brand-ink">
                        {item.price_idr !== null
                          ? formatRupiah(item.price_idr)
                          : "Harga belum diisi"}
                        <span className="ml-1.5 font-normal text-brand-ink-muted">
                          ({item.show_price ? "Ditampilkan" : "Disembunyikan"})
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Aksi Cepat 1-Klik Mobile */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-surface px-3 py-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onToggleStatus(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                        item.status === "available"
                          ? "bg-status-sold-bg text-status-sold-text hover:opacity-85"
                          : "bg-status-available-bg text-status-available-text hover:opacity-85"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {item.status === "available"
                          ? "Tandai Terjual"
                          : "Tandai Tersedia"}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-brand-ink-muted">
                        Harga:
                      </span>
                      <Toggle
                        size="sm"
                        checked={item.show_price}
                        disabled={isBusy}
                        onChange={() => onToggleShowPrice(item)}
                        ariaLabel={`Toggle tampilkan harga untuk ${item.code_id}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => onEdit(item)}
                      className="w-full"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="dangerOutline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => onRequestDelete(item)}
                      className="w-full"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Tampilan Tabel Desktop (lg+) */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-brand-ink/10 bg-brand-surface/70 text-xs font-bold uppercase tracking-wide text-brand-ink-muted">
                  <th className="px-6 py-3.5">Ball Python</th>
                  <th className="px-4 py-3.5">Spesifikasi</th>
                  <th className="px-4 py-3.5">Harga &amp; Visibilitas</th>
                  <th className="px-4 py-3.5">Status (1-Klik)</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ink/10 text-sm">
                {listings.map((item) => {
                  const isBusy = Boolean(busyIds[item.id]);
                  const thumbUrl = item.images[0] ?? "/images/mascot-hero.avif";

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-brand-surface/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-brand-ink/10 bg-brand-surface">
                            <Image
                              src={thumbUrl}
                              alt={item.morph_name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-brand-ink-muted">
                              {item.code_id}
                            </span>
                            <p className="font-heading text-base font-semibold text-brand-ink">
                              {item.morph_name}
                            </p>
                            {(item.visual_genes.length > 0 ||
                              item.het_genes.length > 0) && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {item.visual_genes.slice(0, 2).map((gene, i) => (
                                  <Badge
                                    key={`v-${gene}-${i}`}
                                    variant="visual"
                                    className="px-2 py-0 text-[11px]"
                                  >
                                    {gene}
                                  </Badge>
                                ))}
                                {item.het_genes.slice(0, 2).map((gene, i) => (
                                  <Badge
                                    key={`h-${gene}-${i}`}
                                    variant="het"
                                    className="px-2 py-0 text-[11px]"
                                  >
                                    {gene}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-semibold text-brand-ink">
                          {formatSexLabel(item.sex)}
                        </p>
                        <p className="text-xs text-brand-ink-muted">
                          DOB: {formatDobDisplay(item.dob, "short")} •{" "}
                          {item.weight_grams}g
                        </p>
                        <p className="mt-0.5 text-xs text-brand-ink-muted">
                          {item.feeding_habit}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-bold text-brand-ink">
                          {item.price_idr !== null
                            ? formatRupiah(item.price_idr)
                            : "—"}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Toggle
                            size="sm"
                            checked={item.show_price}
                            disabled={isBusy}
                            onChange={() => onToggleShowPrice(item)}
                            ariaLabel={`Toggle tampilkan harga untuk ${item.code_id}`}
                          />
                          <span className="text-xs font-semibold text-brand-ink-muted">
                            {item.show_price ? "Tampil" : "Tanya WA"}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onToggleStatus(item)}
                          title="Klik untuk mengubah status ketersediaan"
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                            item.status === "available"
                              ? "bg-status-available-bg text-status-available-text hover:ring-2 hover:ring-status-available-text/25"
                              : "bg-status-sold-bg text-status-sold-text hover:ring-2 hover:ring-status-sold-text/25"
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          )}
                          <span>{formatStatusLabel(item.status)}</span>
                        </button>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => onEdit(item)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="dangerOutline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => onRequestDelete(item)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
