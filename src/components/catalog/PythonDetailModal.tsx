"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Dna,
  GitBranch,
  MessageCircle,
  Scale,
  StickyNote,
  Utensils,
  X,
} from "lucide-react";
import type { PythonListing } from "@/types/python";
import {
  formatRupiah,
  formatSexLabel,
  formatStatusLabel,
} from "@/lib/format";
import { getPythonWhatsAppUrl } from "@/lib/whatsapp";
import { Badge } from "@/components/ui/Badge";

interface PythonDetailModalProps {
  python: PythonListing | null;
  onClose: () => void;
}

export function PythonDetailModal({ python, onClose }: PythonDetailModalProps) {
  if (!python) return null;

  return (
    <PythonDetailDialog key={python.id} python={python} onClose={onClose} />
  );
}

interface PythonDetailDialogProps {
  python: PythonListing;
  onClose: () => void;
}

function PythonDetailDialog({ python, onClose }: PythonDetailDialogProps) {
  const galleryImages =
    python.images.length > 0 ? python.images : ["/images/mascot-hero.avif"];
  const [activeIndex, setActiveIndex] = useState(0);

  const isAvailable = python.status === "available";
  const canShowPrice = python.show_price && python.price_idr !== null;
  const whatsappUrl = getPythonWhatsAppUrl(python);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight" && galleryImages.length > 1) {
        setActiveIndex((prev) => (prev + 1) % galleryImages.length);
      } else if (event.key === "ArrowLeft" && galleryImages.length > 1) {
        setActiveIndex(
          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length,
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, galleryImages.length]);

  const currentImage = galleryImages[activeIndex] ?? galleryImages[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="python-detail-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-ink/55 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Dialog Box */}
      <div className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-brand-ink/15 bg-brand-bg shadow-2xl sm:max-h-[calc(100dvh-2.5rem)]">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-brand-ink/10 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-brand-ink-muted">
              {python.code_id}
            </span>
            <Badge variant={isAvailable ? "available" : "sold"}>
              {formatStatusLabel(python.status)}
            </Badge>
            <Badge variant="neutral">{formatSexLabel(python.sex)}</Badge>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail ular"
            className="rounded-full p-1.5 text-brand-ink/60 transition hover:bg-brand-surface hover:text-brand-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Kolom Kiri: Galeri Foto Interaktif */}
            <div className="space-y-3 lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-brand-ink/15 bg-brand-surface">
                <Image
                  src={currentImage}
                  alt={`${python.code_id} — ${python.morph_name} (Foto ${activeIndex + 1})`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover"
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) =>
                            (prev - 1 + galleryImages.length) %
                            galleryImages.length,
                        )
                      }
                      aria-label="Foto sebelumnya"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-ink shadow-sm transition hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev + 1) % galleryImages.length,
                        )
                      }
                      aria-label="Foto berikutnya"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-ink shadow-sm transition hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-brand-ink/75 px-2.5 py-0.5 text-xs font-bold text-white">
                      {activeIndex + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {galleryImages.map((imgUrl, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Pilih foto ${idx + 1}`}
                        className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                          isSelected
                            ? "border-brand-orange ring-2 ring-brand-orange/30"
                            : "border-brand-ink/15 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          sizes="100px"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Kolom Kanan: Detail Lengkap */}
            <div className="flex flex-col lg:col-span-6">
              <h2
                id="python-detail-title"
                className="font-heading text-2xl font-semibold leading-tight text-brand-ink sm:text-3xl"
              >
                {python.morph_name}
              </h2>

              {/* Harga Kondisional */}
              <div className="mt-3 rounded-2xl border border-brand-ink/10 bg-brand-surface px-4 py-3">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-brand-ink-muted">
                  Informasi Harga
                </span>
                {canShowPrice && python.price_idr !== null ? (
                  <p className="mt-0.5 font-heading text-2xl font-semibold text-brand-ink">
                    {formatRupiah(python.price_idr)}
                  </p>
                ) : (
                  <p className="mt-0.5 font-heading text-lg font-semibold text-brand-orange">
                    Tanya Harga / Nego via WA
                  </p>
                )}
              </div>

              {/* Pemisahan Genetik Visual & Het */}
              {(python.visual_genes.length > 0 ||
                python.het_genes.length > 0) && (
                <div className="mt-4 space-y-2.5">
                  {python.visual_genes.length > 0 && (
                    <div>
                      <span className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-brand-ink-muted">
                        <Dna className="h-3.5 w-3.5 text-brand-orange" />
                        Gen Visual
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {python.visual_genes.map((gene, idx) => (
                          <Badge key={`dvis-${gene}-${idx}`} variant="visual">
                            {gene}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {python.het_genes.length > 0 && (
                    <div>
                      <span className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-brand-ink-muted">
                        <Dna className="h-3.5 w-3.5 text-brand-ink-muted" />
                        Gen Het / Pos Het
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {python.het_genes.map((gene, idx) => (
                          <Badge key={`dhet-${gene}-${idx}`} variant="het">
                            {gene}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Grid Spesifikasi */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                    <Calendar className="h-3.5 w-3.5 text-brand-orange" />
                    Tanggal Menetas (DOB)
                  </span>
                  <p className="mt-1 text-sm font-bold text-brand-ink">
                    {python.dob}
                  </p>
                </div>

                <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                    <Scale className="h-3.5 w-3.5 text-brand-orange" />
                    Bobot Terkini
                  </span>
                  <p className="mt-1 text-sm font-bold text-brand-ink">
                    {python.weight_grams} gram
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                    <Utensils className="h-3.5 w-3.5 text-brand-orange" />
                    Kebiasaan Makan
                  </span>
                  <p className="mt-1 text-sm font-bold text-brand-ink">
                    {python.feeding_habit}
                  </p>
                </div>

                {python.pairing_info && (
                  <div className="col-span-2 rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                      <GitBranch className="h-3.5 w-3.5 text-brand-orange" />
                      Silsilah Indukan (Pairing)
                    </span>
                    <p className="mt-1 text-sm font-bold text-brand-ink">
                      {python.pairing_info}
                    </p>
                  </div>
                )}
              </div>

              {/* Catatan Tambahan */}
              {python.notes && (
                <div className="mt-3 rounded-xl border border-brand-ink/10 bg-brand-surface p-3.5">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-ink">
                    <StickyNote className="h-3.5 w-3.5 text-brand-orange" />
                    Catatan Tambahan
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-brand-ink-muted">
                    {python.notes}
                  </p>
                </div>
              )}

              {/* CTA WhatsApp Besar */}
              <div className="mt-5 pt-2">
                {isAvailable ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-brand-orange/90"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>Tanya / Nego via WA</span>
                  </a>
                ) : (
                  <div className="space-y-2">
                    <p className="text-center text-xs font-semibold text-brand-ink-muted">
                      Ball Python ini sudah terjual (Arsip Koleksi).
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-brand-ink/20 bg-brand-surface px-6 py-3 text-sm font-bold text-brand-ink transition hover:bg-brand-peach/30"
                    >
                      <MessageCircle className="h-4 w-4 text-brand-orange" />
                      <span>Tanya Project Serupa via WA</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
