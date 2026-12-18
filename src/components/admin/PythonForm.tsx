"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type {
  PythonFormInput,
  PythonListing,
  PythonSex,
  PythonStatus,
} from "@/types/python";
import { createClient } from "@/lib/supabase/client";
import {
  extractStoragePathFromPublicUrl,
  formatRupiah,
  parseCommaSeparatedGenes,
  PYTHON_IMAGES_BUCKET,
} from "@/lib/format";
import {
  INPUT_LIMITS,
  isAllowedPythonImageUrl,
  mapDatabaseErrorMessage,
} from "@/lib/validation";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Toggle } from "@/components/ui/Toggle";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface PythonFormProps {
  isOpen: boolean;
  editingListing: PythonListing | null;
  onClose: () => void;
  onSaved: (savedListing: PythonListing, mode: "create" | "edit") => void;
}

const SEX_OPTIONS: { value: PythonSex; label: string }[] = [
  { value: "Male", label: "Male (1.0)" },
  { value: "Female", label: "Female (0.1)" },
  { value: "Unsexed", label: "Unsexed" },
];

const STATUS_OPTIONS: { value: PythonStatus; label: string }[] = [
  { value: "available", label: "Tersedia" },
  { value: "sold", label: "Terjual" },
];

async function deleteStorageUrls(urls: string[]): Promise<void> {
  const paths = urls
    .map(extractStoragePathFromPublicUrl)
    .filter((path): path is string => path !== null);

  if (paths.length === 0) return;

  try {
    const supabase = createClient();
    await supabase.storage.from(PYTHON_IMAGES_BUCKET).remove(paths);
  } catch {
    // Jangan blokir alur utama jika pembersihan storage gagal sebagian
  }
}

export function PythonForm({
  isOpen,
  editingListing,
  onClose,
  onSaved,
}: PythonFormProps) {
  if (!isOpen) return null;

  return (
    <PythonFormDialog
      key={editingListing?.id ?? "create-new"}
      editingListing={editingListing}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

interface PythonFormDialogProps {
  editingListing: PythonListing | null;
  onClose: () => void;
  onSaved: (savedListing: PythonListing, mode: "create" | "edit") => void;
}

function PythonFormDialog({
  editingListing,
  onClose,
  onSaved,
}: PythonFormDialogProps) {
  const isEditMode = editingListing !== null;

  const [codeId, setCodeId] = useState(editingListing?.code_id ?? "");
  const [morphName, setMorphName] = useState(editingListing?.morph_name ?? "");
  const [sex, setSex] = useState<PythonSex>(editingListing?.sex ?? "Male");
  const [dob, setDob] = useState(editingListing?.dob ?? "");
  const [weightGrams, setWeightGrams] = useState(
    editingListing ? String(editingListing.weight_grams) : "",
  );
  const [feedingHabit, setFeedingHabit] = useState(
    editingListing?.feeding_habit ?? "",
  );
  const [status, setStatus] = useState<PythonStatus>(
    editingListing?.status ?? "available",
  );
  const [images, setImages] = useState<string[]>(editingListing?.images ?? []);

  const [visualGenesText, setVisualGenesText] = useState(
    editingListing ? editingListing.visual_genes.join(", ") : "",
  );
  const [hetGenesText, setHetGenesText] = useState(
    editingListing ? editingListing.het_genes.join(", ") : "",
  );
  const [pairingInfo, setPairingInfo] = useState(
    editingListing?.pairing_info ?? "",
  );
  const [notes, setNotes] = useState(editingListing?.notes ?? "");
  const [priceIdrText, setPriceIdrText] = useState(
    editingListing && editingListing.price_idr !== null
      ? String(editingListing.price_idr)
      : "",
  );
  const [showPrice, setShowPrice] = useState(
    editingListing?.show_price ?? false,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const newlyUploadedRef = useRef<string[]>([]);
  const removedExistingRef = useRef<string[]>([]);

  async function handleCancel() {
    if (isSubmitting) return;
    if (newlyUploadedRef.current.length > 0) {
      const toCleanup = [...newlyUploadedRef.current];
      newlyUploadedRef.current = [];
      await deleteStorageUrls(toCleanup);
    }
    onClose();
  }

  function handleNewUpload(uploadedUrl: string) {
    newlyUploadedRef.current.push(uploadedUrl);
  }

  function handleRemoveImage(removedUrl: string) {
    const newIndex = newlyUploadedRef.current.indexOf(removedUrl);
    if (newIndex !== -1) {
      newlyUploadedRef.current.splice(newIndex, 1);
      void deleteStorageUrls([removedUrl]);
    } else if (!removedExistingRef.current.includes(removedUrl)) {
      removedExistingRef.current.push(removedUrl);
    }
  }

  const parsedVisualGenes = parseCommaSeparatedGenes(visualGenesText);
  const parsedHetGenes = parseCommaSeparatedGenes(hetGenesText);
  const parsedPricePreview =
    priceIdrText.trim() !== "" && /^\d+$/.test(priceIdrText.trim())
      ? Number(priceIdrText.trim())
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedCodeId = codeId.trim();
    const trimmedMorphName = morphName.trim();
    const trimmedDob = dob.trim();
    const trimmedFeeding = feedingHabit.trim();
    const parsedWeight = Number.parseInt(weightGrams.trim(), 10);

    if (!trimmedCodeId) {
      setErrorMessage("Kode ID wajib diisi (contoh: BP-2601).");
      return;
    }
    if (trimmedCodeId.length > INPUT_LIMITS.codeId) {
      setErrorMessage(`Kode ID maksimal ${INPUT_LIMITS.codeId} karakter.`);
      return;
    }
    if (!trimmedMorphName) {
      setErrorMessage("Nama Morph wajib diisi.");
      return;
    }
    if (trimmedMorphName.length > INPUT_LIMITS.morphName) {
      setErrorMessage(
        `Nama Morph maksimal ${INPUT_LIMITS.morphName} karakter.`,
      );
      return;
    }
    if (!trimmedDob) {
      setErrorMessage("DOB / Tanggal menetas wajib diisi (contoh: Maret 2026).");
      return;
    }
    if (trimmedDob.length > INPUT_LIMITS.dob) {
      setErrorMessage(`DOB maksimal ${INPUT_LIMITS.dob} karakter.`);
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setErrorMessage("Bobot terkini wajib berupa angka lebih dari 0 gram.");
      return;
    }
    if (!trimmedFeeding) {
      setErrorMessage("Kebiasaan makan wajib diisi.");
      return;
    }
    if (trimmedFeeding.length > INPUT_LIMITS.feedingHabit) {
      setErrorMessage(
        `Kebiasaan makan maksimal ${INPUT_LIMITS.feedingHabit} karakter.`,
      );
      return;
    }
    if (pairingInfo.trim().length > INPUT_LIMITS.pairingInfo) {
      setErrorMessage(
        `Silsilah indukan maksimal ${INPUT_LIMITS.pairingInfo} karakter.`,
      );
      return;
    }
    if (notes.trim().length > INPUT_LIMITS.notes) {
      setErrorMessage(
        `Catatan tambahan maksimal ${INPUT_LIMITS.notes} karakter.`,
      );
      return;
    }
    if (
      parsedVisualGenes.length > INPUT_LIMITS.maxGenes ||
      parsedHetGenes.length > INPUT_LIMITS.maxGenes
    ) {
      setErrorMessage(
        `Jumlah tag gen masing-masing maksimal ${INPUT_LIMITS.maxGenes} item.`,
      );
      return;
    }
    if (
      parsedVisualGenes.some((g) => g.length > INPUT_LIMITS.maxGeneLength) ||
      parsedHetGenes.some((g) => g.length > INPUT_LIMITS.maxGeneLength)
    ) {
      setErrorMessage(
        `Panjang setiap nama gen maksimal ${INPUT_LIMITS.maxGeneLength} karakter.`,
      );
      return;
    }
    if (images.length === 0) {
      setErrorMessage("Unggah minimal 1 foto Ball Python terlebih dahulu.");
      return;
    }
    if (!images.every(isAllowedPythonImageUrl)) {
      setErrorMessage(
        "Terdapat URL foto yang tidak berasal dari penyimpanan resmi BoBPythons.id.",
      );
      return;
    }

    let parsedPrice: number | null = null;
    const trimmedPrice = priceIdrText.trim();
    if (trimmedPrice !== "") {
      if (!/^\d+$/.test(trimmedPrice)) {
        setErrorMessage(
          "Harga Rupiah hanya boleh berisi angka tanpa titik atau koma (contoh: 2500000).",
        );
        return;
      }
      parsedPrice = Number.parseInt(trimmedPrice, 10);
      if (!Number.isSafeInteger(parsedPrice) || parsedPrice < 0) {
        setErrorMessage("Nominal harga tidak valid.");
        return;
      }
    }

    const payload: PythonFormInput = {
      code_id: trimmedCodeId,
      morph_name: trimmedMorphName,
      visual_genes: parsedVisualGenes,
      het_genes: parsedHetGenes,
      sex,
      dob: trimmedDob,
      weight_grams: parsedWeight,
      feeding_habit: trimmedFeeding,
      pairing_info: pairingInfo.trim() || null,
      notes: notes.trim() || null,
      price_idr: parsedPrice,
      show_price: showPrice,
      status,
      images,
    };

    setIsSubmitting(true);
    try {
      const supabase = createClient();

      if (isEditMode && editingListing) {
        const { data, error } = await supabase
          .from("pythons")
          .update(payload)
          .eq("id", editingListing.id)
          .select("*")
          .single<PythonListing>();

        if (error) {
          setErrorMessage(
            mapDatabaseErrorMessage(
              error,
              "Gagal memperbarui listing. Silakan periksa kembali data Anda.",
              { codeId: trimmedCodeId },
            ),
          );
          setIsSubmitting(false);
          return;
        }

        if (removedExistingRef.current.length > 0) {
          await deleteStorageUrls(removedExistingRef.current);
          removedExistingRef.current = [];
        }
        newlyUploadedRef.current = [];
        onSaved(data, "edit");
      } else {
        const { data, error } = await supabase
          .from("pythons")
          .insert(payload)
          .select("*")
          .single<PythonListing>();

        if (error) {
          setErrorMessage(
            mapDatabaseErrorMessage(
              error,
              "Gagal menyimpan listing baru. Silakan periksa kembali data Anda.",
              { codeId: trimmedCodeId },
            ),
          );
          setIsSubmitting(false);
          return;
        }

        newlyUploadedRef.current = [];
        onSaved(data, "create");
      }
    } catch {
      setErrorMessage(
        "Terjadi kesalahan saat menyimpan data. Periksa koneksi internet Anda lalu coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={() => {
        void handleCancel();
      }}
      title={
        isEditMode
          ? `Edit Listing — ${editingListing.code_id}`
          : "Tambah Listing Ball Python"
      }
      subtitle="Isi informasi utama ular terlebih dahulu, lalu lengkapi detail genetik & harga jika diperlukan."
      maxWidthClass="max-w-3xl"
      preventClose={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Bagian 1: Informasi Utama (Wajib) */}
        <section className="space-y-4 rounded-2xl border border-brand-ink/10 bg-brand-surface/60 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-brand-ink">
              1. Informasi Utama
            </h3>
            <span className="rounded-full bg-brand-peach/50 px-2.5 py-0.5 text-[11px] font-bold text-brand-ink">
              Wajib Diisi
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="code_id"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Kode ID <span className="text-red-600">*</span>
              </label>
              <input
                id="code_id"
                type="text"
                maxLength={INPUT_LIMITS.codeId}
                required
                disabled={isSubmitting}
                value={codeId}
                onChange={(event) => setCodeId(event.target.value)}
                placeholder="Contoh: BP-2601"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="morph_name"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Nama Morph <span className="text-red-600">*</span>
              </label>
              <input
                id="morph_name"
                type="text"
                maxLength={INPUT_LIMITS.morphName}
                required
                disabled={isSubmitting}
                value={morphName}
                onChange={(event) => setMorphName(event.target.value)}
                placeholder="Contoh: Banana Enchi Het Clown"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-brand-ink">
                Jenis Kelamin <span className="text-red-600">*</span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {SEX_OPTIONS.map((option) => {
                  const active = sex === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setSex(option.value)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                        active
                          ? "border-brand-orange bg-brand-orange text-brand-ink shadow-sm"
                          : "border-brand-ink/15 bg-brand-bg text-brand-ink hover:bg-brand-surface"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-semibold text-brand-ink">
                Status Ketersediaan <span className="text-red-600">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((option) => {
                  const active = status === option.value;
                  const activeStyle =
                    option.value === "available"
                      ? "border-status-available-text bg-status-available-bg text-status-available-text"
                      : "border-status-sold-text bg-status-sold-bg text-status-sold-text";

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStatus(option.value)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        active
                          ? activeStyle
                          : "border-brand-ink/15 bg-brand-bg text-brand-ink hover:bg-brand-surface"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="dob"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                DOB / Tanggal Menetas <span className="text-red-600">*</span>
              </label>
              <input
                id="dob"
                type="text"
                maxLength={INPUT_LIMITS.dob}
                required
                disabled={isSubmitting}
                value={dob}
                onChange={(event) => setDob(event.target.value)}
                placeholder="Contoh: Maret 2026"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="weight_grams"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Bobot Terkini (gram) <span className="text-red-600">*</span>
              </label>
              <input
                id="weight_grams"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                disabled={isSubmitting}
                value={weightGrams}
                onChange={(event) => setWeightGrams(event.target.value)}
                placeholder="Contoh: 185"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="feeding_habit"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Kebiasaan Makan <span className="text-red-600">*</span>
              </label>
              <input
                id="feeding_habit"
                type="text"
                maxLength={INPUT_LIMITS.feedingHabit}
                required
                disabled={isSubmitting}
                value={feedingHabit}
                onChange={(event) => setFeedingHabit(event.target.value)}
                placeholder="Contoh: Rat Pre-killed (Lancar)"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
            </div>
          </div>

          <ImageUploader
            images={images}
            codeId={codeId}
            onChange={setImages}
            onNewUpload={handleNewUpload}
            onRemoveImage={handleRemoveImage}
            disabled={isSubmitting}
          />
        </section>

        {/* Bagian 2: Detail Genetik & Harga (Opsional) */}
        <section className="space-y-4 rounded-2xl border border-brand-ink/10 bg-brand-bg p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-brand-ink">
              2. Detail Genetik &amp; Harga
            </h3>
            <span className="rounded-full border border-brand-ink/10 bg-brand-surface px-2.5 py-0.5 text-[11px] font-semibold text-brand-ink-muted">
              Opsional
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="visual_genes"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Gen Visual
              </label>
              <input
                id="visual_genes"
                type="text"
                disabled={isSubmitting}
                value={visualGenesText}
                onChange={(event) => setVisualGenesText(event.target.value)}
                placeholder="Pisahkan dengan koma, misal: Banana, Enchi"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
              {parsedVisualGenes.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedVisualGenes.map((gene, idx) => (
                    <Badge key={`${gene}-${idx}`} variant="visual">
                      {gene}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="het_genes"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Gen Het / Pos Het
              </label>
              <input
                id="het_genes"
                type="text"
                disabled={isSubmitting}
                value={hetGenesText}
                onChange={(event) => setHetGenesText(event.target.value)}
                placeholder="Pisahkan dengan koma, misal: 100% Het Clown"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
              {parsedHetGenes.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedHetGenes.map((gene, idx) => (
                    <Badge key={`${gene}-${idx}`} variant="het">
                      {gene}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="pairing_info"
              className="mb-1.5 block text-sm font-semibold text-brand-ink"
            >
              Silsilah Indukan / Pairing
            </label>
            <input
              id="pairing_info"
              type="text"
              maxLength={INPUT_LIMITS.pairingInfo}
              disabled={isSubmitting}
              value={pairingInfo}
              onChange={(event) => setPairingInfo(event.target.value)}
              placeholder="Contoh: Banana Enchi x Pastel Clown"
              className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-1.5 block text-sm font-semibold text-brand-ink"
            >
              Catatan Tambahan
            </label>
            <textarea
              id="notes"
              rows={3}
              maxLength={INPUT_LIMITS.notes}
              disabled={isSubmitting}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Contoh: Karakter sangat tenang, shedding mulus, warna cerah."
              className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-brand-ink/10 bg-brand-surface p-3.5 sm:grid-cols-2 sm:items-center">
            <div>
              <label
                htmlFor="price_idr"
                className="mb-1.5 block text-sm font-semibold text-brand-ink"
              >
                Harga Rupiah (Opsional)
              </label>
              <input
                id="price_idr"
                type="text"
                inputMode="numeric"
                disabled={isSubmitting}
                value={priceIdrText}
                onChange={(event) => {
                  const digitsOnly = event.target.value.replace(/[^\d]/g, "");
                  setPriceIdrText(digitsOnly);
                }}
                placeholder="Contoh: 2500000"
                className="w-full rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:opacity-60"
              />
              <p className="mt-1 text-xs text-brand-ink-muted">
                {parsedPricePreview !== null ? (
                  <>
                    Pratinjau:{" "}
                    <strong className="text-brand-ink">
                      {formatRupiah(parsedPricePreview)}
                    </strong>
                  </>
                ) : (
                  "Kosongkan jika harga ingin dibahas lewat WhatsApp."
                )}
              </p>
            </div>

            <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
              <Toggle
                checked={showPrice}
                onChange={setShowPrice}
                disabled={isSubmitting}
                label="Tampilkan Harga"
                description={
                  showPrice
                    ? parsedPricePreview !== null
                      ? "Nominal harga akan tampil di katalog publik."
                      : "Isi kolom harga agar nominal tampil (jika kosong tetap tampil Tanya Harga)."
                    : 'Publik akan melihat "Tanya Harga / Nego via WA".'
                }
              />
            </div>
          </div>
        </section>

        {/* Tombol Aksi Form */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-brand-ink/10 pt-4 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => {
              void handleCancel();
            }}
          >
            Batal
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {isEditMode ? "Simpan Perubahan" : "Simpan Listing Baru"}
            </span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
