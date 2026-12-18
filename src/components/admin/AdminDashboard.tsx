"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { PythonListing, PythonStatus } from "@/types/python";
import { createClient } from "@/lib/supabase/client";
import {
  extractStoragePathFromPublicUrl,
  PYTHON_IMAGES_BUCKET,
} from "@/lib/format";
import { mapDatabaseErrorMessage } from "@/lib/validation";
import { revalidateCatalogAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PythonForm } from "@/components/admin/PythonForm";
import {
  AdminTable,
  type AdminStatusFilter,
} from "@/components/admin/AdminTable";

interface AdminDashboardProps {
  initialListings: PythonListing[];
  initialError: string | null;
}

interface FeedbackState {
  type: "success" | "error";
  message: string;
}

export function AdminDashboard({
  initialListings,
  initialError,
}: AdminDashboardProps) {
  const [listings, setListings] = useState<PythonListing[]>(initialListings);
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<PythonListing | null>(
    null,
  );
  const [deletingListing, setDeletingListing] = useState<PythonListing | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackState | null>(
    initialError ? { type: "error", message: initialError } : null,
  );

  const stats = useMemo(() => {
    const total = listings.length;
    const available = listings.filter((item) => item.status === "available")
      .length;
    const sold = total - available;
    return { total, available, sold };
  }, [listings]);

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        item.code_id,
        item.morph_name,
        ...item.visual_genes,
        ...item.het_genes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [listings, statusFilter, searchQuery]);

  function openCreateForm() {
    setEditingListing(null);
    setIsFormOpen(true);
  }

  function openEditForm(listing: PythonListing) {
    setEditingListing(listing);
    setIsFormOpen(true);
  }

  function handleFormSaved(saved: PythonListing, mode: "create" | "edit") {
    setIsFormOpen(false);
    setEditingListing(null);

    if (mode === "create") {
      setListings((prev) => [saved, ...prev]);
      setFeedback({
        type: "success",
        message: `Listing ${saved.code_id} (${saved.morph_name}) berhasil ditambahkan.`,
      });
    } else {
      setListings((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item)),
      );
      setFeedback({
        type: "success",
        message: `Perubahan pada ${saved.code_id} (${saved.morph_name}) berhasil disimpan.`,
      });
    }
    void revalidateCatalogAction();
  }

  async function handleToggleStatus(listing: PythonListing) {
    const nextStatus: PythonStatus =
      listing.status === "available" ? "sold" : "available";

    setBusyIds((prev) => ({ ...prev, [listing.id]: true }));
    setFeedback(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("pythons")
        .update({ status: nextStatus })
        .eq("id", listing.id)
        .select("*")
        .single<PythonListing>();

      if (error) {
        setFeedback({
          type: "error",
          message: mapDatabaseErrorMessage(
            error,
            `Gagal mengubah status ${listing.code_id}. Silakan coba kembali.`,
          ),
        });
        return;
      }

      setListings((prev) =>
        prev.map((item) => (item.id === listing.id ? data : item)),
      );
      setFeedback({
        type: "success",
        message: `Status ${listing.code_id} diubah menjadi ${
          nextStatus === "available" ? "Tersedia" : "Terjual"
        }.`,
      });
      void revalidateCatalogAction();
    } catch {
      setFeedback({
        type: "error",
        message: `Gagal mengubah status ${listing.code_id}. Periksa koneksi internet Anda.`,
      });
    } finally {
      setBusyIds((prev) => ({ ...prev, [listing.id]: false }));
    }
  }

  async function handleToggleShowPrice(listing: PythonListing) {
    const nextShowPrice = !listing.show_price;

    setBusyIds((prev) => ({ ...prev, [listing.id]: true }));
    setFeedback(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("pythons")
        .update({ show_price: nextShowPrice })
        .eq("id", listing.id)
        .select("*")
        .single<PythonListing>();

      if (error) {
        setFeedback({
          type: "error",
          message: mapDatabaseErrorMessage(
            error,
            `Gagal mengubah visibilitas harga ${listing.code_id}. Silakan coba kembali.`,
          ),
        });
        return;
      }

      setListings((prev) =>
        prev.map((item) => (item.id === listing.id ? data : item)),
      );
      setFeedback({
        type: "success",
        message: `Visibilitas harga ${listing.code_id} sekarang ${
          nextShowPrice ? "Aktif (Ditampilkan)" : "Nonaktif (Tanya WA)"
        }.`,
      });
      void revalidateCatalogAction();
    } catch {
      setFeedback({
        type: "error",
        message: `Gagal mengubah visibilitas harga ${listing.code_id}. Periksa koneksi internet Anda.`,
      });
    } finally {
      setBusyIds((prev) => ({ ...prev, [listing.id]: false }));
    }
  }

  async function handleConfirmDelete() {
    if (!deletingListing) return;

    setIsDeleting(true);
    setFeedback(null);

    try {
      const supabase = createClient();

      // 1. Hapus data dari database terlebih dahulu
      const { error: deleteRowError } = await supabase
        .from("pythons")
        .delete()
        .eq("id", deletingListing.id);

      if (deleteRowError) {
        setFeedback({
          type: "error",
          message: mapDatabaseErrorMessage(
            deleteRowError,
            `Gagal menghapus ${deletingListing.code_id}. Silakan coba kembali.`,
          ),
        });
        return;
      }

      // 2. Bersihkan seluruh foto terkait di bucket Supabase Storage
      const storagePaths = deletingListing.images
        .map(extractStoragePathFromPublicUrl)
        .filter((path): path is string => path !== null);

      if (storagePaths.length > 0) {
        await supabase.storage.from(PYTHON_IMAGES_BUCKET).remove(storagePaths);
      }

      setListings((prev) =>
        prev.filter((item) => item.id !== deletingListing.id),
      );
      setFeedback({
        type: "success",
        message: `Listing ${deletingListing.code_id} (${deletingListing.morph_name}) beserta fotonya telah dihapus.`,
      });
      setDeletingListing(null);
      void revalidateCatalogAction();
    } catch {
      setFeedback({
        type: "error",
        message: `Gagal menghapus ${deletingListing.code_id}. Periksa koneksi internet Anda.`,
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Judul & Tombol Tambah */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-brand-ink sm:text-3xl">
            Manajemen Katalog Ball Python
          </h1>
          <p className="mt-1 text-sm text-brand-ink-muted">
            Kelola daftar ular, foto galeri, status ketersediaan, dan visibilitas
            harga secara cepat.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={openCreateForm}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Ball Python</span>
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-status-available-text/25 bg-status-available-bg text-status-available-text"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-75 hover:opacity-100"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 3 Kartu Statistik Ringkas */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-brand-ink/15 bg-brand-bg p-3.5 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-brand-ink-muted sm:text-sm">
              Total Koleksi
            </span>
            <span className="hidden rounded-xl bg-brand-peach/45 p-2 text-brand-ink sm:inline-flex">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-semibold text-brand-ink sm:text-3xl">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-ink/15 bg-brand-bg p-3.5 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-status-available-text sm:text-sm">
              Tersedia
            </span>
            <span className="hidden rounded-xl bg-status-available-bg p-2 text-status-available-text sm:inline-flex">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-semibold text-status-available-text sm:text-3xl">
            {stats.available}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-ink/15 bg-brand-bg p-3.5 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-status-sold-text sm:text-sm">
              Terjual
            </span>
            <span className="hidden rounded-xl bg-status-sold-bg p-2 text-status-sold-text sm:inline-flex">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-semibold text-status-sold-text sm:text-3xl">
            {stats.sold}
          </p>
        </div>
      </div>

      {/* Daftar Listing & Aksi Cepat */}
      <AdminTable
        listings={filteredListings}
        totalCount={stats.total}
        availableCount={stats.available}
        soldCount={stats.sold}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        busyIds={busyIds}
        onToggleStatus={(listing) => {
          void handleToggleStatus(listing);
        }}
        onToggleShowPrice={(listing) => {
          void handleToggleShowPrice(listing);
        }}
        onEdit={openEditForm}
        onRequestDelete={setDeletingListing}
        onCreateNew={openCreateForm}
      />

      {/* Modal Form Tambah / Edit */}
      <PythonForm
        isOpen={isFormOpen}
        editingListing={editingListing}
        existingCodeIds={listings.map((item) => item.code_id)}
        onClose={() => {
          setIsFormOpen(false);
          setEditingListing(null);
        }}
        onSaved={handleFormSaved}
      />

      {/* Modal Konfirmasi Hapus */}
      <Modal
        isOpen={deletingListing !== null}
        onClose={() => {
          if (!isDeleting) setDeletingListing(null);
        }}
        title="Hapus Listing Ball Python?"
        maxWidthClass="max-w-md"
        preventClose={isDeleting}
      >
        {deletingListing && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-brand-ink-muted">
              Anda yakin ingin menghapus{" "}
              <strong className="text-brand-ink">
                {deletingListing.code_id} — {deletingListing.morph_name}
              </strong>
              ? Data listing beserta seluruh fotonya di penyimpanan Supabase
              akan dihapus permanen dan tidak dapat dikembalikan.
            </p>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                disabled={isDeleting}
                onClick={() => setDeletingListing(null)}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                isLoading={isDeleting}
                onClick={() => {
                  void handleConfirmDelete();
                }}
              >
                <Trash2 className="h-4 w-4" />
                <span>Ya, Hapus Permanen</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
