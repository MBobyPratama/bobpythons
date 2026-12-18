"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Dna,
  GitBranch,
  Mars,
  Maximize2,
  MessageCircle,
  Scale,
  StickyNote,
  Utensils,
  Venus,
  VenusAndMars,
  X,
} from "lucide-react";
import type { PythonListing } from "@/types/python";
import {
  formatDobDisplay,
  formatRupiah,
  formatSexLabel,
  formatStatusLabel,
  parsePairingInfo,
} from "@/lib/format";
import { getPythonWhatsAppUrl } from "@/lib/whatsapp";
import { Badge } from "@/components/ui/Badge";
import { ImageLightbox } from "@/components/catalog/ImageLightbox";
import { lockBodyScroll } from "@/lib/scrollLock";

interface PythonDetailModalProps {
  python: PythonListing | null;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 40;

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
  const hasMultipleImages = galleryImages.length > 1;

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    lockedHorizontal: boolean;
    didDrag: boolean;
    startX: number;
    startY: number;
    pointerId: number | null;
  }>({
    active: false,
    lockedHorizontal: false,
    didDrag: false,
    startX: 0,
    startY: 0,
    pointerId: null,
  });

  const isAvailable = python.status === "available";
  const canShowPrice = python.show_price && python.price_idr !== null;
  const whatsappUrl = getPythonWhatsAppUrl(python);
  const parsedPairing = parsePairingInfo(python.pairing_info);
  const SexIcon =
    python.sex === "Male"
      ? Mars
      : python.sex === "Female"
        ? Venus
        : VenusAndMars;

  useEffect(() => lockBodyScroll(), []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (lightboxIndex !== null) return;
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
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, galleryImages.length, lightboxIndex]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    dragStateRef.current = {
      active: true,
      lockedHorizontal: false,
      didDrag: false,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || !hasMultipleImages) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.lockedHorizontal) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      }
      state.lockedHorizontal = true;
      state.didDrag = true;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Abaikan
      }
    }

    const atFirstPullingRight = activeIndex === 0 && dx > 0;
    const atLastPullingLeft =
      activeIndex === galleryImages.length - 1 && dx < 0;
    const adjustedOffset =
      atFirstPullingRight || atLastPullingLeft ? dx * 0.3 : dx;

    setDragOffset(adjustedOffset);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active) return;

    if (
      state.lockedHorizontal &&
      state.pointerId !== null &&
      event.currentTarget.hasPointerCapture(state.pointerId)
    ) {
      try {
        event.currentTarget.releasePointerCapture(state.pointerId);
      } catch {
        // Abaikan
      }
    }

    if (state.lockedHorizontal) {
      if (
        dragOffset <= -SWIPE_THRESHOLD_PX &&
        activeIndex < galleryImages.length - 1
      ) {
        setActiveIndex((prev) => prev + 1);
      } else if (dragOffset >= SWIPE_THRESHOLD_PX && activeIndex > 0) {
        setActiveIndex((prev) => prev - 1);
      }
    } else if (!state.didDrag) {
      setLightboxIndex(activeIndex);
    }

    dragStateRef.current = {
      active: false,
      lockedHorizontal: false,
      didDrag: false,
      startX: 0,
      startY: 0,
      pointerId: null,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (
      state.lockedHorizontal &&
      state.pointerId !== null &&
      event.currentTarget.hasPointerCapture(state.pointerId)
    ) {
      try {
        event.currentTarget.releasePointerCapture(state.pointerId);
      } catch {
        // Abaikan
      }
    }
    dragStateRef.current = {
      active: false,
      lockedHorizontal: false,
      didDrag: false,
      startX: 0,
      startY: 0,
      pointerId: null,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <>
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
              {/* Kolom Kiri: Galeri Foto 1:1 Interaktif */}
              <div className="space-y-3 lg:col-span-6">
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  className={`relative aspect-square w-full overflow-hidden rounded-2xl border border-brand-ink/15 bg-brand-surface select-none touch-pan-y ${
                    hasMultipleImages
                      ? isDragging
                        ? "cursor-grabbing"
                        : "cursor-grab"
                      : "cursor-zoom-in"
                  }`}
                >
                  <div
                    className={`flex h-full w-full ${
                      isDragging
                        ? ""
                        : "transition-transform duration-300 ease-out"
                    }`}
                    style={{
                      transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffset}px), 0, 0)`,
                    }}
                  >
                    {galleryImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="relative h-full w-full shrink-0"
                      >
                        <Image
                          src={imgUrl}
                          alt={`${python.code_id} — ${python.morph_name} (Foto ${idx + 1})`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 440px"
                          draggable={false}
                          className="pointer-events-none select-none object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  {hasMultipleImages && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() =>
                          setActiveIndex(
                            (prev) =>
                              (prev - 1 + galleryImages.length) %
                              galleryImages.length,
                          )
                        }
                        aria-label="Foto sebelumnya"
                        className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-ink shadow-sm transition hover:bg-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() =>
                          setActiveIndex(
                            (prev) => (prev + 1) % galleryImages.length,
                          )
                        }
                        aria-label="Foto berikutnya"
                        className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-ink shadow-sm transition hover:bg-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => setLightboxIndex(activeIndex)}
                    aria-label="Buka foto layar penuh"
                    className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-brand-ink/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-brand-ink"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>
                      {hasMultipleImages
                        ? `${activeIndex + 1} / ${galleryImages.length}`
                        : "Layar Penuh"}
                    </span>
                  </button>
                </div>

                {hasMultipleImages && (
                  <div className="grid grid-cols-4 gap-2">
                    {galleryImages.map((imgUrl, idx) => {
                      const isSelected = idx === activeIndex;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Pilih foto ${idx + 1}`}
                          className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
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
                    <p className="mt-0.5 font-heading text-lg font-semibold text-brand-orange-text">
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
                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5">
                  <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-2.5 sm:p-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-orange" />
                      <span>DOB</span>
                    </span>
                    <p className="mt-1 text-xs font-bold text-brand-ink sm:text-sm">
                      {formatDobDisplay(python.dob, "long")}
                    </p>
                  </div>

                  <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-2.5 sm:p-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                      <Scale className="h-3.5 w-3.5 shrink-0 text-brand-orange" />
                      <span>Bobot</span>
                    </span>
                    <p className="mt-1 text-xs font-bold text-brand-ink sm:text-sm">
                      {python.weight_grams} gram
                    </p>
                  </div>

                  <div className="rounded-xl border border-brand-ink/10 bg-brand-bg p-2.5 sm:p-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                      <SexIcon className="h-3.5 w-3.5 shrink-0 text-brand-orange" />
                      <span>Kelamin</span>
                    </span>
                    <p className="mt-1 text-xs font-bold text-brand-ink sm:text-sm">
                      {formatSexLabel(python.sex)}
                    </p>
                  </div>

                  <div className="col-span-3 rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                      <Utensils className="h-3.5 w-3.5 text-brand-orange" />
                      Kebiasaan Makan
                    </span>
                    <p className="mt-1 text-sm font-bold text-brand-ink">
                      {python.feeding_habit}
                    </p>
                  </div>

                  {(parsedPairing.sire || parsedPairing.dam) && (
                    <div className="col-span-3 rounded-xl border border-brand-ink/10 bg-brand-bg p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                        <GitBranch className="h-3.5 w-3.5 text-brand-orange" />
                        Silsilah Indukan (Pairing)
                      </span>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {parsedPairing.sire && (
                          <div className="rounded-lg bg-brand-surface px-2.5 py-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                              <Mars className="h-3 w-3 text-brand-orange-text" />
                              Sire (Jantan)
                            </span>
                            <p className="mt-0.5 text-xs font-bold text-brand-ink sm:text-sm">
                              {parsedPairing.sire}
                            </p>
                          </div>
                        )}
                        {parsedPairing.dam && (
                          <div className="rounded-lg bg-brand-surface px-2.5 py-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink-muted">
                              <Venus className="h-3 w-3 text-brand-orange-text" />
                              Dam (Betina)
                            </span>
                            <p className="mt-0.5 text-xs font-bold text-brand-ink sm:text-sm">
                              {parsedPairing.dam}
                            </p>
                          </div>
                        )}
                      </div>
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
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-base font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90"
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

      {/* Lightbox Foto Penuh dari Modal Detail */}
      <ImageLightbox
        images={galleryImages}
        initialIndex={lightboxIndex}
        title={python.morph_name}
        subtitle={python.code_id}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
